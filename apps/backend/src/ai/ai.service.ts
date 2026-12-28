import {
  BadGatewayException,
  GatewayTimeoutException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { secret } from '../config';

const url = 'https://foundation-models.api.cloud.ru/v1/chat/completions';

type JsonTask = {
  name: string;
  system: string;
  input: object;
  schema: object;
};

type ChatResponse = {
  choices?: { finish_reason?: string; message?: { content?: unknown; refusal?: string } }[];
};

function readModelJson(payload: ChatResponse): unknown {
  const choice = payload?.choices?.[0];
  if (choice?.finish_reason === 'length') throw new BadGatewayException('AI_TRUNCATED');
  if (choice?.finish_reason === 'content_filter' || choice?.message?.refusal)
    throw new BadGatewayException('AI_FILTERED');
  if (choice?.finish_reason != null && choice.finish_reason !== 'stop')
    throw new BadGatewayException('AI_INCOMPLETE');
  const content = choice?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new BadGatewayException('AI_EMPTY');
  // Some OpenAI-compatible endpoints wrap even a structured result in a Markdown fence.
  const text = content.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
  try {
    return JSON.parse(text);
  } catch {
    throw new BadGatewayException('AI_BAD_JSON');
  }
}

@Injectable()
export class AiService {
  private readonly pending = new Set<string>();

  async generateJson(owner: string, task: JsonTask, timeoutMs = 24000): Promise<unknown> {
    if (this.pending.has(owner)) throw new HttpException('AI_BUSY', HttpStatus.TOO_MANY_REQUESTS);
    // Keep Cloud.ru optional. An absent key should never block startup or manual editing.
    const model = process.env.CLOUDRU_MODEL?.trim();
    let key: string;
    try {
      key = secret('CLOUDRU_API_KEY').trim();
    } catch {
      throw new ServiceUnavailableException('AI_NOT_CONFIGURED');
    }
    if (!key || !model) throw new ServiceUnavailableException('AI_NOT_CONFIGURED');

    this.pending.add(owner);
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        signal,
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: task.system },
            { role: 'user', content: JSON.stringify(task.input) },
          ],
          temperature: 0.8,
          max_tokens: 480,
          response_format: {
            type: 'json_schema',
            json_schema: { name: task.name, strict: true, schema: task.schema },
          },
        }),
      });
      if (!response.ok) {
        await response.body?.cancel();
        if ([401, 403, 404].includes(response.status))
          throw new ServiceUnavailableException('AI_ACCESS');
        if (response.status === 402) throw new ServiceUnavailableException('AI_BILLING');
        if (response.status === 429) throw new ServiceUnavailableException('AI_QUOTA');
        throw new BadGatewayException('AI_UNAVAILABLE');
      }
      return readModelJson(await response.json());
    } catch (e) {
      // Neither a provider error body nor the original exception belongs in a client response.
      if (e instanceof HttpException) throw e;
      if (signal.aborted) throw new GatewayTimeoutException('AI_TIMEOUT');
      if (e instanceof SyntaxError) throw new BadGatewayException('AI_PROVIDER_FORMAT');
      throw new BadGatewayException('AI_UNAVAILABLE');
    } finally {
      this.pending.delete(owner);
    }
  }
}

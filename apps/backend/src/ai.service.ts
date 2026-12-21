import {
  BadGatewayException,
  GatewayTimeoutException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { secret } from './config';

const url = 'https://foundation-models.api.cloud.ru/v1/chat/completions';

type JsonTask = {
  name: string;
  system: string;
  input: object;
  schema: object;
};

@Injectable()
export class AiService {
  private readonly pending = new Set<string>();

  async generateJson(owner: string, task: JsonTask): Promise<unknown> {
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
    const signal = AbortSignal.timeout(24000);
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
        if ([402, 429].includes(response.status)) throw new ServiceUnavailableException('AI_LIMIT');
        throw new BadGatewayException('AI_UNAVAILABLE');
      }
      const payload = await response.json();
      const choice = payload?.choices?.[0];
      if (choice?.finish_reason !== 'stop' || typeof choice.message?.content !== 'string')
        throw new BadGatewayException('AI_INVALID_RESPONSE');
      return JSON.parse(choice.message.content);
    } catch (e) {
      // Neither a provider error body nor the original exception belongs in a client response.
      if (e instanceof HttpException) throw e;
      if (signal.aborted) throw new GatewayTimeoutException('AI_TIMEOUT');
      if (e instanceof SyntaxError) throw new BadGatewayException('AI_INVALID_RESPONSE');
      throw new BadGatewayException('AI_UNAVAILABLE');
    } finally {
      this.pending.delete(owner);
    }
  }
}

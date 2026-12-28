import { HttpException, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { GenerationKind, GenerationMap } from '@gora/shared';
import { Db } from '../database/db';
import { AiService } from './ai.service';
import { generators } from './generators';

type Claim<K extends GenerationKind> = {
  id: string;
  owner_id: string;
  run_id: string;
  kind: K;
  input: GenerationMap[K]['input'];
  schema_version: number;
};
const timeoutMs = 120000;

@Injectable()
export class AiWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private running = false;
  private stopped = false;
  private requested = false;
  constructor(
    private readonly db: Db,
    private readonly ai: AiService,
  ) {}
  onModuleInit() {
    this.timer = setInterval(() => this.wake(), 15000).unref();
    this.wake();
  }
  onModuleDestroy() {
    this.stopped = true;
    clearInterval(this.timer);
  }
  wake() {
    if (this.stopped) return;
    if (this.running) {
      this.requested = true;
      return;
    }
    this.running = true;
    void this.drain()
      .catch(() => {
        if (!this.stopped) console.error('AI queue unavailable');
      })
      .finally(() => {
        this.running = false;
        if (this.requested) {
          this.requested = false;
          this.wake();
        }
      });
  }
  private async drain() {
    while (!this.stopped) {
      const job = await this.claim();
      if (!job) return;
      await this.execute(job);
    }
  }
  private claim() {
    return this.db.tx(async (c) => {
      // Serialize claims across overlapping PM2 processes, release before calling Cloud.ru.
      const lock = await c.query(
        "SELECT pg_try_advisory_xact_lock(hashtext('gora-ai-queue')) AS ok",
      );
      if (!lock.rows[0].ok) return;
      await c.query(`UPDATE ai_jobs SET status='failed',finished_at=now(),error_code='AI_INTERRUPTED',lease_until=NULL
        WHERE status='running' AND lease_until<=now()`);
      await c.query(`UPDATE ai_jobs j SET status='cancelled',finished_at=now() WHERE status='queued'
        AND NOT EXISTS (SELECT FROM users u WHERE u.id=j.owner_id AND u.role='admin' AND u.blocked_at IS NULL AND u.temporary_until IS NULL)`);
      const result = await c.query<Claim<GenerationKind>>(
        `UPDATE ai_jobs SET status='running',started_at=now(),
        lease_until=now()+ interval '150 seconds',run_id=gen_random_uuid(),model=$1
        WHERE NOT EXISTS (SELECT FROM ai_jobs WHERE status='running')
        AND id=(SELECT id FROM ai_jobs WHERE status='queued' ORDER BY created_at,id LIMIT 1 FOR UPDATE SKIP LOCKED)
        RETURNING id,owner_id,run_id,kind,input,schema_version`,
        [process.env.CLOUDRU_MODEL?.trim() || null],
      );
      return result.rows[0];
    });
  }
  private async execute<K extends GenerationKind>(job: Claim<K>) {
    let result: unknown = null;
    let error: string | null = null;
    try {
      if (job.schema_version !== 1 || !Object.hasOwn(generators, job.kind))
        throw new Error('Unsupported job');
      result = await generators[job.kind].run(
        this.db.pool,
        (task) => this.ai.generateJson(job.owner_id, task, timeoutMs),
        job.input,
      );
    } catch (e) {
      error =
        e instanceof HttpException &&
        /^(AI_[A-Z_]+|UNKNOWN_GAME|INVALID_CHOICE_TOPIC)$/.test(e.message)
          ? e.message
          : 'AI_UNAVAILABLE';
    }
    // A DB retry must not call the paid provider a second time.
    const save = () =>
      this.db.pool.query(
        `UPDATE ai_jobs SET status=$3,result=$4,error_code=$5,finished_at=now(),lease_until=NULL
        WHERE id=$1 AND run_id=$2 AND status='running' AND lease_until>now()`,
        [job.id, job.run_id, error ? 'failed' : 'succeeded', result, error],
      );
    try {
      await save();
    } catch {
      if (!this.stopped) await save();
    }
  }
}

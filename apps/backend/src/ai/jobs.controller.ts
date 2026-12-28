import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpException,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsInt, IsObject, IsUUID, Max, Min } from 'class-validator';
import type {
  GenerationDetail,
  GenerationEvents,
  GenerationKind,
  GenerationList,
  GenerationRow,
} from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { generators, maxActiveJobs } from './generators';
import { AiWorker } from './worker';

const kinds = Object.keys(generators);
class RequestId {
  @IsUUID('4') requestId!: string;
}
class Enqueue extends RequestId {
  @IsIn(kinds) kind!: GenerationKind;
  @IsObject() input!: Record<string, unknown>;
}
class Filter {
  @IsIn(['all', ...kinds]) kind = 'all';
  @IsIn(['all', 'queued', 'running', 'succeeded', 'failed', 'cancelled', 'applied']) status = 'all';
  @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
class Read {
  @IsArray() @ArrayMaxSize(50) @IsUUID('4', { each: true }) ids!: string[];
}
const statusSql = "CASE WHEN j.entity_id IS NOT NULL THEN 'applied' ELSE j.status END";
const fields = `j.id,j.kind,j.label,${statusSql} AS status,j.created_at AS "createdAt",j.started_at AS "startedAt",j.finished_at AS "finishedAt",
 j.error_code AS "errorCode",j.entity_id AS "entityId",EXISTS(SELECT FROM ai_job_events e WHERE e.job_id=j.id AND e.state IN ('succeeded','failed') AND e.read_at IS NULL) AS unread`;

@Controller('admin/ai')
@AccessLevel('admin')
export class AiJobsController {
  constructor(
    private readonly db: Db,
    private readonly worker: AiWorker,
  ) {}
  @Post('jobs')
  @HttpCode(202)
  @Throttle({ default: { ttl: 60000, limit: 6 } })
  create(@Current() s: Session, @Body() dto: Enqueue) {
    return this.enqueue(s.user.id, dto.requestId, dto);
  }
  @Post('jobs/:id/retry')
  @HttpCode(202)
  @Throttle({ default: { ttl: 60000, limit: 6 } })
  retry(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: RequestId) {
    return this.enqueue(s.user.id, dto.requestId, undefined, id);
  }
  private async enqueue(owner: string, requestId: string, command?: Enqueue, retryOf?: string) {
    const job = await this.db.tx(async (c) => {
      await c.query('SELECT pg_advisory_xact_lock(648,hashtext($1))', [owner]);
      const {
        rows: [existing],
      } = await c.query(
        `SELECT id, (retry_of IS NOT DISTINCT FROM $3::uuid
        AND ($3::uuid IS NOT NULL OR (kind=$4 AND original_input=$5::jsonb))) AS same
        FROM ai_jobs WHERE owner_id=$1 AND request_id=$2`,
        [owner, requestId, retryOf, command?.kind, command?.input],
      );
      if (existing) {
        if (!existing.same) throw new ConflictException('AI_REQUEST_CHANGED');
        return { id: existing.id as string };
      }
      if (!command) {
        const {
          rows: [prior],
        } = await c.query('SELECT kind,input,status FROM ai_jobs WHERE owner_id=$1 AND id=$2', [
          owner,
          retryOf,
        ]);
        if (!prior) throw new NotFoundException();
        if (prior.status !== 'failed' || !Object.hasOwn(generators, prior.kind))
          throw new ConflictException('AI_STATUS_CHANGED');
        command = { kind: prior.kind, input: prior.input, requestId };
      }
      const { kind, input } = command;
      const jobs = await generators[kind].prepare(c, input);
      const active = await c.query(
        "SELECT FROM ai_jobs WHERE owner_id=$1 AND status IN ('queued','running') LIMIT $2",
        [owner, maxActiveJobs],
      );
      if (active.rows.length + jobs.length > maxActiveJobs)
        throw new HttpException('AI_QUEUE_FULL', 429);
      // The first row owns the client key for the whole transaction. Repeating the
      // request returns its id above, even if some jobs already finished.
      const {
        rows: [created],
      } = await c.query<{ id: string }>(
        `WITH added AS (INSERT INTO ai_jobs(owner_id,request_id,kind,label,input,original_input,retry_of,created_at)
         SELECT $1,CASE WHEN n=1 THEN $2::uuid ELSE gen_random_uuid() END,$3,
            job->>'label',job->'input',$4,$5,clock_timestamp()
         FROM jsonb_array_elements($6::jsonb) WITH ORDINALITY AS batch(job,n)
         ORDER BY n RETURNING id,request_id)
         SELECT id FROM added WHERE request_id=$2::uuid`,
        [owner, requestId, kind, input, retryOf, JSON.stringify(jobs)],
      );
      return created;
    });
    this.worker.wake();
    return job;
  }

  @Get('jobs')
  async list(@Current() s: Session, @Query() filter: Filter): Promise<GenerationList> {
    const limit = 20;
    const where = `FROM ai_jobs j WHERE j.owner_id=$1 AND ($2='all' OR j.kind=$2) AND ($3='all' OR ${statusSql}=$3)`;
    const args = [s.user.id, filter.kind, filter.status];
    const {
      rows: [count],
    } = await this.db.pool.query('SELECT count(*)::int AS total ' + where, args);
    const { rows } = await this.db.pool.query<GenerationRow>(
      `SELECT ${fields} ${where}
        ORDER BY j.created_at DESC,j.id LIMIT $4 OFFSET $5`,
      [...args, limit, (filter.page - 1) * limit],
    );
    return { items: rows, limit, total: count.total };
  }
  @Get('jobs/:id')
  async detail(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [job],
    } = await this.db.pool.query<GenerationDetail>(
      `SELECT ${fields},j.input,j.result
       FROM ai_jobs j WHERE j.owner_id=$1 AND j.id=$2`,
      [s.user.id, id],
    );
    if (!job) throw new NotFoundException();
    return job;
  }
  @Post('jobs/:id/cancel')
  @HttpCode(200)
  async cancel(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    const result = await this.db.pool.query(
      `UPDATE ai_jobs SET status='cancelled',finished_at=now() WHERE id=$1 AND owner_id=$2 AND status='queued'`,
      [id, s.user.id],
    );
    if (!result.rowCount) {
      await this.detail(s, id);
      throw new ConflictException('AI_STATUS_CHANGED');
    }
    return { ok: true };
  }
  @Get('events')
  async events(@Current() s: Session): Promise<GenerationEvents> {
    const { rows } = await this.db.pool.query(
      `SELECT j.id,j.kind,j.label,e.state AS status,
       (count(*) FILTER(WHERE e.state IN ('succeeded','failed')) OVER())::int AS unread,
       (count(*) FILTER(WHERE e.state IN ('queued','running')) OVER())::int AS active
       FROM ai_job_events e JOIN ai_jobs j ON j.id=e.job_id WHERE j.owner_id=$1 AND e.read_at IS NULL
       ORDER BY e.id DESC LIMIT 50`,
      [s.user.id],
    );
    return {
      items: rows.map(({ id, kind, label, status }) => ({ id, kind, label, status })),
      unread: rows[0]?.unread ?? 0,
      active: rows[0]?.active ?? 0,
    };
  }
  @Post('events/read')
  @HttpCode(200)
  async read(@Current() s: Session, @Body() dto: Read) {
    await this.db.tx(async (c) => {
      const result = await c.query(
        `UPDATE ai_job_events e SET read_at=now() FROM ai_jobs j
         WHERE e.job_id=j.id AND j.owner_id=$1 AND j.id=ANY($2::uuid[]) AND e.read_at IS NULL AND e.state IN ('succeeded','failed')`,
        [s.user.id, dto.ids],
      );
      if (result.rowCount) await c.query("SELECT pg_notify('gora_ai_changed',$1)", [s.user.id]);
    });
    return { ok: true };
  }
}

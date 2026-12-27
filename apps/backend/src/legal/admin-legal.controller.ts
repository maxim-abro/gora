import type { LegalKey, LegalOverview } from '@gora/shared';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Post,
  Query,
} from '@nestjs/common';
import {
  IsEmail,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsUUID,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { AccessLevel, Current } from '../auth/access';
import { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { catalog, keys, stale } from './legal';
import type { PoolClient } from 'pg';

class OperatorDto {
  @Length(3, 180) @Matches(/\S/) name!: string;
  @Length(3, 350) @Matches(/\S/) address!: string;
  @IsEmail() @Length(3, 254) email!: string;
}
class Edit {
  @IsIn(keys) key!: LegalKey;
  @IsInt() @Min(1) base!: number;
  @IsInt() @Min(0) revision!: number;
}
class Draft extends Edit {
  @Length(60, 10000) body!: string;
}
class Publication extends Edit {
  @Length(3, 250) note!: string;
  @IsBoolean() repeat!: boolean;
}
class Journal {
  @IsOptional() @IsIn(keys) key?: LegalKey;
  @IsOptional() @Matches(/^[1-9]\d{0,17}$/) before?: string;
}
class Review {
  @IsIn(['notice', 'location', 'rights', 'process', 'documents']) key!: string;
  @IsBoolean() done!: boolean;
}
class Close {
  @IsUUID('4') id!: string;
}

async function lock(c: PoolClient, s: Session, dto: Edit) {
  await c.query("SELECT pg_advisory_xact_lock(hashtext('legal-versions'))");
  if (
    !(
      await c.query(
        `SELECT 1 FROM users u JOIN sessions s ON s.user_id=u.id WHERE u.id=$1
    AND role='admin' AND blocked_at IS NULL AND temporary_until IS NULL AND s.digest=$2 AND s.expires_at>now() FOR SHARE OF u`,
        [s.user.id, s.key],
      )
    ).rowCount
  )
    throw new ForbiddenException();
  const current = (
    await c.query(
      `SELECT v.*,d.revision,d.base AS draft_base,d.body AS draft FROM legal_current v
    LEFT JOIN legal_drafts d USING(key) WHERE key=$1`,
      [dto.key],
    )
  ).rows[0];
  if (current?.version !== dto.base || (current.revision ?? 0) !== dto.revision) stale();
  return current;
}
@Controller('admin/legal')
@AccessLevel('admin')
export class AdminLegalController {
  constructor(private readonly db: Db) {}
  @Get()
  async overview(): Promise<LegalOverview> {
    return this.db.tx(async (c) => {
      await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
      return {
        ...(await catalog(c)),
        drafts: (await c.query('SELECT * FROM legal_drafts WHERE key=ANY($1::text[])', [keys]))
          .rows,
        reviews: (
          await c.query(`SELECT r.key,r.reviewed_at AS at,coalesce(u.nickname,u.email) AS reviewer
         FROM legal_reviews r LEFT JOIN users u ON u.id=r.reviewer
         WHERE r.key<>'documents' OR r.reviewed_at >= (SELECT max(published_at) FROM legal_current)`)
        ).rows,
        history: (
          await c.query(`SELECT v.key,v.title,v.body,v.version,v.required,v.published_at AS "publishedAt",
         v.note,coalesce(u.nickname,u.email) AS editor FROM legal_versions v LEFT JOIN users u ON u.id=v.editor
         ORDER BY v.published_at DESC,v.version DESC`)
        ).rows,
      };
    });
  }
  @Post('operator')
  async setup(@Body() dto: OperatorDto) {
    const row = await this.db.pool.query(
      'INSERT INTO legal_operator(info) VALUES($1) ON CONFLICT DO NOTHING',
      [dto],
    );
    if (!row.rowCount) stale();
    return { ok: true };
  }
  @Post('review')
  async review(@Body() dto: Review, @Current() s: Session) {
    if (dto.done)
      await this.db.pool.query(
        'INSERT INTO legal_reviews(key,reviewer) VALUES($1,$2) ON CONFLICT DO NOTHING',
        [dto.key, s.user.id],
      );
    else await this.db.pool.query('DELETE FROM legal_reviews WHERE key=$1', [dto.key]);
    return { ok: true };
  }
  @Post('draft')
  async edit(@Body() dto: Draft, @Current() s: Session) {
    const body = dto.body.trim();
    if (body.length < 60 || Buffer.byteLength(body) > 11000)
      throw new BadRequestException('DOCUMENT_SIZE');
    return this.db.tx(async (c) => {
      await lock(c, s, dto);
      await c.query(
        `INSERT INTO legal_drafts(key,base,revision,body) VALUES($1,$2,$3,$4)
       ON CONFLICT(key) DO UPDATE SET revision=excluded.revision,body=excluded.body`,
        [dto.key, dto.base, dto.revision + 1, body],
      );
      return { ok: true };
    });
  }
  @Post('publish')
  async publish(@Body() dto: Publication, @Current() s: Session) {
    return this.db.tx(async (c) => {
      const v = await lock(c, s, dto);
      if (v.draft && v.draft_base !== v.version) stale();
      if (!v.draft || v.draft === v.body || dto.note.trim().length < 3)
        throw new BadRequestException();
      if (dto.repeat && !['terms', 'publication', 'cookies'].includes(dto.key))
        throw new BadRequestException();
      await c.query(
        `INSERT INTO legal_versions(key,version,required,title,body,note,editor)
        VALUES($1,$2,$3,$4,$5,$6,$7)`,
        [
          dto.key,
          v.version + 1,
          dto.repeat ? v.version + 1 : v.required,
          v.title,
          v.draft,
          dto.note.trim(),
          s.user.id,
        ],
      );
      await c.query("DELETE FROM legal_reviews WHERE key='documents'");
      await c.query('DELETE FROM legal_drafts WHERE key=$1', [dto.key]);
      return { ok: true };
    });
  }
  @Get('receipts')
  async receipts(@Query() q: Journal) {
    return (
      await this.db.pool.query(
        `SELECT r.id,r.key,r.version,r.granted,r.created_at AS at,r.options,
      u.public_id AS "publicId",coalesce(u.nickname,u.email) AS nickname
      FROM legal_receipts r LEFT JOIN users u ON u.id=r.user_id WHERE ($1::text IS NULL OR r.key=$1)
      AND ($2::bigint IS NULL OR r.id<$2) ORDER BY r.id DESC LIMIT 50`,
        [q.key, q.before],
      )
    ).rows;
  }
  @Get('tickets')
  async tickets() {
    return (
      await this.db.pool
        .query(`SELECT id,topic,email,message,version,created_at AS "createdAt",closed_at AS "closedAt"
      FROM legal_tickets ORDER BY closed_at NULLS FIRST,created_at DESC`)
    ).rows;
  }
  @Post('close')
  async close(@Body() dto: Close, @Current() s: Session) {
    if (
      !(
        await this.db.pool.query(
          'UPDATE legal_tickets SET closed_at=now(),closed_by=$1 WHERE id=$2 AND closed_at IS NULL',
          [s.user.id, dto.id],
        )
      ).rowCount
    )
      throw new NotFoundException();
    return { ok: true };
  }
}

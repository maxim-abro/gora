import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Type } from 'class-transformer';
import {
  IsBase64,
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import type { InterfaceHints, InterfaceList, InterfaceRound } from '@gora/shared';
import type { PoolClient } from 'pg';
import { AccessLevel, Current } from '../../auth/access';
import type { Session } from '../../auth/auth.service';
import { Db } from '../../database/db';
import { picture } from './interface.controller';
import { AiService } from '../../ai/ai.service';
import { lockGeneration } from '../../ai/apply';
import { hintGame } from '../../ai/generators';
import { hintTask, parseHints } from './interface-hints';

class RoundQuery {
  @IsIn(['all', 'published', 'draft']) state: 'all' | 'published' | 'draft' = 'all';
  @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
class Upload {
  @IsUUID('4') uploadId!: string;
  @IsInt() @Min(0) @Max(23) part!: number;
  @IsBase64() @MaxLength(10924) data!: string;
}
class SelectedGame {
  @IsInt() @Min(1) @Max(2147483647) gameId!: number;
}
class Fields extends SelectedGame {
  @ValidateIf((_, v) => v !== undefined) @IsUUID('4') generationId?: string;
  @IsBoolean() published!: boolean;
  @IsString() @MaxLength(320) note!: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() @MaxLength(220) hint?: string;
  @ValidateIf((_, v) => v !== null) @IsUUID('4') uploadId!: string | null;
  @IsInt() @Min(0) @Max(24) parts!: number;
}
class Create extends Fields {
  @IsUUID('4') id!: string;
}
class Edit extends Fields {
  @IsInt() @Min(1) @Max(2147483646) revision!: number;
}

// Accept a single lossy WebP frame from an opaque canvas. No animation,
// metadata chunks, remote URLs, user-supplied SVG or server-side transcoding.
async function imageFor(c: PoolClient, owner: string, d: Fields) {
  if (!d.uploadId || !d.parts) throw new BadRequestException('IMAGE_REQUIRED');
  const { rows } = await c.query<{ part: number; piece: Buffer }>(
    `DELETE FROM interface_uploads WHERE owner_id=$1 AND upload_id=$2
     RETURNING part,piece`,
    [owner, d.uploadId],
  );
  if (rows.length !== d.parts || rows.sort((a, b) => a.part - b.part).some((r, i) => r.part !== i))
    throw new ConflictException('UPLOAD_INCOMPLETE');
  let b = Buffer.concat(rows.map((r) => r.piece));
  if (
    b.length < 32 ||
    !b.subarray(0, 4).equals(Buffer.from('RIFF')) ||
    b.readUInt32LE(4) !== b.length - 8 ||
    !b.subarray(8, 12).equals(Buffer.from('WEBP'))
  )
    throw new BadRequestException('INVALID_WEBP');
  // Chromium adds an sRGB profile to a canvas export. Keep the VP8 frame alone.
  if (
    b.length >= 40 &&
    b.subarray(12, 16).equals(Buffer.from('VP8X')) &&
    b.readUInt32LE(16) === 10 &&
    b.readUInt32LE(20) === 0x20 &&
    b.subarray(30, 34).equals(Buffer.from('ICCP'))
  ) {
    const start = 38 + b.readUInt32LE(34) + (b[34] & 1);
    b = Buffer.concat([b.subarray(0, 12), b.subarray(start)]);
    b.writeUInt32LE(b.length - 8, 4);
  }
  if (
    b.length < 32 ||
    !b.subarray(12, 16).equals(Buffer.from('VP8 ')) ||
    b.readUInt32LE(16) + 20 + (b[16] & 1) !== b.length ||
    (b[20] & 1) !== 0 ||
    b.readUIntBE(23, 3) !== 0x9d012a ||
    !b.readUInt16LE(26) ||
    b.readUInt16LE(26) > 1440 ||
    !b.readUInt16LE(28) ||
    b.readUInt16LE(28) > 960
  )
    throw new BadRequestException('INVALID_WEBP');
  return b;
}

const roundFields = `r.id,r.note,r.hint,r.published,r.created_at AS "createdAt",r.revision,
      r.vector AS "needsScreenshot",g.visible AS "gameVisible",json_build_object('id',g.id,'title',g.title,'titleRu',g.title_ru,'year',g.release_year) AS game
      FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id`;

@Controller('admin/interface')
@AccessLevel('admin')
export class AdminInterfaceController {
  constructor(
    private readonly db: Db,
    private readonly ai: AiService,
  ) {}

  @Post('hints')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 6 } })
  async hints(
    @Current() s: Session,
    @Body() dto: SelectedGame,
    @Query('partial') partial?: string,
  ): Promise<Partial<InterfaceHints>> {
    const game = await hintGame(this.db.pool, dto.gameId);
    const result = await this.ai.generateJson(s.user.id, hintTask(game));
    return parseHints(result, game, partial === '1');
  }

  @Get()
  async list(@Query() q: RoundQuery): Promise<InterfaceList> {
    const limit = 20;
    const state = q.state === 'all' ? null : q.state === 'published';
    const {
      rows: [counts],
    } = await this.db.pool.query(
      'SELECT count(*)::int AS total FROM interface_rounds WHERE ($1::boolean IS NULL OR published=$1)',
      [state],
    );
    const { rows } = await this.db.pool.query<InterfaceRound>(
      `SELECT ${roundFields} WHERE ($1::boolean IS NULL OR r.published=$1)
      ORDER BY r.created_at DESC,r.id LIMIT $2 OFFSET $3`,
      [state, limit, (q.page - 1) * limit],
    );
    return { ...counts, items: rows, limit };
  }

  @Get(':id/details')
  async details(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query<InterfaceRound>(`SELECT ${roundFields} WHERE r.id=$1`, [id]);
    if (!row) throw new NotFoundException();
    return row;
  }

  @Get(':id')
  async preview(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query('SELECT vector,image FROM interface_rounds WHERE id=$1', [id]);
    if (!row) throw new NotFoundException();
    return { image: picture(row) };
  }

  @Post('upload')
  @Throttle({ default: { ttl: 60000, limit: 600 } })
  async upload(@Current() s: Session, @Body() dto: Upload) {
    const data = Buffer.from(dto.data, 'base64');
    if (!data.length || data.length > 8192) throw new BadRequestException();
    await this.db.pool.query(
      `INSERT INTO interface_uploads(owner_id,upload_id,part,piece) VALUES($1,$2,$3,$4)
      ON CONFLICT(owner_id,part) DO UPDATE SET upload_id=excluded.upload_id,piece=excluded.piece`,
      [s.user.id, dto.uploadId, dto.part, data],
    );
    return { ok: true };
  }

  @Post()
  add(@Current() s: Session, @Body() dto: Create) {
    return this.save(s.user.id, dto.id, dto);
  }

  @Patch(':id')
  edit(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: Edit) {
    return this.save(s.user.id, id, dto, dto.revision);
  }

  private save(owner: string, id: string, d: Fields, revision?: number) {
    if (d.note.includes('\0') || d.hint?.includes('\0') || Boolean(d.uploadId) !== Boolean(d.parts))
      throw new BadRequestException();
    return this.db.tx(async (c) => {
      const apply =
        d.generationId &&
        (await lockGeneration(c, owner, d.generationId, 'interfaceHints', {
          gameId: d.gameId,
          roundId: revision ? id : undefined,
        }));
      if (apply && !d.hint?.trim()) throw new BadRequestException('AI_WRONG_TARGET');
      const {
        rows: [game],
      } = await c.query('SELECT visible FROM game_catalog WHERE id=$1 FOR SHARE', [d.gameId]);
      if (!game || (d.published && !game.visible)) throw new BadRequestException('UNKNOWN_GAME');
      const fields = [id, d.gameId, d.note.trim(), d.published];
      if (!revision) {
        const {
          rows: [same],
        } = await c.query(
          'SELECT id FROM interface_rounds WHERE id=$1 AND game_id=$2 AND note=$3 AND published=$4',
          fields,
        );
        if (same && !apply) return same;
        const image = await imageFor(c, owner, d);
        const insert = await c.query(
          `INSERT INTO interface_rounds(id,game_id,note,published,image,hint) VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT DO NOTHING`,
          [...fields, image, d.hint?.trim() ?? ''],
        );
        if (!insert.rowCount) throw new ConflictException('STALE_ROUND');
      } else {
        const image = d.uploadId ? await imageFor(c, owner, d) : null;
        if (d.published && !image) {
          const old = await c.query(
            'SELECT vector FROM interface_rounds WHERE id=$1 AND revision=$2',
            [id, revision],
          );
          if (old.rows[0]?.vector) throw new BadRequestException('IMAGE_REQUIRED');
        }
        const update = await c.query(
          `UPDATE interface_rounds SET game_id=$2,note=$3,published=$4,
          image=coalesce($5::bytea,image),vector=vector AND $5 IS NULL,
          hint=coalesce($7,CASE WHEN game_id=$2 THEN hint ELSE '' END),
          credit=CASE WHEN $5 IS NULL THEN credit END,revision=revision+1 WHERE id=$1 AND revision=$6`,
          [...fields, image, revision, d.hint?.trim() ?? null],
        );
        if (!update.rowCount) throw new ConflictException('STALE_ROUND');
      }
      if (apply) await apply(id);
      return { id };
    });
  }
}

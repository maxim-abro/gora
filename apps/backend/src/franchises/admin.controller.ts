import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Req,
  Headers,
  ParseUUIDPipe,
  BadRequestException,
  NotFoundException,
  ConflictException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsUUID, IsIn, IsInt, Min, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import type { Request } from 'express';
import type { EditorialAction } from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { Chunk, collect, UploadRef, webImage } from './uploads';
import { normalize } from './content';

class Edit {
  @IsUUID('4') id!: string;
  @IsOptional() @IsUUID('4') parentId?: string | null;
  @IsInt() @Min(0) revision!: number;
  @IsIn(['draft', 'publish', 'hide', 'show', 'delete']) action!: EditorialAction;
  @IsOptional() @IsObject() draft?: object;
  @IsOptional() @ValidateNested() @Type(() => UploadRef) upload?: UploadRef;
}
const columns = `id,parent_id AS "parentId",revision,visible,published IS NOT NULL AS published,
   published IS DISTINCT FROM draft AS changed`;

@AccessLevel('admin')
@Controller('admin/franchises')
export class EditorialController {
  constructor(private readonly db: Db) {}
  @Get('entries')
  async entries(@Headers('x-gora-upload-limit') limit: string) {
    const { rows } = await this.db.pool.query(
      `SELECT ${columns},draft-'body' AS draft FROM franchise_entries ORDER BY created_at,id`,
    );
    return { items: rows, direct: limit === '5242880' };
  }
  @Get('entries/:id')
  async entry(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query(`SELECT ${columns},draft FROM franchise_entries WHERE id=$1`, [
      id,
    ]);
    if (!row) throw new NotFoundException();
    return row;
  }
  @Post('chunks')
  @Throttle({ default: { ttl: 60000, limit: 800 } })
  async chunk(@Current() s: Session, @Body() dto: Chunk) {
    const data = Buffer.from(dto.data, 'base64');
    if (!data.length || data.length > 8192) throw new BadRequestException();
    await this.db.pool.query(
      `INSERT INTO franchise_uploads(owner_id,upload_id,part,piece) VALUES($1,$2,$3,$4)
 ON CONFLICT(owner_id,upload_id,part) DO UPDATE SET piece=excluded.piece`,
      [s.user.id, dto.uploadId, dto.part, data],
    );
    return { ok: true };
  }
  @Post('images')
  @Throttle({ default: { ttl: 60000, limit: 40 } })
  async image(@Req() req: Request) {
    if (!req.is('application/octet-stream')) throw new BadRequestException();
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > 5 * 1024 * 1024) throw new PayloadTooLargeException();
      parts.push(part);
    }
    return this.storeImage(Buffer.concat(parts));
  }
  @Post('assemble')
  @Throttle({ default: { ttl: 60000, limit: 40 } })
  async assemble(@Current() s: Session, @Body() dto: UploadRef) {
    return this.storeImage(await this.db.tx((c) => collect(c, s.user.id, dto)));
  }
  private async storeImage(data: Buffer) {
    const image = await webImage(data);
    const {
      rows: [row],
    } = await this.db.pool.query('INSERT INTO franchise_images(image) VALUES($1) RETURNING id', [
      image,
    ]);
    return { id: row.id, src: 'data:image/webp;base64,' + image.toString('base64') };
  }
  @Get('images/:id')
  async preview(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query('SELECT image FROM franchise_images WHERE id=$1', [id]);
    if (!row) throw new NotFoundException();
    return { src: 'data:image/webp;base64,' + row.image.toString('base64') };
  }
  @Post('entries')
  async edit(@Current() s: Session, @Body() dto: Edit) {
    const { id, revision, action, parentId = null } = dto;
    try {
      return await this.db.tx(async (c) => {
        // Lock the parent before its child so a cascading delete and an edit serialize.
        if (
          parentId &&
          !(
            await c.query(
              'SELECT FROM franchise_entries WHERE id=$1 AND parent_id IS NULL FOR KEY SHARE',
              [parentId],
            )
          ).rowCount
        )
          throw new NotFoundException();
        const {
          rows: [row],
        } = await c.query(
          'SELECT parent_id,revision,published IS NOT NULL AS released FROM franchise_entries WHERE id=$1 FOR UPDATE',
          [id],
        );
        if (row ? row.revision !== revision || row.parent_id !== parentId : revision !== 0)
          throw new ConflictException('STALE_ARTICLE');
        if (action === 'delete' || action === 'hide' || action === 'show') {
          if (!row) throw new NotFoundException();
          if (action === 'delete') await c.query('DELETE FROM franchise_entries WHERE id=$1', [id]);
          else {
            if (!row.released) throw new BadRequestException();
            await c.query(
              'UPDATE franchise_entries SET visible=$2,revision=revision+1 WHERE id=$1',
              [id, action === 'show'],
            );
          }
          return { id, revision: revision + 1 };
        }
        let draft: unknown = dto.draft;
        if (dto.upload) {
          if (draft || Array.isArray(dto.upload)) throw new BadRequestException();
          const data = await collect(c, s.user.id, dto.upload);
          if (data.length > 196608) throw new BadRequestException('ARTICLE_TOO_LONG');
          try {
            draft = JSON.parse(data.toString('utf8'));
          } catch {
            throw new BadRequestException();
          }
        }
        const publish = action === 'publish';
        const { value, images } = normalize(draft, !!parentId, publish);
        if (images.size) {
          const result = await c.query(
            'SELECT id FROM franchise_images WHERE id=ANY($1::uuid[]) FOR KEY SHARE',
            [[...images]],
          );
          if (result.rowCount !== images.size) throw new BadRequestException('INVALID_IMAGE');
        }
        if (!row)
          await c.query('INSERT INTO franchise_entries(id,parent_id,draft) VALUES($1,$2,$3)', [
            id,
            parentId,
            value,
          ]);
        await c.query(
          `UPDATE franchise_entries SET draft=$2,revision=$3,visible=visible OR $4,
 published=CASE WHEN $4 THEN $2::jsonb ELSE published END WHERE id=$1`,
          [id, value, revision + 1, publish],
        );
        await c.query('DELETE FROM franchise_media WHERE entry_id=$1 AND (NOT live OR $2)', [
          id,
          publish,
        ]);
        if (images.size)
          await c.query(
            `INSERT INTO franchise_media(entry_id,image_id,live)
 SELECT $1,i,v FROM unnest($2::uuid[]) i CROSS JOIN unnest($3::boolean[]) v`,
            [id, [...images], publish ? [false, true] : [false]],
          );
        return { id, revision: revision + 1 };
      });
    } catch (e) {
      if ((e as { code?: string }).code === '23505')
        throw new ConflictException(
          (e as { constraint?: string }).constraint === 'franchise_live_slug'
            ? 'SLUG_TAKEN'
            : 'STALE_ARTICLE',
        );
      throw e;
    }
  }
}

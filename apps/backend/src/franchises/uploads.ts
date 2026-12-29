import { BadRequestException } from '@nestjs/common';
import { IsUUID, IsInt, Min, Max, IsBase64, MaxLength } from 'class-validator';
import type { PoolClient } from 'pg';
import sharp from 'sharp';

export class UploadRef {
  @IsUUID('4') uploadId!: string;
  @IsInt() @Min(1) @Max(64) parts!: number;
}
export class Chunk {
  @IsUUID('4') uploadId!: string;
  @IsInt() @Min(0) @Max(63) part!: number;
  @IsBase64() @MaxLength(10924) data!: string;
}
export async function collect(c: PoolClient, user: string, upload: UploadRef) {
  const { rows } = await c.query<{ part: number; piece: Buffer }>(
    'DELETE FROM franchise_uploads WHERE owner_id=$1 AND upload_id=$2 RETURNING part,piece',
    [user, upload.uploadId],
  );
  rows.sort((a, b) => a.part - b.part);
  if (rows.length !== upload.parts || rows.some((row, n) => n !== row.part))
    throw new BadRequestException('INCOMPLETE_UPLOAD');
  return Buffer.concat(rows.map((row) => row.piece));
}
export async function webImage(data: Buffer) {
  try {
    const bitmap = sharp(data, { limitInputPixels: 24000000, failOn: 'warning' });
    const meta = await bitmap.metadata();
    if (!['png', 'jpeg', 'webp'].includes(meta.format) || (meta.pages ?? 1) > 1) throw new Error();
    return await bitmap
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    throw new BadRequestException('INVALID_IMAGE');
  }
}

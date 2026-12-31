import { BadRequestException, Body, Controller, Get, Post, Query, HttpCode } from '@nestjs/common';
import { IsBoolean, IsInt, Min, IsObject } from 'class-validator';
import type { Controls, DatabaseTable } from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { Availability } from './availability';
import { operations, economy } from './reports';

class Settings implements Controls {
  @IsInt() @Min(0) revision!: number;
  @IsBoolean() maintenance!: boolean;
  @IsObject() flags!: Controls['flags'];
}
function period(value: string) {
  if (!['1', '7', '30'].includes(value)) throw new BadRequestException();
  return Number(value);
}
@Controller()
@AccessLevel('admin')
export class OperationsController {
  constructor(
    private readonly availability: Availability,
    private readonly db: Db,
  ) {}
  @AccessLevel('public')
  @Get('availability')
  async status() {
    const { revision, maintenance, flags } = await this.availability.read();
    return { revision, maintenance, flags };
  }
  @Get('admin/controls')
  controls() {
    return this.availability.read(true);
  }
  @Post('admin/controls')
  @HttpCode(200)
  save(@Body() dto: Settings, @Current() session: Session) {
    return this.availability.save(dto, session.user.id);
  }
  @Get('admin/operations')
  operations(@Query('days') days = '1') {
    return operations(this.db.pool, period(days));
  }
  @Get('admin/operations/tables')
  async tables() {
    const { rows } = await this.db.pool.query<DatabaseTable>(
      `SELECT entity,table_name AS name,purpose,total_bytes::float8 AS bytes,
              estimated_rows::float8 AS "estimatedRows"
       FROM gora_table_catalog ORDER BY entity,table_name`,
    );
    return rows;
  }
  @Get('admin/economy')
  economy(@Query('days') days = '7') {
    return economy(this.db.pool, period(days));
  }
}

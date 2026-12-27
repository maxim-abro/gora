import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type { AdminTask, AdminTaskList } from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';

class TaskQuery {
  @IsIn(['open', 'closed', 'all']) state: 'open' | 'closed' | 'all' = 'open';
  @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
class TaskFields {
  @IsString() @Length(1, 160) title!: string;
  @IsString() @MaxLength(1500) notes!: string;
}
class NewTask extends TaskFields {
  @IsUUID('4') id!: string;
}
class EditTask extends TaskFields {
  @IsBoolean() closed!: boolean;
  @IsInt() @Min(1) @Max(2147483646) revision!: number;
}

const fields =
  'id,title,notes,revision,created_at AS "createdAt",closed_at AS "closedAt",closed_at IS NOT NULL AS closed';
function values(owner: string, data: TaskFields) {
  if (!data.title.trim() || data.title.includes('\0') || data.notes.includes('\0'))
    throw new BadRequestException();
  return [owner, data.title.trim(), data.notes.trim()];
}

@Controller('admin/tasks')
@AccessLevel('admin')
export class TasksController {
  constructor(private readonly db: Db) {}

  @Get()
  async list(@Current() s: Session, @Query() q: TaskQuery): Promise<AdminTaskList> {
    const limit = 20;
    const owner = s.user.id;
    const {
      rows: [counts],
    } = await this.db.pool.query(
      `SELECT count(*) FILTER(WHERE closed_at IS NULL)::int AS open,
      count(closed_at)::int AS closed FROM admin_tasks WHERE owner_id=$1`,
      [owner],
    );
    const { rows } = await this.db.pool.query<AdminTask>(
      `SELECT ${fields} FROM admin_tasks
      WHERE owner_id=$1 AND ($2::boolean IS NULL OR (closed_at IS NOT NULL)=$2)
      ORDER BY closed_at IS NOT NULL, coalesce(closed_at,created_at) DESC, id LIMIT $3 OFFSET $4`,
      [owner, q.state === 'all' ? null : q.state === 'closed', limit, (q.page - 1) * limit],
    );
    return { ...counts, items: rows, limit };
  }

  @Post()
  async add(@Current() s: Session, @Body() data: NewTask) {
    const params = [...values(s.user.id, data), data.id];
    const {
      rows: [task],
    } = await this.db.pool.query<AdminTask>(
      `INSERT INTO admin_tasks(owner_id,title,notes,id) VALUES ($1,$2,$3,$4)
      ON CONFLICT(id) DO NOTHING RETURNING ${fields}`,
      params,
    );
    if (task) return task;
    const {
      rows: [same],
    } = await this.db.pool.query<AdminTask>(
      `SELECT ${fields} FROM admin_tasks WHERE owner_id=$1 AND title=$2 AND notes=$3 AND id=$4`,
      params,
    );
    if (!same) throw new ConflictException();
    return same;
  }

  @Patch(':id')
  async save(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: EditTask,
  ) {
    const owner = s.user.id;
    const {
      rows: [task],
    } = await this.db.pool.query<AdminTask>(
      `UPDATE admin_tasks SET title=$2,notes=$3,
      closed_at=CASE WHEN $4 THEN coalesce(closed_at,now()) END,revision=revision+1
      WHERE id=$5 AND owner_id=$1 AND revision=$6 RETURNING ${fields}`,
      [...values(owner, data), data.closed, id, data.revision],
    );
    if (task) return task;
    if (
      (
        await this.db.pool.query('SELECT 1 FROM admin_tasks WHERE id=$1 AND owner_id=$2', [
          id,
          owner,
        ])
      ).rowCount
    )
      throw new ConflictException('STALE_TASK');
    throw new NotFoundException();
  }
}

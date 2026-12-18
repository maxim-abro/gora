import {
  Controller,
  Get,
  Patch,
  ForbiddenException,
  NotFoundException,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { AccessLevel, Current } from './access';
import { Session } from './auth.service';
import { Db } from './db';
import { RoleDto, PageDto } from './dto';
import { profile, User } from './security';

const columns = 'id,email,role,verified_at,temporary_until';
@AccessLevel('admin')
@Controller('admin/users')
export class AdminController {
  constructor(private readonly db: Db) {}
  @Get()
  async users(@Query() page: PageDto) {
    const rows = await this.db.pool.query<User>(
      'SELECT ' + columns + ' FROM users ORDER BY created_at DESC,id LIMIT $1 OFFSET $2',
      [page.limit, page.offset],
    );
    return { items: rows.rows.map(profile), limit: page.limit, offset: page.offset };
  }
  @Patch(':id/role')
  async updateRole(
    @Current() s: Session,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: RoleDto,
  ) {
    if (id.toLowerCase() === s.user.id) throw new ForbiddenException('CANNOT_CHANGE_OWN_ROLE');
    return this.db.tx(async (c) => {
      // Lock both accounts in a stable order, then revalidate the actor after waiting.
      const users = (
        await c.query<User>(
          'SELECT ' + columns + ' FROM users WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE',
          [[id, s.user.id]],
        )
      ).rows;
      const actor = users.find((u) => u.id === s.user.id),
        target = users.find((u) => u.id !== s.user.id);
      if (
        actor?.role !== 'admin' ||
        actor.temporary_until ||
        !(
          await c.query(
            'SELECT 1 FROM sessions WHERE digest=$1 AND user_id=$2 AND expires_at>now()',
            [s.key, s.user.id],
          )
        ).rowCount
      )
        throw new ForbiddenException();
      if (!target) throw new NotFoundException();
      if (!target.verified_at) throw new BadRequestException('UNVERIFIED_USER');
      if (target.role !== dto.role) {
        await c.query('UPDATE users SET role=$2 WHERE id=$1', [id, dto.role]);
        await c.query('DELETE FROM sessions WHERE user_id=$1', [id]);
        await c.query('DELETE FROM email_tokens WHERE user_id=$1', [id]);
        await c.query(
          'INSERT INTO role_changes(actor_id,user_id,old_role,new_role) VALUES ($1,$2,$3,$4)',
          [actor.id, id, target.role, dto.role],
        );
      }
      return profile({ ...target, role: dto.role });
    });
  }
}

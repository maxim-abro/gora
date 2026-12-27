import {
  Controller,
  Get,
  Patch,
  Post,
  HttpCode,
  ForbiddenException,
  NotFoundException,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
  BadRequestException,
} from '@nestjs/common';
import type { AdminEdition } from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import type { PoolClient } from 'pg';
import { ResetProgressDto, resetProgress } from './admin-reset';
import { lockAccountGames } from '../games/game-player';
import { EditProgressDto, editProgress, inspectProgress } from './admin-progress';
import {
  adminInventory,
  GrantItemDto,
  RemoveItemDto,
  InventoryRevisionDto,
  type InventoryAction,
} from './admin-inventory';
import { HistoryDto, userHistory } from './user-history';
import { lockProgress } from '../progress/milestones';
import { RoleDto, PageDto, BlockDto } from '../auth/dto';
import { profile, User, Role } from '../auth/security';

interface Row extends User {
  created_at: Date;
  sessions: number;
}
type Change = { action: 'role'; role: Role } | { action: 'block' | 'unblock' | 'revoke' };
const columns =
  'id,public_id,avatar_seed,email,nickname,nickname_change_available_at,role,verified_at,temporary_until,blocked_at,created_at';
const adminProfile = (u: Row) => ({
  ...profile(u),
  createdAt: u.created_at,
  blocked: !!u.blocked_at,
  sessions: u.sessions,
});

@AccessLevel('admin')
@Controller('admin/users')
export class AdminController {
  constructor(private readonly db: Db) {}
  @Get()
  users(@Query() page: PageDto) {
    return this.list(page);
  }
  // Keep email searches out of URLs and proxy access logs.
  @Post('search')
  @HttpCode(200)
  search(@Body() page: PageDto) {
    return this.list(page);
  }

  // Use one snapshot for the counters, the free list and the current owners.
  // An old gap is out of circulation, but its original cause may be unknown.
  @Get('editions')
  async editions() {
    const { rows } = await this.db.pool.query<AdminEdition>(
      `SELECT e.theme,e.slot,jsonb_agg(jsonb_build_object(
        'serial',n.serial,
        'state',CASE WHEN i.owner_id IS NOT NULL THEN 'owned'
                     WHEN r.serial IS NOT NULL THEN 'returned'
                     WHEN n.serial>e.issued THEN 'available'
                     ELSE 'burned' END,
        'owner',CASE WHEN i.owner_id IS NOT NULL THEN jsonb_build_object(
          'publicId',u.public_id,'nickname',nullif(u.nickname,'')) END
      ) ORDER BY n.serial) AS copies
      FROM legendary_editions e
      CROSS JOIN LATERAL generate_series(1,e.capacity) AS n(serial)
      LEFT JOIN cosmetic_items i ON i.serial IS NOT NULL AND (i.theme,i.slot,i.serial)=(e.theme,e.slot,n.serial)
      LEFT JOIN users u ON u.id=i.owner_id
      LEFT JOIN legendary_returns r ON (r.theme,r.slot,r.serial)=(e.theme,e.slot,n.serial)
      GROUP BY e.theme,e.slot ORDER BY e.theme,e.slot`,
    );
    return rows;
  }

  @Post('history')
  @HttpCode(200)
  history(@Body() filter: HistoryDto) {
    return userHistory(this.db.pool, filter);
  }

  private async list(page: PageDto) {
    const params = [
      page.search?.trim().toLowerCase() || '',
      page.role ?? null,
      page.status ?? null,
    ];
    const where = `WHERE (strpos(email,$1)>0 OR strpos(lower(nickname COLLATE "pg_unicode_fast"),$1)>0) AND ($2::text IS NULL OR role=$2)
   AND ($3::text IS NULL OR CASE WHEN blocked_at IS NOT NULL THEN 'blocked'
        WHEN verified_at IS NULL THEN 'pending' ELSE 'active' END=$3)`;
    const counts = await this.db.pool.query(
      'SELECT count(*)::int AS total FROM users ' + where,
      params,
    );
    const rows = await this.db.pool.query<Row>(
      `SELECT ${columns},
   (SELECT count(*)::int FROM sessions s WHERE s.user_id=u.id AND s.expires_at>now()) AS sessions
   FROM users u ${where} ORDER BY created_at DESC,id LIMIT $4 OFFSET $5`,
      [...params, page.limit, page.offset],
    );
    return {
      items: rows.rows.map(adminProfile),
      total: counts.rows[0].total,
      limit: page.limit,
      offset: page.offset,
    };
  }
  @Patch(':id/role')
  updateRole(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: RoleDto) {
    return this.modify(s, id, { action: 'role', role: dto.role });
  }
  @Patch(':id/block')
  block(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: BlockDto) {
    return this.modify(s, id, { action: dto.blocked ? 'block' : 'unblock' });
  }
  @Post(':id/revoke')
  @HttpCode(200)
  revoke(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    return this.modify(s, id, { action: 'revoke' });
  }

  @Get(':id/progress')
  getProgress(@Param('id', ParseUUIDPipe) id: string) {
    return this.db.tx(async (c) => {
      const userId = id.toLowerCase();
      await lockProgress(c, userId);
      return (await inspectProgress(c, userId)).view;
    });
  }

  @Patch(':id/progress')
  changeProgress(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EditProgressDto,
  ) {
    return this.db.tx(async (c) => {
      await lockProgress(c, id.toLowerCase());
      const { actor, target } = await this.lockUsers(c, s, id);
      return editProgress(c, actor.id, target.id, dto);
    });
  }

  @Get(':id/reset')
  previewReset(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    return this.withReset(s, id);
  }

  @Post(':id/reset')
  @HttpCode(200)
  applyReset(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: ResetProgressDto,
  ) {
    return this.withReset(s, id, data);
  }

  private withReset(s: Session, id: string, edit?: ResetProgressDto) {
    return this.db.tx(async (c) => {
      await lockAccountGames(c, id.toLowerCase());
      await lockProgress(c, id.toLowerCase());
      const { actor, target } = await this.lockUsers(c, s, id);
      return resetProgress(c, actor.id, target.id, target.email, edit);
    });
  }

  @Get(':id/inventory')
  getInventory(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    return this.withInventory(s, id);
  }

  @Post(':id/inventory/grant')
  @HttpCode(200)
  grantItem(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: GrantItemDto,
  ) {
    return this.withInventory(s, id, { action: 'grant', data });
  }

  @Post(':id/inventory/remove')
  @HttpCode(200)
  removeItem(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: RemoveItemDto,
  ) {
    return this.withInventory(s, id, { action: 'remove', data });
  }

  @Post(':id/inventory/clear')
  @HttpCode(200)
  clearInventory(
    @Current() s: Session,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: InventoryRevisionDto,
  ) {
    return this.withInventory(s, id, { action: 'clear', data });
  }

  private withInventory(s: Session, id: string, edit?: InventoryAction) {
    return this.db.tx(async (c) => {
      await lockProgress(c, id.toLowerCase());
      const { actor, target } = await this.lockUsers(c, s, id);
      return adminInventory(c, actor.id, target.id, edit);
    });
  }

  private async lockUsers(c: PoolClient, s: Session, id: string) {
    // Serialize competing updates and check the actor again after acquiring locks.
    const users = (
      await c.query<Row>(
        'SELECT ' + columns + ' FROM users WHERE id=ANY($1::uuid[]) ORDER BY id FOR NO KEY UPDATE',
        [[id, s.user.id]],
      )
    ).rows;
    const actor = users.find((u) => u.id === s.user.id),
      target = users.find((u) => u.id === id.toLowerCase());
    if (
      actor?.role !== 'admin' ||
      actor.temporary_until ||
      actor.blocked_at ||
      !(
        await c.query(
          'SELECT 1 FROM sessions WHERE digest=$1 AND user_id=$2 AND expires_at>now()',
          [s.key, actor.id],
        )
      ).rowCount
    )
      throw new ForbiddenException();
    if (!target) throw new NotFoundException();
    if (!target.verified_at) throw new BadRequestException('UNVERIFIED_USER');
    return { actor, target };
  }

  private async modify(s: Session, id: string, change: Change) {
    if (id.toLowerCase() === s.user.id) throw new ForbiddenException('CANNOT_CHANGE_SELF');
    return this.db.tx(async (c) => {
      const { actor, target } = await this.lockUsers(c, s, id);
      if (change.action === 'role') {
        if (target.blocked_at) throw new BadRequestException('ACCOUNT_BLOCKED');
        if (target.role === change.role) return profile(target);
        await c.query('UPDATE users SET role=$2 WHERE id=$1', [id, change.role]);
        await c.query(
          'INSERT INTO role_changes(actor_id,user_id,old_role,new_role) VALUES ($1,$2,$3,$4)',
          [actor.id, id, target.role, change.role],
        );
        target.role = change.role;
      } else {
        if (change.action !== 'revoke') {
          const block = change.action === 'block';
          if (block === !!target.blocked_at) return profile(target);
          await c.query(
            'UPDATE users SET blocked_at=CASE WHEN $2 THEN now() ELSE NULL END WHERE id=$1',
            [id, block],
          );
        }
        await c.query('INSERT INTO access_changes(actor_id,user_id,action) VALUES ($1,$2,$3)', [
          actor.id,
          id,
          change.action,
        ]);
      }
      await c.query('DELETE FROM sessions WHERE user_id=$1', [id]);
      await c.query('DELETE FROM email_tokens WHERE user_id=$1', [id]);
      return profile(target);
    });
  }
}

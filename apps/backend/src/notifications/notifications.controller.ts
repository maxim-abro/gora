import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { IsArray, ArrayMinSize, ArrayMaxSize, Matches } from 'class-validator';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { markRead } from './notifications';

class ReadNotificationsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @Matches(/^[a-z0-9_-]{1,64}$/, { each: true })
  ids!: string[];
}

@Controller('progress')
@AccessLevel('account')
export class NotificationsController {
  constructor(private readonly db: Db) {}

  // Kept for older clients during the transition to WebSocket.
  @Get('notifications/unread')
  async unread(@Current() session: Session) {
    const { rows } = await this.db.pool.query<{ id: string }>(
      `SELECT achievement_id AS id FROM achievement_notifications
       WHERE user_id=$1 AND read_at IS NULL AND achievement_id <> 'avatar'
       UNION ALL
       SELECT e.id FROM account_events e JOIN users u ON u.id=e.user_id
       WHERE e.user_id=$1 AND e.read_at IS NULL AND (e.kind <> 'suggested' OR u.role='admin')`,
      [session.user.id],
    );
    return { ids: rows.map((row) => row.id) };
  }

  @Post('notifications/read')
  @HttpCode(200)
  async markRead(@Current() session: Session, @Body() dto: ReadNotificationsDto) {
    // Only acknowledge the items actually shown, never a later concurrent unlock.
    await this.db.tx((client) => markRead(client, session.user.id, dto.ids));
    return { ok: true };
  }
}

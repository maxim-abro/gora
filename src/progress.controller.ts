import { Body, Controller, Get, HttpCode, NotFoundException, Param, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  isUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { AccessLevel, Current } from './access';
import type { Session } from './auth.service';
import { Db } from './db';
import { inbox, markRead, recordMilestones } from './notifications';
import { accuracy, heroes } from './progress';
import { leaderboard, playerStats, publicPlayer } from './player-stats';

class ReadNotificationsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @Matches(/^[a-z0-9_-]{1,64}$/, { each: true })
  ids!: string[];
}

class QuizDto {
  @IsIn(['raid', 'cinema']) mode!: 'raid' | 'cinema';
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(2, { each: true })
  answers!: number[];
}
class MixDto {
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(255, { each: true })
  mix!: number[];
}
class HeroDto extends MixDto {
  @IsIn(Object.keys(heroes)) hero!: keyof typeof heroes;
}
class ColorDto extends MixDto {
  @IsArray()
  @ArrayMinSize(3)
  @ArrayMaxSize(3)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(255, { each: true })
  goal!: number[];
}

@AccessLevel('account')
@Controller('progress')
export class ProgressController {
  constructor(private readonly db: Db) {}

  @Get()
  get(@Current() session: Session) {
    return this.summary(session.user.id);
  }

  @Post('quiz')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 20 } })
  quiz(@Current() session: Session, @Body() dto: QuizDto) {
    const score =
      dto.mode === 'cinema' ? [1, 0, 2].filter((answer, i) => answer === dto.answers[i]).length : 0;
    return this.save(session.user.id, dto.mode, dto.mode, score);
  }

  @Post('hero')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  hero(@Current() session: Session, @Body() dto: HeroDto) {
    return this.save(session.user.id, 'hero', dto.hero, accuracy(heroes[dto.hero], dto.mix));
  }

  @Post('color')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  color(@Current() session: Session, @Body() dto: ColorDto) {
    return this.save(session.user.id, 'color', dto.goal.join(','), accuracy(dto.goal, dto.mix));
  }

  private async save(
    userId: string,
    activity: 'cinema' | 'raid' | 'hero' | 'color',
    item: string,
    score: number,
  ) {
    // One daily credit for a given item. Better retries can still unlock skill badges.
    return this.summary(userId, { activity, item, score });
  }

  private async summary(
    userId: string,
    result?: { activity: string; item: string; score: number },
  ) {
    return this.db.tx(async (client) => {
      if (result)
        await client.query(
          `INSERT INTO activity_results(user_id,activity,item,best) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id,played_on,activity,item) DO UPDATE SET best=excluded.best
       WHERE activity_results.best < excluded.best`,
          [userId, result.activity, result.item, result.score],
        );
      const summary = await recordMilestones(client, userId);
      if (!summary) throw new NotFoundException();
      return { ...summary, notifications: await inbox(client, userId, summary) };
    });
  }

  // Kept for older clients during the transition to WebSocket.
  @Get('notifications/unread')
  async unread(@Current() session: Session) {
    const { rows } = await this.db.pool.query<{ id: string }>(
      `SELECT achievement_id AS id FROM achievement_notifications WHERE user_id=$1 AND read_at IS NULL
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

  @Get('leaderboard')
  @AccessLevel('public')
  async top() {
    return leaderboard(await playerStats(this.db.pool, 'all'));
  }

  @Get('players/:publicId')
  @AccessLevel('public')
  async player(@Param('publicId') publicId: string) {
    if (!isUUID(publicId, '4')) throw new NotFoundException();
    const [row] = await playerStats(this.db.pool, { publicId });
    if (!row) throw new NotFoundException();
    return publicPlayer(row);
  }
}

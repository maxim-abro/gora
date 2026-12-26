import type { AscentCompletion, DuelCompletion, ExpeditionCompletion } from '@gora/shared';
import { cleared } from '@gora/shared/expedition.mjs';
import { dayNumber, jump, route, start } from '@gora/shared/ascent.mjs';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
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
import { accountWallet } from './wallet';
import { inbox, lockProgress, markRead, recordMilestones } from './notifications';
import { accuracy, heroes } from './progress';
import { leaderboard, playerStats, publicPlayer } from './player-stats';

class ReadNotificationsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @Matches(/^[a-z0-9_-]{1,64}$/, { each: true })
  ids!: string[];
}

class AvatarDto {
  @IsIn(['download']) action!: 'download';
}
class RegenerateAvatarDto {
  @Matches(/^[0-9a-f]{32}$/) seed!: string;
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
// Edition 1: power-of-two brackets and the full pool for each category.
const duelSizes: Record<DuelCompletion['category'], number[]> = {
  all: [4, 8, 16, 32, 64, 128, 250],
  movies: [4, 8, 16, 32, 64, 128, 235],
  cartoons: [4, 8, 15],
};
class DuelDto implements DuelCompletion {
  @IsIn(Object.keys(duelSizes)) category!: DuelCompletion['category'];
  @IsInt() size!: number;
  @IsInt() @Min(0) @Max(0xffffffff) seed!: number;
  @Matches(/^[01]{3,249}$/) picks!: string;
}
class ExpeditionDto implements ExpeditionCompletion {
  @IsInt() day!: number;
  @IsIn(['lava', 'hook']) mode!: ExpeditionCompletion['mode'];
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2400)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(261121, { each: true })
  frames!: number[];
}
class AscentDto implements AscentCompletion {
  @IsInt() day!: number;
  @IsArray()
  @ArrayMinSize(10)
  @ArrayMaxSize(1024)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(14099, { each: true })
  jumps!: number[];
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

  // Old tabs still report PNG exports. Return normal progress without recording a download.
  @Post('avatar')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  avatar(@Current() session: Session, @Body() _body: AvatarDto) {
    return this.get(session);
  }

  @Post('avatar/regenerate')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 15 } })
  regenerate(@Current() session: Session, @Body() dto: RegenerateAvatarDto) {
    if (session.user.temporary_until) throw new ForbiddenException('PASSWORD_CHANGE_REQUIRED');
    return this.summary(session.user.id, { seed: dto.seed, sessionKey: session.key });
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

  @Post('duel')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  duel(@Current() session: Session, @Body() dto: DuelDto) {
    const { category, size, seed, picks } = dto;
    if (!duelSizes[category].includes(size) || picks.length !== size - 1)
      throw new BadRequestException('INVALID_DUEL');
    // A knockout tournament needs exactly one elimination per entrant except the winner.
    // Keep the draw identity, not the player's preferences or the share link.
    return this.summary(session.user.id, {
      activity: 'duel',
      item: [category, size, seed].join(':'),
      score: size,
    });
  }

  @Post('expedition')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 12 } })
  expedition(@Current() session: Session, @Body() dto: ExpeditionDto) {
    const today = dayNumber();
    if (dto.day !== today && dto.day !== today - 1) throw new BadRequestException('INVALID_ROUTE');
    if (!cleared(dto.mode, dto.day, dto.frames)) throw new BadRequestException('CAMP_NOT_REACHED');
    return this.summary(session.user.id, { routeDay: dto.day, mode: dto.mode });
  }

  @Post('ascent')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 12 } })
  ascent(@Current() session: Session, @Body() dto: AscentDto) {
    // Let an active run finish across midnight without crediting the next day.
    const today = dayNumber();
    if (dto.day !== today && dto.day !== today - 1) throw new BadRequestException('INVALID_ROUTE');
    const ledge = route(dto.day);
    let at = start;
    for (const input of dto.jumps) {
      at = jump(ledge, at, input).to;
      if (at.level === 10) return this.summary(session.user.id, { routeDay: dto.day });
    }
    throw new BadRequestException('CAMP_NOT_REACHED');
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
    result?:
      | { activity: string; item: string; score: number }
      | { routeDay: number; mode?: ExpeditionCompletion['mode'] }
      | { seed: string; sessionKey: Buffer },
  ) {
    return this.db.tx(async (client) => {
      if (result && 'routeDay' in result) {
        await lockProgress(client, userId);
        if (result.mode) {
          await client.query(
            'INSERT INTO ascent_trials(user_id,mode,route_day) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
            [userId, result.mode, result.routeDay],
          );
        } else {
          await client.query(
            'INSERT INTO ascent_summits(user_id, route_day) VALUES ($1,$2) ON CONFLICT DO NOTHING',
            [userId, result.routeDay],
          );
        }
      } else if (result && 'activity' in result) {
        await lockProgress(client, userId);
        const conflict =
          result.activity === 'duel'
            ? 'ON CONFLICT DO NOTHING'
            : `ON CONFLICT (user_id,played_on,activity,item) DO UPDATE SET best=excluded.best
             WHERE activity_results.best < excluded.best`;
        await client.query(
          `INSERT INTO activity_results(user_id,activity,item,best) VALUES ($1,$2,$3,$4)
           ${conflict}`,
          [userId, result.activity, result.item, result.score],
        );
      }
      const summary = await recordMilestones(client, userId);
      if (!summary) throw new NotFoundException();
      const wallet = await accountWallet(
        client,
        userId,
        summary,
        result && 'seed' in result ? result : undefined,
      );
      return { ...summary, wallet, notifications: await inbox(client, userId, summary) };
    });
  }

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
    if (!row?.profile) throw new NotFoundException();
    return publicPlayer(row);
  }
}

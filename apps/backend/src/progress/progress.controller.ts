import type { AscentCompletion, DuelCompletion, HeroResult } from '@gora/shared';
import { checkpoint, ExpeditionDto } from '../games/ascent/expedition';
import { dayNumber, jump, route, start } from '@gora/shared/ascent.mjs';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { inbox } from '../notifications/notifications';
import { accountWallet } from './wallet';
import { lockProgress, recordMilestones, readProgress } from './milestones';
import { accuracy, heroes } from './progress';

class FirstReleaseDto {
  @IsIn(['0.1.1']) version!: '0.1.1';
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
function checkHero(dto: HeroDto) {
  const { goal, original } = heroes[dto.hero];
  const score = accuracy(goal, dto.mix);
  const heroResult: HeroResult = { accuracy: score / 10, original };
  return { score, heroResult };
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
  async get(@Current() session: Session) {
    const userId = session.user.id;
    const snapshot = await this.db.tx(async (client) => {
      await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const summary = await readProgress(client, userId);
      if (!summary) return;
      return {
        ...summary,
        wallet: await accountWallet(client, userId, summary),
        notifications: await inbox(client, userId, summary),
      };
    });
    return snapshot ?? this.summary(userId);
  }

  @Post('first-release')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  markFirstRelease(@Current() session: Session, @Body() dto: FirstReleaseDto) {
    return this.summary(session.user.id, { firstRelease: dto.version });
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
  async hero(@Current() session: Session, @Body() dto: HeroDto) {
    const { score, heroResult } = checkHero(dto);
    const progress = await this.save(session.user.id, 'hero', dto.hero, score);
    return { ...progress, heroResult };
  }

  @Post('hero/guest')
  @AccessLevel('public')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  guestHero(@Body() dto: HeroDto) {
    return checkHero(dto).heroResult;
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
  @Throttle({ default: { ttl: 60000, limit: 36 } })
  expedition(@Current() session: Session, @Body() dto: ExpeditionDto) {
    return this.summary(session.user.id, { expedition: dto });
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
      | { firstRelease: '0.1.1' }
      | { routeDay: number }
      | { expedition: ExpeditionDto }
      | { seed: string; sessionKey: Buffer },
  ) {
    return this.db.tx(async (client) => {
      const trail =
        result && 'expedition' in result
          ? await checkpoint(client, userId, result.expedition)
          : undefined;
      if (result && 'firstRelease' in result) {
        await lockProgress(client, userId);
        // As with the first craft, the unique notification is the durable unlock.
        await client.query(
          `INSERT INTO achievement_notifications(user_id,achievement_id) VALUES($1,'origins')
           ON CONFLICT (user_id,achievement_id) DO UPDATE SET manual=false
           WHERE achievement_notifications.manual`,
          [userId],
        );
      } else if (result && 'routeDay' in result) {
        await lockProgress(client, userId);
        await client.query(
          'INSERT INTO ascent_summits(user_id, route_day) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [userId, result.routeDay],
        );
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
      return {
        ...summary,
        wallet,
        ...(trail && { trail }),
        notifications: await inbox(client, userId, summary),
      };
    });
  }
}

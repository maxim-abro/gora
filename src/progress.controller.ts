import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, Max, Min } from 'class-validator';
import { AccessLevel, Current } from './access';
import type { Session } from './auth.service';
import { Db } from './db';
import { accuracy, colorLimit, heroes, progress, type Stats } from './progress';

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
    await this.db.pool.query(
      `INSERT INTO activity_results(user_id,activity,item,best) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id,played_on,activity,item) DO UPDATE SET best=excluded.best
       WHERE activity_results.best < excluded.best`,
      [userId, activity, item, score],
    );
    return this.summary(userId);
  }

  private async summary(userId: string) {
    // A single snapshot keeps the level, sources and achievements consistent.
    const { rows } = await this.db.pool.query<Stats>(
      `WITH rounds AS (
          SELECT played_on,activity,item,best FROM activity_results WHERE user_id=$1
        )
        SELECT
          (SELECT count(*)::int FROM choice_votes WHERE user_id=$1) AS votes,
          (SELECT count(*)::int FROM choice_questions WHERE author_id=$1
             AND reviewed_at IS NOT NULL AND status IN ('published','deleted')) AS published,
          race.*, memory.*,
          (SELECT count(*)::int FROM rounds WHERE activity IN ('raid','cinema')) AS quizzes,
          (SELECT count(DISTINCT activity)::int FROM rounds WHERE activity IN ('raid','cinema')) AS tests,
          EXISTS(SELECT FROM rounds WHERE activity='cinema' AND best=3)::int AS perfect,
          EXISTS(SELECT FROM rounds WHERE activity='raid')::int AS raids,
          (SELECT count(*)::int FROM rounds WHERE activity='hero') AS portraits,
          (SELECT count(DISTINCT item)::int FROM rounds WHERE activity='hero') AS heroes,
          EXISTS(SELECT FROM rounds WHERE activity='hero' AND best>=900)::int AS accurate,
          (SELECT coalesce(sum(credits),0)::int FROM (
             SELECT least(count(*),$2::int) AS credits FROM rounds WHERE activity='color' GROUP BY played_on
          ) daily) AS colors,
          EXISTS(SELECT FROM rounds WHERE activity='color' AND best>=950)::int AS precise
        FROM (
          SELECT count(*)::int AS starts, coalesce(min(ms)<=250,false)::int AS fast
          FROM reaction_players p JOIN reaction_results r ON p.id=r.player_id WHERE p.user_id=$1
        ) race CROSS JOIN (
          SELECT count(*)::int AS wins, coalesce(min(moves)<=14,false)::int AS efficient
          FROM memory_players p JOIN memory_results r ON p.id=r.player_id WHERE p.user_id=$1
        ) memory`,
      [userId, colorLimit],
    );
    return progress(rows[0]);
  }
}

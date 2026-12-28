import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { IsBoolean, IsInt, IsUUID, Max, Min, ValidateIf } from 'class-validator';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import type { InterfaceQuestion, InterfaceResult } from '@gora/shared';
import { AccessLevel } from '../../auth/access';
import { AuthService } from '../../auth/auth.service';
import { gamePlayer, resolvePlayer } from '../game-player';
import { Db } from '../../database/db';
import { interfaceXp } from '../../progress/progress';
import { recordMilestones } from '../../progress/milestones';

class PlayerDto {
  @IsUUID('4') browserId!: string;
}
class NextDto extends PlayerDto {
  @IsBoolean() restart = false;
}
class AttemptDto extends PlayerDto {
  @IsUUID('4') attemptId!: string;
}
class AnswerDto extends AttemptDto {
  @ValidateIf((_, v) => v !== null) @IsInt() @Min(1) @Max(2147483647) gameId!: number | null;
}

export function picture(row: { vector: boolean; image: Buffer }) {
  return (
    'data:image/' + (row.vector ? 'svg+xml' : 'webp') + ';base64,' + row.image.toString('base64')
  );
}

const active =
  'FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id WHERE r.published AND g.visible';

@Controller('interface')
@AccessLevel('public')
export class InterfaceController {
  constructor(
    private readonly db: Db,
    private readonly auth: AuthService,
  ) {}

  @Post('next')
  @HttpCode(200)
  async next(
    @Body() dto: NextDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<InterfaceQuestion> {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'interface', player, true);
      const {
        rows: [p],
      } = await c.query('SELECT * FROM interface_players WHERE id=$1', [id]);
      const pick = async (seen: string[]) =>
        (
          await c.query(
            `SELECT r.id,r.revision,r.vector,r.image,
         EXISTS(SELECT 1 FROM interface_answers a WHERE a.user_id=$3 AND a.round_id=r.id) AS replay
         ${active} AND NOT(r.id=ANY($1::uuid[]))
         ORDER BY (r.id=$2) DESC NULLS LAST,random() LIMIT 1`,
            [seen, p.current_id, player.userId],
          )
        ).rows[0];
      let row = await pick(p.seen);
      if (!row) {
        if (!p.seen.length || !(await c.query('SELECT 1 ' + active + ' LIMIT 1')).rowCount)
          return { state: 'empty', played: 0, correct: 0 };
        if (!dto.restart) return { state: 'finished', played: p.seen.length, correct: p.correct };
        row = await pick([]);
        if (!row) return { state: 'empty', played: 0, correct: 0 };
        p.seen = [];
        p.correct = 0;
      }
      let attemptId = p.attempt_id;
      if (row.id !== p.current_id || row.revision !== p.current_revision) {
        attemptId = randomUUID();
        await c.query(
          `UPDATE interface_players SET current_id=$2,current_revision=$3,attempt_id=$4,
          seen=$5,correct=$6 WHERE id=$1`,
          [id, row.id, row.revision, attemptId, p.seen, p.correct],
        );
      }
      return {
        state: 'play',
        attemptId,
        image: picture(row),
        hintUsed: p.hinted_attempt === attemptId,
        replay: row.replay,
        played: p.seen.length,
        correct: p.correct,
      };
    });
  }

  @Post('hint')
  @HttpCode(200)
  async hint(
    @Body() dto: AttemptDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ hint: string }> {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.db.tx(async (c) => {
      // The same player lock serializes hint reveals, answers and changes of round.
      const id = await resolvePlayer(c, 'interface', player);
      const {
        rows: [row],
      } = await c.query<{ hint: string }>(
        `UPDATE interface_players p SET hinted_attempt=p.attempt_id
         ${active} AND p.id=$1 AND p.attempt_id=$2
         AND r.id=p.current_id AND r.revision=p.current_revision
         RETURNING coalesce(nullif(r.hint,''),CASE WHEN g.release_year IS NOT NULL
           THEN 'Год выхода игры — ' || g.release_year || '.'
           ELSE 'Символов в названии с пробелами — ' || char_length(g.title) || '.' END) AS hint`,
        [id, dto.attemptId],
      );
      if (!row) throw new ConflictException('STALE_ROUND');
      return row;
    });
  }

  @Post('answer')
  @HttpCode(200)
  async answer(
    @Body() dto: AnswerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<InterfaceResult> {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'interface', player);
      const {
        rows: [p],
      } = await c.query('SELECT * FROM interface_players WHERE id=$1', [id]);
      if (p?.last_attempt === dto.attemptId) return p.last_result;
      if (p?.attempt_id !== dto.attemptId) throw new ConflictException('STALE_ROUND');
      const {
        rows: [row],
      } = await c.query(
        `SELECT r.note,r.credit,g.id,g.title,g.title_ru,g.release_year ${active}
        AND r.id=$1 AND r.revision=$2 FOR SHARE OF r,g`,
        [p.current_id, p.current_revision],
      );
      if (!row) throw new ConflictException('STALE_ROUND');
      if (
        dto.gameId !== null &&
        !(await c.query('SELECT 1 FROM game_catalog WHERE id=$1 AND visible', [dto.gameId]))
          .rowCount
      )
        throw new BadRequestException('UNKNOWN_GAME');
      const correct = dto.gameId === row.id;
      const hintUsed = p.hinted_attempt === dto.attemptId;
      let credited = false;
      if (player.userId) {
        const insert = await c.query(
          `INSERT INTO interface_answers(user_id,round_id,correct,hint_used)
          VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
          [player.userId, p.current_id, correct, hintUsed],
        );
        if (insert.rowCount) {
          credited = correct;
          if (correct) await recordMilestones(c, player.userId);
        }
      }
      const result: InterfaceResult = {
        correctAnswer: {
          id: row.id,
          title: row.title,
          titleRu: row.title_ru,
          year: row.release_year,
        },
        note: row.note,
        ...(row.credit && { credit: row.credit }),
        outcome: correct ? 'correct' : dto.gameId === null ? 'skipped' : 'wrong',
        credited,
        answerXp: credited ? (hintUsed ? interfaceXp.assisted : interfaceXp.solo) : 0,
        correct: p.correct + Number(correct),
        played: p.seen.length + 1,
      };
      await c.query(
        `UPDATE interface_players SET seen=array_append(seen,current_id),correct=$2,
        last_attempt=attempt_id,last_result=$3,current_id=NULL,current_revision=NULL,attempt_id=NULL,hinted_attempt=NULL WHERE id=$1`,
        [id, result.correct, result],
      );
      return result;
    });
  }
}

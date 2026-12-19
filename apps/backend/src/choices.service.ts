import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { Db } from './db';
import { recordMilestones } from './notifications';

type Vote = { id: string; option_id: string; user_id: string | null };

@Injectable()
export class ChoicesService {
  constructor(private readonly db: Db) {}

  // Claim only unowned votes from this browser. Use the same per-pair locks as vote(),
  // in a stable order to keep concurrent logins from deadlocking.
  async claimGuestVotes(browser: Buffer, userId: string) {
    await this.db.tx(async (c) => {
      const { rows } = await c.query<{ question_id: string }>(
        `SELECT b.question_id, pg_advisory_xact_lock(hashtext('choices:' || b.question_id))
         FROM choice_browsers b JOIN choice_votes v ON v.id=b.vote_id
         WHERE b.browser_hash=$1 AND v.user_id IS NULL ORDER BY b.question_id`,
        [browser],
      );
      if (!rows.length) return;
      const ids = rows.map((row) => row.question_id);
      // If the account already answered on another device, point here at that vote.
      await c.query(
        `WITH merged AS (
           UPDATE choice_browsers b SET vote_id=a.id
           FROM choice_votes g JOIN choice_votes a ON a.question_id=g.question_id
           WHERE b.browser_hash=$1 AND b.question_id=ANY($2::text[]) AND b.vote_id=g.id
             AND g.user_id IS NULL AND a.user_id=$3
           RETURNING g.id
         )
         DELETE FROM choice_votes v USING merged m WHERE v.id=m.id`,
        [browser, ids, userId],
      );
      await c.query(
        `UPDATE choice_votes v SET user_id=$3 FROM choice_browsers b
         WHERE b.browser_hash=$1 AND b.question_id=ANY($2::text[]) AND b.vote_id=v.id AND v.user_id IS NULL`,
        [browser, ids, userId],
      );
      await recordMilestones(c, userId);
    });
  }

  async vote(
    questionId: string,
    optionId: string,
    browser: Buffer,
    userId: string | null,
    version?: number,
  ) {
    return this.db.tx(async (c) => {
      const question = (
        await c.query(
          'SELECT left_id,right_id,status,version FROM choice_questions WHERE id=$1 FOR SHARE',
          [questionId],
        )
      ).rows[0];
      if (!question || question.status !== 'published')
        throw new BadRequestException('INVALID_CHOICE');
      if (version !== undefined && version !== question.version)
        throw new ConflictException('QUESTION_CHANGED');
      const options = [question.left_id, question.right_id];
      if (!options.includes(optionId)) throw new BadRequestException('INVALID_CHOICE');
      // Serialize only votes for this pair, including guest promotion and simultaneous retries.
      await c.query("SELECT pg_advisory_xact_lock(hashtext('choices:' || $1::text))", [questionId]);
      const local = (
        await c.query<Vote>(
          `SELECT v.id, v.option_id, v.user_id FROM choice_browsers b
          JOIN choice_votes v ON v.id=b.vote_id
          WHERE b.question_id=$1 AND b.browser_hash=$2`,
          [questionId, browser],
        )
      ).rows[0];
      const account =
        userId &&
        (
          await c.query<Vote>(
            'SELECT id, option_id, user_id FROM choice_votes WHERE question_id=$1 AND user_id=$2',
            [questionId, userId],
          )
        ).rows[0];

      // Different signed-in accounts on a shared computer can vote independently.
      let vote =
        account || (!local?.user_id || !userId || local.user_id === userId ? local : undefined);
      const repeated = !!vote;
      if (!vote) {
        vote = (
          await c.query<Vote>(
            'INSERT INTO choice_votes(question_id, option_id, user_id) VALUES ($1,$2,$3) RETURNING id, option_id, user_id',
            [questionId, optionId, userId],
          )
        ).rows[0];
      } else if (userId && !vote.user_id) {
        await c.query('UPDATE choice_votes SET user_id=$1 WHERE id=$2', [userId, vote.id]);
      } else if (account && local && !local.user_id) {
        // The same player also answered anonymously on this device. Keep the account answer.
        await c.query('DELETE FROM choice_votes WHERE id=$1 AND user_id IS NULL', [local.id]);
      }
      if (local?.id !== vote.id) {
        await c.query(
          `INSERT INTO choice_browsers(question_id, browser_hash, vote_id) VALUES ($1,$2,$3)
           ON CONFLICT (question_id, browser_hash) DO UPDATE SET vote_id=excluded.vote_id`,
          [questionId, browser, vote.id],
        );
      }
      if (userId && (!repeated || !vote.user_id)) await recordMilestones(c, userId);
      const counts = await c.query<{ option_id: string; count: number }>(
        'SELECT option_id, count(*)::int AS count FROM choice_votes WHERE question_id=$1 GROUP BY option_id',
        [questionId],
      );
      const votes: Record<string, number> = Object.fromEntries(options.map((id) => [id, 0]));
      for (const row of counts.rows) votes[row.option_id] = row.count;
      return { optionId: vote.option_id, repeated, votes };
    });
  }
}

import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { Db } from './db';
import { recordMilestones } from './notifications';
import { browserTag, participant, separateParticipants } from './vote-privacy';

type Vote = { id: string; participant: Buffer | null };

async function credit(c: PoolClient, id: string, count: number) {
  if (!count) return;
  await c.query(
    `INSERT INTO choice_credits(user_id,votes) VALUES($1,$2)
    ON CONFLICT(user_id) DO UPDATE SET votes=choice_credits.votes+excluded.votes`,
    [id, count],
  );
  await recordMilestones(c, id);
}
async function lock(c: PoolClient, questionId: string) {
  await c.query("SELECT pg_advisory_xact_lock(hashtext('choices:' || $1::text))", [questionId]);
}
async function participation(c: PoolClient, q: string, b: Buffer, person: Buffer | null) {
  const local = (
    await c.query<Vote>(
      `SELECT v.id,v.participant FROM choice_browsers b JOIN choice_votes v ON v.id=b.vote_id
    WHERE b.question_id=$1 AND b.browser_hash=$2`,
      [q, b],
    )
  ).rows[0];
  const account =
    person &&
    (await c.query<Vote>('SELECT id,participant FROM choice_votes WHERE participant=$1', [person]))
      .rows[0];
  return { local, account };
}
async function point(c: PoolClient, q: string, b: Buffer, id: string) {
  await c.query(
    `INSERT INTO choice_browsers(question_id,browser_hash,vote_id) VALUES($1,$2,$3)
    ON CONFLICT(question_id,browser_hash) DO UPDATE SET vote_id=excluded.vote_id`,
    [q, b, id],
  );
}

@Injectable()
export class ChoicesService {
  constructor(private readonly db: Db) {}
  async onModuleInit() {
    await this.db.tx(separateParticipants);
  }
  async claimGuestVotes(browser: Buffer, userId: string) {
    const b = browserTag(browser);
    await this.db.tx(async (c) => {
      const { rows } = await c.query(
        `SELECT b.question_id FROM choice_browsers b JOIN choice_votes v ON v.id=b.vote_id
        WHERE b.browser_hash=$1 AND v.participant IS NULL ORDER BY b.question_id`,
        [b],
      );
      let count = 0;
      for (const { question_id: q } of rows) {
        await lock(c, q);
        const person = participant(userId, q);
        const { local, account } = await participation(c, q, b, person);
        if (!local || local.participant) continue;
        if (account) {
          await point(c, q, b, account.id);
          await c.query('DELETE FROM choice_votes WHERE id=$1', [local.id]);
        } else {
          await c.query('UPDATE choice_votes SET participant=$1 WHERE id=$2', [person, local.id]);
          count++;
        }
      }
      await credit(c, userId, count);
    });
  }
  async vote(
    questionId: string,
    optionId: string,
    browser: Buffer,
    userId: string | null,
    version?: number,
    transfer = false,
  ) {
    const b = browserTag(browser);
    const person = userId ? participant(userId, questionId) : null;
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
      await lock(c, questionId);
      const { local, account } = await participation(c, questionId, b, person);
      // Two signed-in members sharing a browser may participate independently.
      let vote = account || (!person || !local?.participant ? local : undefined);
      const repeated = !!vote;
      if (!vote) {
        vote = (
          await c.query<Vote>(
            `INSERT INTO choice_votes(question_id,option_id,participant)
          VALUES($1,$2,$3) RETURNING id,participant`,
            [questionId, optionId, person],
          )
        ).rows[0];
      } else if (person && transfer && !vote.participant) {
        await c.query('UPDATE choice_votes SET participant=$1 WHERE id=$2', [person, vote.id]);
      } else if (transfer && account && local && !local.participant) {
        // No way to subtract the guest's choice after anonymisation. Merge participation only.
        await c.query('DELETE FROM choice_votes WHERE id=$1', [local.id]);
      }
      if (local?.id !== vote.id) await point(c, questionId, b, vote.id);
      if (userId && (!repeated || (transfer && !vote.participant))) await credit(c, userId, 1);
      const counts = await c.query(
        'SELECT option_id,votes::int AS count FROM anonymous_choices WHERE question_id=$1',
        [questionId],
      );
      const votes: Record<string, number> = Object.fromEntries(options.map((id) => [id, 0]));
      for (const row of counts.rows) votes[row.option_id] = row.count;
      return { optionId, repeated, votes };
    });
  }
}

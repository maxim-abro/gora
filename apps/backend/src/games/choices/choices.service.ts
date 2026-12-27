import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { Db } from '../../database/db';
import { lockProgress, recordMilestones } from '../../progress/milestones';
import { browserTag, participant, separateParticipants } from './vote-privacy';

type Vote = { id: string; participant: Buffer | null };

async function credit(c: PoolClient, id: string) {
  await c.query(
    `INSERT INTO choice_credits(user_id,votes) VALUES($1,1)
    ON CONFLICT(user_id) DO UPDATE SET votes=choice_credits.votes+excluded.votes`,
    [id],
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
  async vote(
    questionId: string,
    optionId: string,
    browser: Buffer,
    userId: string | null,
    version?: number,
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
      if (userId) await lockProgress(c, userId);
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
        if (userId) await credit(c, userId);
      }
      // A repeated guest vote never earns XP or changes ownership.
      if (local?.id !== vote.id && (!local || local.participant))
        await point(c, questionId, b, vote.id);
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

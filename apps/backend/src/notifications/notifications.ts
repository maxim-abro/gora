import type { Pool, PoolClient } from 'pg';
import type { Progress as Summary } from '@gora/shared';
import { recordMilestones, unlocked } from '../progress/milestones';

export type QuestionEvent = 'suggested' | 'approved' | 'rejected';

// Run inside the question transaction. A stale review or failed publication
// must never leave behind a notification.
export async function notifyQuestion(client: PoolClient, questionId: string, kind: QuestionEvent) {
  if (kind === 'suggested') {
    await client.query(
      `INSERT INTO account_events(user_id,kind,question_id)
       SELECT u.id,'suggested',q.id FROM users u CROSS JOIN choice_questions q
       WHERE q.id=$1 AND u.role='admin' AND u.blocked_at IS NULL
         AND u.id IS DISTINCT FROM q.author_id
       ON CONFLICT DO NOTHING`,
      [questionId],
    );
    return;
  }
  await client.query(
    `UPDATE account_events SET read_at=coalesce(read_at, now())
     WHERE kind='suggested' AND question_id=$1`,
    [questionId],
  );
  const result = await client.query<{ user_id: string }>(
    `INSERT INTO account_events(user_id,kind,question_id)
     SELECT author_id,$2,id FROM choice_questions WHERE id=$1 AND author_id IS NOT NULL
     ON CONFLICT DO NOTHING RETURNING user_id`,
    [questionId, kind],
  );
  // The author's first published question earns its award even while offline.
  const author = result.rows[0]?.user_id;
  if (kind === 'approved' && author) await recordMilestones(client, author);
}

export async function markRead(client: PoolClient, userId: string, ids: string[]) {
  await client.query(
    `UPDATE achievement_notifications SET read_at=now()
     WHERE user_id=$1 AND achievement_id=ANY($2::text[]) AND read_at IS NULL`,
    [userId, ids],
  );
  await client.query(
    `UPDATE account_events SET read_at=now()
     WHERE user_id=$1 AND id=ANY($2::text[]) AND read_at IS NULL
       AND (kind <> 'suggested' OR EXISTS (SELECT 1 FROM users WHERE id=$1 AND role='admin'))`,
    [userId, ids],
  );
}

type Notification = { id: string; createdAt: Date | null; read: boolean };

export async function inbox(pool: Pool | PoolClient, userId: string, summary: Summary) {
  const ids = unlocked(summary);
  // Recheck the current role even for historical items. Only the queue gets
  // the submitter's nickname. Keep every unread event and a bounded read history.
  const { rows } = await pool.query<{ notice: Notification }>(
    `WITH personal AS (
       SELECT e.* FROM account_events e JOIN users u ON u.id=e.user_id
       WHERE e.user_id=$1 AND (e.kind <> 'suggested' OR u.role='admin') AND (e.kind <> 'level' OR e.level <= $3)
     ), recent AS (
       SELECT * FROM personal WHERE read_at IS NULL
       UNION ALL
       (SELECT * FROM personal WHERE read_at IS NOT NULL ORDER BY created_at DESC NULLS LAST, id LIMIT 50)
     ), entries AS (
       SELECT achievement_id AS id, created_at, read_at, '{}'::jsonb AS detail
       FROM achievement_notifications WHERE user_id=$1 AND achievement_id=ANY($2::text[])
       UNION ALL
       SELECT e.id, e.created_at, e.read_at,
         CASE WHEN e.kind='level' THEN jsonb_build_object('kind','level','level',e.level)
         ELSE jsonb_build_object('kind',e.kind,'questionId',q.id,'left',q.left_text,
                'right',q.right_text,'status',q.status,'nickname',author.nickname) END
       FROM recent e LEFT JOIN choice_questions q ON q.id=e.question_id
       LEFT JOIN users author ON e.kind='suggested' AND author.id=q.author_id
     )
     SELECT jsonb_build_object('id',id,'createdAt',created_at,'read',read_at IS NOT NULL) || detail AS notice
     FROM entries ORDER BY created_at DESC NULLS LAST, id`,
    [userId, ids, summary.level],
  );
  return rows.map((row) => row.notice);
}

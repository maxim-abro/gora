import type { Pool, PoolClient } from 'pg';
import { gameplayGems, recordEarnings } from './earnings';
import { playerStats } from './player-stats';
import { progress } from './progress';

type Summary = ReturnType<typeof progress>;
const unlocked = (summary: Summary) =>
  summary.achievements.filter((badge) => badge.unlocked).map((badge) => badge.id);

// Run once in the migration transaction. Reuse the real award rules instead of
// duplicating each game's thresholds in SQL or guessing dates for old awards.
export async function seedReadAchievements(client: PoolClient) {
  const players = await playerStats(client, 'all');
  const entries = players.flatMap((player) =>
    unlocked(progress(player)).map((id) => ({ userId: player.userId, id })),
  );
  if (!entries.length) return;
  await client.query(
    `INSERT INTO achievement_notifications(user_id, achievement_id, created_at, read_at)
     SELECT user_id, id, NULL, now() FROM unnest($1::uuid[], $2::text[]) AS old(user_id, id)
     ON CONFLICT DO NOTHING`,
    [entries.map((e) => e.userId), entries.map((e) => e.id)],
  );
}

// The highest recorded level is also the watermark. Existing accounts start
// with one read entry, without a burst of notifications for previous levels.
export async function seedLevels(client: PoolClient) {
  const levels = (await playerStats(client, 'all'))
    .map((player) => ({ userId: player.userId, level: progress(player).level }))
    .filter((entry) => entry.level > 1);
  if (!levels.length) return;
  await client.query(
    `INSERT INTO account_events(user_id,kind,level,created_at,read_at)
     SELECT user_id, 'level', level, NULL, now() FROM unnest($1::uuid[], $2::int[]) AS old(user_id, level)
     ON CONFLICT DO NOTHING`,
    [levels.map((e) => e.userId), levels.map((e) => e.level)],
  );
}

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

export async function lockProgress(client: PoolClient, userId: string) {
  // Serialize simultaneous XP changes for one player before computing thresholds.
  await client.query('SELECT pg_advisory_xact_lock(505, hashtext($1))', [userId]);
}

export async function recordMilestones(client: PoolClient, userId: string) {
  await lockProgress(client, userId);
  const [player] = await playerStats(client, { userId });
  if (!player) return;
  const summary = progress(player);
  await recordEarnings(client, userId, gameplayGems(summary));
  await persist(client, userId, summary);
  return summary;
}

// A manual jump should notify only about the final level, even for large edits.
export async function persist(
  pool: Pool | PoolClient,
  userId: string,
  summary: Summary,
  manual?: string[],
) {
  const ids = unlocked(summary);
  if (ids.length || summary.level > 1) {
    await pool.query(
      `WITH badges AS (
         INSERT INTO achievement_notifications(user_id, achievement_id, manual)
         SELECT $1, id, id=ANY($4::text[]) FROM unnest($2::text[]) AS unlocked(id)
         ON CONFLICT DO NOTHING
       )
       INSERT INTO account_events(user_id,kind,level)
       SELECT $1,'level',n FROM generate_series(
         greatest((SELECT coalesce(max(level),1) + 1 FROM account_events WHERE user_id=$1 AND kind='level'),
           CASE WHEN $5 THEN $3::int ELSE 2 END),
         $3::int
       ) AS levels(n)
       ON CONFLICT DO NOTHING`,
      [userId, ids, summary.level, manual ?? [], manual !== undefined],
    );
  }
}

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

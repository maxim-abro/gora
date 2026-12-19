import type { Pool, PoolClient } from 'pg';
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

type Notification = { id: string; createdAt: Date | null; read: boolean };

export async function inbox(pool: Pool, userId: string, summary: Summary) {
  const ids = unlocked(summary);
  if (!ids.length) return [];
  // All award paths converge on the private progress snapshot, including games
  // with their own result endpoints and questions approved while a player is away.
  await pool.query(
    `INSERT INTO achievement_notifications(user_id, achievement_id)
     SELECT $1, id FROM unnest($2::text[]) AS unlocked(id)
     ON CONFLICT DO NOTHING`,
    [userId, ids],
  );
  const { rows } = await pool.query<Notification>(
    `SELECT achievement_id AS id, created_at AS "createdAt", read_at IS NOT NULL AS read
     FROM achievement_notifications WHERE user_id=$1 AND achievement_id=ANY($2::text[])
     ORDER BY created_at DESC NULLS LAST, achievement_id`,
    [userId, ids],
  );
  return rows;
}

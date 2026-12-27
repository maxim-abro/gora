import type { Pool, PoolClient } from 'pg';
import { gameplayGems, recordEarnings } from './earnings';
import { publishScore, milestoneKey } from '../leaderboard/summary';
import { playerStats } from './player-stats';
import { progress } from './progress';

type Summary = ReturnType<typeof progress>;
export const unlocked = (summary: Summary) =>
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

export async function lockProgress(client: PoolClient, userId: string) {
  // Serialize simultaneous XP changes for one player before computing thresholds.
  await client.query('SELECT pg_advisory_xact_lock(505, hashtext($1))', [userId]);
}

// A normal GET is read-only. Missing legacy awards or an import still
// go through the serialized writer, which re-reads the latest history.
export async function readProgress(client: PoolClient, userId: string) {
  const [player] = await playerStats(client, { userId });
  if (!player) return;
  const summary = progress(player);
  const known = await client.query(
    'SELECT 1 FROM player_summary WHERE user_id=$1 AND milestones=$2',
    [userId, milestoneKey(summary)],
  );
  if (known.rowCount) return summary;
  return undefined;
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
  await publishScore(pool, userId, summary);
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

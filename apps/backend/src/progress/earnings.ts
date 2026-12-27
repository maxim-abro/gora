import type { PoolClient } from 'pg';
import { playerStats } from './player-stats';
import { earnedCrystals, progress } from './progress';

export function gameplayGems(summary: { sources: { count: number; xp: number }[] }) {
  return earnedCrystals(summary.sources.reduce((total, s) => total + s.count * s.xp, 0));
}

export async function seedEarnings(c: PoolClient) {
  const players = await playerStats(c, 'allIncludingBlocked');
  await c.query(
    `INSERT INTO earnings_checkpoints(user_id,total)
     SELECT * FROM unnest($1::uuid[], $2::bigint[]) ON CONFLICT DO NOTHING`,
    [players.map((p) => p.userId), players.map((p) => gameplayGems(progress(p)))],
  );
}

// Under the same player lock as milestone calculation. No entries on retries,
// reads, manual edits or achievement bonuses. Never charge the wallet here.
export async function recordEarnings(c: PoolClient, userId: string, total: number) {
  await c.query(
    `WITH previous AS (
       SELECT coalesce((SELECT total FROM earnings_checkpoints WHERE user_id=$1),0) AS value
     ), changed AS (
       INSERT INTO earnings_checkpoints AS cp(user_id,total) VALUES ($1,$2)
       ON CONFLICT(user_id) DO UPDATE SET total=excluded.total WHERE cp.total<>excluded.total
       RETURNING total
     )
     INSERT INTO gem_earnings(user_id,amount)
     SELECT $1,total-value FROM changed,previous WHERE total>value`,
    [userId, total],
  );
}

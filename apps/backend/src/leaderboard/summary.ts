import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { XpBoard } from '@gora/shared';
import type { Pool, PoolClient } from 'pg';
import { playerStats } from '../progress/player-stats';
import { progress } from '../progress/progress';
import type { Db } from '../database/db';

type Score = ReturnType<typeof progress>;

// Check the actual compiled rules and stats inputs before accepting requests.
const rules = ['../progress/progress', '../progress/player-stats']
  .reduce((hash, file) => hash.update(readFileSync(require.resolve(file))), createHash('sha256'))
  .digest('hex');

export function milestoneKey(score: Score) {
  return JSON.stringify([
    score.xp,
    score.level,
    score.achievements.filter((a) => a.unlocked).map((a) => a.id),
    score.sources.reduce((n, s) => n + s.xp * s.count, 0),
  ]);
}

export async function publishScore(c: Pool | PoolClient, user: string, score: Score) {
  await c.query(
    `
    INSERT INTO player_summary AS s(user_id,xp,level,unlocked,milestones) VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT(user_id) DO UPDATE SET xp=excluded.xp,level=excluded.level,unlocked=excluded.unlocked,
      milestones=excluded.milestones WHERE s.milestones IS DISTINCT FROM excluded.milestones`,
    [
      user,
      score.xp,
      score.level,
      score.achievements.filter((a) => a.unlocked).length,
      milestoneKey(score),
    ],
  );
}

// Run before accepting requests or with writers stopped during an offline import.
// Do not issue awards, alter earnings or mark notifications as read on rebuild.
export async function rebuildSummaries(db: Db, force = true) {
  await db.tx(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(hashtext('gora-summary-rebuild'))");
    if (
      !force &&
      (await c.query('SELECT 1 FROM leaderboard_build WHERE rules=$1', [rules])).rowCount
    )
      return;
    let last = '00000000-0000-0000-0000-000000000000';
    for (;;) {
      const { rows } = await c.query<{ id: string }>(
        'SELECT id FROM users WHERE verified_at IS NOT NULL AND id>$1 ORDER BY id LIMIT 500',
        [last],
      );
      if (!rows.length) break;
      last = rows[rows.length - 1].id;
      const players = await playerStats(c, { ids: rows.map((r) => r.id) });
      const batch = players.map((p) => {
        const score = progress(p);
        return {
          id: p.userId,
          xp: score.xp,
          level: score.level,
          unlocked: score.achievements.filter((a) => a.unlocked).length,
        };
      });
      await c.query(
        `INSERT INTO player_summary AS s(user_id,xp,level,unlocked)
        SELECT id,xp,level,unlocked FROM jsonb_to_recordset($1::jsonb) AS b(id uuid,xp bigint,level int,unlocked int)
        ON CONFLICT(user_id) DO UPDATE SET xp=excluded.xp,level=excluded.level,unlocked=excluded.unlocked,milestones=NULL`,
        [JSON.stringify(batch)],
      );
    }
    await c.query(
      'INSERT INTO leaderboard_build(id,version,rules) VALUES (true,1,$1) ON CONFLICT(id) DO UPDATE SET rules=$1',
      [rules],
    );
  });
}

// Never persist public fields or consent in the projection. Rank by XP only,
// and use the same stable UUID ordering as the old JS tiebreaker.
export async function xpBoard(db: Pool | PoolClient): Promise<XpBoard> {
  const { rows } = await db.query<XpBoard['top'][number] & { players: number }>(`
    WITH eligible AS (
      SELECT s.user_id,s.xp,s.level,s.unlocked,u.public_id,u.nickname,u.avatar_seed,sp.profile,sp.badges
      FROM player_summary s JOIN users u ON u.id=s.user_id
      JOIN sharing_permissions sp ON sp.user_id=u.id AND sp.ranking
      WHERE s.xp>0 AND u.verified_at IS NOT NULL AND u.blocked_at IS NULL
    ), leaders AS (
      SELECT *,count(*) OVER ()::int AS players FROM eligible ORDER BY xp DESC,public_id LIMIT 10
    )
    SELECT l.players,l.nickname, l.xp::float8 AS xp,l.level,
      CASE WHEN l.profile THEN l.public_id END AS "publicId",
      CASE WHEN l.profile THEN l.avatar_seed END AS "avatarSeed",o.outfit,
      CASE WHEN l.profile AND l.badges THEN l.unlocked END AS unlocked,
      rank() OVER (ORDER BY l.xp DESC)::int AS rank
    FROM leaders l LEFT JOIN player_outfits o ON l.profile AND o.owner_id=l.user_id
    ORDER BY l.xp DESC,l.public_id`);
  return {
    players: rows[0]?.players ?? 0,
    top: rows.map(({ players, avatarSeed, outfit, ...entry }) => ({
      ...entry,
      ...(avatarSeed && { avatarSeed }),
      ...(outfit && { outfit }),
    })),
  };
}

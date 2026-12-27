import type { Outfit } from '@gora/shared';
import type { Pool, PoolClient } from 'pg';
import { colorLimit, progress, type Stats } from './progress';
import { fiveStartTotal, lastFiveStarts } from './reaction-series';

type PlayerRow = Stats & {
  campRevision: string | null;
  profile: boolean;
  ranking: boolean;
  badges: boolean;
  stats: boolean;
  revision: string;
  xpAdjustment: number;
  crystalAdjustment: number;
  userId: string;
  publicId: string;
  avatarSeed: string | null;
  outfit: Outfit | null;
  nickname: string | null;
  bestStart: number | null;
  bestMoves: number | null;
  bestTime: number | null;
  heroAccuracy: number | null;
  colorAccuracy: number | null;
};

type Filter =
  | { userId: string; includeBlocked?: boolean }
  | { publicId: string }
  | 'all'
  | 'allIncludingBlocked';

// One snapshot for a single account or the full field. Group each game separately
// so joining a player's votes and race history never multiplies their XP.
export async function playerStats(db: Pool | PoolClient, filter: Filter) {
  const target =
    typeof filter === 'string' ? '' : 'userId' in filter ? 'AND id = $2' : 'AND public_id = $2';
  const active =
    filter === 'allIncludingBlocked' ||
    (typeof filter !== 'string' && 'userId' in filter && filter.includeBlocked)
      ? ''
      : 'AND blocked_at IS NULL';
  const params =
    typeof filter === 'string'
      ? [colorLimit]
      : [colorLimit, 'userId' in filter ? filter.userId : filter.publicId];
  const { rows } = await db.query<PlayerRow>(
    `WITH eligible AS (
       SELECT id, public_id, avatar_seed, nickname, outfit_completed_at,
         (SELECT created_at FROM progress_changes WHERE user_id=users.id AND reset_data IS NOT NULL
          ORDER BY id DESC LIMIT 1) AS reset_at FROM users
       WHERE verified_at IS NOT NULL ${active} ${target}
     ), votes AS (
       SELECT user_id,votes FROM choice_credits v JOIN eligible u ON u.id=v.user_id
     ), authored AS (
       SELECT author_id, count(*)::int AS published FROM choice_questions q JOIN eligible u ON u.id=q.author_id
       WHERE (u.reset_at IS NULL OR coalesce(q.reviewed_at,q.created_at) > u.reset_at)
         AND status IN ('published','deleted') GROUP BY author_id
     ), race_windows AS (
       SELECT p.user_id, r.ms, ${fiveStartTotal} AS total
       FROM reaction_players p JOIN eligible u ON u.id=p.user_id JOIN reaction_results r ON r.player_id=p.id
       ${lastFiveStarts}
     ), race AS (
       SELECT user_id, count(*)::int AS starts, min(ms) AS best,
              min(total)::int AS best_five_total
       FROM race_windows
       GROUP BY user_id
     ), memory AS (
       SELECT DISTINCT ON (user_id) user_id, (count(*) OVER (PARTITION BY user_id))::int AS wins, moves, ms
       FROM memory_players p JOIN eligible u ON u.id=p.user_id JOIN memory_results r ON r.player_id=p.id
       ORDER BY user_id, moves, ms
     ), interfaces AS (
       SELECT user_id,count(*)::int AS played,count(*) FILTER (WHERE correct)::int AS wins
       FROM interface_answers a JOIN eligible u ON u.id=a.user_id GROUP BY user_id
     ), designs AS (
       SELECT user_id,theme,rarity,
         count(*) OVER (PARTITION BY user_id,theme) AS series_size,
         count(*) OVER (PARTITION BY user_id,theme,rarity) AS set_size
       FROM collected_designs d JOIN eligible u ON u.id=d.user_id
     ), collections AS (
       SELECT user_id,bool_or(theme='forest') AS forest,
         jsonb_build_object(
           'designs',count(*),'themes',count(DISTINCT theme),'rarities',count(DISTINCT rarity),
           'bestSeries',max(series_size),'bestSet',max(set_size),
           'byTheme',jsonb_object_agg(theme,series_size),
           'epic',bool_or(rarity='epic'),'legendary',bool_or(rarity='legendary')
         ) AS collection
       FROM designs GROUP BY user_id
     ), rounds AS (
       SELECT user_id,activity,item,played_on,best FROM activity_results r JOIN eligible u ON u.id=r.user_id
     ), played AS (
       SELECT user_id,
         count(*) FILTER (WHERE activity IN ('raid','cinema'))::int AS quizzes,
         count(DISTINCT activity) FILTER (WHERE activity IN ('raid','cinema'))::int AS tests,
         bool_or(activity='cinema' AND best=3)::int AS perfect,
         bool_or(activity='raid')::int AS raids,
         count(*) FILTER (WHERE activity='duel')::int AS duels,
         count(DISTINCT (played_on,split_part(item,':',1))) FILTER (WHERE activity='duel')::int AS duel_credits,
         count(DISTINCT split_part(item,':',1)) FILTER (WHERE activity='duel')::int AS duel_categories,
         max(best) FILTER (WHERE activity='duel') AS largest_duel,
         count(*) FILTER (WHERE activity='hero')::int AS portraits,
         count(DISTINCT item) FILTER (WHERE activity='hero')::int AS heroes,
         max(best) FILTER (WHERE activity='hero') AS hero_best,
         max(best) FILTER (WHERE activity='color') AS color_best
       FROM rounds GROUP BY user_id
     ), colors AS (
       SELECT user_id, sum(credits)::int AS colors FROM (
         SELECT user_id,least(count(*),$1::int) AS credits FROM rounds
         WHERE activity='color' GROUP BY user_id,played_on
       ) daily GROUP BY user_id
     )
     SELECT u.id AS "userId", u.public_id AS "publicId", u.avatar_seed AS "avatarSeed", u.nickname, o.outfit,
       sp.profile,sp.ranking,sp.badges,sp.stats,
       EXISTS(SELECT 1 FROM privacy_checks pc WHERE pc.user_id=u.id)::int AS "privacyCheck",
       u.outfit_completed_at IS NOT NULL AS styled,
       col.collection,
       (coalesce(col.forest,false)
        OR (u.reset_at IS NULL AND EXISTS(SELECT 1 FROM inventory_changes WHERE user_id=u.id AND removed_forest))) AS forest,
       EXISTS(SELECT 1 FROM crystal_purchases WHERE user_id=u.id AND NOT archived AND product='buyback') AS sold,
       EXISTS(SELECT 1 FROM achievement_notifications n
              WHERE n.user_id=u.id AND n.achievement_id='craft' AND NOT n.manual) AS crafted,
       EXISTS(SELECT 1 FROM crystal_purchases WHERE user_id=u.id AND NOT archived AND product LIKE 'pack:%:5:%') AS "fivePacks",
       (SELECT count(*)::int FROM crystal_purchases
        WHERE user_id=u.id AND NOT archived AND product LIKE 'pack:%') AS packs,
       coalesce(edit.id,0)::text AS revision, edit.granted, edit.revoked,
       coalesce(edit.xp_adjustment,0)::float8 AS "xpAdjustment",
       coalesce(edit.crystal_adjustment,0)::float8 AS "crystalAdjustment",
       coalesce(v.votes,0) AS votes, coalesce(a.published,0) AS published,
       coalesce(r.starts,0) AS starts, coalesce(r.best<=250,false)::int AS fast, r.best AS "bestStart",
       r.best_five_total AS "bestFiveTotal",
       coalesce(i.played,0) AS "interfacePlayed",coalesce(i.wins,0) AS "interfaceWins",
       coalesce(m.wins,0) AS wins, coalesce(m.moves<=14,false)::int AS efficient,
       m.moves AS "bestMoves", m.ms::float8 AS "bestTime",
       (SELECT count(*)::int FROM ascent_summits WHERE user_id=u.id) AS ascents,
       COALESCE(camp.trained, false) AS trained, camp.revision AS "campRevision",
       (COALESCE((camp.state->>'fullBuild')::boolean, false) OR awards.build) AS "trailBuild",
       (COALESCE((camp.state->'perks'->>'crit')::int, 0) > 0 OR awards.crit) AS "trailCrit",
       (GREATEST(0, (camp.state->'perks'->>'sun')::int,
         (camp.state->'perks'->>'blood')::int,
         (camp.state->'perks'->>'feather')::int) > 0 OR awards.mastery) AS "trailMaster",
       (COALESCE((camp.state->>'wins')::int, 0) > 0 OR awards.summit) AS "trailSummit",
       (SELECT count(*)::int FROM ascent_trials WHERE user_id=u.id AND mode='lava') AS eruptions,
       (SELECT count(*)::int FROM ascent_trials WHERE user_id=u.id AND mode='hook') AS climbs,
       coalesce(p.quizzes,0) AS quizzes, coalesce(p.tests,0) AS tests,
       coalesce(p.perfect,0) AS perfect, coalesce(p.raids,0) AS raids,
       coalesce(p.duels,0) AS duels, coalesce(p.duel_credits,0) AS "duelCredits",
       coalesce(p.duel_categories,0) AS "duelCategories", coalesce(p.largest_duel,0) AS "largestDuel",
       EXISTS (SELECT 1 FROM achievement_notifications n
               WHERE n.user_id=u.id AND n.achievement_id='explorer' AND NOT n.manual) AS "earnedExplorer",
       coalesce(p.portraits,0) AS portraits, coalesce(p.heroes,0) AS heroes,
       coalesce(p.hero_best>=900,false)::int AS accurate, p.hero_best::float8/10 AS "heroAccuracy",
       coalesce(c.colors,0) AS colors, coalesce(p.color_best>=950,false)::int AS precise,
       p.color_best::float8/10 AS "colorAccuracy"
     FROM eligible u
     LEFT JOIN ascent_camps camp ON camp.user_id=u.id
     -- A campaign reset keeps site rewards. Look up prior unlocks only for reset campaigns.
     CROSS JOIN LATERAL (
       SELECT coalesce(bool_or(achievement_id='trail-build'),false) AS build,
              coalesce(bool_or(achievement_id='trail-crit'),false) AS crit,
              coalesce(bool_or(achievement_id='trail-mastery'),false) AS mastery,
              coalesce(bool_or(achievement_id='trail-summit'),false) AS summit
       FROM achievement_notifications
       WHERE camp.state ? 'resetId' AND user_id=u.id AND NOT manual
         AND achievement_id IN ('trail-build','trail-crit','trail-mastery','trail-summit')
     ) awards
     LEFT JOIN sharing_permissions sp ON sp.user_id=u.id
     LEFT JOIN player_outfits o ON o.owner_id=u.id
     LEFT JOIN collections col ON col.user_id=u.id
     LEFT JOIN LATERAL (
       SELECT id, xp_adjustment, crystal_adjustment, granted, revoked
       FROM progress_changes WHERE user_id=u.id ORDER BY id DESC LIMIT 1
     ) edit ON true
     LEFT JOIN votes v ON v.user_id=u.id LEFT JOIN authored a ON a.author_id=u.id
     LEFT JOIN interfaces i ON i.user_id=u.id
     LEFT JOIN race r ON r.user_id=u.id LEFT JOIN memory m ON m.user_id=u.id
     LEFT JOIN played p ON p.user_id=u.id LEFT JOIN colors c ON c.user_id=u.id`,
    params,
  );
  return rows;
}

export function publicPlayer(s: PlayerRow) {
  const {
    publicId,
    nickname,
    votes,
    published,
    starts,
    bestStart,
    wins,
    bestMoves,
    bestTime,
    quizzes,
    tests,
    duels,
    largestDuel,
    portraits,
    heroes,
    heroAccuracy,
    colors,
    colorAccuracy,
  } = s;
  const summary = progress(s);
  if (!s.stats) summary.sources = [];
  if (!s.badges) {
    summary.achievements = [];
    summary.bonus = 0;
  } else if (!s.stats)
    summary.achievements = summary.achievements.map((a) => ({
      ...a,
      value: a.unlocked ? a.target : 0,
    }));
  return {
    publicId,
    ...(s.avatarSeed && { avatarSeed: s.avatarSeed }),
    ...(s.outfit && { outfit: s.outfit }),
    nickname,
    progress: summary,
    stats: s.stats
      ? {
          interfaceWins: s.interfaceWins,
          interfacePlayed: s.interfacePlayed,
          votes,
          published,
          starts,
          bestStart,
          bestStartAverage: s.bestFiveTotal === null ? null : s.bestFiveTotal / 5,
          wins,
          bestMoves,
          bestTime,
          quizzes,
          tests,
          duels,
          largestDuel,
          portraits,
          heroes,
          heroAccuracy,
          colors,
          colorAccuracy,
        }
      : null,
  };
}

export function leaderboard(rows: PlayerRow[]) {
  // Score with the same rules as /progress, including one-time bonuses.
  const scored = rows
    .filter((r) => r.ranking)
    .map((row) => {
      const { xp, level, achievements } = progress(row);
      return {
        publicId: row.publicId,
        profile: row.profile,
        ...(row.profile && row.avatarSeed && { avatarSeed: row.avatarSeed }),
        ...(row.profile && row.outfit && { outfit: row.outfit }),
        nickname: row.nickname,
        xp,
        level,
        unlocked: row.profile && row.badges ? achievements.filter((a) => a.unlocked).length : null,
      };
    })
    .filter((p) => p.xp > 0);
  scored.sort((a, b) => b.xp - a.xp || a.publicId.localeCompare(b.publicId));
  let rank = 0;
  const top = scored.slice(0, 10).map((entry, i) => {
    if (i === 0 || scored[i - 1].xp !== entry.xp) rank = i + 1;
    const { profile, publicId, ...score } = entry;
    return { ...score, publicId: profile ? publicId : null, rank };
  });
  return { players: scored.length, top };
}

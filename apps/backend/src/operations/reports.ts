import type { Pool } from 'pg';
import type { Economy, Operations } from '@gora/shared';

export async function operations(pool: Pool, days: number): Promise<Operations> {
  const { rows: samples } = await pool.query(
    `
    SELECT date_bin($2::interval,sampled_at,'2000-01-01'::timestamptz) AS time,
      round(avg(cpu)::numeric,1)::float8 cpu,round(avg(ram)::numeric,1)::float8 ram,
      max(http) http,max(sql_time) sql,sum(errors)::int errors
    FROM health_samples WHERE sampled_at>=now()-$1::int*interval '1 day' GROUP BY 1 ORDER BY 1`,
    [days, days === 1 ? '10 minutes' : days === 7 ? '1 hour' : '6 hours'],
  );
  const { rows: faults } = await pool.query(
    `
    SELECT component,version,area,kind,sum(hits)::int hits,max(last_seen) AS last
    FROM fault_counts WHERE hour >=date_trunc('hour',now())-$1::int*interval '1 day'
    GROUP BY component,version,area,kind ORDER BY last DESC LIMIT 100`,
    [days],
  );
  const { rows: releases } = await pool.query(
    `SELECT component,version,sha,seen_at AS time FROM deployed_versions ORDER BY id DESC LIMIT 60`,
  );
  const { rows: changes } = await pool.query(
    'SELECT revision,changed_at AS time,settings FROM control_history ORDER BY revision DESC LIMIT 12',
  );
  return { samples, faults, releases, changes };
}
export async function economy(pool: Pool, days: number): Promise<Economy> {
  const {
    rows: [money],
  } = await pool.query(
    `WITH bounds AS (
    SELECT ((now() AT TIME ZONE 'Europe/Moscow')::date-($1::int-1))::timestamp AT TIME ZONE 'Europe/Moscow' AS since)
    SELECT (SELECT coalesce(sum(amount),0)::float8 FROM gem_earnings,bounds WHERE earned_at>=since) earned,
    coalesce(sum(cost) FILTER(WHERE product='buyback'),0)::float8 sold,
    count(*) FILTER(WHERE product LIKE 'pack:%')::int packs,
    coalesce(sum(cost) FILTER(WHERE product LIKE 'pack:%'),0)::float8 "packSpend",
    coalesce(sum(cost) FILTER(WHERE product NOT LIKE 'pack:%' AND product<>'buyback'),0)::float8 "otherSpend"
    FROM crystal_purchases,bounds WHERE purchased_at>=since`,
    [days],
  );
  const { rows: drops } = await pool.query(
    `SELECT source,rarity,sum(amount)::int amount FROM daily_drops
    WHERE day>(now() AT TIME ZONE 'Europe/Moscow')::date-$1::int GROUP BY source,rarity`,
    [days],
  );
  // One account per cohort. A day-zero visit requires analytics consent.
  // Limit both endpoints to the existing 31 calendar days of visits.
  const { rows: retention } = await pool.query(
    `WITH d AS (SELECT (now() AT TIME ZONE 'Europe/Moscow')::date AS today),
    cohort AS (SELECT DISTINCT user_id,day FROM site_visits JOIN users ON id=user_id CROSS JOIN d
    WHERE day=(verified_at AT TIME ZONE 'Europe/Moscow')::date AND day>=today-30),
    visits AS (SELECT DISTINCT user_id,day FROM site_visits WHERE user_id IS NOT NULL)
    SELECT n.days,(count(c.user_id)+coalesce(max(p.eligible),0))::int eligible,
      (count(v.user_id)+coalesce(max(p.returned),0))::int returned
    FROM (VALUES(1),(7),(30)) AS n(days) CROSS JOIN d
    LEFT JOIN LATERAL (
      SELECT sum(eligible) eligible,sum(returned) returned FROM retention_totals
      WHERE days=n.days AND day>today-$1::int AND day-n.days<today-30
    ) p ON true
    LEFT JOIN cohort c ON c.day+n.days BETWEEN today-($1::int-1) AND today
    LEFT JOIN visits v ON v.user_id=c.user_id AND v.day=c.day+n.days GROUP BY n.days ORDER BY n.days`,
    [days],
  );
  return { ...money, drops, retention };
}

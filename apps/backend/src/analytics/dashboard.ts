import type { Dashboard, DashboardPeriod } from '@gora/shared';
import type { PoolClient } from 'pg';

export async function dashboard(c: PoolClient, days: DashboardPeriod): Promise<Dashboard> {
  // A single snapshot keeps totals, charts and activity consistent across midnight.
  await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
  await c.query("SET LOCAL TIME ZONE 'Europe/Moscow'");
  const {
    rows: [info],
  } = await c.query<{
    asOf: Date;
    since: Date;
    active: Dashboard['active'];
    online: Dashboard['online'];
  }>(`WITH latest AS (
      SELECT DISTINCT ON (browser) user_id, seen_at FROM site_visits
      WHERE seen_at>now()-interval '60 seconds' ORDER BY browser, seen_at DESC
    )
    SELECT now() AS "asOf",
      (SELECT applied_at FROM schema_migrations WHERE name='018_analytics.sql') AS since,
      (SELECT json_build_object('users',count(DISTINCT user_id),
        'guests', count(*) FILTER (WHERE user_id IS NULL),
        'expiresIn', ceil(extract(epoch FROM min(seen_at)+interval '60 seconds'-now())))
       FROM latest) AS online,
      json_build_object('1', count(DISTINCT user_id) FILTER (WHERE day=current_date),
        '7', count(DISTINCT user_id) FILTER (WHERE day>=current_date-6),
        '30', count(DISTINCT user_id)) AS active
    FROM site_visits WHERE day BETWEEN current_date-29 AND current_date`);

  const { rows: daily } = await c.query<Dashboard['daily'][number]>(
    `WITH dates AS (SELECT current_date-i AS day FROM generate_series(0,29) i),
     visits AS (
       SELECT day,count(DISTINCT user_id)::int AS active,
         count(DISTINCT browser) FILTER (WHERE user_id IS NULL)::int AS guests
       FROM site_visits WHERE day>=current_date-29 GROUP BY day
     ), verified AS (
       SELECT verified_at::date AS day,count(*)::int AS registrations FROM users
       WHERE verified_at>=current_date-29 GROUP BY 1
     ), receipts AS (
       SELECT purchased_at::date AS day,
         (sum(cost) FILTER (WHERE product<>'buyback'))::float8 AS spent,
         (sum(cost) FILTER (WHERE product='buyback'))::float8 AS sales FROM crystal_purchases
       WHERE purchased_at>=current_date-29 GROUP BY 1
     ), credits AS (
       SELECT earned_at::date AS day,sum(amount)::float8 AS earned FROM gem_earnings
       WHERE earned_at>=current_date-29 GROUP BY 1
     ), starts AS (
       SELECT launched_at::date AS day,count(*)::int AS launches FROM project_launches
       WHERE launched_at>=current_date-29 GROUP BY 1
     )
     SELECT day::text, coalesce(registrations,0) AS registrations,coalesce(spent,0) AS spent,
       CASE WHEN day>=$1::timestamptz::date THEN coalesce(active,0) END AS active,
       CASE WHEN day>=$1::timestamptz::date THEN coalesce(guests,0) END AS guests,
       CASE WHEN day>=$1::timestamptz::date THEN coalesce(earned,0)+coalesce(sales,0) END AS earned,
       CASE WHEN day>=$1::timestamptz::date THEN coalesce(launches,0) END AS launches
     FROM dates LEFT JOIN visits USING(day) LEFT JOIN verified USING(day)
       LEFT JOIN receipts USING(day) LEFT JOIN credits USING(day) LEFT JOIN starts USING(day)
     ORDER BY day`,
    [info.since],
  );

  const { rows: projects } = await c.query<Dashboard['projects'][number]>(
    `SELECT project AS id, count(*)::int AS launches,
       count(DISTINCT (user_id,CASE WHEN user_id IS NULL THEN browser END))::int AS players
     FROM project_launches WHERE launched_at>=current_date-($1::int-1) GROUP BY project`,
    [days],
  );
  const { rows: audience } = await c.query<{
    device: string | null;
    country: string | null;
    count: number;
  }>(
    `WITH latest AS (
       SELECT DISTINCT ON (browser) device,country FROM site_visits
       WHERE day>=current_date-($1::int-1) ORDER BY browser,seen_at DESC
     )
     SELECT device,country,count(*)::int AS count FROM latest
     GROUP BY GROUPING SETS ((device),(country)) ORDER BY count DESC,device,country`,
    [days],
  );
  const { rows: recent } = await c.query<Omit<Dashboard['recent'][number], 'at'> & { at: Date }>(
    `WITH events(at,user_id,action,project,gems) AS (
       (SELECT launched_at,user_id,'launch',project,NULL::float8 FROM project_launches ORDER BY 1 DESC LIMIT 12)
       UNION ALL (SELECT verified_at,id,'registration',NULL,NULL FROM users WHERE verified_at IS NOT NULL ORDER BY 1 DESC LIMIT 12)
       UNION ALL (SELECT purchased_at,user_id,CASE product WHEN 'avatar' THEN 'avatar'
         WHEN 'buyback' THEN 'earned' ELSE 'pack' END,NULL,cost
         FROM crystal_purchases ORDER BY 1 DESC LIMIT 12)
       UNION ALL (SELECT earned_at,user_id,'earned',NULL,amount FROM gem_earnings ORDER BY 1 DESC LIMIT 12)
       UNION ALL (SELECT created_at,user_id,'achievement',NULL,NULL FROM achievement_notifications
         WHERE created_at IS NOT NULL AND NOT manual ORDER BY 1 DESC LIMIT 12)
       UNION ALL (SELECT created_at,author_id,'suggestion',NULL,NULL FROM choice_questions
         WHERE author_id IS NOT NULL ORDER BY 1 DESC LIMIT 12)
     )
     SELECT at,action,project,gems,u.nickname,u.public_id AS "publicId"
     FROM events LEFT JOIN users u ON u.id=events.user_id
     WHERE at>=current_date-($1::int-1) ORDER BY at DESC,action,public_id LIMIT 12`,
    [days],
  );

  return {
    days,
    asOf: info.asOf.toISOString(),
    since: info.since.toISOString(),
    active: info.active,
    online: info.online,
    daily,
    projects,
    devices: audience.flatMap((a) => (a.device ? [{ key: a.device, count: a.count }] : [])),
    countries: audience.flatMap((a) => (a.country ? [{ key: a.country, count: a.count }] : [])),
    recent: recent.map((r) => ({ ...r, at: r.at.toISOString() })),
  };
}

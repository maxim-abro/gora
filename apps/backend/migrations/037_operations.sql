-- Additive. Previous API releases may still be serving requests during migration.
ALTER TABLE leaderboard_build ADD COLUMN rules text;
CREATE TABLE site_controls (
  id boolean PRIMARY KEY CHECK(id), revision integer NOT NULL DEFAULT 0,
  maintenance boolean NOT NULL DEFAULT false, flags jsonb NOT NULL DEFAULT '{}'
);
INSERT INTO site_controls(id) VALUES (true);
CREATE TABLE control_history (
  revision integer PRIMARY KEY, changed_at timestamptz NOT NULL DEFAULT now(),
  actor uuid REFERENCES users ON DELETE SET NULL, settings jsonb NOT NULL
);
CREATE TABLE health_samples (
  sampled_at timestamptz PRIMARY KEY DEFAULT now(), cpu real NOT NULL, ram real NOT NULL,
  http real, sql_time real, errors integer NOT NULL
);
CREATE TABLE fault_counts (
  hour timestamptz NOT NULL, component text NOT NULL, version text NOT NULL,
  area text NOT NULL, kind text NOT NULL, hits integer NOT NULL,
  last_seen timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(hour,component,version,area,kind)
);
CREATE TABLE deployed_versions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  component text NOT NULL, version text NOT NULL, sha text NOT NULL, seen_at timestamptz NOT NULL DEFAULT now()
);
-- Keep aggregate drops even when an item has been sold or consumed.
CREATE TABLE daily_drops (
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Moscow')::date,
  source text NOT NULL, rarity text NOT NULL, amount bigint NOT NULL,
  PRIMARY KEY(day,source,rarity)
);

CREATE TABLE retention_totals (
  day date NOT NULL, days integer NOT NULL CHECK(days IN (1,7,30)),
  eligible integer NOT NULL, returned integer NOT NULL,
  PRIMARY KEY(day,days)
);

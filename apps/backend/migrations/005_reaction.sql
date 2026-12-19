-- A pilot is owned by either an account or a guest browser. Its number is public.
CREATE TABLE reaction_players (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  browser_hash bytea UNIQUE,
  signal_id uuid,
  signal_at timestamptz,
  CHECK (num_nonnulls(user_id, browser_hash) = 1),
  CHECK ((signal_id IS NULL) = (signal_at IS NULL))
);

CREATE TABLE reaction_results (
  attempt_id uuid PRIMARY KEY,
  player_id bigint NOT NULL REFERENCES reaction_players(id) ON DELETE CASCADE,
  ms integer NOT NULL CHECK (ms BETWEEN 1 AND 10000),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX reaction_personal_best ON reaction_results (player_id, ms, recorded_at);
CREATE INDEX reaction_recent ON reaction_results (player_id, recorded_at DESC);

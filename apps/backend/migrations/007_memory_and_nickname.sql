-- Initial choices at registration and existing names do not count as changes.
ALTER TABLE users ADD COLUMN nickname_change_available_at timestamptz;

-- One live board per player. Only completed games appear in memory_results.
CREATE TABLE memory_players (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  browser_hash bytea UNIQUE,
  attempt_id uuid,
  started_at timestamptz,
  deck smallint[],
  matched smallint[] NOT NULL DEFAULT '{}',
  flips integer NOT NULL DEFAULT 0,
  last_index smallint,
  CHECK (num_nonnulls(user_id, browser_hash) = 1),
  CHECK (cardinality(deck) = 16),
  CHECK (last_index BETWEEN 0 AND 15)
);
CREATE TABLE memory_results (
  attempt_id uuid PRIMARY KEY,
  player_id bigint NOT NULL REFERENCES memory_players(id) ON DELETE CASCADE,
  moves integer NOT NULL CHECK (moves >= 8),
  ms bigint NOT NULL CHECK (ms > 0),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX memory_personal_best ON memory_results (player_id, moves, ms, recorded_at);

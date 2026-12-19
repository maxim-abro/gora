-- Each revision holds the current offsets from gameplay, plus an audit snapshot.
-- Neither past game results nor purchase receipts are rewritten.
CREATE TABLE progress_changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  xp_adjustment bigint NOT NULL,
  crystal_adjustment bigint NOT NULL,
  granted text[] NOT NULL,
  revoked text[] NOT NULL,
  xp_before bigint NOT NULL,
  xp_after bigint NOT NULL CHECK (xp_after >= 0),
  balance_before bigint NOT NULL,
  balance_after bigint NOT NULL CHECK (balance_after >= 0),
  unlocked_before text[] NOT NULL,
  unlocked_after text[] NOT NULL,
  CHECK (NOT (granted && revoked))
);
CREATE INDEX progress_changes_latest ON progress_changes (user_id, id DESC);

-- A manual explorer grant is not evidence that the old five-game rule was met.
ALTER TABLE achievement_notifications ADD COLUMN manual boolean NOT NULL DEFAULT false;

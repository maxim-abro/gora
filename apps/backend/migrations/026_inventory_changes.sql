-- Additive only. Existing items, purchase receipts and edition counters stay intact.
CREATE TABLE inventory_changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  actor_nickname text,
  user_nickname text,
  created_at timestamptz NOT NULL DEFAULT now(),
  version uuid NOT NULL DEFAULT gen_random_uuid(),
  action text NOT NULL CHECK (action IN ('grant','remove','clear')),
  before_count int NOT NULL CHECK (before_count >= 0),
  after_count int NOT NULL CHECK (after_count >= 0),
  item jsonb,
  removed_forest boolean NOT NULL,
  CHECK ((action='clear') = (item IS NULL)),
  CHECK (CASE action
    WHEN 'grant' THEN after_count = before_count + 1
    WHEN 'remove' THEN after_count = before_count - 1
    WHEN 'clear' THEN before_count > 0 AND after_count = 0 END)
);
CREATE INDEX inventory_changes_latest ON inventory_changes(user_id,id DESC);

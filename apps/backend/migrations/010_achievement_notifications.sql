-- One inbox item per account and achievement, even if two sessions sync together.
-- Historical unlocks have no known timestamp and start out read.
CREATE TABLE achievement_notifications (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  read_at timestamptz,
  PRIMARY KEY (user_id, achievement_id),
  CHECK (created_at IS NOT NULL OR read_at IS NOT NULL)
);

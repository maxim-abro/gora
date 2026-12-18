-- A vote, start or solved board already has a durable identity in its own game.
-- Only the activities which were previously local need another record.
CREATE TABLE activity_results (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity text NOT NULL CHECK (activity IN ('cinema','raid','hero','color')),
  item text NOT NULL,
  played_on date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  best smallint NOT NULL CHECK (best BETWEEN 0 AND 1000),
  PRIMARY KEY (user_id, played_on, activity, item)
);
CREATE INDEX choice_votes_account ON choice_votes (user_id) WHERE user_id IS NOT NULL;

-- Preserve badge IDs and the existing read state. New event IDs have a kind prefix.
CREATE TABLE account_events (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('level','suggested','approved','rejected')),
  level integer CHECK (level >= 2),
  question_id text REFERENCES choice_questions(id) ON DELETE CASCADE,
  id text GENERATED ALWAYS AS (kind || '-' || coalesce(question_id, level::text)) STORED,
  created_at timestamptz DEFAULT now(),
  read_at timestamptz,
  PRIMARY KEY (user_id, id),
  CHECK ((kind='level') = (level IS NOT NULL)),
  CHECK ((kind='level') = (question_id IS NULL)),
  CHECK (created_at IS NOT NULL OR read_at IS NOT NULL)
);
CREATE INDEX account_events_unread ON account_events (user_id) WHERE read_at IS NULL;
CREATE INDEX account_events_recent ON account_events (user_id, created_at DESC NULLS LAST);
CREATE INDEX account_events_levels ON account_events (user_id, level DESC) WHERE kind='level';
CREATE INDEX account_events_question ON account_events (question_id) WHERE question_id IS NOT NULL;

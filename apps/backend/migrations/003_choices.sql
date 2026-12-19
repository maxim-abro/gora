CREATE TABLE choice_votes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id text NOT NULL,
  option_id text NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (question_id, user_id),
  UNIQUE (question_id, id)
);
CREATE INDEX choice_totals ON choice_votes (question_id, option_id);

-- Multiple browsers can point at the same account vote. Only votes count towards totals.
CREATE TABLE choice_browsers (
  question_id text NOT NULL,
  browser_hash bytea NOT NULL,
  vote_id bigint NOT NULL,
  PRIMARY KEY (browser_hash, question_id),
  FOREIGN KEY (question_id, vote_id) REFERENCES choice_votes(question_id, id) ON DELETE CASCADE
);

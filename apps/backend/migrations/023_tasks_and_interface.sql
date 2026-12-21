CREATE TABLE admin_tasks (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 1500),
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE INDEX admin_tasks_owner ON admin_tasks(owner_id, created_at DESC);

CREATE TABLE interface_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id integer NOT NULL REFERENCES game_catalog(id),
  image bytea NOT NULL CHECK (octet_length(image) BETWEEN 1 AND 196608),
  -- Only bundled illustrations can be vectors. Admin uploads are always WebP.
  vector boolean NOT NULL DEFAULT false,
  note text NOT NULL DEFAULT '' CHECK (length(note) <= 320),
  published boolean NOT NULL DEFAULT false,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Keep a fixed upper bound on the staging area, even if a tab is closed mid-upload.
CREATE TABLE interface_uploads (
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  upload_id uuid NOT NULL,
  part smallint NOT NULL CHECK (part BETWEEN 0 AND 23),
  piece bytea NOT NULL CHECK (octet_length(piece) BETWEEN 1 AND 8192),
  PRIMARY KEY(owner_id,part)
);

CREATE TABLE interface_players (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  browser_hash bytea UNIQUE,
  CHECK (num_nonnulls(user_id,browser_hash) = 1),
  current_id uuid REFERENCES interface_rounds(id),
  current_revision integer,
  attempt_id uuid,
  seen uuid[] NOT NULL DEFAULT '{}',
  correct integer NOT NULL DEFAULT 0,
  last_attempt uuid,
  last_result jsonb
);
-- A replay cannot change first-try stats or earn a second award.
CREATE TABLE interface_answers (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  round_id uuid NOT NULL REFERENCES interface_rounds(id),
  correct boolean NOT NULL,
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,round_id)
);

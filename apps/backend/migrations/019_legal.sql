CREATE TABLE legal_operator (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  info jsonb NOT NULL
);
CREATE TABLE legal_versions (
  key text NOT NULL,
  version int NOT NULL,
  required int NOT NULL CHECK (required BETWEEN 1 AND version),
  title text NOT NULL,
  body text NOT NULL,
  note text NOT NULL,
  editor uuid REFERENCES users ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(key,version)
);
CREATE VIEW legal_current AS
  SELECT DISTINCT ON (key) * FROM legal_versions ORDER BY key,version DESC;

CREATE TABLE legal_reviews (
  key text PRIMARY KEY, reviewed_at timestamptz NOT NULL DEFAULT now(),
  reviewer uuid REFERENCES users ON DELETE SET NULL
);
CREATE TABLE legal_drafts (
  key text PRIMARY KEY, base integer NOT NULL,
  revision integer NOT NULL, body text NOT NULL,
  FOREIGN KEY(key,base) REFERENCES legal_versions(key,version)
);
CREATE TABLE legal_receipts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid REFERENCES users ON DELETE CASCADE,
  browser bytea,
  key text NOT NULL, version integer NOT NULL,
  granted boolean NOT NULL,
  options jsonb,
  signer text,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(key,version) REFERENCES legal_versions(key,version),
  CHECK (num_nonnulls(user_id,browser)=1),
  CHECK ((key='cookies')=(browser IS NOT NULL))
);
CREATE INDEX legal_account ON legal_receipts(user_id,key,id DESC) WHERE user_id IS NOT NULL;
CREATE INDEX legal_browser ON legal_receipts(browser,id DESC) WHERE browser IS NOT NULL;
CREATE TABLE legal_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL, email text NOT NULL, message text NOT NULL,
  version int NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz, closed_by uuid REFERENCES users ON DELETE SET NULL
);
CREATE INDEX legal_queue ON legal_tickets(closed_at,created_at DESC);
CREATE TABLE privacy_checks (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  passed_at timestamptz NOT NULL DEFAULT now()
);

-- Revocation and material revisions take effect on every public API path.
CREATE VIEW sharing_permissions AS
  SELECT user_id,(options->>'profile')::boolean AS profile,(options->>'ranking')::boolean AS ranking,
         (options->>'badges')::boolean AS badges,(options->>'stats')::boolean AS stats
  FROM (SELECT DISTINCT ON (user_id) * FROM legal_receipts WHERE key='publication'
        ORDER BY user_id,id DESC) r
  WHERE granted AND version >= (SELECT required FROM legal_current WHERE key='publication')
    AND EXISTS (SELECT 1 FROM legal_receipts t WHERE t.user_id=r.user_id AND t.key='terms'
        AND t.granted AND t.version >= (SELECT required FROM legal_current WHERE key='terms'));

-- Keep administrative actions with an empty actor or subject when a former member leaves.
ALTER TABLE role_changes ALTER COLUMN user_id DROP NOT NULL, ALTER COLUMN actor_id DROP NOT NULL;
ALTER TABLE access_changes ALTER COLUMN actor_id DROP NOT NULL;

CREATE TABLE anonymous_choices (
  question_id text NOT NULL REFERENCES choice_questions(id),
  option_id text NOT NULL, votes bigint NOT NULL CHECK(votes>0),
  PRIMARY KEY(question_id, option_id)
);

-- Deduplication uses scoped pseudonyms. Only the total number of credited votes
-- is associated with an account. The application completes the conversion on first startup.
CREATE TABLE choice_key_check (fingerprint bytea PRIMARY KEY);
CREATE TABLE choice_credits (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  votes int NOT NULL CHECK (votes>0)
);

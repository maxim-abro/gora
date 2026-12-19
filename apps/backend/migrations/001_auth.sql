CREATE TABLE users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL UNIQUE CHECK(email = lower(email)),
 password_hash text NOT NULL,
 role text NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 verified_at timestamptz,
 temporary_until timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 password_changed_at timestamptz NOT NULL DEFAULT now(),
 CHECK (role = 'user' OR verified_at IS NOT NULL)
);
CREATE TABLE sessions (
 digest bytea PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions(user_id);
CREATE INDEX sessions_expiry_idx ON sessions(expires_at);
CREATE TABLE email_tokens (
 digest bytea PRIMARY KEY,
 purpose text NOT NULL CHECK (purpose IN ('verify','reset')),
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL,
 UNIQUE(user_id, purpose)
);
CREATE INDEX email_tokens_expiry_idx ON email_tokens(expires_at);
CREATE TABLE role_changes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id uuid NOT NULL REFERENCES users(id),
 user_id uuid NOT NULL REFERENCES users(id),
 old_role text NOT NULL,
 new_role text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);

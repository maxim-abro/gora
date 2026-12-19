ALTER TABLE users ADD COLUMN blocked_at timestamptz;
CREATE INDEX users_created_idx ON users(created_at DESC, id);
CREATE TABLE access_changes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id uuid NOT NULL REFERENCES users(id),
 user_id uuid REFERENCES users(id) ON DELETE SET NULL,
 action text NOT NULL CHECK (action IN ('block','unblock','revoke')),
 created_at timestamptz NOT NULL DEFAULT now()
);

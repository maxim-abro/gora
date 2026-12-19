-- A missing seed keeps the original public-ID portrait. Public links never change.
ALTER TABLE users ADD COLUMN avatar_seed text;

-- One receipt per purchase. Keep the actual price even if the shop price changes.
CREATE TABLE crystal_purchases (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product text NOT NULL,
  item text NOT NULL,
  cost integer NOT NULL CHECK (cost > 0),
  purchased_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product, item)
);

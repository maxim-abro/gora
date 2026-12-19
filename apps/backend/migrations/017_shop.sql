-- Issued copies never go back into stock, even after a profile is removed.
CREATE TABLE legendary_editions (
  theme text NOT NULL CHECK (theme IN ('frost', 'neon', 'sun')),
  slot text NOT NULL CHECK (slot IN ('frame', 'background', 'nickname')),
  capacity int NOT NULL DEFAULT 50 CHECK (capacity > 0),
  issued int NOT NULL DEFAULT 0 CHECK (issued BETWEEN 0 AND capacity),
  PRIMARY KEY (theme, slot)
);
INSERT INTO legendary_editions (theme, slot)
SELECT theme, slot FROM unnest(ARRAY['frost','neon','sun']) AS theme
CROSS JOIN unnest(ARRAY['frame','background','nickname']) AS slot;

-- The receipt stays with the buyer. Each copy has an independent mutable owner.
CREATE TABLE cosmetic_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  buyer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  order_id uuid NOT NULL,
  theme text NOT NULL,
  slot text NOT NULL,
  rarity text NOT NULL CHECK (rarity IN ('common','uncommon','rare','epic','legendary')),
  serial integer CHECK (serial > 0),
  equipped boolean NOT NULL DEFAULT false,
  received_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((rarity='legendary') = (serial IS NOT NULL)),
  FOREIGN KEY (theme,slot) REFERENCES legendary_editions(theme,slot),
  UNIQUE (theme,slot,serial),
  UNIQUE (buyer_id,order_id,slot)
);
CREATE INDEX cosmetic_inventory ON cosmetic_items(owner_id,received_at DESC);
CREATE UNIQUE INDEX one_equipped_per_slot ON cosmetic_items(owner_id,slot) WHERE equipped;
CREATE UNIQUE INDEX pack_order_key ON crystal_purchases(user_id,item) WHERE product LIKE 'pack:%';
ALTER TABLE users ADD COLUMN outfit_completed_at timestamptz;

-- Only appearance goes into public responses. No serials, balances or instance IDs.
CREATE VIEW player_outfits AS
SELECT owner_id, jsonb_object_agg(slot, jsonb_build_object('theme',theme,'rarity',rarity)) AS outfit
FROM cosmetic_items WHERE equipped GROUP BY owner_id;

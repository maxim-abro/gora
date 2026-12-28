-- An unused level pack is an entitlement, not an item to sell or transfer.
-- Keep one receipt per opened pack, including a zero-cost one for each reward.
ALTER TABLE crystal_purchases DROP CONSTRAINT crystal_purchases_cost_check,
  ADD CONSTRAINT crystal_purchases_cost_check CHECK (
    cost > 0 OR (cost = 0 AND (product = 'pack:mixed' OR product LIKE 'pack:mixed:5:%'))
  );

-- Unlocks use the historical high level in account_events. Only the choice
-- of worn frame is mutable. Regular items keep their original IDs and slots.
CREATE TABLE equipped_level_frames (
  owner_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  level smallint NOT NULL CHECK (level BETWEEN 10 AND 100 AND level % 10 = 0)
);

CREATE OR REPLACE VIEW player_outfits AS
WITH regular AS (
  SELECT owner_id, jsonb_object_agg(slot, jsonb_build_object('theme',theme,'rarity',rarity)) AS outfit
  FROM cosmetic_items WHERE equipped GROUP BY owner_id
)
SELECT owner_id, CASE WHEN f.level IS NULL OR r.outfit ? 'frame' THEN r.outfit
  ELSE coalesce(r.outfit,'{}'::jsonb) || jsonb_build_object('levelFrame', f.level)
  END AS outfit
FROM regular r FULL JOIN equipped_level_frames f USING(owner_id);

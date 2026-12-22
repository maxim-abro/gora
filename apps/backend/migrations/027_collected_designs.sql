-- One discovery per player and design. Selling or clearing items changes ownership
-- only. Collecting another numbered copy of a known design is not a discovery.
CREATE TABLE collected_designs (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  theme text NOT NULL,
  slot text NOT NULL,
  rarity text NOT NULL,
  PRIMARY KEY (user_id, theme, rarity, slot)
);

CREATE FUNCTION collect_cosmetic_design() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO collected_designs(user_id,theme,slot,rarity)
  VALUES (NEW.owner_id,NEW.theme,NEW.slot,NEW.rarity)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

-- Install before the backfill so a pack opened during deployment cannot be missed.
CREATE TRIGGER collect_design AFTER INSERT OR UPDATE OF owner_id ON cosmetic_items
FOR EACH ROW EXECUTE FUNCTION collect_cosmetic_design();

-- Older single-item edits retain their design. A pre-migration clear recorded
-- only totals, so there is no way to infer other designs from that operation.
INSERT INTO collected_designs(user_id,theme,slot,rarity)
SELECT owner_id,theme,slot,rarity FROM cosmetic_items
UNION
SELECT user_id,item->>'theme',item->>'slot',item->>'rarity'
FROM inventory_changes WHERE item IS NOT NULL;

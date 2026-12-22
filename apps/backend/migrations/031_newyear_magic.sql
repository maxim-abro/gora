-- Snapshot and check the existing edition counters under the same lock as
-- the constraint change. Inventory and the free list remain untouched.
LOCK TABLE legendary_editions IN ACCESS EXCLUSIVE MODE;
CREATE TABLE legendary_editions_before_031 (LIKE legendary_editions INCLUDING ALL);
INSERT INTO legendary_editions_before_031 SELECT * FROM legendary_editions;
DO $$
BEGIN
  IF (SELECT count(*) FROM legendary_editions_before_031) <> 15 OR
     EXISTS (SELECT * FROM legendary_editions EXCEPT SELECT * FROM legendary_editions_before_031)
  THEN RAISE EXCEPTION 'Cannot verify the original edition counters';
  END IF;
END $$;

ALTER TABLE legendary_editions DROP CONSTRAINT legendary_editions_theme_check,
  ADD CONSTRAINT legendary_editions_theme_check CHECK (theme IN ('frost','neon','sun','forest','racing','newyear','magic'));
INSERT INTO legendary_editions(theme, slot)
SELECT theme, slot FROM unnest(ARRAY['newyear','magic']) AS theme
CROSS JOIN unnest(ARRAY['frame','background','nickname']) AS slot;

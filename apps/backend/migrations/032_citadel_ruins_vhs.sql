-- Verify a backup of all existing counters before extending the catalog.
-- No item, ownership, collection or returned serial is rewritten.
LOCK TABLE legendary_editions IN ACCESS EXCLUSIVE MODE;
CREATE TABLE legendary_editions_before_032 (LIKE legendary_editions INCLUDING ALL);
INSERT INTO legendary_editions_before_032 SELECT * FROM legendary_editions;
DO $$
BEGIN
  IF (SELECT count(*) FROM legendary_editions_before_032) <> 21 OR
     EXISTS (SELECT * FROM legendary_editions EXCEPT SELECT * FROM legendary_editions_before_032)
  THEN RAISE EXCEPTION 'Cannot verify the original edition counters';
  END IF;
END $$;

ALTER TABLE legendary_editions DROP CONSTRAINT legendary_editions_theme_check,
  ADD CONSTRAINT legendary_editions_theme_check CHECK (
    theme IN ('frost','neon','sun','forest','racing','newyear','magic','citadel','ruins','vhs')
  );
INSERT INTO legendary_editions(theme, slot)
SELECT theme, slot FROM unnest(ARRAY['citadel','ruins','vhs']) AS theme
CROSS JOIN unnest(ARRAY['frame','background','nickname']) AS slot;

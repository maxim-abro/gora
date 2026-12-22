-- Snapshot and check the only table that changes before extending its theme list.
-- The deployment runs this file and the schema marker in the same transaction.
LOCK TABLE legendary_editions IN ACCESS EXCLUSIVE MODE;
CREATE TABLE legendary_editions_before_025 (LIKE legendary_editions INCLUDING ALL);
INSERT INTO legendary_editions_before_025 SELECT * FROM legendary_editions;
DO $$
BEGIN
  IF (SELECT count(*) FROM legendary_editions_before_025) <> 9 OR
     EXISTS (SELECT * FROM legendary_editions EXCEPT SELECT * FROM legendary_editions_before_025)
  THEN RAISE EXCEPTION 'Cannot verify the original edition counters';
  END IF;
END $$;

ALTER TABLE legendary_editions DROP CONSTRAINT legendary_editions_theme_check,
  ADD CONSTRAINT legendary_editions_theme_check CHECK (theme IN ('frost','neon','sun','forest'));
INSERT INTO legendary_editions(theme, slot)
VALUES ('forest','frame'), ('forest','background'), ('forest','nickname');

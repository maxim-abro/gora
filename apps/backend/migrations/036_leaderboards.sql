-- Additive: old servers still read and write the original results and camps.
-- NULL identifies a checkpoint created before rules negotiation.
ALTER TABLE ascent_camps ADD COLUMN rules_version integer;

CREATE TABLE player_summary (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  xp bigint NOT NULL CHECK (xp >= 0),
  level integer NOT NULL,
  unlocked integer NOT NULL,
  milestones text
);
CREATE INDEX player_xp_top ON player_summary (xp DESC,user_id) WHERE xp>0;
CREATE TABLE leaderboard_build (id boolean PRIMARY KEY CHECK(id), version integer NOT NULL);

-- A pilot can be a guest. Windows end at the newest attempt, ties use
-- attempt_id in exactly the same order as the five displayed recent starts.
CREATE TABLE reaction_summary (
  player_id bigint PRIMARY KEY REFERENCES reaction_players ON DELETE CASCADE,
  starts integer NOT NULL,
  best integer NOT NULL,
  best_at timestamptz NOT NULL,
  five_total integer,
  five_at timestamptz,
  latest_at timestamptz NOT NULL,
  latest_id uuid NOT NULL
);
CREATE INDEX reaction_single_top ON reaction_summary (best,best_at,player_id);
CREATE INDEX reaction_five_top ON reaction_summary (five_total,five_at,player_id) WHERE five_total IS NOT NULL;
CREATE INDEX reaction_series_order ON reaction_results (player_id,recorded_at DESC,attempt_id DESC) INCLUDE (ms);

CREATE VIEW reaction_history_summary AS
WITH windows AS (
  SELECT player_id,attempt_id,ms,recorded_at,
    CASE WHEN count(*) OVER recent=5 THEN (sum(ms) OVER recent)::int END AS total
  FROM reaction_results
  WINDOW recent AS (PARTITION BY player_id ORDER BY recorded_at DESC,attempt_id DESC
                    ROWS BETWEEN CURRENT ROW AND 4 FOLLOWING)
), scores AS (
  SELECT *,min(ms) OVER w AS best,min(total) OVER w AS five_total
  FROM windows WINDOW w AS (PARTITION BY player_id)
)
SELECT player_id,count(*)::int AS starts,best,min(recorded_at) FILTER(WHERE ms=best) AS best_at,
       five_total,min(recorded_at) FILTER(WHERE total=five_total) AS five_at,
       max(recorded_at) AS latest_at,(array_agg(attempt_id ORDER BY recorded_at DESC,attempt_id DESC))[1] AS latest_id
FROM scores GROUP BY player_id,best,five_total;

INSERT INTO reaction_summary SELECT * FROM reaction_history_summary;

-- Recompute only affected pilots for imports and maintenance. Normal finish
-- requests are serialized per pilot by resolvePlayer and read just five rows.
CREATE FUNCTION rebuild_pilot(p bigint) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM reaction_summary WHERE player_id=p;
  INSERT INTO reaction_summary SELECT * FROM reaction_history_summary WHERE player_id=p;
END $$;

CREATE FUNCTION refresh_pilots() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  r reaction_results%ROWTYPE;
  p bigint;
  total integer;
BEGIN
  IF TG_OP='DELETE' THEN
    FOR p IN SELECT DISTINCT player_id FROM removed LOOP
      IF EXISTS (SELECT FROM reaction_players WHERE id=p) THEN PERFORM rebuild_pilot(p); END IF;
    END LOOP;
  ELSIF TG_OP='UPDATE' THEN
    FOR p IN SELECT player_id FROM removed UNION SELECT player_id FROM added LOOP
      PERFORM rebuild_pilot(p);
    END LOOP;
  ELSIF (SELECT count(*) FROM added)=1 THEN
    SELECT * INTO r FROM added;
    IF EXISTS (SELECT FROM reaction_summary WHERE player_id=r.player_id AND
               (latest_at,latest_id) >= (r.recorded_at,r.attempt_id)) THEN
      PERFORM rebuild_pilot(r.player_id);
      RETURN NULL;
    END IF;
    SELECT CASE WHEN count(*)=5 THEN sum(ms)::int END INTO total
      FROM (SELECT ms FROM reaction_results WHERE player_id=r.player_id
            ORDER BY recorded_at DESC,attempt_id DESC LIMIT 5) recent;
    INSERT INTO reaction_summary AS s VALUES
      (r.player_id,1,r.ms,r.recorded_at,total,CASE WHEN total IS NOT NULL THEN r.recorded_at END,
       r.recorded_at,r.attempt_id)
    ON CONFLICT(player_id) DO UPDATE SET
      starts=s.starts+1,best=least(s.best,r.ms),
      best_at=CASE WHEN r.ms<s.best THEN r.recorded_at ELSE s.best_at END,
      five_total=least(s.five_total,total),
      five_at=CASE WHEN s.five_total IS NULL OR total<s.five_total THEN excluded.five_at ELSE s.five_at END,
      latest_at=r.recorded_at,latest_id=r.attempt_id;
  ELSE
    DELETE FROM reaction_summary WHERE player_id IN (SELECT player_id FROM added);
    INSERT INTO reaction_summary SELECT * FROM reaction_history_summary
      WHERE player_id IN (SELECT player_id FROM added);
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER pilot_insert AFTER INSERT ON reaction_results REFERENCING NEW TABLE AS added
  FOR EACH STATEMENT EXECUTE FUNCTION refresh_pilots();
CREATE TRIGGER pilot_edit AFTER UPDATE ON reaction_results REFERENCING OLD TABLE AS removed NEW TABLE AS added
  FOR EACH STATEMENT EXECUTE FUNCTION refresh_pilots();
CREATE TRIGGER pilot_remove AFTER DELETE ON reaction_results REFERENCING OLD TABLE AS removed
  FOR EACH STATEMENT EXECUTE FUNCTION refresh_pilots();

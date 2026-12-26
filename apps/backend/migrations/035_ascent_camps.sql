-- Existing XP stays in ascent_trials. Check a recovery copy before enabling the
-- new ledger. The composite FK removes archived records on account/reset deletion.
LOCK TABLE ascent_trials IN SHARE MODE;
CREATE TABLE ascent_trials_before_035 (
  LIKE ascent_trials INCLUDING ALL,
  FOREIGN KEY (user_id,mode,route_day) REFERENCES ascent_trials(user_id,mode,route_day) ON DELETE CASCADE
);
INSERT INTO ascent_trials_before_035 SELECT * FROM ascent_trials;
DO $$
BEGIN
  IF (SELECT count(*) FROM ascent_trials) <> (SELECT count(*) FROM ascent_trials_before_035)
     OR EXISTS (SELECT * FROM ascent_trials EXCEPT SELECT * FROM ascent_trials_before_035)
  THEN RAISE EXCEPTION 'Cannot verify ascent history';
  END IF;
END $$;

-- One small checkpoint per account. No raw action logs or individual coins.
CREATE TABLE ascent_camps (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  revision uuid NOT NULL DEFAULT gen_random_uuid(),
  last_action text,
  state jsonb NOT NULL,
  trained boolean NOT NULL DEFAULT false
);

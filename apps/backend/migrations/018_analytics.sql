-- Timestamps and reporting dates are server-owned. Store neither addresses nor raw user agents.
CREATE TABLE site_visits (
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Moscow')::date,
  browser bytea NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  device text NOT NULL,
  country text NOT NULL,
  seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (day, browser, user_id)
);
CREATE INDEX site_visits_recent ON site_visits(seen_at DESC);
CREATE INDEX site_visits_browser ON site_visits(browser, seen_at DESC);
CREATE TABLE project_launches (
  id uuid PRIMARY KEY,
  project text NOT NULL,
  browser bytea NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  launched_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX project_launches_recent ON project_launches(launched_at DESC);

-- Analytics only. The wallet continues to be computed from gameplay and receipts.
CREATE TABLE earnings_checkpoints (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total bigint NOT NULL CHECK (total >= 0)
);
CREATE TABLE gem_earnings (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount bigint NOT NULL CHECK (amount > 0),
  earned_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gem_earnings_recent ON gem_earnings(earned_at DESC);
CREATE INDEX purchases_recent ON crystal_purchases(purchased_at DESC);
CREATE INDEX verified_recent ON users(verified_at DESC) WHERE verified_at IS NOT NULL;
CREATE INDEX achievement_recent ON achievement_notifications(created_at DESC) WHERE created_at IS NOT NULL;

-- Only invalidate the admin view after commit. Regular heartbeats stay silent.
CREATE FUNCTION invalidate_dashboard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_notify('gora_dashboard', 'changed');
  RETURN NULL;
END;
$$;
CREATE TRIGGER dashboard_visit AFTER INSERT ON site_visits
FOR EACH ROW EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_return AFTER UPDATE ON site_visits
FOR EACH ROW WHEN (NEW.seen_at - OLD.seen_at >= interval '60 seconds'
  OR NEW.device <> OLD.device OR NEW.country <> OLD.country)
EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_launch AFTER INSERT ON project_launches
FOR EACH ROW EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_earned AFTER INSERT ON gem_earnings
FOR EACH ROW EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_spent AFTER INSERT ON crystal_purchases
FOR EACH ROW EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_suggestion AFTER INSERT ON choice_questions
FOR EACH ROW WHEN (NEW.author_id IS NOT NULL) EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_badge AFTER INSERT ON achievement_notifications
FOR EACH ROW WHEN (NEW.created_at IS NOT NULL AND NOT NEW.manual) EXECUTE FUNCTION invalidate_dashboard();
CREATE TRIGGER dashboard_registered AFTER INSERT OR UPDATE OF verified_at ON users
FOR EACH ROW WHEN (NEW.verified_at IS NOT NULL) EXECUTE FUNCTION invalidate_dashboard();

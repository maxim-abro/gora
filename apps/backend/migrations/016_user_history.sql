-- Keep the existing event tables as the only source of account changes.
-- NULL means the snapshot predates this migration, '' means there was no nickname.
ALTER TABLE role_changes ADD COLUMN actor_nickname text, ADD COLUMN user_nickname text,
  ADD COLUMN sessions_before integer;
ALTER TABLE access_changes ADD COLUMN actor_nickname text, ADD COLUMN user_nickname text,
  ADD COLUMN sessions_before integer;
ALTER TABLE progress_changes ADD COLUMN actor_nickname text, ADD COLUMN user_nickname text;

CREATE FUNCTION snapshot_user_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  SELECT coalesce(nickname,'') INTO NEW.actor_nickname FROM users WHERE id=NEW.actor_id;
  SELECT coalesce(nickname,'') INTO NEW.user_nickname FROM users WHERE id=NEW.user_id;
  -- Role and access events are inserted immediately before revoking sessions.
  IF TG_TABLE_NAME <> 'progress_changes' THEN
    SELECT count(*) INTO NEW.sessions_before FROM sessions
      WHERE user_id=NEW.user_id AND expires_at>now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER role_change_snapshot BEFORE INSERT ON role_changes
  FOR EACH ROW EXECUTE FUNCTION snapshot_user_change();
CREATE TRIGGER access_change_snapshot BEFORE INSERT ON access_changes
  FOR EACH ROW EXECUTE FUNCTION snapshot_user_change();
CREATE TRIGGER progress_change_snapshot BEFORE INSERT ON progress_changes
  FOR EACH ROW EXECUTE FUNCTION snapshot_user_change();

CREATE INDEX role_changes_user_time ON role_changes(user_id, created_at DESC, id DESC);
CREATE INDEX access_changes_user_time ON access_changes(user_id, created_at DESC, id DESC);

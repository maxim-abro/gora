-- NOTIFY is delivered only after commit. Equal messages in one transaction
-- collapse into one refresh, even when an approval also unlocks a badge and level.
CREATE FUNCTION notify_gora_inbox() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM pg_notify('gora_session_changed', OLD.user_id::text);
  ELSE
    PERFORM pg_notify('gora_inbox_changed', NEW.user_id::text);
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER account_event_changed AFTER INSERT OR UPDATE OF read_at ON account_events
FOR EACH ROW EXECUTE FUNCTION notify_gora_inbox();
CREATE TRIGGER achievement_changed AFTER INSERT OR UPDATE OF read_at ON achievement_notifications
FOR EACH ROW EXECUTE FUNCTION notify_gora_inbox();
CREATE TRIGGER session_removed AFTER DELETE ON sessions
FOR EACH ROW EXECUTE FUNCTION notify_gora_inbox();

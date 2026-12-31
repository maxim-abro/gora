-- The runner wraps this file and the migration marker in the same transaction.
-- These five copies were made by 025, 030, 031, 032 and 035. Never match by suffix.
SET LOCAL lock_timeout = '2s';
DO $retire$
DECLARE
  ns text := current_schema();
  item record;
  copy_oid oid;
  source_oid oid;
  unsafe boolean;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('legendary_editions_before_025', 'legendary_editions', 9),
    ('legendary_editions_before_030', 'legendary_editions', 12),
    ('legendary_editions_before_031', 'legendary_editions', 15),
    ('legendary_editions_before_032', 'legendary_editions', 21),
    ('ascent_trials_before_035', 'ascent_trials', NULL)
  ) AS snapshots(copy_name, source_name, expected_count) LOOP
    copy_oid := to_regclass(format('%I.%I', ns, item.copy_name));
    IF copy_oid IS NULL THEN CONTINUE; END IF;
    source_oid := to_regclass(format('%I.%I', ns, item.source_name));
    IF source_oid IS NULL OR NOT EXISTS (
      SELECT FROM pg_class WHERE oid=copy_oid AND relkind='r' AND NOT relispartition
    ) THEN RAISE EXCEPTION 'Unexpected snapshot or missing source: %', item.copy_name; END IF;
    EXECUTE format('LOCK TABLE ONLY %I.%I IN ACCESS EXCLUSIVE MODE', ns, item.copy_name);
    IF EXISTS (SELECT FROM pg_inherits WHERE inhparent=copy_oid OR inhrelid=copy_oid)
       OR EXISTS (SELECT FROM pg_trigger WHERE tgrelid=copy_oid AND NOT tgisinternal)
       OR EXISTS (SELECT FROM pg_policy WHERE polrelid=copy_oid)
       OR (SELECT array_agg(ROW(attname,atttypid,atttypmod,attnotnull) ORDER BY attnum)
           FROM pg_attribute WHERE attrelid=copy_oid AND attnum>0 AND NOT attisdropped)
          IS DISTINCT FROM
          (SELECT array_agg(ROW(attname,atttypid,atttypmod,attnotnull) ORDER BY attnum)
           FROM pg_attribute WHERE attrelid=source_oid AND attnum>0 AND NOT attisdropped)
    THEN RAISE EXCEPTION 'Snapshot structure changed: %', item.copy_name; END IF;

    IF item.expected_count IS NOT NULL THEN
      -- issued is a high-water mark. Returned numbers are tracked separately.
      EXECUTE format('SELECT count(*) <> $1 OR count(DISTINCT (s.theme,s.slot)) <> $1
        OR bool_or(l.theme IS NULL OR l.capacity <> s.capacity OR l.issued < s.issued)
        FROM %I.%I s LEFT JOIN %I.%I l USING(theme,slot)',
        ns, item.copy_name, ns, item.source_name)
      INTO unsafe USING item.expected_count;
    ELSE
      -- Current history may contain additional runs since migration 035.
      EXECUTE format('SELECT EXISTS (
        SELECT FROM %I.%I s WHERE NOT EXISTS (
          SELECT FROM %I.%I l WHERE (l.user_id,l.mode,l.route_day)=(s.user_id,s.mode,s.route_day)
        ))', ns, item.copy_name, ns, item.source_name)
      INTO unsafe;
    END IF;
    IF unsafe THEN RAISE EXCEPTION 'Snapshot does not match live data: %', item.copy_name; END IF;
    EXECUTE format('DROP TABLE %I.%I RESTRICT', ns, item.copy_name);
  END LOOP;
END $retire$;
SET LOCAL lock_timeout = DEFAULT;

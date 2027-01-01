-- API 3.36.1 already searches these namespaces. The journal and catalog stay
-- at the root so both releases can discover the installation during a switch.
SET LOCAL lock_timeout = '2s';
DO $move$
DECLARE
  root text := current_schema();
  prefix text := CASE WHEN root='public' THEN '' ELSE root || '_' END;
  item record;
  target text;
  relation text;
  entries text;
BEGIN
  IF root IS NULL OR (root <> 'public' AND root !~ '^test_[0-9a-f]{20}$') THEN
    RAISE EXCEPTION 'Unexpected GORA schema: %', root;
  END IF;

  -- Bind the existing allowlist to regclass constants before the move.
  -- Dependencies follow the original tables, including after pg_dump/restore.
  IF (SELECT count(*) FROM gora_table_catalog) <> 65 THEN
    RAISE EXCEPTION 'Incomplete pre-migration table catalog';
  END IF;
  SELECT string_agg(format('(%L::regclass, %L, %L)', format('%I.%I', root, table_name),
                           entity, purpose), ', ' ORDER BY table_name)
    INTO entries FROM gora_table_catalog;
  EXECUTE format($view$
    CREATE OR REPLACE VIEW %I.gora_table_catalog WITH (security_invoker = true, security_barrier = true) AS
    WITH catalog(relid, entity, purpose) AS (VALUES %s)
    SELECT m.entity, c.relname::text COLLATE "default" AS table_name, m.purpose,
           pg_total_relation_size(c.oid) AS total_bytes,
           CASE WHEN c.reltuples >= 0 THEN c.reltuples::bigint END AS estimated_rows,
           n.nspname::text AS schema_name
    FROM catalog m JOIN pg_class c ON c.oid=m.relid
    JOIN pg_namespace n ON n.oid=c.relnamespace
  $view$, root, entries);

  -- SET SCHEMA moves each relation with its indexes, constraints and owned
  -- sequences. No data copies, compatibility tables or global role changes.
  FOR item IN SELECT * FROM (VALUES
    ('accounts', ARRAY['users', 'sessions', 'email_tokens']),
    ('admin', ARRAY['admin_tasks', 'role_changes', 'access_changes', 'inventory_changes', 'progress_changes']),
    ('legal', ARRAY['legal_operator', 'legal_versions', 'legal_reviews', 'legal_drafts', 'legal_receipts', 'legal_tickets', 'privacy_checks']),
    ('progress', ARRAY['activity_results', 'account_events', 'achievement_notifications', 'player_summary', 'leaderboard_build']),
    ('inventory', ARRAY['crystal_purchases', 'cosmetic_items', 'collected_designs', 'legendary_editions', 'legendary_returns', 'equipped_level_frames']),
    ('choices', ARRAY['choice_questions', 'choice_votes', 'choice_browsers', 'anonymous_choices', 'choice_credits', 'choice_key_check']),
    ('reaction', ARRAY['reaction_players', 'reaction_results', 'reaction_summary']),
    ('memory', ARRAY['memory_players', 'memory_results']),
    ('ascent', ARRAY['ascent_camps', 'ascent_summits', 'ascent_trials']),
    ('catalog', ARRAY['game_catalog', 'game_terms']),
    ('interface_quiz', ARRAY['interface_rounds', 'interface_uploads', 'interface_players', 'interface_answers']),
    ('franchises', ARRAY['franchise_entries', 'franchise_images', 'franchise_media', 'franchise_uploads', 'franchise_reads']),
    ('ai', ARRAY['ai_jobs', 'ai_job_events']),
    ('analytics', ARRAY['site_visits', 'project_launches', 'retention_totals', 'earnings_checkpoints', 'gem_earnings', 'daily_drops']),
    ('operations', ARRAY['site_controls', 'control_history', 'deployed_versions', 'health_samples', 'fault_counts'])
  ) AS map(domain, relations) LOOP
    target := prefix || item.domain;
    IF NOT (target = ANY(current_schemas(false))) OR NOT EXISTS (
      SELECT FROM pg_namespace WHERE nspname=target AND nspowner=(SELECT oid FROM pg_roles WHERE rolname=current_user)
    ) THEN
      RAISE EXCEPTION 'Missing or untrusted domain schema: %', target;
    END IF;
    FOREACH relation IN ARRAY item.relations LOOP
      EXECUTE format('ALTER TABLE %I.%I SET SCHEMA %I', root, relation, target);
    END LOOP;
  END LOOP;

  FOR item IN SELECT * FROM (VALUES
    ('legal', 'legal_current'), ('legal', 'sharing_permissions'),
    ('inventory', 'player_outfits'), ('reaction', 'reaction_history_summary')
  ) AS map(domain, view_name) LOOP
    EXECUTE format('ALTER VIEW %I.%I SET SCHEMA %I', root, item.view_name, prefix || item.domain);
  END LOOP;

  -- Triggers must also work from a SQL client whose path contains only public.
  -- snapshot_user_change reads users and sessions in the accounts schema.
  FOR item IN SELECT * FROM (VALUES
    ('progress', 'notify_gora_inbox()', 'progress'),
    ('admin', 'snapshot_user_change()', 'accounts'),
    ('analytics', 'invalidate_dashboard()', 'analytics'),
    ('choices', 'count_private_vote()', 'choices'),
    ('inventory', 'collect_cosmetic_design()', 'inventory'),
    ('reaction', 'rebuild_pilot(bigint)', 'reaction'),
    ('reaction', 'refresh_pilots()', 'reaction'),
    ('ai', 'ai_status_event()', 'ai')
  ) AS map(domain, signature, lookup) LOOP
    target := prefix || item.domain;
    EXECUTE format('ALTER FUNCTION %I.%s SET SCHEMA %I', root, item.signature, target);
    EXECUTE format('ALTER FUNCTION %I.%s SET search_path TO %I, pg_temp',
                   target, item.signature, prefix || item.lookup);
  END LOOP;

  IF (SELECT count(*) FROM gora_table_catalog WHERE schema_name <> root) <> 64
     OR (SELECT count(DISTINCT schema_name) FROM gora_table_catalog) <> 16
     OR EXISTS (
       SELECT FROM gora_table_catalog WHERE to_regclass(format('%I', table_name))
         IS DISTINCT FROM to_regclass(format('%I.%I', schema_name, table_name))
     )
  THEN RAISE EXCEPTION 'Incomplete domain migration or ambiguous search path'; END IF;
END $move$;
SET LOCAL lock_timeout = DEFAULT;

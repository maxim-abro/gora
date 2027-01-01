-- Expand first. The running API must know the complete path before any tables move.
-- Test databases run multiple independent installations under random prefixes.
DO $create_schemas$
DECLARE
  root text := current_schema();
  domain text;
  target text;
BEGIN
  IF root IS NULL OR (root <> 'public' AND root !~ '^test_[0-9a-f]{20}$') THEN
    RAISE EXCEPTION 'Unexpected GORA schema: %', root;
  END IF;
  FOREACH domain IN ARRAY ARRAY[
    'accounts', 'admin', 'legal', 'progress', 'inventory', 'choices', 'reaction', 'memory',
    'ascent', 'catalog', 'interface_quiz', 'franchises', 'ai', 'analytics', 'operations'
  ] LOOP
    target := CASE WHEN root='public' THEN domain ELSE root || '_' || domain END;
    -- Abort on a collision rather than trusting an unrelated schema in search_path.
    EXECUTE format('CREATE SCHEMA %I', target);
    EXECUTE format('REVOKE CREATE ON SCHEMA %I FROM PUBLIC', target);
  END LOOP;
END $create_schemas$;

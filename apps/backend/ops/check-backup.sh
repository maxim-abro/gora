#!/usr/bin/env bash
# Restore a trusted pg_dump -Fc archive to a private, disposable cluster.
# No connection to the original database, even if PG* is inherited.
set -euo pipefail
umask 077
archive=${1:?Pass a pg_dump -Fc archive}
[[ -f $archive && -r $archive && -s $archive ]]
unset PGHOSTADDR PGHOST PGSERVICE PGSERVICEFILE PGOPTIONS PGPORT PGDATABASE PGUSER PGPASSWORD PGSSLMODE
work=$(mktemp -d /tmp/gora-restore.XXXXXXXX)
cleanup(){
  if [[ -f $work/db/postmaster.pid ]]; then
    pg_ctl -D "$work/db" -m fast -w stop >/dev/null || return 1
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT
export PGHOST="$work" PGUSER=postgres PGDATABASE=postgres PGPORT=55432
initdb --locale=C --encoding=UTF8 -U postgres -A trust -D "$work/db" >/dev/null
pg_ctl -D "$work/db" -o "-h '' -p $PGPORT -k $work" -l "$work/server.log" -w start >/dev/null
pg_restore --exit-on-error --no-owner --no-acl --single-transaction -d postgres "$archive"
psql -X -v ON_ERROR_STOP=1 <<'SQL'
-- Works both before and after the domain split. No role defaults are restored.
SET search_path = public, accounts, ascent, reaction;
SELECT count(*) AS accounts FROM users;
SELECT count(*) AS checkpoints FROM ascent_camps;
SELECT count(*) AS finishes FROM reaction_results;
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM schema_migrations WHERE name='035_ascent_camps.sql') THEN
    RAISE EXCEPTION 'Missing game migration';
  END IF;
  IF EXISTS (SELECT FROM schema_migrations WHERE name='043_table_catalog.sql') THEN
    IF NOT EXISTS (SELECT FROM gora_table_catalog WHERE table_name='users' AND total_bytes IS NOT NULL)
    THEN RAISE EXCEPTION 'Restored table catalog cannot resolve users'; END IF;
  END IF;
  IF EXISTS (SELECT FROM schema_migrations WHERE name='045_move_domain_tables.sql') THEN
    IF NOT EXISTS (SELECT FROM gora_table_catalog WHERE schema_name='accounts' AND table_name='users')
       OR (SELECT count(DISTINCT schema_name) FROM gora_table_catalog) < 16
    THEN RAISE EXCEPTION 'Missing domain tables in restored database'; END IF;
  END IF;
  IF to_regclass('reaction_summary') IS NOT NULL THEN
    IF EXISTS (SELECT * FROM reaction_history_summary EXCEPT SELECT * FROM reaction_summary)
    OR EXISTS (SELECT * FROM reaction_summary EXCEPT SELECT * FROM reaction_history_summary)
    THEN RAISE EXCEPTION 'Reaction summary does not match history'; END IF;
  END IF;
END $$;
SQL
echo "Restore verified"

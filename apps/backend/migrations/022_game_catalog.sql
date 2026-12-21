-- Separate, stable local IDs let future games refer to manually entered records too.
CREATE TABLE game_catalog (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  wikidata_id text UNIQUE CHECK (wikidata_id ~ '^Q[1-9][0-9]+$'),
  igdb_id integer UNIQUE CHECK (igdb_id > 0),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 180),
  title_ru text CHECK (length(title_ru) BETWEEN 1 AND 180),
  release_year smallint CHECK (release_year BETWEEN 1940 AND 2100),
  aliases text[] NOT NULL DEFAULT '{}',
  sitelinks integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  revision integer NOT NULL DEFAULT 1
);

CREATE UNIQUE INDEX game_catalog_edition_idx ON game_catalog
  (lower(title COLLATE "pg_unicode_fast"), release_year) NULLS NOT DISTINCT;

CREATE TABLE game_terms (
  term text COLLATE "C" NOT NULL,
  game_id integer NOT NULL REFERENCES game_catalog(id) ON DELETE CASCADE,
  priority smallint NOT NULL,
  hints text[] NOT NULL,
  PRIMARY KEY (term, game_id)
);
CREATE INDEX game_terms_game_idx ON game_terms (game_id);
CREATE INDEX game_terms_hints_idx ON game_terms USING gin (hints) WITH (fastupdate = off);

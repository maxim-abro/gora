import type { Pool } from 'pg';
import type { CatalogGame, GamePage, GameSuggestion } from '@gora/shared';
import { hints, nearPrefix, variants } from './game-terms';

const base = 'id,title,title_ru AS "titleRu",release_year AS year';
export const adminFields =
  base + ',aliases,visible,revision,wikidata_id AS "wikidataId",igdb_id AS "igdbId"';
const order = 'sitelinks DESC, title, id';
const pageSize = 20;
const suggestions = 8;
type State = 'all' | 'visible' | 'hidden';
const filter = (state: State) =>
  state === 'all' ? 'TRUE' : state === 'visible' ? 'visible' : 'NOT visible';

async function matches(pool: Pool, text: string, state: State, limit: number, offset: number) {
  const [first, second] = variants(text);
  if (!first) return { items: [], total: 0 };
  // Explicit range bounds work with the bytewise B-tree in any database locale.
  const ceiling = String.fromCodePoint(0x10ffff);
  const { rows } = await pool.query<CatalogGame & { total: number }>(
    `
    WITH hits AS (
      SELECT game_id, MIN(CASE WHEN term=$1 AND priority=0 THEN 0 WHEN term=$3 AND priority=0 THEN 1
        WHEN term >= $1 AND term < $2 THEN 2 + priority ELSE 4 + priority END) AS score
      FROM game_terms WHERE (term >= $1 AND term < $2) OR (term >= $3 AND term < $4)
      GROUP BY game_id
    )
    SELECT ${adminFields}, count(*) OVER()::int AS total
    FROM hits JOIN game_catalog ON id=game_id WHERE ${filter(state)}
    ORDER BY score, ${order} LIMIT $5 OFFSET $6`,
    [first, first + ceiling, second, second && second + ceiling, limit, offset],
  );
  const items = rows.map(({ total, ...item }) => item);
  const total = rows[0]?.total ?? 0;
  if (offset || total > 0 || first.length < 4) return { items, total };

  const queries = [first, second].filter(Boolean);
  const candidates = await pool.query<{ game_id: number; term: string }>(
    `
    SELECT game_id,term FROM game_terms
    WHERE hints && $1::text[] AND length(term) >= $2 LIMIT 512`,
    [queries.flatMap(hints), Math.min(...queries.map((q) => q.length)) - 1],
  );
  const ids = new Set<number>();
  for (const { game_id, term } of candidates.rows) {
    if (queries.some((q) => nearPrefix(term, q))) ids.add(game_id);
  }
  if (ids.size) {
    const fuzzy = await pool.query<CatalogGame>(
      `SELECT ${adminFields} FROM game_catalog
      WHERE id=ANY($1::int[]) AND ${filter(state)} ORDER BY ${order} LIMIT $2`,
      [[...ids], suggestions],
    );
    items.push(...fuzzy.rows);
  }
  return { items, total: items.length };
}

export async function suggestGames(pool: Pool, text: string): Promise<GameSuggestion[]> {
  const { items } = await matches(pool, text, 'visible', suggestions, 0);
  return items.map(({ id, title, titleRu, year }) => ({ id, title, titleRu, year }));
}

export async function listGames(
  pool: Pool,
  text: string,
  state: State,
  page: number,
): Promise<GamePage> {
  const offset = (page - 1) * pageSize;
  if (text.trim()) {
    const result = await matches(pool, text, state, pageSize, offset);
    return { ...result, limit: pageSize };
  }
  const { rows } = await pool.query<CatalogGame & { total: number }>(
    `
    SELECT ${adminFields}, count(*) OVER()::int AS total FROM game_catalog
    WHERE ${filter(state)} ORDER BY ${order} LIMIT $1 OFFSET $2`,
    [pageSize, offset],
  );
  return {
    items: rows.map(({ total, ...item }) => item),
    total: rows[0]?.total ?? 0,
    limit: pageSize,
  };
}

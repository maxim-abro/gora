import { createReadStream } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import type { PoolClient } from 'pg';
import { indexGames } from './catalog/game-terms';
import { Db } from './database/db';

type Seed = [string, string, string | null, number | null, number, string[]?];

async function insertBatch(c: PoolClient, batch: Seed[]) {
  // A refresh is additive. In particular it never reopens hidden games or overwrites edits.
  const { rows } = await c.query(
    `
    INSERT INTO game_catalog(wikidata_id,title,title_ru,release_year,sitelinks,aliases)
    SELECT id,title,ru,year,links,aliases FROM jsonb_to_recordset($1)
      AS s(id text,title text,ru text,year int,links int,aliases text[])
    WHERE NOT EXISTS (SELECT 1 FROM game_catalog g WHERE g.wikidata_id=s.id)
    ON CONFLICT DO NOTHING
    RETURNING id,title,title_ru AS "titleRu",aliases`,
    [
      JSON.stringify(
        batch.map(([id, title, ru, year, links, aliases = []]) => ({
          id,
          title,
          ru,
          year,
          links,
          aliases,
        })),
      ),
    ],
  );
  await indexGames(c, rows);
  return rows.length;
}

export async function importGames(c: PoolClient) {
  const input = createReadStream(resolve(__dirname, '../catalog/games.jsonl'));
  const lines = createInterface({ input, crlfDelay: Infinity });
  const batch: Seed[] = [];
  let count = 0;
  let inserted = 0;
  try {
    for await (const line of lines) {
      batch.push(JSON.parse(line));
      count++;
      if (batch.length === 200) {
        inserted += await insertBatch(c, batch);
        batch.length = 0;
      }
    }
    if (batch.length) inserted += await insertBatch(c, batch);
    if (count < 10000) throw new Error('Incomplete game catalog');
    await c.query('ANALYZE game_catalog');
    await c.query('ANALYZE game_terms');
    return inserted;
  } finally {
    lines.close();
    input.destroy();
  }
}

if (require.main === module) {
  const db = new Db();
  db.tx(importGames)
    .then((n) => console.log('Added games:', n))
    .catch((e) => {
      console.error('Import failed', e.code || e.name);
      process.exitCode = 1;
    })
    .finally(() => db.onModuleDestroy());
}

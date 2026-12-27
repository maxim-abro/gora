import 'reflect-metadata';
import { Db } from './database/db';
import { rebuildSummaries } from './leaderboard/summary';

// Offline maintenance only, after importing history or rolling back to a
// writer that predates the new projection. The original rows are untouched.
async function rebuild() {
  const db = new Db();
  try {
    await db.tx(async (c) => {
      await c.query('LOCK TABLE reaction_results IN SHARE MODE');
      await c.query('DELETE FROM reaction_summary');
      await c.query('INSERT INTO reaction_summary SELECT * FROM reaction_history_summary');
    });
    await rebuildSummaries(db);
  } finally {
    await db.onModuleDestroy();
  }
}
rebuild().catch((e) => {
  console.error('Rebuild failed', e.code || e.name);
  process.exitCode = 1;
});

import 'reflect-metadata';
import { seedFranchises } from './franchises/seed';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { seedEarnings } from './progress/earnings';
import { separateParticipants, keyCheck } from './games/choices/vote-privacy';
import { seedLegal } from './legal/legal';
import { Db } from './database/db';
import { importGames } from './game-import';
import { seedScreenshots } from './games/interface/interface-screenshots';
import { seedInterface } from './games/interface/interface-seed';
import { seedReadAchievements, seedLevels } from './progress/milestones';
export async function migrate(db: Db) {
  const folder = resolve(__dirname, '../migrations');
  await db.tx(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(hashtext('gora-back-migrations'))");
    await c.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz DEFAULT now())',
    );
    const applied = new Set<string>();
    for (const file of readdirSync(folder)
      .filter((f) => f.endsWith('.sql'))
      .sort()) {
      if ((await c.query('SELECT 1 FROM schema_migrations WHERE name=$1', [file])).rowCount)
        continue;
      // 019 creates count_private_vote during activation. It must exist before
      // 045 can move the trigger function on a fresh install as well as an upgrade.
      if (file === '045_move_domain_tables.sql') await separateParticipants(c);
      await c.query(readFileSync(resolve(folder, file), 'utf8'));
      // Later migrations publish revisions on top of the original editions.
      if (file === '019_legal.sql') await seedLegal(c);
      if (file === '022_game_catalog.sql') await importGames(c);
      if (file === '023_tasks_and_interface.sql') await seedInterface(c);
      if (file === '024_interface_screenshots.sql') await seedScreenshots(c);
      if (file === '041_franchises.sql') await seedFranchises(c);
      applied.add(file);
      await c.query('INSERT INTO schema_migrations(name) VALUES ($1)', [file]);
      console.log('Applied', file);
    }
    // Validate the installation before switching processes. A new database also
    // needs the converted counters for the historical rewards backfills.
    keyCheck();
    // Both backfills use the current player query, including columns added after 011.
    if (applied.has('010_achievement_notifications.sql')) await seedReadAchievements(c);
    if (applied.has('011_account_events.sql')) await seedLevels(c);
    if (applied.has('018_analytics.sql')) await seedEarnings(c);
  });
}
if (require.main === module) {
  const db = new Db();
  migrate(db)
    .catch((e) => {
      console.error('Migration failed', e.code || e.name);
      process.exitCode = 1;
    })
    .finally(() => db.onModuleDestroy());
}

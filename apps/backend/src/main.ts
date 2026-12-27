import { History } from './operations/history';
import { createApp } from './app';
import { Db } from './database/db';
import { rebuildSummaries } from './leaderboard/summary';
async function start() {
  const app = await createApp();
  await rebuildSummaries(app.get(Db), false);
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3100), '127.0.0.1');
  app.get(History).start();
  process.send?.('ready');
}
start().catch((e) => {
  console.error('API startup failed', e.code || e.name);
  process.exit(1);
});

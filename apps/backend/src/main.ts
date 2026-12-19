import { createApp } from './app';
async function start() {
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3100), '127.0.0.1');
  process.send?.('ready');
}
start().catch((e) => {
  console.error('API startup failed', e.code || e.name);
  process.exit(1);
});

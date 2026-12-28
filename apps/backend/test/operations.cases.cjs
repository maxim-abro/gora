const {
  test,
  assert,
  active,
  playerForProgress,
  api,
  hudAdmin,
  randomUUID,
} = require('./fixture.cjs');
const { History } = require('../dist/operations/history');
const { rebuildSummaries } = require('../dist/leaderboard/summary');

test('switches reject stale settings, guard games and keep administration open during maintenance', async (t) => {
  const admin = await hudAdmin('ops-control', '192.0.2.231');
  const member = await playerForProgress('ops-control-user@example.org', '192.0.2.232');
  const read = () => api('/admin/controls', null, 200, admin);
  const save = (value, status = 200) => api('/admin/controls', value, status, admin);
  const original = await read();
  t.after(async () => {
    await save({ ...original, revision: (await read()).revision });
  });
  await api('/admin/controls', original, 401);
  await api('/admin/controls', original, 403, member.accessToken);
  await save({ ...original, flags: { fake: 'off' } }, 400);
  await save({ ...original, flags: { start: 'invalid' } }, 400);
  const current = await save({
    ...original,
    flags: {
      start: 'admin',
      duel: 'off',
      'hero-rgb': 'off',
      shop: 'admin',
      raid: 'off',
      craft: 'off',
    },
  });
  await save(original, 409);
  await api('/reaction/leaderboard', null, 404);
  await api('/reaction/leaderboard', null, 404, member.accessToken);
  await api('/reaction/leaderboard', null, 200, admin);
  await api('/progress/duel', {}, 404, admin);
  await api('/progress/hero/guest', {}, 404);
  await member.request('/hero', {}, 404);
  await api('/progress/quiz', { mode: 'raid' }, 404, admin);
  await member.request('/shop/open', {}, 404);
  await member.request('/inventory/craft', {}, 404);
  await member.request('/inventory');
  await save({ ...current, maintenance: true });
  await api('/health', null, 200);
  await api('/progress/leaderboard', null, 503);
  await member.request('', null, 503);
  await api('/progress/leaderboard', null, 200, admin);
  assert.equal((await read()).maintenance, true);
});
test('minute history is persistent, restricted and grouped by release and error type', async () => {
  const { app } = active();
  const admin = await hudAdmin('ops-history', '192.0.2.233');
  const history = app.get(History);
  for (let i = 0; i < 2; i++) {
    history.error('site', '0.53.0+1', 'games', 'vue');
    await history.release('site', '0.53.0+1', 'a'.repeat(40));
    await history.flush();
  }
  await api('/admin/operations', null, 401);
  await api('/admin/operations?days=3', null, 400, admin);
  const data = await api('/admin/operations?days=30', null, 200, admin);
  assert.equal(data.releases.length, 1);
  assert.equal(data.faults.find((f) => f.version === '0.53.0+1').hits, 2);
  assert.ok(data.samples.length);
  assert.ok(data.changes.length);
});
test('grouped inventory preserves worn item, receipt, full craft inventory and bulk sale', async () => {
  const { db } = active();
  const u = await playerForProgress('ops-inv@example.org', '192.0.2.234');
  await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,equipped)
 SELECT $1,gen_random_uuid(),'frost','frame','common',i=1 FROM generate_series(1,111) i`,
    [u.id],
  );
  const small = await u.request('/inventory?view=stacks');
  assert.equal(small.items.length <= 2, true);
  assert.equal(small.totalItems, 111);
  assert.equal(small.stackSizes['frost:frame:common'], 111);
  assert.equal((await u.request('/inventory')).items.length, 111);
  const keep = small.items.find((i) => i.equipped).id;
  const receipt = await u.request('/inventory/sell-duplicates?view=stacks', {
    keep: [keep],
    quote: small.duplicateSale.quote,
  });
  assert.equal(receipt.sold, 110);
  assert.equal(receipt.items[0].id, keep);
  const order = { order: randomUUID(), price: 75, count: 5, opened: 0 };
  const opened = await u.request('/shop/open?view=stacks', order);
  const before = await db.pool.query('SELECT sum(amount) n FROM daily_drops');
  assert.equal(opened.received.length, 15);
  assert.ok(opened.received.every((id) => opened.items.some((i) => i.id === id)));
  await u.request('/shop/open?view=stacks', order);
  assert.deepEqual(
    (await db.pool.query('SELECT sum(amount) n FROM daily_drops')).rows,
    before.rows,
  );
});
test('economy and exact-day retention exclude duplicate visits, reports are private', async () => {
  const { db } = active();
  const admin = await hudAdmin('ops-economy', '192.0.2.235');
  const u = await playerForProgress('ops-retention@example.org', '192.0.2.236');
  await api('/admin/economy', null, 403, u.accessToken);
  const read = () => api('/admin/economy?days=1', null, 200, admin);
  const baseline = await read();
  await db.pool.query("UPDATE users SET verified_at=now()-interval '30 days' WHERE id=$1", [u.id]);
  await db.pool.query(
    `INSERT INTO site_visits(day,browser,user_id,device,country)
 SELECT (now() AT TIME ZONE 'Europe/Moscow')::date-n,gen_random_uuid()::text::bytea,$1,'mobile','ZZ' FROM unnest(ARRAY[0,0,30,30]) n`,
    [u.id],
  );
  const after = await read();
  assert.equal(after.retention[2].eligible, baseline.retention[2].eligible + 1);
  assert.equal(after.retention[2].returned, baseline.retention[2].returned + 1);
  assert.ok(after.drops.some((d) => d.source === 'pack'));
  assert.ok(after.packs >= 5);
});
test('summary rebuild refreshes a changed rules fingerprint once', async () => {
  const { db } = active();
  await db.pool.query("UPDATE leaderboard_build SET rules='old'");
  await rebuildSummaries(db, false);
  const read = async () =>
    (await db.pool.query('SELECT rules,xmin FROM leaderboard_build')).rows[0];
  const before = await read();
  assert.match(before.rules, /^[a-f0-9]{64}$/);
  await rebuildSummaries(db, false);
  assert.deepEqual(await read(), before);
});

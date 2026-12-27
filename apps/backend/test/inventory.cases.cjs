const {
  test,
  assert,
  randomUUID,
  api,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('admins can reset their own inventory without selling items, losing XP or reopening paid orders', async () => {
  const ip = '192.0.2.135';
  const self = await playerForProgress('inventory-admin@example.org', ip);
  const player = await playerForProgress('inventory-owner@example.org', '192.0.2.136');
  const {
    rows: [editor],
  } = await db.pool.query(
    "UPDATE users SET role='admin',nickname='Лесник' WHERE id=$1 RETURNING public_id",
    [self.id],
  );
  const url = '/admin/users/' + self.id + '/inventory';
  const request = (route = '', body = null, status = 200) =>
    api(url + route, body, status, self.accessToken, ip);
  const history = () =>
    api(
      '/admin/users/history',
      { player: editor.public_id, kind: 'inventory' },
      200,
      self.accessToken,
      ip,
    );
  const empty = await request();
  const offer = { revision: empty.revision, theme: 'forest', slot: 'frame', rarity: 'rare' };
  const clear = { revision: empty.revision };
  assert.deepEqual(empty.items, []);
  assert.deepEqual(await request('/clear', clear), empty);
  await api(url, null, 401);
  await api(url, null, 403, player.accessToken);
  for (const [route, body] of [
    ['clear', clear],
    ['remove', { ...clear, id: randomUUID() }],
    ['grant', offer],
  ]) {
    await api(url + '/' + route, body, 403, player.accessToken);
    await request('/' + route, {}, 400);
  }
  await request('/clear', { ...clear, id: player.id }, 400);
  for (const invalid of [
    { theme: 'other' },
    { slot: 'other' },
    { rarity: 'other' },
    { serial: 5 },
    { count: 10 },
  ])
    await request('/grant', { ...offer, ...invalid }, 400);
  assert.equal((await history()).total, 0);
  const start = await self.request();
  const granted = await request('/grant', offer);
  assert.equal(granted.items.length, 1);
  assert.equal((await self.request()).xp, start.xp + 20);
  assert.equal((await self.request('/inventory')).opened, 0);
  await request('/grant', offer, 409);
  await self.request('/inventory/equip', { id: granted.items[0].id, equipped: true });
  await request('/clear', { revision: granted.revision }, 409);
  const worn = await request();
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','film'||i,0 FROM generate_series(1,6)i`,
    [self.id],
  );
  const order = { order: randomUUID(), price: 15, opened: 0 };
  const pack = await self.request('/shop/open', order);
  assert.equal(pack.items.length, 4);
  await request('/clear', { revision: worn.revision }, 409);
  const before = await self.request();
  const snapshot = await request();
  assert.equal(snapshot.items.length, 4);
  const reset = { revision: snapshot.revision };
  const { adminInventory } = require('../dist/admin/admin-inventory');
  await assert.rejects(
    db.tx(async (c) => {
      await adminInventory(c, self.id, self.id, { action: 'clear', data: reset });
      throw Error('abort inventory edit');
    }),
    /abort inventory edit/,
  );
  assert.deepEqual(await request(), snapshot);
  const cleared = await request('/clear', reset);
  assert.deepEqual(cleared.items, []);
  assert.notEqual(cleared.revision, empty.revision);
  await request('/grant', offer, 409);
  await request('/clear', reset, 409);
  const after = await self.request();
  assert.equal(after.wallet.outfit, undefined);
  assert.equal(after.wallet.balance, before.wallet.balance);
  assert.equal(after.wallet.balance, 15);
  assert.equal(after.xp, before.xp);
  assert.deepEqual(earned(after), earned(before));
  assert.notEqual(after.wallet.inventoryVersion, before.wallet.inventoryVersion);
  const retry = await self.request('/shop/open', order);
  assert.equal(retry.opened, 1);
  assert.equal(retry.balance, 15);
  assert.deepEqual(retry.items, []);
  assert.deepEqual(retry.received, []);
  const log = await history();
  assert.equal(log.total, 2);
  assert.equal(log.items[0].actor.nickname, 'Лесник');
  assert.deepEqual(log.items[0].changes, [
    { field: 'inventory', action: 'clear', before: 4, after: 0 },
  ]);
  assert.doesNotMatch(JSON.stringify(log), /revision|buyer_id|order_id|inventoryVersion/);
  await request('/grant', { ...offer, revision: cleared.revision });
  await request('/clear', reset, 409);
  assert.equal((await request()).items.length, 1);
  const again = await self.request();
  assert.equal(again.xp, after.xp);
  assert.equal(again.notifications.filter((n) => n.id === 'forest').length, 1);
  assert.ok(!earned(again).includes('buyback'));
});

test('inventory edits isolate owners and return the last legendary serial exactly once', async () => {
  const admin = await playerForProgress('grant-admin@example.org', '192.0.2.137');
  const player = await playerForProgress('grant-player@example.org', '192.0.2.138');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  const path = (id) => '/admin/users/' + id + '/inventory';
  const request = (route = '', body = null, status = 200) =>
    api(path(player.id) + route, body, status, admin.accessToken, '192.0.2.137');
  const own = await api(path(admin.id), null, 200, admin.accessToken);
  const grant = { slot: 'nickname', theme: 'forest', rarity: 'legendary' };
  const other = await api(
    path(admin.id) + '/grant',
    { ...grant, rarity: 'rare', revision: own.revision },
    200,
    admin.accessToken,
  );
  const initial = await request();
  await request('/clear', { revision: own.revision }, 409);
  await request('/remove', { revision: initial.revision, id: other.items[0].id }, 404);
  const edition = "WHERE theme='forest' AND slot='nickname'";
  await db.pool.query('UPDATE legendary_editions SET issued=capacity-1 ' + edition);
  const draw = async () => {
    const response = await fetch(base + path(player.id) + '/grant', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + admin.accessToken },
      body: JSON.stringify({ ...grant, revision: initial.revision }),
    });
    return response.status;
  };
  assert.deepEqual((await Promise.all([draw(), draw()])).sort(), [200, 409]);
  const one = await request();
  assert.equal(one.items.length, 1);
  assert.equal(one.items[0].serial, 50);
  assert.equal(
    (await request('/grant', { ...grant, revision: one.revision }, 409)).message,
    'EDITION_EMPTY',
  );
  const before = await player.request();
  const removal = { revision: one.revision, id: one.items[0].id };
  assert.deepEqual((await request('/remove', removal)).items, []);
  await request('/remove', removal, 409);
  assert.equal(
    (await db.pool.query('SELECT issued FROM legendary_editions ' + edition)).rows[0].issued,
    50,
  );
  assert.equal((await player.request()).xp, before.xp);
  assert.equal((await player.request()).wallet.balance, 0);
  assert.deepEqual((await admin.request('/inventory')).items, other.items);
  const log = await api(
    '/admin/users/history',
    { kind: 'inventory', player: before.wallet.avatarSeed },
    200,
    admin.accessToken,
  );
  assert.equal(log.total, 2);
  assert.deepEqual(log.items[0].changes, [
    { field: 'inventory', action: 'remove', before: 1, after: 0, item: { ...grant, serial: 50 } },
  ]);
  const stock = async () =>
    (await api('/progress/shop', null, 200)).editions.find(
      (e) => e.theme === grant.theme && e.slot === grant.slot,
    ).remaining;
  assert.equal(await stock(), 1);
  assert.equal(
    (await api('/progress/shop', null, 200)).editions.find(
      (e) => e.theme === grant.theme && e.slot === grant.slot,
    ).returned,
    1,
  );
  const { draw: roll } = require('../dist/shop/shop');
  const last = (c) => roll(c, grant.theme, grant.slot, 99);
  await assert.rejects(
    db.tx(async (c) => {
      assert.equal((await last(c)).serial, 50);
      throw Error('abort reuse');
    }),
    /abort reuse/,
  );
  assert.equal(await stock(), 1);
  const race = await Promise.all([db.tx(last), db.tx(last)]);
  assert.deepEqual(race.map((r) => r.rarity).sort(), ['epic', 'legendary']);
  assert.equal(race.find((r) => r.serial).serial, 50);
  assert.equal(await stock(), 0);
  await db.pool.query("UPDATE users SET role='user' WHERE id=$1", [admin.id]);
  await request('', null, 403);
});

test('collection goals count discoveries, survive removal and pay exactly once per player', async () => {
  const ip = '192.0.2.139';
  const { id, request, accessToken } = await playerForProgress('curator@example.org', ip);
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [id]);
  const path = '/admin/users/' + id + '/inventory';
  const edit = (route = '', body = null) => api(path + route, body, 200, accessToken, ip);
  const badge = (p, key) => p.achievements.find((a) => a.id === key);
  const check = (p, key, value, target, bonus) => {
    const b = badge(p, key);
    assert.deepEqual(
      [b.value, b.target, b.bonus, b.unlocked],
      [value, target, bonus, value === target],
      key,
    );
  };
  // Two complete series, with duplicates at every boundary.
  const insert = (start, end) =>
    db.pool.query(
      `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial)
     SELECT $1,gen_random_uuid(),CASE WHEN i<15 THEN 'neon' ELSE 'sun' END,
       (ARRAY['frame','background','nickname'])[i%3+1],
       (ARRAY['common','uncommon','rare','epic','legendary'])[i%15/3+1],
       CASE WHEN i%15>=12 THEN copy END
     FROM generate_series($2::int,$3::int) i CROSS JOIN generate_series(38,39) copy`,
      [id, start, end],
    );
  await insert(0, 8);
  const nine = await request();
  check(nine, 'shelf', 9, 10, 25);
  check(nine, 'matching', 3, 3, 40);
  check(nine, 'series', 9, 15, 100);
  check(nine, 'spectrum', 3, 5, 50);
  assert.equal(nine.xp, 40);
  const payload = {
    revision: (await edit()).revision,
    slot: 'frame',
    rarity: 'epic',
    theme: 'neon',
  };
  await edit('/grant', payload);
  const notices = await db.pool.query(
    "SELECT achievement_id FROM achievement_notifications WHERE user_id=$1 AND achievement_id IN ('epic','shelf')",
    [id],
  );
  assert.equal(notices.rowCount, 2);
  const ten = await request();
  check(ten, 'shelf', 10, 10, 25);
  assert.equal(ten.xp, nine.xp + 25 + 25);
  const inventory = await request('/inventory');
  const sold = await request('/inventory/sell-stack', {
    quote: inventory.duplicateSale.quote,
    keepId: inventory.items.find((i) => i.rarity === 'common').id,
  });
  assert.equal(sold.sold, 1);
  const afterSale = await request();
  check(afterSale, 'shelf', 10, 10, 25);
  assert.equal(afterSale.xp, ten.xp + 15);
  await insert(10, 13);
  const almost = await request();
  check(almost, 'legendary', 1, 1, 75);
  check(almost, 'spectrum', 5, 5, 50);
  check(almost, 'series', 14, 15, 100);
  check(almost, 'series-neon', 14, 15, 100);
  assert.equal(almost.xp, afterSale.xp + 75 + 50);
  await insert(14, 18);
  const nineteen = await request();
  check(nineteen, 'series', 15, 15, 100);
  check(nineteen, 'cabinet', 19, 20, 50);
  check(nineteen, 'series-neon', 15, 15, 100);
  check(nineteen, 'series-sun', 4, 15, 100);
  assert.equal(nineteen.xp, almost.xp + 100 + 100);
  await insert(19, 19);
  const twenty = await request();
  check(twenty, 'cabinet', 20, 20, 50);
  assert.equal(twenty.xp, nineteen.xp + 50);
  await insert(20, 28);
  const cut = await edit('/clear', { revision: (await edit()).revision });
  assert.equal(cut.items.length, 0);
  const cleared = await request();
  const album = await request('/inventory');
  assert.equal(album.items.length, 0);
  assert.equal(album.collected.length, 29);
  assert.equal(album.collected.filter((item) => item.theme === 'neon').length, 15);
  assert.deepEqual(Object.keys(album.collected[0]).sort(), ['rarity', 'slot', 'theme']);
  check(cleared, 'museum', 29, 30, 75);
  check(cleared, 'worlds', 2, 4, 25);
  assert.equal(cleared.xp, twenty.xp);
  await edit('/grant', { ...payload, revision: cut.revision });
  await insert(29, 29);
  const [a, b] = await Promise.all([request(), request()]);
  check(a, 'museum', 30, 30, 75);
  check(a, 'series-sun', 15, 15, 100);
  check(a, 'series-frost', 0, 15, 100);
  check(a, 'series-forest', 0, 15, 100);
  assert.equal(a.xp, twenty.xp + 75 + 100);
  assert.equal(a.xp, b.xp);
  assert.equal(a.wallet.balance, 1);
  assert.equal(a.wallet.earned, 0);
  for (const key of earned(a))
    assert.equal(a.notifications.filter((n) => n.id === key).length, 1, key);
  const state = await api('/legal/state', null, 200, accessToken, ip);
  const sharing = {
    version: state.versions.publication,
    granted: true,
    profile: true,
    badges: true,
    stats: false,
    ranking: false,
  };
  await api('/legal/sharing', sharing, 201, accessToken, ip);
  const page = '/progress/players/' + a.wallet.avatarSeed;
  const profile = await api(page, null, 200);
  assert.equal(profile.progress.xp, a.xp);
  check(profile.progress, 'worlds', 0, 4, 25);
  check(profile.progress, 'museum', 30, 30, 75);
  assert.doesNotMatch(JSON.stringify(profile), /byTheme|collected"/);
  assert.doesNotMatch(
    JSON.stringify(profile),
    /bestSeries|bestSet|owner_id|serial|collected_designs/,
  );
  await api('/legal/sharing', { ...sharing, badges: false }, 201, accessToken, ip);
  assert.deepEqual((await api(page, null, 200)).progress.achievements, []);
});

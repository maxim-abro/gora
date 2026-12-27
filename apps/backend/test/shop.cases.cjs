const {
  test,
  assert,
  randomUUID,
  api,
  catalog,
  dashboard,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, app, base;
require('node:test').beforeEach(() => {
  ({ db, app, base } = active());
});

test('shop rejects invalid orders and insufficient funds without granting items', async () => {
  const { request } = await playerForProgress('invalid-order@example.org', '192.0.2.245');
  const catalog = await api('/progress/shop', null, 200);
  assert.equal(catalog.pack, 'mixed');
  assert.equal(catalog.editions.length, 30);
  assert.ok(!('racing' in catalog));
  assert.equal((await db.pool.query('SELECT * FROM legendary_editions_before_030')).rowCount, 12);
  assert.equal((await db.pool.query('SELECT * FROM legendary_editions_before_031')).rowCount, 15);
  const backup = await db.pool.query('SELECT * FROM legendary_editions_before_032');
  assert.equal(backup.rowCount, 21);
  const changed = await db.pool.query(
    'SELECT * FROM legendary_editions_before_032 EXCEPT SELECT * FROM legendary_editions',
  );
  assert.equal(changed.rowCount, 0);
  for (const theme of ['racing', 'newyear', 'magic', 'citadel', 'ruins', 'vhs']) {
    const added = catalog.editions.filter((e) => e.theme === theme);
    assert.deepEqual(
      added.map((e) => e.slot),
      ['background', 'frame', 'nickname'],
    );
    assert.ok(added.every((e) => e.capacity === 50 && e.remaining === 50));
  }
  assert.equal((await db.pool.query('SELECT * FROM legendary_editions_before_025')).rowCount, 9);
  assert.equal(catalog.price, 15);
  const order = { order: randomUUID(), opened: 0, price: catalog.price };
  const open = (o = order, status = 200) => request('/shop/open', o, status);
  await api('/progress/inventory', null, 401);
  await api('/progress/shop/open', order, 401);
  await open({ ...order, theme: 'other' }, 400);
  await open({ ...order, theme: 'neon' }, 409);
  await open({ ...order, rarity: 'legendary' }, 400);
  await open({ ...order, price: 1 }, 409);
  assert.equal((await open(order, 409)).message, 'INSUFFICIENT_CRYSTALS');
  assert.equal((await request('/inventory')).items.length, 0);
});

test('a legacy pack receipt can still be retrieved without charging or drawing again', async () => {
  const { id, request } = await playerForProgress('legacy-pack@example.org', '192.0.2.132');
  const order = { order: randomUUID(), theme: 'frost', opened: 0, price: 15 };
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','film'||i,0 FROM generate_series(1,6)i`,
    [id],
  );
  await db.pool.query(
    "INSERT INTO crystal_purchases(user_id,product,item,cost) VALUES($1,'pack:frost',$2,15)",
    [id, order.order],
  );
  await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,buyer_id,order_id,theme,slot,rarity)
     SELECT $1,$1,$2,'frost',slot,'rare' FROM unnest(ARRAY['frame','background','nickname']) AS slot`,
    [id, order.order],
  );
  const before = await request('/inventory');
  assert.equal(before.balance, 15);
  assert.equal(before.opened, 1);
  const retry = await request('/shop/open', order);
  assert.deepEqual(
    retry.received,
    before.items.map((item) => item.id),
  );
  await request('/shop/open', { ...order, theme: undefined }, 409);
  await request('/shop/open', { ...order, order: randomUUID(), opened: 1 }, 409);
  assert.deepEqual(await request('/inventory'), before);
});

test('pack orders serialize purchases, protect ownership and award style XP only once', async (t) => {
  const player = await playerForProgress('wardrobe@example.org', '192.0.2.241');
  const other = await playerForProgress('visitor@example.org', '192.0.2.242');
  const { request } = player;
  const order = { order: randomUUID(), opened: 0, price: 15 };
  const open = (o = order, status = 200) => request('/shop/open', o, status);
  const equip = (item, equipped = true) => request('/inventory/equip', { id: item.id, equipped });
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
    SELECT $1,'cinema','film'||i,0 FROM generate_series(1,6)i`,
    [player.id],
  );
  const before = await request();
  assert.equal(before.wallet.balance, 30);
  const draws = [1, 3, 2, 0, 3, 2];
  const rolls = [0, 55, 82, 98, 55, 0];
  t.mock.method(require('node:crypto'), 'randomInt', (max) =>
    max === 10 ? draws.shift() : rolls.shift(),
  );
  const [first, retry] = await Promise.all([open(), open()]);
  assert.deepEqual(first, retry);
  assert.equal(first.items.length, 3);
  assert.equal(first.balance, 15);
  assert.equal(first.opened, 1);
  assert.equal(new Set(first.received).size, 3);
  assert.deepEqual(first.items.map((x) => x.slot).sort(), ['background', 'frame', 'nickname']);
  assert.ok(first.items.every((x) => !x.equipped));
  assert.deepEqual(Object.fromEntries(first.items.map((x) => [x.slot, [x.theme, x.rarity]])), {
    frame: ['neon', 'common'],
    background: ['forest', 'uncommon'],
    nickname: ['sun', 'rare'],
  });
  assert.equal((await request()).xp, before.xp + 35);
  await open({ ...order, theme: 'sun' }, 409);
  await open({ ...order, order: randomUUID() }, 409);
  const others = await other.request('/inventory');
  assert.equal(others.items.length, 0);
  await other.request('/inventory/equip', { id: first.items[0].id, equipped: true }, 404);
  for (const item of first.items) await equip(item);
  const after = await request();
  assert.equal(after.xp, before.xp + 60);
  assert.equal(after.wallet.balance, 15);
  assert.deepEqual(Object.keys(after.wallet.outfit).sort(), ['background', 'frame', 'nickname']);
  for (const id of ['collector', 'stylist', 'forest']) {
    assert.equal(after.notifications.filter((n) => n.id === id).length, 1);
    assert.ok(after.achievements.find((a) => a.id === id).unlocked);
  }
  const profile = await api('/progress/players/' + before.wallet.avatarSeed, null, 200);
  assert.deepEqual(profile.outfit, after.wallet.outfit);
  assert.doesNotMatch(JSON.stringify(profile), /balance|receivedAt|serial|buyer|order_id/);
  for (const id of first.received) assert.ok(!JSON.stringify(profile).includes(id));
  const next = await open({ ...order, opened: 1, order: randomUUID() });
  assert.equal(next.balance, 0);
  assert.equal(next.items.length, 6);
  const fresh = next.items.find((x) => next.received.includes(x.id) && x.slot === 'frame');
  const equipped = await equip(fresh);
  assert.equal(equipped.items.filter((x) => x.equipped).length, 3);
  assert.equal((await request()).wallet.outfit.frame.theme, 'frost');
  const secondPack = await request();
  assert.ok(earned(secondPack).includes('epic'));
  assert.ok(earned(secondPack).includes('worlds'));
  assert.equal(secondPack.xp, after.xp + 25 + 25);
  await equip(fresh, false);
  await equip(fresh, false);
  assert.equal((await request()).wallet.outfit.frame, undefined);
  await equip(fresh);
  assert.equal((await request()).xp, secondPack.xp);
  const repeated = await open();
  assert.equal(repeated.balance, 0);
  assert.deepEqual(repeated.received, first.received);
  assert.equal((await request()).notifications.filter((n) => n.id === 'forest').length, 1);
  assert.equal(draws.length, 0);
  assert.equal((await request()).notifications.filter((n) => n.id === 'stylist').length, 1);
});

test('duplicate buyback keeps each design and equipped copy, pays once and rejects stale inventories', async () => {
  const { id, request, accessToken } = await playerForProgress('seller@example.org', '192.0.2.128');
  const other = await playerForProgress('other-seller@example.org', '192.0.2.129');
  const path = '/inventory/sell-duplicates';
  const current = () => request('/inventory');
  const copy = async (
    slot = 'frame',
    rarity = 'common',
    theme = 'neon',
    serial = null,
    owner = id,
  ) => {
    const result = await db.pool.query(
      `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial)
       VALUES ($1,gen_random_uuid(),$2,$3,$4,$5) RETURNING id`,
      [owner, theme, slot, rarity, serial],
    );
    return result.rows[0].id;
  };
  assert.equal((await current()).duplicateSale, undefined);
  const frame = await copy();
  const otherFrame = await copy('frame', 'common', 'neon', null, other.id);
  const background = await copy('background');
  const rare = await copy('frame', 'rare');
  const sun = await copy('frame', 'common', 'sun');
  const numbered = await copy('nickname', 'legendary', 'frost', 49);
  assert.equal((await current()).duplicateSale, undefined);
  const spare = await copy();
  await copy();
  await copy('nickname', 'legendary', 'frost', 50);
  const keep = [frame, background, rare, sun, numbered];
  const stale = await current();
  await request('/inventory/equip', { id: frame, equipped: true });
  const before = await current();
  assert.equal(before.duplicateSale.count, 3);
  const sale = { quote: before.duplicateSale.quote, keep };
  await api('/progress' + path, sale, 401);
  await other.request(path, sale, 409);
  await request(path, { ...sale, price: 99 }, 400);
  await request(path, { ...sale, quote: stale.duplicateSale.quote }, 409);
  for (const invalid of [
    keep.slice(1),
    [spare, ...keep.slice(1)],
    [frame, spare, rare, sun, numbered],
    [frame, otherFrame, rare, sun, numbered],
  ]) {
    await request(path, { ...sale, keep: invalid }, 409);
  }
  const { inventory } = require('../dist/shop/shop');
  const { AuthService } = require('../dist/auth/auth.service');
  const session = await app.get(AuthService).session('Bearer ' + accessToken);
  await assert.rejects(
    db.tx(async (c) => {
      assert.equal((await inventory(c, session, sale)).sold, 3);
      throw Error('abort sale');
    }),
    /abort sale/,
  );
  assert.deepEqual(await current(), before);
  const progressBefore = await request();
  const daily = async () =>
    (await db.tx((c) => require('../dist/analytics/dashboard').dashboard(c, 1))).daily.at(-1);
  const firstDay = await daily();
  const results = await Promise.all([request(path, sale), request(path, sale)]);
  assert.deepEqual(results.map((r) => r.sold).sort(), [0, 3]);
  for (const result of results) {
    assert.equal(result.duplicateSale, undefined);
    assert.equal(result.balance, before.balance + 3);
    assert.equal(result.opened, before.opened);
    assert.deepEqual(
      result.items,
      before.items.filter((i) => keep.includes(i.id)),
    );
  }
  const after = await request();
  assert.equal(after.wallet.balance, before.balance + 3);
  assert.equal(after.wallet.earned, progressBefore.wallet.earned);
  assert.deepEqual(after.wallet.outfit, progressBefore.wallet.outfit);
  assert.equal(after.xp, progressBefore.xp + 15);
  assert.ok(earned(after).includes('buyback'));
  assert.equal((await other.request('/inventory')).items[0].id, otherFrame);
  assert.equal((await daily()).spent, firstDay.spent);
  assert.equal((await daily()).earned, firstDay.earned + 3);
  await request('/inventory/equip', { id: spare, equipped: true }, 404);
  await copy('background');
  const next = await current();
  assert.equal(next.duplicateSale.count, 1);
  assert.equal((await request(path, sale)).sold, 0);
  assert.deepEqual(await current(), next);
  await copy('background');
  await request(path, { quote: next.duplicateSale.quote, keep }, 409);
  const fresh = await current();
  assert.equal((await request(path, { quote: fresh.duplicateSale.quote, keep })).sold, 2);
  const final = await request();
  assert.equal(final.wallet.balance, before.balance + 5);
  assert.equal(final.xp, after.xp);
  assert.equal(final.notifications.filter((n) => n.id === 'buyback').length, 1);
});

test('a card sale keeps the worn or selected copy and only pays for that design once', async () => {
  const { id, request } = await playerForProgress('single-sale@example.org', '192.0.2.130');
  const other = await playerForProgress('other-card@example.org', '192.0.2.131');
  const path = '/inventory/sell-stack';
  const { rows } = await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial,equipped)
    VALUES ($1,gen_random_uuid(),'forest','frame','rare',null,true),
           ($1,gen_random_uuid(),'forest','frame','rare',null,false),
           ($1,gen_random_uuid(),'forest','frame','rare',null,false),
           ($1,gen_random_uuid(),'forest','frame','epic',null,false),
           ($1,gen_random_uuid(),'forest','background','rare',null,false),
           ($1,gen_random_uuid(),'sun','frame','rare',null,false),
           ($1,gen_random_uuid(),'forest','nickname','legendary',41,false),
           ($1,gen_random_uuid(),'forest','nickname','legendary',42,false),
           ($2,gen_random_uuid(),'forest','frame','rare',null,false)
    RETURNING id`,
    [id, other.id],
  );
  const [worn, spare, extra, single, background, sun, chosen, numbered, foreign] = rows.map(
    (r) => r.id,
  );
  const before = await request('/inventory');
  const progress = await request();
  const sale = { quote: before.duplicateSale.quote, keepId: worn };
  await api('/progress' + path, sale, 401);
  await request(path, { quote: sale.quote }, 400);
  await request(path, { ...sale, price: 99 }, 400);
  for (const keepId of [foreign, single, background, sun, spare])
    await request(path, { ...sale, keepId }, 409);
  assert.deepEqual(await request('/inventory'), before);
  const results = await Promise.all([request(path, sale), request(path, sale)]);
  assert.deepEqual(results.map((r) => r.sold).sort(), [0, 2]);
  for (const result of results) {
    assert.equal(result.balance, before.balance + 2);
    assert.deepEqual(
      result.items,
      before.items.filter((i) => ![spare, extra].includes(i.id)),
    );
    assert.equal(result.duplicateSale.count, 1);
  }
  await request(path, { ...sale, keepId: chosen }, 409);
  const last = await request(path, { quote: results[0].duplicateSale.quote, keepId: chosen });
  assert.equal(last.duplicateSale, undefined);
  assert.equal(last.sold, 1);
  assert.deepEqual(
    last.items,
    results[0].items.filter((i) => i.id !== numbered),
  );
  assert.equal((await request(path, sale)).sold, 0);
  assert.equal((await other.request('/inventory')).items[0].id, foreign);
  const final = await request();
  assert.equal(final.wallet.balance, before.balance + 3);
  assert.equal(final.xp, progress.xp + 15);
  assert.equal(final.notifications.filter((n) => n.id === 'buyback').length, 1);
});

test('rarity weights, rollback and concurrent last legendary issue', async () => {
  const { draw, rarityFor } = require('../dist/shop/shop');
  const { chances } = await api('/progress/shop', null, 200);
  const draws = Array.from({ length: 100 }, (_, i) => rarityFor(i));
  for (const [rarity, count] of Object.entries(chances))
    assert.equal(draws.filter((r) => r === rarity).length, count);
  const last = () => db.tx((c) => draw(c, 'sun', 'frame', 99));
  await db.pool.query(
    "UPDATE legendary_editions SET issued=capacity-1 WHERE theme='sun' AND slot='frame'",
  );
  await assert.rejects(
    db.tx(async (c) => {
      assert.equal((await draw(c, 'sun', 'frame', 99)).serial, 50);
      throw Error('abort');
    }),
    /abort/,
  );
  const pair = await Promise.all([last(), last()]);
  assert.deepEqual(pair.map((x) => x.rarity).sort(), ['epic', 'legendary']);
  assert.deepEqual(
    pair.find((x) => x.serial),
    { rarity: 'legendary', serial: 50 },
  );
  assert.equal((await last()).rarity, 'epic');
  const { editions } = await api('/progress/shop', null, 200);
  assert.equal(editions.find((x) => x.theme === 'sun' && x.slot === 'frame').remaining, 0);
});

test('two tabs cannot spend the same pack quote or overdraw the wallet', async () => {
  const { request, id, accessToken } = await playerForProgress(
    'shop-tabs@example.org',
    '192.0.2.243',
  );
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
    SELECT $1,'cinema','film'||i,0 FROM generate_series(1,3)i`,
    [id],
  );
  const purchase = async () => {
    const response = await fetch(base + '/progress/shop/open', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer ' + accessToken,
        'X-Forwarded-For': '192.0.2.243',
      },
      body: JSON.stringify({ order: randomUUID(), opened: 0, price: 15 }),
    });
    return response.status;
  };
  assert.deepEqual((await Promise.all([purchase(), purchase()])).sort(), [200, 409]);
  const owned = await request('/inventory');
  assert.equal(owned.balance, 0);
  assert.equal(owned.items.length, 3);
  assert.equal(owned.opened, 1);
  await request('/shop/open', { order: randomUUID(), opened: 1, price: 15 }, 409);
  assert.deepEqual(await request('/inventory'), owned);
  assert.equal((await request()).notifications.filter((x) => x.id === 'collector').length, 1);
});

test('consecutive pack purchases work at human speed and bursts recover without a second charge', async (t) => {
  const ip = '192.0.2.244';
  const { request, id, accessToken } = await playerForProgress('pack-series@example.org', ip);
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
    SELECT $1,'cinema','film'||i,0 FROM generate_series(1,51)i`,
    [id],
  );
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const buy = (opened) => ({ order: randomUUID(), price: 15, opened });
  // Reproduce 16 purchases in 45 seconds without sleeping in CI.
  let last;
  for (let opened = 0; opened < 16; opened++) {
    last = buy(opened);
    const result = await request('/shop/open', last);
    assert.equal(result.balance, (16 - opened) * 15);
    now += 3000;
  }
  now += 5000;
  for (let i = 0; i < 8; i++) await request('/shop/open', last);
  now += 3000;
  const next = buy(16);
  const blocked = await fetch(base + '/progress/shop/open', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': ip,
      Origin: 'http://localhost:5173',
      Authorization: 'Bearer ' + accessToken,
    },
    body: JSON.stringify(next),
  });
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('retry-after'), '2');
  assert.match(blocked.headers.get('access-control-expose-headers'), /retry-after/i);
  assert.equal((await request('/inventory')).balance, 15);
  now += 2000;
  const complete = await request('/shop/open', next);
  assert.equal(complete.balance, 0);
  assert.equal(complete.items.length, 51);
  assert.deepEqual(await request('/shop/open', next), complete);
  assert.equal((await request()).notifications.filter((n) => n.id === 'collector').length, 1);
});

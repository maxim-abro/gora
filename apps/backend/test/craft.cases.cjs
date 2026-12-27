const {
  test,
  assert,
  randomUUID,
  api,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, app;
require('node:test').beforeEach(() => {
  ({ db, app } = active());
});

test('retired Grand Prix packs reject new orders and preserve paid single and five-pack retries', async () => {
  const { id, request } = await playerForProgress('grid-replay@example.org', '192.0.2.148');
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','race'||i,0 FROM generate_series(1,36)i`,
    [id],
  );
  for (const count of [1, 5]) {
    const before = await request('/inventory');
    const order = {
      order: randomUUID(),
      price: 15 * count,
      theme: 'racing',
      count,
      opened: before.opened,
    };
    const rejected = await request('/shop/open', order, 409);
    assert.equal(rejected.message, 'ORDER_CHANGED');
    assert.deepEqual(await request('/inventory'), before);

    const orders = Array.from({ length: count }, (_, i) => (i ? randomUUID() : order.order));
    await db.pool.query(
      `INSERT INTO crystal_purchases(user_id,product,item,cost)
       SELECT $1,$2,key,15 FROM unnest($3::text[]) AS key`,
      [id, count === 5 ? 'pack:racing:5:' + order.order : 'pack:racing', orders],
    );
    await db.pool.query(
      `INSERT INTO cosmetic_items(owner_id,buyer_id,order_id,theme,slot,rarity)
       SELECT $1,$1,key,'racing',slot,'rare' FROM unnest($2::uuid[]) AS key
       CROSS JOIN unnest(ARRAY['frame','background','nickname']) AS slot`,
      [id, orders],
    );
    const paid = await request('/inventory');
    const retry = await request('/shop/open', order);
    assert.equal(retry.received.length, 3 * count);
    assert.ok(retry.received.every((key) => paid.items.some((item) => item.id === key)));
    await request('/shop/open', { ...order, theme: undefined }, 409);
    assert.deepEqual(await request('/inventory'), paid);
  }
});

for (const [theme, index, ip] of [
  ['racing', 4, '192.0.2.146'],
  ['newyear', 5, '192.0.2.150'],
  ['magic', 6, '192.0.2.151'],
  ['citadel', 7, '198.51.100.191'],
  ['ruins', 8, '198.51.100.192'],
  ['vhs', 9, '198.51.100.193'],
]) {
  test(
    'mixed packs can complete ' + theme + ' and award discovery and series XP once',
    async (t) => {
      const { id, request } = await playerForProgress(theme + '-packs@example.org', ip);
      await db.pool.query(
        `INSERT INTO activity_results(user_id,activity,item,best)
      SELECT $1,'cinema','race'||i,0 FROM generate_series(1,21)i`,
        [id],
      );
      const before = await request();
      const rolls = [0, 55, 82, ...[0, 55, 82, 95, 99].flatMap((n) => [n, n, n])];
      t.mock.method(require('node:crypto'), 'randomInt', (max) =>
        max === 10 ? index : (rolls.shift() ?? 0),
      );
      const single = { order: randomUUID(), price: 15, opened: 0 };
      const route = '/shop/open';
      const first = await request(route, single);
      assert.equal(first.balance, 90);
      assert.deepEqual(await request(route, single), first);
      assert.ok(first.items.every((i) => i.theme === theme));
      assert.equal((await request()).xp, before.xp + 15 + 20);
      await request(route, { ...single, theme }, theme === 'racing' ? 409 : 400);
      const batch = { order: randomUUID(), price: 75, count: 5, opened: 1 };
      const result = await request(route, batch);
      assert.equal(result.received.length, 15);
      assert.equal(result.balance, 15);
      assert.equal(result.collected.length, 15);
      assert.ok(result.items.every((i) => i.theme === theme));
      assert.equal(result.items.filter((i) => i.serial !== null).length, 3);
      assert.deepEqual(await request(route, batch), result);
      await request(route, { ...batch, theme }, theme === 'racing' ? 409 : 400);
      const full = await request();
      assert.equal(full.xp, before.xp + 15 + 20 + 25 + 25 + 75 + 40 + 50 + 100 + 100 + 25);
      for (const [badge, bonus] of [
        [theme, 20],
        ['series-' + theme, 100],
        ['five-packs', 25],
      ]) {
        assert.equal(full.achievements.find((a) => a.id === badge && a.unlocked)?.bonus, bonus);
        assert.equal(full.notifications.filter((n) => n.id === badge).length, 1);
      }
      const mixed = await request(route, { order: randomUUID(), price: 15, opened: 6 });
      assert.equal(mixed.balance, 0);
      assert.ok(mixed.items.every((i) => i.theme === theme));
      assert.equal((await request()).xp, full.xp);
    },
  );
}

test('bulk sale keeps every design in a full ten-series inventory', async () => {
  const { id, request } = await playerForProgress('complete-grid@example.org', '192.0.2.147');
  await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial)
     SELECT $1::uuid,gen_random_uuid(),theme,slot,rarity,CASE WHEN rarity='legendary' THEN 33 END
     FROM legendary_editions CROSS JOIN unnest(ARRAY['common','uncommon','rare','epic','legendary']) AS rarity
     UNION ALL SELECT $1,gen_random_uuid(),'racing','nickname','rare',NULL`,
    [id],
  );
  const view = await request('/inventory');
  assert.equal(view.collected.length, 150);
  const copies = new Map(view.items.map((i) => [[i.theme, i.slot, i.rarity].join(':'), i.id]));
  const sold = await request('/inventory/sell-duplicates', {
    quote: view.duplicateSale.quote,
    keep: [...copies.values()],
  });
  assert.equal(sold.items.length, 150);
  assert.equal(sold.sold, 1);
  assert.equal(sold.balance, 1);
});

test('crafting upgrades ten exact copies, survives concurrent retries and awards XP once', async (t) => {
  const { id, request } = await playerForProgress('craft@example.org', '198.51.100.230');
  const rules = { common: 'uncommon', uncommon: 'rare', rare: 'epic' };
  const shop = await request('/shop');
  assert.deepEqual(shop.craft, { count: 10, upgrades: rules });
  await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity)
     SELECT $1,gen_random_uuid(),CASE WHEN i=1 THEN 'sun' ELSE 'neon' END,
       CASE WHEN i=1 THEN 'nickname' ELSE 'background' END,rarity
     FROM unnest(ARRAY['common','uncommon','rare']) AS rarity
     CROSS JOIN generate_series(1,10) AS i WHERE i<10 OR rarity='common'`,
    [id],
  );
  const before = await request();
  t.mock.method(require('node:crypto'), 'randomInt', () => 0);
  let view = await request('/inventory');
  let first;
  for (const [source, target] of Object.entries(rules)) {
    const ingredients = view.items.filter((item) => item.rarity === source).map((item) => item.id);
    const revision = view.craftRevision;
    const body = { ingredients, revision };
    first ??= body;
    const [result, retry] = await Promise.all([
      request('/inventory/craft', body),
      request('/inventory/craft', { revision, ingredients: ingredients.toReversed() }),
    ]);
    assert.deepEqual(retry, result);
    assert.equal(result.items.length, view.items.length - 9);
    assert.deepEqual(
      result.items.filter((item) => item.id !== result.crafted),
      view.items.filter((item) => !ingredients.includes(item.id)),
    );
    const drop = result.items.find((item) => item.id === result.crafted);
    assert.equal(drop.rarity, target);
    assert.equal(drop.theme, 'frost');
    assert.equal(drop.slot, 'frame');
    assert.equal(drop.serial, null);
    assert.equal(result.collected.length, view.collected.length + 1);
    assert.equal(result.opened, 0);
    assert.equal(result.balance, 0);
    assert.equal(result.sold, undefined);
    const progress = await request();
    assert.equal(progress.notifications.filter((n) => n.id === 'craft').length, 1);
    assert.ok(earned(progress).includes('craft'));
    assert.equal(progress.xp, before.xp + 25 + (target === 'epic' ? 25 : 0));
    assert.notEqual(progress.wallet.inventoryVersion, before.wallet.inventoryVersion);
    view = result;
  }
  assert.equal(view.items.length, 1);
  assert.equal(view.duplicateSale, undefined);
  await request('/inventory/craft', first, 409);
  assert.deepEqual((await request('/inventory')).items, view.items);
  assert.deepEqual((await request('/shop')).editions, shop.editions);
});

test('crafting rejects forged, stale, worn, foreign, mixed, epic and numbered items atomically', async () => {
  const { id, request, accessToken } = await playerForProgress(
    'craft-safe@example.org',
    '198.51.100.231',
  );
  const other = await playerForProgress('craft-other@example.org', '198.51.100.232');
  await db.pool.query(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial)
     SELECT $1::uuid,gen_random_uuid(),'neon','frame',rarity,
       CASE WHEN rarity='legendary' THEN i+35 END
     FROM unnest(ARRAY['common','epic','legendary']) AS rarity CROSS JOIN generate_series(1,10) AS i
     UNION ALL SELECT $2,gen_random_uuid(),'sun','frame','common',NULL`,
    [id, other.id],
  );
  const route = '/inventory/craft';
  const original = await request('/inventory');
  const ids = (rarity) =>
    original.items.filter((item) => item.rarity === rarity).map((item) => item.id);
  const ingredients = ids('common');
  const body = { ingredients, revision: original.craftRevision };
  const session = await app
    .get(require('../dist/auth/auth.service').AuthService)
    .session('Bearer ' + accessToken);
  const { inventory } = require('../dist/shop/shop');
  await assert.rejects(
    db.tx(async (c) => {
      const result = await inventory(c, session, body);
      assert.ok(result.crafted);
      throw new Error('rollback craft');
    }),
    /rollback craft/,
  );
  assert.deepEqual(await request('/inventory'), original);
  assert.ok(!earned(await request()).includes('craft'));
  await api('/progress' + route, body, 401);
  await request(route, { ...body, rarity: 'legendary' }, 400);
  await request(route, { ...body, ingredients: ingredients.slice(1) }, 400);
  await request(route, { ...body, ingredients: [...ingredients, randomUUID()] }, 400);
  await request(route, { ...body, ingredients: Array(10).fill(ingredients[0]) }, 400);
  await request(route, { ...body, ingredients: ids('epic') }, 409);
  await request(route, { ...body, ingredients: ids('legendary') }, 409);
  const foreign = (await other.request('/inventory')).items[0];
  const duplicate = ingredients.slice(0, 9).find((id) => /[a-f]/.test(id));
  for (const last of [foreign.id, randomUUID(), ids('epic')[0], duplicate.toUpperCase()]) {
    await request(route, { ...body, ingredients: [...ingredients.slice(0, 9), last] }, 409);
  }
  assert.deepEqual(await request('/inventory'), original);
  const worn = await request('/inventory/equip', { id: ingredients[0], equipped: true });
  await request(route, { ...body, revision: worn.craftRevision }, 409);
  assert.deepEqual((await request('/inventory')).items, worn.items);
  await request('/inventory/equip', { id: ingredients[0], equipped: false });
  await db.pool.query(
    "INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity) VALUES($1,gen_random_uuid(),'sun','frame','rare')",
    [id],
  );
  assert.equal((await request(route, body, 409)).message, 'INVENTORY_CHANGED');
  assert.equal((await request('/inventory')).items.length, 31);
  assert.deepEqual((await other.request('/inventory')).items, [foreign]);
  assert.ok(!earned(await request()).includes('craft'));
});

const {
  test,
  assert,
  randomUUID,
  email,
  api,
  questionApi,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, app;
require('node:test').beforeEach(() => {
  ({ db, app } = active());
});

test('a legendary pack unlocks the badge atomically and never combines unrelated pieces into a set', async (t) => {
  const { id, request, accessToken } = await playerForProgress(
    'legend-pack@example.org',
    '192.0.2.140',
  );
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','film'||i,0 FROM generate_series(1,3)i`,
    [id],
  );
  const order = { order: randomUUID(), price: 15, opened: 0 };
  const { AuthService } = require('../dist/auth/auth.service');
  const { inventory } = require('../dist/shop/shop');
  const session = await app.get(AuthService).session('Bearer ' + accessToken);
  const before = await request();
  const draws = [1, 99, 1, 55, 2, 55, 1, 99, 1, 55, 2, 55];
  t.mock.method(require('node:crypto'), 'randomInt', () => draws.shift());
  await assert.rejects(
    db.tx(async (c) => {
      await inventory(c, session, order);
      throw Error('undo pack');
    }),
    /undo pack/,
  );
  assert.equal(
    (await db.pool.query('SELECT 1 FROM collected_designs WHERE user_id=$1', [id])).rowCount,
    0,
  );
  assert.equal((await request()).xp, before.xp);
  const opened = await request('/shop/open', order);
  assert.deepEqual(await request('/shop/open', order), opened);
  const after = await request();
  assert.equal(after.xp, before.xp + 15 + 75);
  assert.equal(after.notifications.filter((n) => n.id === 'legendary').length, 1);
  assert.equal(after.achievements.find((a) => a.id === 'matching').value, 1);
  assert.equal(after.achievements.find((a) => a.id === 'series').value, 2);
  assert.equal(after.achievements.find((a) => a.id === 'shelf').value, 3);
  assert.equal(after.wallet.balance, 0);
  assert.equal(draws.length, 0);
});

test('opening five packs is one atomic order and a retry cannot reissue anything', async (t) => {
  const { id, request, accessToken } = await playerForProgress(
    'multi-packs@example.org',
    '192.0.2.141',
  );
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','film'||i,0 FROM generate_series(1,18)i`,
    [id],
  );
  const before = await request();
  const five = { count: 5, price: 75, opened: 0, order: randomUUID() };
  const route = '/shop/open';
  const session = await app
    .get(require('../dist/auth/auth.service').AuthService)
    .session('Bearer ' + accessToken);
  const { inventory } = require('../dist/shop/shop');
  t.mock.method(require('node:crypto'), 'randomInt', (max) => (max === 10 ? 3 : 0));
  await assert.rejects(
    db.tx(async (c) => {
      const result = await inventory(c, session, five);
      assert.equal(result.received.length, 15);
      throw Error('abort five');
    }),
    /abort five/,
  );
  const empty = await request('/inventory');
  assert.equal(empty.balance, 90);
  assert.equal(empty.opened, 0);
  assert.deepEqual(empty.collected, []);
  assert.equal((await request()).xp, before.xp);
  const [opened, retry] = await Promise.all([request(route, five), request(route, five)]);
  assert.deepEqual(retry, opened);
  assert.equal(opened.opened, 5);
  assert.equal(opened.balance, 15);
  assert.equal(opened.items.length, 15);
  assert.equal(new Set(opened.received).size, 15);
  assert.equal(opened.collected.length, 3);
  for (let n = 0; n < 15; n += 3) {
    const ids = opened.received.slice(n, n + 3);
    assert.deepEqual(
      opened.items
        .filter((i) => ids.includes(i.id))
        .map((i) => i.slot)
        .sort(),
      ['background', 'frame', 'nickname'],
    );
  }
  const receipt = await db.pool.query(
    'SELECT count(*)::int AS packs,sum(cost)::int AS total FROM crystal_purchases WHERE user_id=$1',
    [id],
  );
  assert.deepEqual(receipt.rows[0], { packs: 5, total: 75 });
  const next = await request();
  assert.equal(next.wallet.balance, 15);
  assert.equal(next.wallet.earned, before.wallet.earned);
  assert.equal(next.xp, before.xp + 15 + 20 + 40 + 25);
  assert.equal(next.achievements.find((a) => a.id === 'series-forest').value, 3);
  assert.equal(next.notifications.filter((n) => n.id === 'five-packs').length, 1);
  await request(route, { ...five, count: 1, price: 15 }, 409);
  await request(route, { ...five, order: randomUUID() }, 409);
  const again = await request(route, { order: randomUUID(), price: 15, opened: 5 });
  assert.equal(again.received.length, 3);
  assert.equal(again.opened, 6);
  assert.equal(again.balance, 0);
  const later = await request(route, five);
  assert.deepEqual(later.received, opened.received);
  assert.equal(later.balance, 0);
  assert.equal((await request()).xp, next.xp);
});

test('the shop validates the whole batch and never opens a partial set on low balance', async () => {
  const { id, request } = await playerForProgress('batch-invalid@example.org', '192.0.2.142');
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
     SELECT $1,'cinema','film'||i,0 FROM generate_series(1,14)i`,
    [id],
  );
  const initial = await request('/inventory');
  assert.equal(initial.balance, 70);
  assert.equal((await api('/progress/shop', null, 200)).bulkSize, 5);
  const order = { order: randomUUID(), price: 75, opened: 0, count: 5 };
  for (const count of [0, 2, 6, '5', null]) await request('/shop/open', { ...order, count }, 400);
  await request('/shop/open', { ...order, price: 15 }, 409);
  await request('/shop/open', { ...order, theme: 'sun' }, 409);
  assert.equal((await request('/shop/open', order, 409)).message, 'INSUFFICIENT_CRYSTALS');
  assert.deepEqual(await request('/inventory'), initial);
});

test('full reset is confirmed, audited and atomic, with a fresh start for just one account', async () => {
  const ip = '192.0.2.143',
    confirm = 'reset-player@example.org';
  const admin = await playerForProgress('reset-admin@example.org', ip);
  const player = await playerForProgress(confirm, '192.0.2.144');
  const { id, request, accessToken } = player;
  const path = '/admin/users/' + id;
  const call = (route, body = null, status = 200) =>
    api(path + route, body, status, admin.accessToken, ip);
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  const query = (sql) => db.pool.query(sql, [id]);
  await query('UPDATE users SET outfit_completed_at=now() WHERE id=$1');
  await query("INSERT INTO ascent_trials(user_id,mode,route_day) VALUES($1,'hook',20000)");
  await query('INSERT INTO ascent_summits(user_id,route_day) VALUES($1,20000)');
  const oldCamp = await request('/expedition', { action: 'open' });
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
    SELECT u,'cinema','reset'||i,3 FROM unnest($1::uuid[])u CROSS JOIN generate_series(1,18)i`,
    [[id, admin.id]],
  );
  await query(`WITH p AS (INSERT INTO memory_players(user_id) VALUES($1) RETURNING id)
    INSERT INTO memory_results(player_id,attempt_id,moves,ms) SELECT id,gen_random_uuid(),14,25000 FROM p`);
  await query(`WITH p AS (INSERT INTO reaction_players(user_id) VALUES($1) RETURNING id)
    INSERT INTO reaction_results(player_id,attempt_id,ms) SELECT id,gen_random_uuid(),211 FROM p`);
  await query(
    "INSERT INTO choice_questions(author_id,left_text,right_text,reviewed_at) VALUES($1,'reset left','reset right',now())",
  );
  await query('INSERT INTO choice_credits(user_id,votes) VALUES($1,8)');
  await query('INSERT INTO privacy_checks(user_id) VALUES($1)');
  const other = await admin.request();
  const receipts = () =>
    query('SELECT * FROM legal_receipts WHERE user_id=$1 ORDER BY id').then((r) => r.rows);
  const legal = await receipts();
  const order = { count: 5, price: 75, order: randomUUID(), opened: 0 };
  await request('/shop/open', order);
  const before = await call('/progress');
  const data = {
    xp: 1234,
    balance: 222,
    unlocked: [...earned(before), 'explorer'].filter((v, i, a) => a.indexOf(v) === i),
    revision: before.revision,
  };
  await questionApi('PATCH', path + '/progress', admin.accessToken, 200, data);
  const preview = await call('/reset');
  assert.equal(preview.items, 15);
  assert.equal(preview.xp, 1234);
  assert.equal(preview.balance, 222);
  assert.ok(preview.designs >= 3 && preview.achievements > 0);
  const old = { revision: preview.revision, confirm };
  await api(path + '/reset', null, 401);
  await api(path + '/reset', old, 403, accessToken);
  await call('/reset', { ...old, confirm: 'another@example.org' }, 400);
  const inv = await call('/inventory');
  await call('/inventory/grant', {
    revision: inv.revision,
    theme: 'forest',
    slot: 'frame',
    rarity: 'rare',
  });
  await call('/reset', old, 409);
  const fresh = await call('/reset');
  assert.equal(fresh.items, 16);
  const body = { confirm, revision: fresh.revision };
  const { resetProgress } = require('../dist/admin/admin-reset');
  await assert.rejects(
    db.tx(async (c) => {
      await resetProgress(c, admin.id, id, confirm, body);
      throw Error('abort reset');
    }),
    /abort reset/,
  );
  assert.deepEqual(await call('/reset'), fresh);
  assert.deepEqual(await call('/reset', body), { ok: true });
  await call('/reset', body, 409);
  const after = await request();
  assert.equal(after.level, 1);
  assert.equal(after.xp, 0);
  assert.equal(after.wallet.balance, 0);
  assert.equal(after.wallet.earned, 0);
  assert.ok(after.wallet.resetVersion);
  assert.equal((await query('SELECT 1 FROM ascent_camps WHERE user_id=$1')).rowCount, 0);
  await request('/expedition', { action: 'start', revision: oldCamp.trail.revision }, 409);
  assert.deepEqual(earned(after), []);
  assert.deepEqual(await receipts(), legal);
  assert.deepEqual(await admin.request(), other);
  const inventory = await request('/inventory');
  assert.equal(inventory.opened, 0);
  assert.deepEqual(inventory.items, []);
  assert.deepEqual(inventory.collected, []);
  await request('/shop/open', order, 409);
  assert.deepEqual(await request(), after);
  const history = await api('/admin/users/history', { kind: 'reset' }, 200, admin.accessToken, ip);
  assert.equal(history.items[0].user.email, confirm);
  assert.ok(
    history.items[0].changes.some((c) => c.field === 'items' && c.before === 16 && c.after === 0),
  );
  assert.equal(JSON.stringify(history).includes(after.wallet.resetVersion), false);
  await query(
    "INSERT INTO activity_results(user_id,activity,item,best) VALUES($1,'cinema','reset1',3)",
  );
  const again = await request();
  assert.ok(again.xp > 0 && earned(again).length > 0);
  assert.equal(again.wallet.balance, 5);
  assert.equal(again.wallet.resetVersion, after.wallet.resetVersion);
  const self = '/admin/users/' + admin.id + '/reset';
  const { revision } = await api(self, null, 200, admin.accessToken, ip);
  await api(self, { revision, confirm: 'reset-admin@example.org' }, 200, admin.accessToken, ip);
  assert.equal((await admin.request()).xp, 0);
  assert.equal((await call('/reset')).xp, again.xp);
  await db.pool.query(
    "INSERT INTO choice_questions(author_id,left_text,right_text) VALUES($1,'new reset left','new reset right')",
    [admin.id],
  );
  assert.ok(earned(await admin.request()).includes('author'));
});

test('admin removal, clear and reset recycle exact serials while both kinds of sales burn them', async (t) => {
  const confirm = 'serials@example.org',
    ip = '192.0.2.145';
  const { id, accessToken, request } = await playerForProgress(confirm, ip);
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [id]);
  const call = (route, body = null, status = 200) =>
    api('/admin/users/' + id + '/' + route, body, status, accessToken, ip);
  const design = { theme: 'forest', slot: 'background', rarity: 'legendary' };
  const stock = async () =>
    (await api('/progress/shop', null, 200)).editions.find(
      (e) => e.theme === design.theme && e.slot === design.slot,
    ).remaining;
  const serials = (items) =>
    items
      .filter((i) => i.theme === design.theme && i.slot === design.slot && i.serial)
      .map((i) => i.serial)
      .sort((a, b) => a - b);
  // Five new numbers left, including no inferred returns for previous gaps.
  await db.pool.query("DELETE FROM legendary_returns WHERE theme='forest' AND slot='background'");
  await db.pool.query(
    "UPDATE legendary_editions SET issued=45 WHERE theme='forest' AND slot='background'",
  );
  let view = await call('inventory');
  const grant = async (slot = design.slot) => {
    view = await call('inventory/grant', { ...design, slot, revision: view.revision });
  };
  await grant();
  await grant();
  await grant();
  assert.deepEqual(serials(view.items), [46, 47, 48]);
  const editions = async () => {
    const all = await api('/admin/users/editions', null, 200, accessToken, ip);
    assert.equal(all.length, 30);
    assert.ok(all.every((e) => e.copies.length === 50));
    assert.ok(!/email|owner_id|buyer_id|avatar_seed|digest/.test(JSON.stringify(all)));
    const copies = all.find((e) => e.theme === design.theme && e.slot === design.slot).copies;
    assert.equal(
      copies.filter((i) => ['available', 'returned'].includes(i.state)).length,
      await stock(),
    );
    return copies;
  };
  const middle = view.items.find((i) => i.serial === 47);
  view = await call('inventory/remove', { revision: view.revision, id: middle.id });
  assert.equal(await stock(), 3);
  const removed = await editions();
  assert.equal(removed[45].state, 'owned');
  assert.equal(
    removed[45].owner.publicId,
    (await db.pool.query('SELECT public_id FROM users WHERE id=$1', [id])).rows[0].public_id,
  );
  assert.deepEqual(removed[46], { serial: 47, state: 'returned', owner: null });
  assert.equal(removed[48].state, 'available');
  await grant();
  assert.deepEqual(serials(view.items), [46, 47, 48]);
  assert.ok(!view.items.some((i) => i.id === middle.id));
  assert.equal(await stock(), 2);
  const keepId = view.items.find((i) => i.serial === 48).id;
  const first = await request('/inventory');
  const sold = await request('/inventory/sell-stack', { quote: first.duplicateSale.quote, keepId });
  assert.equal(sold.sold, 2);
  assert.equal(await stock(), 2);
  view = await call('inventory');
  await grant();
  assert.deepEqual(serials(view.items), [48, 49]);
  const second = await request('/inventory');
  const sale = await request('/inventory/sell-duplicates', {
    quote: second.duplicateSale.quote,
    keep: [keepId],
  });
  assert.equal(sale.sold, 1);
  assert.equal(sale.balance, 3);
  assert.equal(await stock(), 1);
  view = await call('inventory');
  await grant();
  assert.deepEqual(serials(view.items), [48, 50]);
  assert.equal(await stock(), 0);
  assert.equal(view.legendaryReturns, 2);
  const clear = { revision: view.revision };
  const { adminInventory } = require('../dist/admin/admin-inventory');
  await assert.rejects(
    db.tx(async (c) => {
      await adminInventory(c, id, id, { action: 'clear', data: clear });
      throw Error('abort clear');
    }),
    /abort clear/,
  );
  assert.equal(await stock(), 0);
  view = await call('inventory/clear', clear);
  await call('inventory/clear', clear, 409);
  assert.equal(await stock(), 2);
  await grant();
  await grant();
  await grant('frame');
  const frame = view.items.find((i) => i.slot === 'frame').serial;
  assert.deepEqual(serials(view.items), [48, 50]);
  const { revision, legendaryReturns } = await call('reset');
  assert.equal(legendaryReturns, 3);
  await call('reset', { revision, confirm });
  await call('reset', { revision, confirm }, 409);
  assert.equal(await stock(), 2);
  assert.equal((await request()).wallet.balance, 0);
  assert.deepEqual(
    (await editions()).slice(-5).map((i) => i.state),
    ['burned', 'burned', 'returned', 'burned', 'returned'],
  );
  // A five-pack can consume each free serial once, then falls back to epic.
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best)
    SELECT $1,'cinema','recycled'||i,0 FROM generate_series(1,15)i`,
    [id],
  );
  t.mock.method(require('node:crypto'), 'randomInt', (max) => (max === 10 ? 3 : 99));
  const order = { price: 75, opened: 0, count: 5, order: randomUUID() };
  const pack = await request('/shop/open', order);
  assert.deepEqual(serials(pack.items), [48, 50]);
  assert.ok(pack.items.some((i) => i.slot === 'frame' && i.serial === frame));
  assert.equal(pack.items.filter((i) => i.slot === 'background' && i.rarity === 'epic').length, 3);
  assert.deepEqual(await request('/shop/open', order), pack);
  assert.equal(await stock(), 0);
  assert.equal((await editions())[47].state, 'owned');
  await db.pool.query("UPDATE users SET role='user' WHERE id=$1", [id]);
  await api('/admin/users/editions', null, 403, accessToken, ip);
  await api('/admin/users/editions', null, 401);
  assert.ok(
    !/owner|nickname":|publicId|copies/.test(
      JSON.stringify(await api('/progress/shop', null, 200)),
    ),
  );
});

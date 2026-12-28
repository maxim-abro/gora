const {
  test,
  assert,
  randomUUID,
  api,
  playerForProgress,
  questionApi,
  active,
  earned,
} = require('./fixture.cjs');

async function accounts(suffix, ip) {
  const { db } = active();
  const admin = await playerForProgress('levels-admin-' + suffix + '@example.org', '192.0.2.' + ip);
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  const confirm = 'levels-' + suffix + '@example.org';
  const player = await playerForProgress(confirm, '192.0.2.' + (ip + 1));
  // Other scenarios publish new terms in the shared test schema.
  await db.pool.query(
    `INSERT INTO legal_receipts(user_id,key,version,granted,options)
     SELECT $1,key,version,true,'{"ranking":true,"profile":true,"stats":true,"badges":true}'
     FROM legal_current WHERE key IN ('terms','publication')`,
    [player.id],
  );
  const path = '/admin/users/' + player.id;
  const inspect = () => questionApi('GET', path + '/progress', admin.accessToken, 200);
  async function level(n, balance = 0, invalid = false) {
    const current = await inspect();
    return questionApi('PATCH', path + '/progress', admin.accessToken, invalid ? 400 : 200, {
      xp: 25 * (n - 1) * (n + 2),
      balance,
      revision: current.revision,
      unlocked: invalid ? ['altitude-10'] : earned(current),
    });
  }
  async function reset() {
    const { revision } = await api(path + '/reset', null, 200, admin.accessToken);
    await api(path + '/reset', { revision, confirm }, 200, admin.accessToken);
  }
  return { ...player, db, level, reset };
}

test('level rewards cover jumps, cannot be farmed and reset with the account', async () => {
  const { request, level, db, id, reset } = await accounts('frames', 232);
  const wear = (frameLevel, status = 200) =>
    request('/inventory/level-frame', { frameLevel, equipped: true }, status);
  assert.equal((await request()).wallet.freePacks, 0);
  await wear(10, 403);
  await wear(15, 400);
  await level(1, 0, true);
  for (const [n, packs] of [
    [2, 1],
    [4, 3],
    [5, 6],
    [9, 10],
    [10, 13],
    [100, 139],
    [105, 146],
  ]) {
    await level(n);
    const p = await request();
    assert.equal(p.wallet.freePacks, packs);
    const frames = p.achievements.filter((a) => a.frameLevel);
    assert.equal(frames.length, 10);
    assert.equal(new Set(frames.map((a) => a.title)).size, 10);
    assert.deepEqual(
      frames.filter((a) => a.unlocked).map((a) => a.tier.step),
      Array.from({ length: Math.min(10, Math.floor(n / 10)) }, (_, i) => i + 1),
    );
  }
  await level(1);
  assert.equal((await wear(100)).equippedLevelFrame, 100);
  await level(105);
  const inventory = await request('/inventory');
  assert.equal(inventory.freePacks, 146);
  assert.equal(inventory.levelFrames.length, 10);
  assert.deepEqual(inventory.items, []);
  const {
    rows: [user],
  } = await db.pool.query('SELECT public_id FROM users WHERE id=$1', [id]);
  const profile = await api('/progress/players/' + user.public_id, null, 200);
  assert.equal(profile.outfit.levelFrame, 100);
  assert.equal(profile.progress.wallet, undefined);
  const order = { order: randomUUID(), price: 0, opened: 0, free: 1 };
  const first = await request('/shop/open', order);
  assert.equal(first.freePacks, 145);
  const xp = (await request()).xp;
  assert.ok(xp >= 25 * 104 * 107 + 15);
  assert.deepEqual(await request('/shop/open', order), first);
  assert.equal((await request()).xp, xp);
  for (const item of first.items.filter((i) => i.slot !== 'frame'))
    await request('/inventory/equip', { id: item.id, equipped: true });
  assert.equal((await request()).xp, xp + 25);
  const regular = first.items.find((i) => i.slot === 'frame');
  assert.equal(
    (await request('/inventory/equip', { id: regular.id, equipped: true })).equippedLevelFrame,
    undefined,
  );
  assert.ok(!(await wear(20)).items.some((i) => i.slot === 'frame' && i.equipped));
  assert.equal((await request()).xp, xp + 25);
  const batch = await request('/shop/open', {
    order: randomUUID(),
    price: 0,
    opened: 1,
    count: 5,
    free: 5,
  });
  assert.equal(batch.freePacks, 140);
  assert.equal(batch.balance, 0);
  await reset();
  const fresh = await request('/inventory');
  assert.equal(fresh.freePacks, 0);
  assert.deepEqual(fresh.levelFrames, []);
  assert.equal(fresh.equippedLevelFrame, undefined);
  await request('/shop/open', order, 409);
  await level(2);
  assert.equal((await request()).wallet.freePacks, 1);
});

test('mixed checkout verifies the free amount and charges once under concurrent retries', async () => {
  const { request, level, id, db } = await accounts('checkout', 234);
  await level(3, 45);
  const order = { order: randomUUID(), price: 45, opened: 0, count: 5, free: 2 };
  await request('/shop/open', { ...order, price: 0, free: 5 }, 409);
  await request('/shop/open', { ...order, price: 30 }, 409);
  const [a, b] = await Promise.all([request('/shop/open', order), request('/shop/open', order)]);
  assert.deepEqual(a, b);
  assert.equal(a.opened, 5);
  assert.equal(a.items.length, 15);
  assert.equal(a.balance, 0);
  const current = await request();
  assert.equal(a.freePacks, current.level - 1 + 2 * Math.floor(current.level / 5) - 2);
  assert.equal(a.freePacks, current.wallet.freePacks);
  const receipts = await db.pool.query(
    'SELECT cost FROM crystal_purchases WHERE user_id=$1 ORDER BY cost',
    [id],
  );
  assert.deepEqual(
    receipts.rows.map((r) => r.cost),
    [0, 0, 15, 15, 15],
  );
  await request('/shop/open', { ...order, price: 0, free: 5 }, 409);
});

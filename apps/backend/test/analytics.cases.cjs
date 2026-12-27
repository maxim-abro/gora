const {
  test,
  assert,
  randomUUID,
  email,
  api,
  dashboard,
  playerForProgress,
  earned,
  socketUrl,
  socketEvent,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('dashboard is private, de-duplicates presence and launches, and measures real wallet flows', async (t) => {
  const who = await playerForProgress('dashboard@example.org', '192.0.2.151');
  const reviewer = await playerForProgress('dashboard-admin@example.org', '192.0.2.152');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [reviewer.id]);
  const admin = reviewer.accessToken;
  const url = '/admin/dashboard';
  const get = (days = 7) => api(url + '?days=' + days, null, 200, admin);
  await api(url, null, 401);
  await api(url, null, 403, who.accessToken);
  await api(url + '?days=90', null, 400, admin);
  await db.pool.query(`INSERT INTO users(email,password_hash)
    VALUES ('dash-week@example.org','-'),('dash-month@example.org','-')`);
  const first = await get();
  assert.equal(first.days, 7);
  assert.equal(first.daily.length, 30);
  assert.ok(first.daily.at(-1).registrations >= 1);
  assert.equal(first.daily[0].active, null);
  assert.equal(first.daily[0].earned, null);
  const browserId = randomUUID();
  const launch = { id: randomUUID(), project: 'duel' };
  let privacy = '';
  const emit = async (data, token, status = 200, origin = 'http://localhost:5173') => {
    const res = await fetch(base + '/analytics/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gora-Client': 'web',
        'User-Agent': 'iPhone Mobile Safari',
        'X-Forwarded-For': '77.88.55.55',
        origin,
        cookie: privacy + (token ? '; gora-dev=' + token : ''),
      },
      body: JSON.stringify(data),
    });
    assert.equal(res.status, status, await res.text());
  };
  await emit({ browserId }, null, 403);
  const allow = await fetch(base + '/legal/cookies', {
    method: 'POST',
    headers: {
      origin: 'http://localhost:5173',
      'X-Gora-Client': 'web',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ granted: true, version: 1 }),
  });
  assert.equal(allow.status, 201);
  privacy = allow.headers.get('set-cookie').split(';')[0];
  await emit({ browserId }, null, 403, 'https://other.example');
  await emit({ browserId, userId: who.id }, null, 400);
  await emit({ browserId, launch: { ...launch, project: 'misc' } }, null, 400);
  await emit({ browserId, launch: { ...launch, amount: 42 } }, null, 400);
  await emit({ browserId, launch: [] }, null, 400);

  const socket = new (require('ws'))(socketUrl(), 'gora-analytics', {
    origin: 'http://localhost:5173',
    headers: { cookie: 'gora-dev=' + admin },
  });
  t.after(() => socket.terminate());
  assert.equal((await socketEvent(socket, 'message'))[0].toString(), 'ready');
  const changed = socketEvent(socket, 'message');
  await Promise.all([emit({ browserId, launch }), emit({ browserId, launch })]);
  assert.equal((await changed)[0].toString(), 'analytics');
  const guest = await get(1);
  assert.equal(guest.online.guests, 1);
  assert.ok(guest.online.expiresIn > 0 && guest.online.expiresIn <= 60);
  assert.equal(guest.online.users, 0);
  assert.equal(guest.active[1], 0);
  assert.deepEqual(guest.projects, [{ id: 'duel', launches: 1, players: 1 }]);
  assert.deepEqual(guest.devices, [{ key: 'mobile', count: 1 }]);
  assert.deepEqual(guest.countries, [{ key: 'RU', count: 1 }]);
  assert.ok(!JSON.stringify(guest).includes(browserId));
  assert.ok(!JSON.stringify(guest).includes('@example.org'));

  await emit({ browserId }, who.accessToken);
  await emit({ browserId });
  assert.equal((await get()).online.guests, 1);
  await emit({ browserId }, who.accessToken);
  const otherBrowser = randomUUID();
  await emit({ browserId: otherBrowser, launch: { ...launch, id: randomUUID() } }, who.accessToken);
  await emit({ browserId, launch: { ...launch, id: randomUUID() } }, who.accessToken);
  const quiz = { mode: 'cinema', answers: [0, 1, 2] };
  await Promise.all([who.request('/quiz', quiz), who.request('/quiz', quiz)]);
  const funded = await who.request('/quiz', { ...quiz, mode: 'raid' });
  await who.request('/avatar/regenerate', { seed: funded.wallet.avatarOptions[0] });
  await who.request();
  const current = await get(30);
  assert.equal(current.online.guests, 0);
  assert.equal(current.online.users, 1);
  assert.deepEqual(current.active, { 1: 1, 7: 1, 30: 1 });
  assert.equal(current.daily.at(-1).earned - first.daily.at(-1).earned, 10);
  assert.equal(current.daily.at(-1).spent - first.daily.at(-1).spent, 10);
  assert.deepEqual(current.projects, [{ id: 'duel', launches: 3, players: 2 }]);
  assert.ok(current.recent.some((r) => r.action === 'avatar' && r.gems === 10));
  assert.equal(current.daily.at(-1).launches, 3);

  await db.pool.query(`UPDATE site_visits SET seen_at=now()-interval '61 seconds'`);
  await db.pool.query(
    `INSERT INTO site_visits(day,browser,user_id,device,country,seen_at)
    SELECT (now() AT TIME ZONE 'Europe/Moscow')::date - n, gen_random_uuid()::text::bytea,
      id,'tablet','ZZ',now()-n*interval '1 day'
    FROM (SELECT id, row_number() over () AS rn FROM users WHERE id<>$1 LIMIT 3) u
    JOIN (VALUES (1,6),(2,7),(3,30)) v(seq,n) ON rn=seq`,
    [who.id],
  );
  const later = await get();
  assert.equal(later.online.users + later.online.guests, 0);
  assert.deepEqual(later.active, { 1: 1, 7: 2, 30: 3 });
  assert.equal(
    later.devices.reduce((s, d) => s + d.count, 0),
    3,
  );
});

test('analytics baseline includes blocked accounts, never books old gems or a rolled back change', async () => {
  const { seedEarnings } = require('../dist/progress/earnings');
  const { recordMilestones } = require('../dist/progress/milestones');
  const player = await playerForProgress('baseline@example.org', '192.0.2.153');
  await db.tx(async (c) => {
    await c.query(
      "INSERT INTO activity_results(user_id,activity,item,best) VALUES($1,'raid','legacy',0)",
      [player.id],
    );
    await c.query('UPDATE users SET blocked_at=now() WHERE id=$1', [player.id]);
    await seedEarnings(c);
    await c.query('UPDATE users SET blocked_at=NULL WHERE id=$1', [player.id]);
    await recordMilestones(c, player.id);
  });
  const earned = async () =>
    (
      await db.pool.query('SELECT amount::int AS amount FROM gem_earnings WHERE user_id=$1', [
        player.id,
      ])
    ).rows;
  assert.deepEqual(await earned(), []);
  await assert.rejects(
    db.tx(async (c) => {
      await c.query(
        "INSERT INTO activity_results(user_id,activity,item,best) VALUES($1,'cinema','retry',1)",
        [player.id],
      );
      await recordMilestones(c, player.id);
      throw new Error('test rollback');
    }),
    /test rollback/,
  );
  assert.deepEqual(await earned(), []);
  await player.request('/quiz', { mode: 'cinema', answers: [1, 0, 2] });
  assert.deepEqual(await earned(), [{ amount: 5 }]);
});

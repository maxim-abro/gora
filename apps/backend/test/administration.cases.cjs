const {
  test,
  assert,
  randomUUID,
  password,
  email,
  api,
  login,
  questionApi,
  questionLogin,
  playerForProgress,
  earned,
  socketEvent,
  subscribe,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('admin progress corrections are atomic, audited, and independent from game credits', async () => {
  const admin = await questionLogin(true);
  const player = await playerForProgress('adjustments@example.org', '192.0.2.226');
  const path = '/admin/users/' + player.id + '/progress';
  const inspect = () => questionApi('GET', path, admin, 200);
  const patch = (data, status = 200) => questionApi('PATCH', path, admin, status, data);
  const empty = await inspect();
  const data = {
    revision: empty.revision,
    xp: 10000,
    balance: 13,
    unlocked: ['explorer', 'memory'],
  };
  await questionApi('GET', path, null, 401);
  await questionApi('GET', path, player.accessToken, 403);
  await questionApi('PATCH', path, player.accessToken, 403, data);
  for (const invalid of [
    { xp: -1 },
    { balance: -1 },
    { balance: 1.5 },
    { xp: '10' },
    { xp: 1e11 },
    { role: 'admin' },
    { unlocked: ['first', 'first'] },
    { unlocked: ['unknown'] },
    { unlocked: null },
  ]) {
    await patch({ ...data, ...invalid }, 400);
  }
  assert.deepEqual(await inspect(), empty);
  const responses = await Promise.all(
    [1, 2].map(() =>
      fetch(base + path, {
        method: 'PATCH',
        body: JSON.stringify(data),
        headers: { authorization: 'Bearer ' + admin, 'content-type': 'application/json' },
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await patch(data, 409)).message, 'PROGRESS_CHANGED');
  const first = await player.request();
  assert.equal(first.xp, 10000);
  assert.equal(first.wallet.balance, 13);
  assert.equal(first.wallet.earned, 0);
  assert.deepEqual(earned(first).sort(), ['altitude-10', ...data.unlocked]);
  assert.equal(first.notifications.filter((n) => n.kind === 'level').length, 1);
  assert.equal(first.notifications.filter((n) => n.id === 'memory').length, 1);
  const { rows } = await db.pool.query('SELECT public_id FROM users WHERE id=$1', [player.id]);
  const publicId = rows[0].public_id;
  const profile = await api('/progress/players/' + publicId, null, 200);
  assert.equal(profile.progress.xp, first.xp);
  assert.equal(profile.stats.wins, 0);
  assert.equal(profile.progress.wallet, undefined);
  assert.doesNotMatch(
    JSON.stringify(profile),
    /adjustment|revision|balance|granted|revoked|actorId/i,
  );
  const ranked = (await api('/progress/leaderboard', null, 200)).top.find(
    (p) => p.publicId === publicId,
  );
  assert.equal(ranked.xp, 10000);
  assert.equal(ranked.unlocked, 3);
  const stale = await inspect();
  const bought = await player.request('/avatar/regenerate', {
    seed: first.wallet.avatarOptions[0],
  });
  assert.equal(bought.wallet.balance, 3);
  await patch({ ...data, revision: stale.revision }, 409);
  const beforeQuiz = await inspect();
  const result = await player.request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.equal(result.xp, 10000 + 25 + 15 + 15);
  assert.equal(result.wallet.balance, 8);
  assert.equal(result.wallet.earned, 5);
  await patch({ ...data, revision: beforeQuiz.revision }, 409);
  const current = await inspect();
  const cleared = await patch({ revision: current.revision, xp: 0, balance: 0, unlocked: [] });
  assert.equal(cleared.level, 1);
  assert.ok(cleared.achievements.find((a) => a.id === 'raid').earned);
  const again = await player.request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.equal(again.xp, 0);
  assert.equal(again.wallet.balance, 0);
  assert.deepEqual(earned(again), ['altitude-10']);
  assert.deepEqual(
    again.notifications.map((n) => n.id),
    ['altitude-10'],
  );
  assert.equal(again.achievements.find((a) => a.id === 'explorer').target, 8);
  await player.request('/avatar/regenerate', { seed: again.wallet.avatarOptions[0] }, 409);
  const next = await player.request('/hero', { hero: 'mario', mix: [255, 255, 255] });
  assert.equal(next.xp, 10);
  assert.equal(next.wallet.balance, 2);
  assert.ok(!earned(next).includes('first'));
  const revert = await inspect();
  const reset = await patch({
    revision: revert.revision,
    xp: 40,
    balance: 2,
    unlocked: ['first', 'raid'],
  });
  assert.deepEqual(earned(reset), ['first', 'raid', 'altitude-10']);
  const audit = await db.pool.query(
    'SELECT actor_id,xp_after,balance_after FROM progress_changes WHERE user_id=$1 ORDER BY id',
    [player.id],
  );
  assert.equal(audit.rowCount, 3);
  assert.equal(audit.rows[0].actor_id, (await api('/auth/me', null, 200, admin)).id);
  assert.equal(Number(audit.rows[1].xp_after), 0);
  assert.equal(Number(audit.rows[1].balance_after), 0);
});

test('balance-only updates reach the player, and manual badges never pay twice', async (t) => {
  const admin = await playerForProgress('progress-admin@example.org', '192.0.2.227');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  const player = await playerForProgress('progress-live@example.org', '192.0.2.228');
  const path = '/admin/users/' + player.id + '/progress';
  const inspect = () => questionApi('GET', path, admin.accessToken, 200);
  const patch = (data) => questionApi('PATCH', path, admin.accessToken, 200, data);
  const { ws } = await subscribe(t, player);
  const start = await inspect();
  const next = socketEvent(ws, 'message');
  const money = await patch({ revision: start.revision, xp: 0, balance: 100, unlocked: [] });
  assert.equal((await next)[0].toString(), 'changed');
  const wallet = await player.request();
  assert.equal(wallet.wallet.balance, 100);
  assert.equal(wallet.wallet.earned, 0);
  assert.deepEqual(earned(wallet), []);
  assert.equal(wallet.xp, 0);
  await patch({ revision: money.revision, xp: 15, balance: 100, unlocked: ['raid'] });
  const awarded = await player.request();
  assert.deepEqual(earned(awarded), ['raid']);
  assert.equal(awarded.notifications.filter((n) => n.id === 'raid' && !n.read).length, 1);
  const completed = await player.request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.equal(completed.xp, 55);
  assert.equal(completed.wallet.balance, 105);
  assert.equal(completed.notifications.filter((n) => n.id === 'raid').length, 1);
  assert.ok((await inspect()).achievements.find((a) => a.id === 'raid').earned);
  const own = '/admin/users/' + admin.id + '/progress';
  const before = await questionApi('GET', own, admin.accessToken, 200);
  const after = await questionApi('PATCH', own, admin.accessToken, 200, {
    revision: before.revision,
    xp: 120,
    balance: 2,
    unlocked: [],
  });
  assert.equal(after.level, 2);
  assert.equal((await admin.request()).wallet.balance, 2);
  await questionApi('PATCH', '/admin/users/' + admin.id + '/role', admin.accessToken, 403, {
    role: 'user',
  });
});

test('only admins see user history, with exact diffs, names, sessions and filtered pages', async () => {
  const editor = await playerForProgress('history-editor@example.org', '192.0.2.232');
  const player = await playerForProgress('history-player@example.org', '192.0.2.233');
  await db.pool.query("UPDATE users SET role='admin',nickname='Логист' WHERE id=$1", [editor.id]);
  const {
    rows: [target],
  } = await db.pool.query("UPDATE users SET nickname='Сирень' WHERE id=$1 RETURNING public_id", [
    player.id,
  ]);
  const url = '/admin/users/history';
  const history = (query = {}, status = 200) =>
    api(url, query, status, editor.accessToken, '192.0.2.232');
  const byUser = { player: target.public_id };
  await api(url, {}, 401);
  await api(url, byUser, 403, player.accessToken);
  for (const invalid of [
    { player: 'bad' },
    { player: null },
    { kind: 'login' },
    { search: {} },
    { offset: -1 },
    { limit: 51 },
    { actor_id: editor.id },
  ]) {
    await history(invalid, 400);
  }
  await history({ player: randomUUID() }, 404);
  assert.equal((await history(byUser)).total, 0);
  const path = '/admin/users/' + player.id;
  const modify = (endpoint, body, status = 200) =>
    questionApi('PATCH', path + endpoint, editor.accessToken, status, body);
  const start = await questionApi('GET', path + '/progress', editor.accessToken, 200);
  const edit = { revision: start.revision, xp: 115, balance: 50, unlocked: ['choice', 'raid'] };
  const saved = await modify('/progress', edit);
  await modify('/progress', edit, 409);
  await modify('/progress', { ...edit, revision: saved.revision });
  await modify('/progress', { ...edit, revision: saved.revision, unlocked: ['raid', 'cinema'] });
  await modify('/role', { role: 'admin' });
  await modify('/role', { role: 'admin' });
  await modify('/block', { blocked: true });
  await modify('/block', { blocked: true });
  await modify('/block', { blocked: false });
  await api(
    '/auth/login',
    { email: 'history-player@example.org', password },
    200,
    null,
    '192.0.2.233',
  );
  await api(path + '/revoke', {}, 200, editor.accessToken);
  await db.pool.query("UPDATE users SET nickname='Ирис' WHERE id=$1", [player.id]);
  await db.pool.query("UPDATE users SET nickname='НовоеИмя' WHERE id=$1", [editor.id]);
  const { items, total, player: account } = await history(byUser);
  assert.equal(total, 6);
  assert.equal(account.nickname, 'Ирис');
  assert.deepEqual(
    items.map((row) => row.kind),
    ['revoke', 'unblock', 'block', 'role', 'progress', 'progress'],
  );
  assert.ok(
    items.every(
      (item) =>
        item.actor.nickname === 'Логист' &&
        item.user.nickname === 'Сирень' &&
        item.user.publicId === target.public_id &&
        item.actor.email === 'history-editor@example.org' &&
        Number.isFinite(Date.parse(item.createdAt)),
    ),
  );
  assert.deepEqual(items[0].changes, [{ field: 'sessions', before: 1, after: 0 }]);
  assert.deepEqual(items[1].changes, [{ field: 'blocked', before: true, after: false }]);
  assert.deepEqual(items[2].changes, [{ field: 'blocked', before: false, after: true }]);
  assert.deepEqual(items[3].changes, [
    { field: 'role', before: 'user', after: 'admin' },
    { field: 'sessions', before: 1, after: 0 },
  ]);
  assert.deepEqual(items[4].changes, [
    { field: 'achievement', id: 'choice', title: 'Есть мнение', before: true, after: false },
    { field: 'achievement', id: 'cinema', title: 'Кинокритик', before: false, after: true },
  ]);
  assert.deepEqual(items[5].changes.slice(0, 3), [
    { field: 'xp', before: 0, after: 115 },
    { field: 'level', before: 1, after: 2 },
    { field: 'balance', before: 0, after: 50 },
  ]);
  assert.equal((await history({ search: 'лОГИСТ' })).total, 6);
  assert.equal((await history({ search: 'СИРЕНЬ' })).total, 6);
  assert.equal((await history({ search: 'ирис' })).total, 6);
  assert.equal((await history({ search: 'history-editor@', kind: 'progress' })).total, 2);
  assert.equal((await history({ ...byUser, search: 'unknown-email-address' })).total, 0);
  assert.deepEqual((await history({ ...byUser, limit: 2, offset: 2 })).items, items.slice(2, 4));
  const beyond = await history({ ...byUser, offset: 20 });
  assert.equal(beyond.total, 6);
  assert.deepEqual(beyond.items, []);
  assert.doesNotMatch(
    JSON.stringify(items),
    /digest|password|token|actor_id|adjustment|revision|avatarOptions/i,
  );
  await db.pool.query("UPDATE users SET role='user' WHERE id=$1", [editor.id]);
  await history(byUser, 403);
});

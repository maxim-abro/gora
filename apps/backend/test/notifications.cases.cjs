const {
  test,
  assert,
  password,
  email,
  api,
  login,
  playerForProgress,
  openNotifications,
  socketEvent,
  subscribe,
  active,
} = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
});

test('notifications are private, deduplicated, and acknowledgements are scoped to the displayed badges', async () => {
  const a = await playerForProgress('inbox-a@example.org', '192.0.2.191');
  const b = await playerForProgress('inbox-b@example.org', '192.0.2.192');
  const read = '/notifications/read';
  const quiz = { mode: 'cinema', answers: [1, 0, 2] };
  assert.deepEqual((await a.request()).notifications, []);
  await api('/progress' + read, { ids: ['first'] }, 401);
  await a.request(read, { ids: [], userId: b.id }, 400);
  await a.request(read, { ids: [] }, 400);
  await a.request(read, { ids: [1] }, 400);
  await a.request(read, { ids: ['first'], userId: b.id }, 400);
  await a.request(read, { ids: ['first'] });
  await Promise.all([a.request('/quiz', quiz), a.request('/quiz', quiz), b.request('/quiz', quiz)]);
  const first = await a.request();
  assert.deepEqual(
    first.notifications.map((n) => n.id),
    ['cinema', 'first'],
  );
  assert.ok(first.notifications.every((n) => !n.read && Date.parse(n.createdAt)));
  assert.deepEqual((await a.request('/quiz', quiz)).notifications, first.notifications);
  await a.request(read, { ids: ['first'] });
  const next = await a.request('/quiz', { mode: 'raid', answers: [0, 0, 1] });
  assert.deepEqual(
    next.notifications.map((n) => [n.id, n.read]),
    [
      ['level-2', false],
      ['raid', false],
      ['tests', false],
      ['cinema', false],
      ['first', true],
    ],
  );
  const seen = first.notifications.map((n) => n.id);
  await Promise.all([a.request(read, { ids: seen }), a.request(read, { ids: seen })]);
  const second = await a.request();
  assert.deepEqual(
    second.notifications.filter((n) => !n.read).map((n) => n.id),
    ['level-2', 'raid', 'tests'],
  );
  assert.equal(second.xp, next.xp);
  assert.ok((await b.request()).notifications.every((n) => !n.read));
  await a.request(read, { ids: second.notifications.map((n) => n.id) });
  const session = await api(
    '/auth/login',
    { email: 'inbox-a@example.org', password },
    200,
    null,
    '192.0.2.193',
  );
  const reopened = await api('/progress', null, 200, session.accessToken);
  assert.ok(reopened.notifications.every((n) => n.read));
  const publicData = await api('/progress/players/' + session.user.publicId, null, 200);
  assert.ok(!JSON.stringify(publicData).includes('notifications'));
  assert.ok(!JSON.stringify(publicData).includes(a.id));
});

test('migration keeps old awards read and a newly observed score arrives unread', async () => {
  const player = await playerForProgress('before-inbox@example.org', '192.0.2.194');
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best) VALUES ($1,'cinema','cinema',1)`,
    [player.id],
  );
  await db.tx(require('../dist/progress/milestones').seedReadAchievements);
  const existing = await player.request();
  assert.deepEqual(existing.notifications, [{ id: 'first', createdAt: null, read: true }]);
  await db.pool.query(
    `WITH p AS (INSERT INTO reaction_players(user_id) VALUES ($1) RETURNING id)
     INSERT INTO reaction_results(attempt_id,player_id,ms) SELECT gen_random_uuid(),id,245 FROM p`,
    [player.id],
  );
  const updated = await player.request();
  assert.deepEqual(
    updated.notifications.map((n) => [n.id, n.read]),
    [
      ['reaction', false],
      ['first', true],
    ],
  );
  assert.deepEqual((await player.request()).notifications, updated.notifications);
});

test('a level jump is recorded once per level, with a silent migration baseline', async () => {
  const player = await playerForProgress('jump@example.org', '192.0.2.195');
  const add = (from, to) =>
    db.pool.query(
      `INSERT INTO activity_results(user_id,activity,item,best,played_on)
     SELECT $1,'cinema','cinema',1,current_date-n FROM generate_series($2::int,$3::int) n`,
      [player.id, from, to],
    );
  await add(1, 5);
  await db.tx(require('../dist/progress/milestones').seedLevels);
  const levels = (result) => result.notifications.filter((n) => n.kind === 'level');
  const [old] = levels(await player.request());
  assert.equal(old.level, 2);
  assert.equal(old.read, true);
  assert.equal(old.createdAt, null);
  await add(6, 20);
  const requests = await Promise.all([player.request(), player.request(), player.request()]);
  for (const result of requests) {
    assert.equal(result.level, 4);
    assert.deepEqual(
      levels(result).map((n) => [n.level, n.read]),
      [
        [3, false],
        [4, false],
        [2, true],
      ],
    );
  }
  await player.request('/notifications/read', { ids: ['level-3'] });
  assert.deepEqual(
    levels(await player.request())
      .filter((n) => !n.read)
      .map((n) => n.level),
    [4],
  );
});

test('moderation events reach only active admins and the author, once per committed decision', async () => {
  const writer = await playerForProgress('writer@example.org', '192.0.2.196');
  const admin = await playerForProgress('review@example.org', '192.0.2.197');
  const other = await playerForProgress('review2@example.org', '192.0.2.198');
  const viewer = await playerForProgress('viewer@example.org', '192.0.2.199');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=ANY($1::uuid[])", [
    [admin.id, other.id],
  ]);
  await db.pool.query("UPDATE users SET nickname='Writer' WHERE id=$1", [writer.id]);
  const submit = (body) =>
    api('/choices/suggestions', body, 201, writer.accessToken, '192.0.2.196');
  const decide = (q, op, body, status = 200) =>
    api(
      '/admin/choices/' + q.id + '/' + op,
      { version: q.version, ...body },
      status,
      admin.accessToken,
      '192.0.2.197',
    );
  const pair = { left: 'Мысли вслух', right: 'Разговор во сне' };
  const q = await submit(pair);
  const notices = async (player) => (await player.request()).notifications;
  const [incoming] = await notices(admin);
  await api('/progress/notifications/unread', null, 401);
  assert.deepEqual((await admin.request('/notifications/unread')).ids, [incoming.id]);
  assert.deepEqual((await viewer.request('/notifications/unread')).ids, []);
  assert.equal(incoming.kind, 'suggested');
  assert.equal(incoming.questionId, q.id);
  assert.equal(incoming.nickname, 'Writer');
  assert.equal(incoming.read, false);
  assert.ok(!JSON.stringify(incoming).includes('@'));
  assert.deepEqual(await notices(writer), []);
  assert.deepEqual(await notices(viewer), []);
  await viewer.request('/notifications/read', { ids: [incoming.id] });
  assert.deepEqual(await notices(admin), [incoming]);
  await admin.request('/notifications/read', { ids: [incoming.id] });
  assert.equal((await notices(admin))[0].read, true);
  assert.equal((await notices(other))[0].read, false);
  await decide(
    q,
    'approve',
    { left: 'Всегда говорить только правду', right: 'Верить всему, что тебе говорят' },
    409,
  );
  assert.deepEqual(await notices(writer), []);
  assert.equal((await notices(other))[0].read, false);
  const edited = { ...pair, left: 'Говорить всё, что думаешь' };
  await decide(q, 'approve', edited);
  await decide(q, 'reject', {}, 409);
  const approved = (await notices(writer)).filter((n) => n.questionId);
  assert.equal(approved.length, 1);
  assert.equal(approved[0].kind, 'approved');
  assert.equal(approved[0].left, edited.left);
  assert.equal(approved[0].read, false);
  assert.equal((await notices(other))[0].read, true);
  assert.equal((await notices(other))[0].status, 'published');
  assert.deepEqual(await notices(viewer), []);
  await writer.request('/notifications/read', { ids: [approved[0].id] });
  const second = await submit({ left: 'Солнце', right: 'Луна' });
  await db.pool.query("UPDATE users SET role='user' WHERE id=$1", [other.id]);
  assert.deepEqual(await notices(other), []);
  assert.deepEqual((await other.request('/notifications/unread')).ids, []);
  await decide(second, 'reject', {});
  const events = (await notices(writer)).filter((n) => n.questionId);
  assert.deepEqual(
    events.map((n) => [n.kind, n.read]),
    [
      ['rejected', false],
      ['approved', true],
    ],
  );
  assert.equal(events[0].questionId, second.id);
  assert.ok((await notices(admin)).every((n) => n.kind === 'suggested' && n.read));
  const own = await api('/choices/suggestions', pair, 201, admin.accessToken, '192.0.2.197');
  assert.ok(!(await notices(admin)).some((n) => n.questionId === own.id));
  const direct = await api('/admin/choices', pair, 201, admin.accessToken, '192.0.2.197');
  assert.equal(
    (await db.pool.query('SELECT 1 FROM account_events WHERE question_id=$1', [direct.id]))
      .rowCount,
    0,
  );
});

test('notifications require the web session and trusted origin and stop on logout', async (t) => {
  const player = await playerForProgress('socket@example.org', '192.0.2.203');
  for (const [identity, origin, status] of [
    [undefined, 'http://localhost:5173', 401],
    [player, 'https://other.example', 403],
  ]) {
    const socket = openNotifications(identity, origin);
    await assert.rejects(
      socketEvent(socket, 'open'),
      new RegExp('Unexpected server response: ' + status),
    );
  }
  const { ws } = await subscribe(t, player);
  const closed = socketEvent(ws, 'close');
  await api('/auth/logout', {}, 200, player.accessToken, '192.0.2.203');
  assert.equal((await closed)[0], 4001);
});

test('approval commits the author award and level together before the first vote or progress refresh', async (t) => {
  const writer = await playerForProgress('live-writer@example.org', '192.0.2.204');
  const admin = await playerForProgress('live-review@example.org', '192.0.2.205');
  const observer = await playerForProgress('live-reader@example.org', '192.0.2.206');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  await writer.request('/quiz', { mode: 'cinema', answers: [0, 0, 0] });
  const sender = await subscribe(t, writer),
    second = await subscribe(t, writer);
  const reviewer = await subscribe(t, admin),
    outsider = await subscribe(t, observer);
  const proposed = socketEvent(reviewer.ws, 'message');
  const pair = { left: 'Выбрать рассвет', right: 'Выбрать закат' };
  const q = await api('/choices/suggestions', pair, 201, writer.accessToken, '192.0.2.204');
  await proposed;
  assert.deepEqual(sender.events, []);
  const received = [sender, second, reviewer].map((peer) => socketEvent(peer.ws, 'message'));
  await api(
    '/admin/choices/' + q.id + '/approve',
    { ...pair, version: q.version },
    200,
    admin.accessToken,
    '192.0.2.205',
  );
  await Promise.all(received);
  // Direct database read, without running a progress handler that could repair a missed award.
  const {
    rows: [record],
  } = await db.pool.query(
    `SELECT (n.created_at=q.reviewed_at) AS immediate, n.read_at, e.level,
       (SELECT count(*)::int FROM choice_votes WHERE question_id=q.id) AS votes
     FROM choice_questions q
     JOIN achievement_notifications n ON n.user_id=q.author_id AND n.achievement_id='author'
     JOIN account_events e ON e.user_id=q.author_id AND e.kind='level'
     WHERE q.id=$1`,
    [q.id],
  );
  assert.deepEqual(record, { immediate: true, read_at: null, level: 2, votes: 0 });
  assert.deepEqual(sender.events, ['changed']);
  assert.deepEqual(second.events, ['changed']);
  assert.deepEqual(reviewer.events, ['changed', 'changed']);
  assert.equal((await writer.request()).xp, 110);
  const read = socketEvent(second.ws, 'message');
  await writer.request('/notifications/read', { ids: ['author'] });
  await read;
  assert.deepEqual(outsider.events, []);
  const rollback = new Error('rollback');
  await assert.rejects(
    db.tx(async (client) => {
      await client.query('UPDATE account_events SET read_at=now() WHERE user_id=$1', [writer.id]);
      throw rollback;
    }),
    rollback,
  );
  // A later committed event provides a delivery barrier for the rollback check.
  const next = socketEvent(second.ws, 'message');
  await writer.request('/notifications/read', { ids: ['level-2'] });
  await next;
  assert.deepEqual(second.events, ['changed', 'changed', 'changed']);
  assert.deepEqual(outsider.events, []);
});

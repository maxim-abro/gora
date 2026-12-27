const {
  test,
  assert,
  randomBytes,
  randomUUID,
  hashPassword,
  schema,
  password,
  email,
  messages,
  api,
  login,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('private signup, old clients and agreement renewals never open a profile', async () => {
  const hidden = { profile: false, ranking: false, stats: false, badges: false };
  for (const [index, publicProfile] of [false, undefined].entries()) {
    const ip = '192.0.2.' + (220 + index);
    const email = 'private-mode-' + index + '@example.org';
    const call = (path, data, status, token) => api(path, data, status, token, ip);
    await call('/auth/register', { email, password, publicProfile: 'true' }, 400);
    await call('/auth/register', { email, password, publicProfile, termsVersion: 1 }, 409);
    await call('/auth/register', { email, password, publicProfile }, 202);
    await call(
      '/auth/verify-email',
      { token: messages.find((m) => m.to === email).token, password },
      200,
    );
    const { user, accessToken } = await call('/auth/login', { email, password }, 200);
    const url = '/progress/players/' + user.publicId;
    await call(url, null, 404);
    await call('/auth/register', { email, password, publicProfile: true }, 202);
    await call('/legal/terms', { version: 2 }, 201, accessToken);
    assert.deepEqual((await call('/legal/state', null, 200, accessToken)).visibility, hidden);
    await call(url, null, 404);
  }
});

test('older players can keep their settings or close everything before accepting new terms', async () => {
  const options = { profile: true, ranking: false, stats: false, badges: true };
  for (const close of [false, true]) {
    const email = 'previous-' + close + '@example.org';
    const call = (path, data, status, token) =>
      api(path, data, status, token, close ? '192.0.2.222' : '192.0.2.223');
    const {
      rows: [user],
    } = await db.pool.query(
      'INSERT INTO users(email,password_hash,verified_at) VALUES($1,$2,now()) RETURNING id,public_id',
      [email, await hashPassword(password)],
    );
    await db.pool.query(
      `INSERT INTO legal_receipts(user_id,key,version,granted,options,signer)
       VALUES ($1,'terms',1,true,NULL,NULL), ($1,'publication',1,true,$2,'Старая подпись')`,
      [user.id, options],
    );
    const url = '/progress/players/' + user.public_id;
    const { accessToken } = await call('/auth/login', { email, password }, 200);
    const state = () => call('/legal/state', null, 200, accessToken);
    await call(url, null, 404);
    assert.deepEqual((await state()).pendingVisibility, options);
    assert.ok(!JSON.stringify(await state()).includes('Старая подпись'));
    await call('/legal/sharing', { ...options, version: 2, granted: true }, 403, accessToken);
    if (close)
      await call(
        '/legal/sharing',
        {
          profile: false,
          ranking: false,
          badges: false,
          stats: false,
          granted: false,
          version: 2,
        },
        201,
        accessToken,
      );
    await call('/legal/terms', { version: 2 }, 201, accessToken);
    const current = await state();
    assert.equal(current.pendingVisibility, undefined);
    assert.equal(current.visibility.profile, !close);
    if (!close) assert.deepEqual(current.visibility, options);
    await call(url, null, close ? 404 : 200);
  }
});

test('open signup activates only on verification, visibility is scoped, reversible and versioned', async () => {
  const ip = '192.0.2.245';
  const call = (path, data, status, token) => api(path, data, status, token, ip);
  const email = 'legal-user@example.org';
  const info = await call('/legal', null, 200);
  assert.equal(info.documents.length, 6);
  assert.ok(!info.documents.some((d) => d.key === 'consent'));
  assert.ok(!info.documents.some((d) => d.body.includes('переносе гостевого')));
  await call('/auth/register', { email, password, transferVersion: 1 }, 400);
  const signup = { email, password, termsVersion: undefined };
  await call('/auth/register', signup, 400);
  await call('/auth/register', { ...signup, termsVersion: 4 }, 409);
  const defaults = await call('/legal/state', null, 200);
  assert.equal(defaults.defaultPublicProfile, true);
  assert.equal(defaults.versions.terms, 2);
  assert.equal(defaults.versions.publication, 2);
  assert.match(info.documents.find((d) => d.key === 'terms').body, /По умолчанию выбран открытый/);
  assert.ok(info.documents.every((d) => !d.body.includes('ФИО')));
  await call(
    '/auth/register',
    {
      ...signup,
      nickname: 'NewPlayer',
      termsVersion: 2,
      publicProfile: defaults.defaultPublicProfile,
    },
    202,
  );
  const inserted = (await db.pool.query('SELECT id,public_id FROM users WHERE email=$1', [email]))
    .rows[0];
  assert.deepEqual(
    (
      await db.pool.query('SELECT key,granted FROM legal_receipts WHERE user_id=$1 ORDER BY id', [
        inserted.id,
      ])
    ).rows,
    [
      { key: 'terms', granted: true },
      { key: 'publication', granted: true },
    ],
  );
  const url = '/progress/players/' + inserted.public_id;
  await call(url, null, 404);
  await call(
    '/auth/verify-email',
    { token: messages.find((m) => m.to === email).token, password },
    200,
  );
  const { accessToken: token } = await call('/auth/login', { email, password }, 200);
  const state = () => call('/legal/state', null, 200, token);
  const hidden = { profile: false, ranking: false, stats: false, badges: false };
  assert.deepEqual((await state()).visibility, {
    profile: true,
    ranking: true,
    stats: true,
    badges: true,
  });
  const opened = await call(url, null, 200);
  assert.equal(opened.nickname, 'NewPlayer');
  assert.equal(opened.stats.votes, 0);
  assert.ok(opened.progress.achievements.length > 0);
  assert.ok(!JSON.stringify(opened).includes(email));
  assert.equal((await state()).analytics, null);
  assert.ok(!('transfer' in (await state())));
  assert.ok(!('checked' in (await state())));
  assert.ok(!('consent' in (await state()).versions));
  await call('/admin/legal', null, 403, token);
  await call('/admin/legal/receipts', null, 401);
  const adminUser = await playerForProgress('legal-moderator@example.org', '192.0.2.246');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [adminUser.id]);
  const admin = adminUser.accessToken;
  const share = { ...hidden, version: 2, profile: true, granted: true };
  const closed = { ...hidden, version: 2, granted: false };
  await call('/legal/sharing', { ...closed, ranking: true }, 400, token);
  await call('/legal/sharing', { ...closed, badges: true }, 400, token);
  await call('/legal/sharing', { ...closed, stats: true }, 400, token);
  await call('/legal/sharing', { ...share, signer: 'Тестовый Пользователь' }, 400, token);
  await call('/legal/sharing', share, 201, token);
  const page = await call(url, null, 200);
  assert.equal(page.stats, null);
  assert.deepEqual(page.progress.achievements, []);
  assert.deepEqual(page.progress.sources, []);
  for (const s of [email, inserted.id]) assert.ok(!JSON.stringify(page).includes(s));
  // Receipt IDs are returned as strings. The newest record must win across digit boundaries.
  await db.pool.query(
    `SELECT setval(pg_get_serial_sequence('legal_receipts','id'),
      ('1' || repeat('0', length(max(id)::text)))::bigint, false) FROM legal_receipts`,
  );
  const revision = (await state()).visibilityRevision;
  assert.ok(revision);
  await call('/legal/sharing', closed, 201, token);
  const stale = await call('/legal/sharing', { ...share, revision }, 409, token);
  assert.equal(stale.message, 'VISIBILITY_CHANGED');
  await call(url, null, 404);
  await call(
    '/legal/sharing',
    { ...share, stats: true, revision: (await state()).visibilityRevision },
    201,
    token,
  );
  assert.equal((await call(url, null, 200)).stats.votes, 0);
  const logs = await call('/admin/legal/receipts?key=publication', null, 200, admin);
  assert.equal(logs[0].options.stats, true);
  assert.equal(logs[1].granted, false);
  assert.ok(logs.every((entry) => !('signer' in entry)));
  assert.equal(
    (
      await db.pool.query('SELECT 1 FROM legal_receipts WHERE user_id=$1 AND signer IS NOT NULL', [
        inserted.id,
      ])
    ).rowCount,
    0,
  );
  await call('/legal/sharing', share, 201, token);
  assert.equal((await state()).visibility.stats, false);
  await call('/legal/transfer', { granted: true, version: 1 }, 404, token);
  await call('/legal/check', { email: 'private', cookies: 'settings' }, 404, token);
  const score = await call('/progress', null, 200, token);
  assert.equal(score.xp, 0);
  assert.equal(score.wallet.balance, 0);
  assert.ok(!score.achievements.some((a) => a.id === 'privacy'));
  // Retiring the quiz does not take past rewards out of existing wallets.
  await db.pool.query('INSERT INTO privacy_checks(user_id) VALUES($1)', [inserted.id]);
  const legacy = await call('/progress', null, 200, token);
  assert.equal(legacy.xp, 20);
  assert.equal(legacy.wallet.balance, 1);
  assert.deepEqual(earned(legacy), ['privacy']);
  const vote = { browserId: randomUUID(), optionId: 'goose', questionId: 'ambush' };
  await call('/choices/vote', vote, 200, token);
  const receipts = await db.pool.query(
    "SELECT user_id,option_id,created_at FROM choice_votes WHERE question_id='ambush'",
  );
  assert.ok(receipts.rowCount > 0);
  assert.ok(receipts.rows.every((r) => !r.user_id && !r.option_id && !r.created_at));
  assert.equal(
    (await db.pool.query('SELECT votes FROM choice_credits WHERE user_id=$1', [inserted.id]))
      .rows[0].votes,
    1,
  );
  const contact = { version: 1, topic: 'rights', email, message: 'Проверка очереди обращений.' };
  await call('/legal/requests', contact, 400);
  const ticket = await call('/legal/requests', { ...contact, consent: true }, 201);
  await call('/admin/legal/tickets', null, 403, token);
  const queue = () => call('/admin/legal/tickets', null, 200, admin);
  assert.equal((await queue())[0].id, ticket.id);
  await call('/admin/legal/close', ticket, 201, admin);
  assert.ok((await queue())[0].closedAt);
  const original = info.documents.find((d) => d.key === 'publication');
  const change = {
    key: original.key,
    base: original.version,
    revision: 0,
    body: original.body + ' Дополнение.',
  };
  await call('/admin/legal/draft', change, 201, admin);
  await call('/admin/legal/draft', change, 409, admin);
  assert.equal(
    (await call('/legal', null, 200)).documents.find((d) => d.key === change.key).version,
    original.version,
  );
  await call(
    '/admin/legal/publish',
    {
      key: change.key,
      base: original.version,
      revision: 1,
      note: 'Изменились условия',
      repeat: true,
    },
    201,
    admin,
  );
  assert.ok((await state()).expired.includes('publication'));
  await call(url, null, 404);
  await call('/legal/sharing', share, 409, token);
  await call('/legal/sharing', { ...share, version: original.version + 1 }, 201, token);
  await call(url, null, 200);
  await call('/legal/delete', { confirm: 'УДАЛИТЬ', password: 'incorrect' }, 403, token);
  await call('/legal/delete', { confirm: 'УДАЛИТЬ', password }, 201, token);
  await call('/auth/me', null, 401, token);
  await call(url, null, 404);
  assert.equal(
    (await db.pool.query('SELECT * FROM legal_receipts WHERE user_id=$1', [inserted.id])).rowCount,
    0,
  );
  assert.ok(
    (
      await db.pool.query(
        "SELECT votes FROM anonymous_choices WHERE question_id='ambush' AND option_id='goose'",
      )
    ).rows[0].votes >= 1,
  );
});

test('old accounts require terms for saving progress, but keep private access and can refuse analytics', async () => {
  const ip = '192.0.2.247';
  const addr = 'before-terms@example.org';
  await db.pool.query('INSERT INTO users(email,password_hash,verified_at) VALUES($1,$2,now())', [
    addr,
    await hashPassword(password),
  ]);
  const { accessToken: token } = await api('/auth/login', { email: addr, password }, 200, null, ip);
  assert.equal((await api('/legal/state', null, 200, token, ip)).terms, false);
  const quiz = { mode: 'raid', answers: [0, 0, 0] };
  await api('/progress/quiz', quiz, 403, token, ip);
  await api('/legal/terms', { version: 2 }, 201, token, ip);
  await api('/progress/quiz', quiz, 200, token, ip);
  let cookie = '';
  const web = async (path, body, status) => {
    const res = await fetch(base + path, {
      method: 'POST',
      headers: {
        cookie,
        origin: 'http://localhost:5173',
        'X-Gora-Client': 'web',
        'content-type': 'application/json',
        'X-Forwarded-For': ip,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status);
    if (path === '/legal/cookies') cookie = res.headers.get('set-cookie').split(';')[0];
  };
  const visit = { browserId: randomUUID() };
  await web('/analytics/events', visit, 403);
  await web('/legal/cookies', { version: 1, granted: true }, 201);
  await web('/analytics/events', visit, 200);
  await web('/legal/cookies', { version: 1, granted: false }, 201);
  await web('/analytics/events', visit, 403);
});

test('019 migrates historical account and guest votes without changing side totals or credits', async () => {
  const { readFileSync, readdirSync } = require('node:fs');
  const { join } = require('node:path');
  const folder = join(__dirname, '../migrations');
  const {
    separateParticipants,
    participant,
    browserTag,
  } = require('../dist/games/choices/vote-privacy');
  const isolated = schema + '_before019';
  await db.tx(async (c) => {
    await c.query('CREATE SCHEMA ' + isolated);
    await c.query('SET LOCAL search_path=' + isolated);
    for (const file of readdirSync(folder)
      .filter((f) => /^0(0|1)\d_/.test(f) && f < '019')
      .sort())
      await c.query(readFileSync(join(folder, file), 'utf8'));
    const id = (
      await c.query(
        "INSERT INTO users(email,password_hash,verified_at) VALUES('sample@example.org','-',now()) RETURNING id",
      )
    ).rows[0].id;
    const guest = randomBytes(32);
    await c.query(
      `INSERT INTO choice_votes(question_id,option_id,user_id) VALUES('limbs','arms',$1),('limbs','legs',NULL),('lag','fps',$1)`,
      [id],
    );
    await c.query(
      'INSERT INTO choice_browsers SELECT question_id,$1,id FROM choice_votes WHERE user_id IS NULL',
      [guest],
    );
    await c.query(readFileSync(join(folder, '019_legal.sql'), 'utf8'));
    await separateParticipants(c);
    await separateParticipants(c);
    assert.equal(
      (
        await c.query(
          "SELECT * FROM choice_votes WHERE user_id IS NOT NULL OR option_id<>'' OR created_at IS NOT NULL",
        )
      ).rowCount,
      0,
    );
    assert.deepEqual(
      (await c.query('SELECT option_id,votes::int FROM anonymous_choices ORDER BY 1')).rows,
      ['arms', 'fps', 'legs'].map((option_id) => ({ option_id, votes: 1 })),
    );
    assert.equal(
      (await c.query('SELECT votes FROM choice_credits WHERE user_id=$1', [id])).rows[0].votes,
      2,
    );
    assert.equal(
      (await c.query('SELECT * FROM choice_browsers WHERE browser_hash=$1', [browserTag(guest)]))
        .rowCount,
      1,
    );
    for (const q of ['limbs', 'lag'])
      assert.equal(
        (
          await c.query('SELECT * FROM choice_votes WHERE question_id=$1 AND participant=$2', [
            q,
            participant(id, q),
          ])
        ).rowCount,
        1,
      );
    await c.query('DROP SCHEMA ' + isolated + ' CASCADE');
  });
});

test('profile modes preserve archived texts and require the new agreement, not new settings', async () => {
  const { rows } = await db.pool.query(
    `SELECT key, version, required, body FROM legal_versions
      WHERE key IN ('terms','publication','privacy') AND version<=2 ORDER BY key,version`,
  );
  for (const key of ['terms', 'privacy', 'publication']) {
    const [original, next] = rows.filter((r) => r.key === key);
    assert.equal(original.version, 1);
    assert.equal(next.version, 2);
    assert.equal(next.required, key === 'terms' ? 2 : 1);
    assert.notEqual(next.body, original.body);
    assert.ok(Buffer.byteLength(next.body) < 11000);
    assert.doesNotMatch(
      next.body,
      /ФИО|требует отдельного разрешения|нужно отдельно настроить видимость/,
    );
  }
});

test('policy update is additive, repeatable and retains the previous edition', async () => {
  const { readFileSync } = require('node:fs');
  const sql = readFileSync(require.resolve('../migrations/020_guest_policy.sql'), 'utf8');
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const custom = 'Согласие на перенос касается гостевого прогресса. Собственный текст редактора.';
    await client.query(
      "INSERT INTO legal_versions(key,version,required,title,body,note) VALUES('privacy',3,1,'Правила',$1,'Изменения')",
      [custom],
    );
    await client.query(sql);
    await client.query(sql);
    const { rows } = await client.query(
      "SELECT body,version,required FROM legal_versions WHERE key='privacy' AND version>=3 ORDER BY version",
    );
    assert.deepEqual(rows, [
      { body: custom, version: 3, required: 1 },
      { body: 'Собственный текст редактора.', version: 4, required: 1 },
    ]);
  } finally {
    await client.query('ROLLBACK');
    client.release();
  }
});

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, randomUUID } = require('node:crypto');
const { createApp } = require('../dist/app');
const { Db } = require('../dist/database/db');
const { Mailer } = require('../dist/auth/mail');
const { migrate } = require('../dist/migrate');
const { hashPassword } = require('../dist/auth/security');

const schema = 'test_' + randomBytes(10).toString('hex');
const password = 'Тестов1!',
  newPassword = 'Second2!';
const email = 'user@example.org';
let db, app, base;
const messages = [];
before(async () => {
  assert.match(
    process.env.TEST_PGDATABASE || '',
    /_test$/,
    'Set TEST_PGDATABASE to a local database ending in _test',
  );
  delete process.env.LEGAL_OPERATOR_FILE;
  delete process.env.CHOICE_KEY_FILE;
  delete process.env.CHOICE_KEY;
  delete process.env.PGPASSWORD_FILE;
  delete process.env.SMTP_PASSWORD_FILE;
  Object.assign(process.env, {
    NODE_ENV: 'test',
    PGHOST: '127.0.0.1',
    PGPORT: process.env.TEST_PGPORT || '5432',
    PGUSER: process.env.TEST_PGUSER || 'postgres',
    PGPASSWORD: process.env.TEST_PGPASSWORD || 'postgres',
    PGDATABASE: process.env.TEST_PGDATABASE,
    PG_TLS: 'off',
    PGOPTIONS: '-c search_path=' + schema,
    SMTP_USER: 'robot@example.org',
    SMTP_PASSWORD: 'unused',
    SMTP_HOST: '127.0.0.1',
    API_ORIGIN: 'http://127.0.0.1:3100',
    WEB_ORIGINS: 'http://localhost:5173',
  });
  db = new Db();
  await db.pool.query('CREATE SCHEMA ' + schema);
  assert.equal((await db.pool.query('SELECT current_schema() AS name')).rows[0].name, schema);
  await migrate(db);
  await migrate(db);
  await db.pool.query(
    `INSERT INTO legal_operator(info) VALUES('{"name":"Test","email":"test@example.org","address":"Test"}')`,
  );
  app = await createApp();
  app.get(Mailer).send = async (to, purpose, token) => {
    messages.push({ to, purpose, token });
  };
  await app.listen(0, '127.0.0.1');
  base = await app.getUrl();
});
after(async () => {
  await app?.close();
  if (db) {
    await db.pool.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
    await db.onModuleDestroy();
  }
});
// Players in the existing game scenarios have opted into both public views.
async function publicFixture(address) {
  await db.pool.query(
    `INSERT INTO legal_receipts(user_id,key,version,granted,options)
    SELECT id,k,2,true,CASE WHEN k='publication' THEN '{"profile":true,"ranking":true,"badges":true,"stats":true}'::jsonb END
    FROM users CROSS JOIN unnest(ARRAY['terms','publication']) AS k WHERE email=$1`,
    [address],
  );
}
async function api(url, body, expected, token, ip = '192.0.2.21') {
  if (url === '/auth/register' && body) body = { termsVersion: 2, ...body };
  const res = await fetch(base + url, {
    method:
      body === null ? 'GET' : url.endsWith('/role') || url === '/auth/nickname' ? 'PATCH' : 'POST',
    body: body === null ? undefined : JSON.stringify(body),
    headers: {
      'content-type': 'application/json',
      'X-Forwarded-For': ip,
      ...(token ? { authorization: 'Bearer ' + token } : {}),
    },
  });
  const result = await res.json();
  assert.equal(
    res.status,
    expected,
    url + ' returned ' + res.status + ' instead of ' + expected + ' ' + (result.message || ''),
  );
  return result;
}
const login = (addr, pw, status = 200) =>
  api('/auth/login', { email: addr, password: pw }, status, undefined, '192.0.2.13');
test('registration rejects role injection, sends a single verification link, requires both factors', async () => {
  await api('/auth/register', { email, password, role: 'admin' }, 400);
  await api('/auth/register', { email, password: 'short' }, 400);
  assert.equal(messages.length, 0);
  await api(
    '/auth/register',
    { email: email.toUpperCase(), password, nickname: '  Гонщик.Ё_7  ' },
    202,
  );
  await api('/auth/resend-verification', { email }, 202);
  assert.equal(messages.length, 1);
  const { token, purpose, to } = messages[0];
  assert.equal(to, email);
  assert.equal(purpose, 'verify');
  await login(email, password, 403);
  await api('/auth/verify-email', { token, password: newPassword }, 400);
  const responses = await Promise.all(
    [1, 2].map(() =>
      fetch(base + '/auth/verify-email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, password }),
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 400]);
  await publicFixture(email);
  await api('/auth/register', { email, password: newPassword, nickname: 'OtherName' }, 202);
  assert.equal(messages.length, 1);
  const { accessToken, user } = await login(email, password);
  assert.equal(user.role, 'user');
  assert.equal(user.password_hash, undefined);
  assert.equal(user.nickname, 'Гонщик.Ё_7');
  assert.equal((await api('/auth/me', null, 200, accessToken)).email, email);
  await api('/admin/users', null, 403, accessToken);
  await api('/auth/logout', {}, 200, accessToken);
  await api('/auth/me', null, 401, accessToken);
});
test('password change verifies current password and revokes all sessions and reset links', async () => {
  const a = await login(email, password),
    b = await login(email, password);
  const response = await api('/auth/forgot-password', { email: 'missing@example.org' }, 202);
  assert.deepEqual(await api('/auth/forgot-password', { email }, 202), response);
  const { token, purpose } = messages.at(-1);
  assert.equal(purpose, 'reset');
  await api('/auth/change-password', { currentPassword: 'wrong', newPassword }, 401, a.accessToken);
  await api(
    '/auth/change-password',
    { currentPassword: password, newPassword },
    200,
    a.accessToken,
  );
  await api('/auth/me', null, 401, a.accessToken);
  await api('/auth/me', null, 401, b.accessToken);
  await api('/auth/reset-password', { token, newPassword: password }, 400);
  await login(email, password, 401);
});
test('reset is single-use, expires and revokes old sessions', async () => {
  const a = await login(email, newPassword);
  await api('/auth/forgot-password', { email }, 202);
  const expired = messages.at(-1).token;
  await db.pool.query(
    "UPDATE email_tokens SET expires_at=now()-interval '1 hour', created_at=now()-interval '1 day'",
  );
  await api('/auth/reset-password', { token: expired, newPassword: password }, 400);
  await api('/auth/forgot-password', { email }, 202);
  const { token } = messages.at(-1);
  await api('/auth/reset-password', { token, newPassword: password }, 200);
  await api('/auth/reset-password', { token, newPassword }, 400);
  await api('/auth/me', null, 401, a.accessToken);
  await login(email, newPassword, 401);
});
test('admin must change temporary password, cannot demote self, can manage verified users', async () => {
  const admin = 'admin@example.org';
  await db.pool.query(
    "INSERT INTO users(email,password_hash,verified_at,role,temporary_until) VALUES ($1,$2,now(),'admin',now()+interval '1 day')",
    [admin, await hashPassword(password)],
  );
  const a = await login(admin, password);
  assert.equal(a.user.mustChangePassword, true);
  await api('/progress/avatar/regenerate', { seed: 'a'.repeat(32) }, 403, a.accessToken);
  await api('/admin/users', null, 403, a.accessToken);
  await api(
    '/auth/change-password',
    { currentPassword: password, newPassword },
    200,
    a.accessToken,
  );
  const { accessToken } = await login(admin, newPassword);
  const { items } = await api('/admin/users', null, 200, accessToken);
  assert.equal(items.length, 2);
  const user = items.find((u) => u.email === email);
  await api('/admin/users/' + a.user.id + '/role', { role: 'user' }, 403, accessToken);
  const existing = await login(email, password);
  const path = '/admin/users/' + user.id + '/role';
  await api(path, { role: 'root' }, 400, accessToken);
  assert.equal((await api(path, { role: 'admin' }, 200, accessToken)).role, 'admin');
  await api('/auth/me', null, 401, existing.accessToken);
  await api(path, { role: 'user' }, 200, accessToken);
  assert.equal((await db.pool.query('SELECT * FROM role_changes')).rowCount, 2);
});
test('account pages are available and login is throttled', async () => {
  for (const path of ['verify-email', 'change-password', 'forgot-password', 'reset-password']) {
    const res = await fetch(base + '/auth/' + path + '?token=private-test-token');
    assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
    const html = await res.text();
    assert.match(html, /account.js/);
    assert.doesNotMatch(html, /private-test-token|\{\{/);
    assert.ok(html.includes('property="og:url" content="https://gora.digital/' + path + '"'));
    for (const tag of ['title', 'description', 'type', 'image']) {
      assert.match(html, new RegExp('property="og:' + tag + '" content="[^"]+"'));
    }
  }
  for (let i = 0; i <= 10; i++)
    await api('/auth/login', {}, i === 10 ? 429 : 400, undefined, '192.0.2.52');
});
test('web sessions require the declared origin and never put bearer tokens in JSON', async () => {
  const headers = {
    'X-Gora-Client': 'web',
    origin: 'http://localhost:5173',
    'content-type': 'application/json',
    'X-Forwarded-For': '192.0.2.28',
  };
  const res = await fetch(base + '/auth/login', {
    headers,
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  const result = await res.json();
  assert.equal(result.accessToken, undefined);
  const raw = res.headers.get('set-cookie');
  assert.match(raw, /HttpOnly/);
  assert.match(raw, /SameSite=Strict/);
  const cookie = raw.split(';')[0];
  const restore = async (extra) =>
    fetch(base + '/auth/session', { headers: { ...headers, cookie, ...extra } });
  assert.equal((await (await restore({})).json()).user.email, email);
  assert.equal((await restore({ origin: 'https://untrusted.example.org' })).status, 403);
  assert.equal((await (await restore({ 'X-Gora-Client': '' })).json()).user, null);
  const logout = await fetch(base + '/auth/logout', {
    headers: { ...headers, cookie },
    method: 'POST',
    body: '{}',
  });
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/);
  assert.equal((await (await restore({})).json()).user, null);
});
test('admin search, revoke, blocking and reactivation', async () => {
  const access = (addr, pw, status = 200) =>
    api('/auth/login', { email: addr, password: pw }, status, undefined, '192.0.2.42');
  const admin = await access('admin@example.org', newPassword);
  const { accessToken: token } = admin;
  const user = await access(email, password);
  const path = '/admin/users/' + user.user.id;
  const found = await api(
    '/admin/users/search',
    { search: 'USER@', status: 'active', role: 'user' },
    200,
    token,
  );
  assert.equal(found.total, 1);
  assert.equal(found.items[0].email, email);
  const byNickname = await api('/admin/users/search', { search: 'гОнЩиК.ё' }, 200, token);
  assert.equal(byNickname.items[0].nickname, 'Гонщик.Ё_7');
  assert.ok(found.items[0].sessions >= 1);
  await api(path + '/revoke', {}, 200, token);
  await api('/auth/me', null, 401, user.accessToken);
  const fresh = await access(email, password);
  const block = async (id, blocked, expected, who = token) => {
    const res = await fetch(base + '/admin/users/' + id + '/block', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + who },
      body: JSON.stringify({ blocked }),
    });
    assert.equal(res.status, expected);
  };
  await block(admin.user.id, true, 403);
  await block(admin.user.id, true, 403, fresh.accessToken);
  await block(user.user.id, true, 200);
  await api('/auth/me', null, 401, fresh.accessToken);
  await access(email, password, 403);
  assert.equal((await api('/admin/users/search', { status: 'blocked' }, 200, token)).total, 1);
  await block(user.user.id, false, 200);
  await access(email, password);
});

test('mail links use the trusted frontend origin and a fragment for one-time credentials', async () => {
  const mail = new Mailer();
  const sent = [];
  mail.smtp.sendMail = async (message) => {
    sent.push(message);
  };
  for (const [purpose, route] of [
    ['verify', 'verify-email'],
    ['reset', 'reset-password'],
  ]) {
    const token = randomBytes(32).toString('base64url');
    await mail.send(email, purpose, token);
    const link = new URL(sent.at(-1).text.split('\n')[2]);
    assert.equal(link.origin, 'http://localhost:5173');
    assert.equal(link.search, '');
    assert.equal(link.pathname, '/' + route);
    assert.equal(link.hash, '#token=' + token);
  }
});

test('new passwords require eight characters, lower, upper, digit and punctuation or symbol', async () => {
  for (const pw of [
    'Abcde1!',
    'UPPER12!',
    'lower12!',
    'NoNumber!',
    'NoSymbol8',
    'HasSpace1 ',
    '  Aa1!  ',
    'Aa1!' + 'x'.repeat(125),
  ]) {
    assert.throws(() => hashPassword(pw), /PASSWORD_REQUIREMENTS/);
  }
  await api(
    '/auth/register',
    { email: 'invalid@example.org', password: 'NoSymbol8' },
    400,
    null,
    '192.0.2.61',
  );
  const legacy = 'previous passphrase';
  const address = 'legacy@example.org';
  await db.pool.query('INSERT INTO users(email,password_hash,verified_at) VALUES ($1,$2,now())', [
    address,
    await require('argon2').hash(legacy),
  ]);
  const { accessToken } = await api(
    '/auth/login',
    { email: address, password: legacy },
    200,
    null,
    '192.0.2.61',
  );
  await api(
    '/auth/change-password',
    { currentPassword: legacy, newPassword: 'WeakPassword1' },
    400,
    accessToken,
  );
  await api(
    '/auth/change-password',
    { currentPassword: legacy, newPassword: 'Strong1!' },
    200,
    accessToken,
  );
});

test('choice voting validates the pair and counts simultaneous guest requests only once', async () => {
  const browserId = randomUUID();
  const body = { questionId: 'limbs', optionId: 'arms', browserId };
  const vote = (extra = {}, code = 200) => api('/choices/vote', { ...body, ...extra }, code);
  await vote({ questionId: 'unknown' }, 400);
  await vote({ optionId: 'now' }, 400);
  await vote({ browserId: 'bad' }, 400);
  await vote({ userId: randomUUID() }, 400);
  const batch = await Promise.all(
    Array.from({ length: 10 }, (_, i) => vote({ optionId: i % 2 ? 'legs' : 'arms' })),
  );
  assert.equal(batch.filter((r) => !r.repeated).length, 1);
  assert.ok(batch.every((r) => r.votes.arms + r.votes.legs === 1));
  const other = batch[0].votes.legs === 1 ? 'arms' : 'legs';
  assert.deepEqual(await vote({ optionId: other }), {
    ...batch[0],
    optionId: other,
    repeated: true,
  });
  assert.deepEqual((await vote({ optionId: other, browserId: randomUUID() })).votes, {
    arms: 1,
    legs: 1,
  });
  assert.deepEqual((await vote({ questionId: 'jackpot', optionId: 'yearly' })).votes, {
    now: 0,
    yearly: 1,
  });
});

test('a guest vote stays anonymous and cannot earn XP on a repeat after sign-in', async () => {
  const { accessToken } = await api('/auth/login', { email, password }, 200, null, '192.0.2.62');
  const a = randomUUID(),
    b = randomUUID(),
    c = randomUUID();
  const vote = (browserId, token, optionId = 'flight') =>
    api('/choices/vote', { questionId: 'transport', optionId, browserId }, 200, token);
  const first = await vote(a, null, 'teleport');
  const expected = { optionId: 'teleport', repeated: true, votes: { teleport: 1, flight: 0 } };
  assert.deepEqual(first, { ...expected, repeated: false });
  expected.optionId = 'flight';
  const before = (await api('/progress', null, 200, accessToken)).xp;
  assert.deepEqual(await vote(a, accessToken), expected);
  assert.equal((await api('/progress', null, 200, accessToken)).xp, before);
  expected.votes.flight = 1;
  assert.deepEqual(await vote(b, accessToken), { ...expected, repeated: false });
  assert.deepEqual(await vote(b), expected);
  assert.deepEqual(await vote(b, accessToken), expected);
  expected.votes.flight = 2;
  assert.deepEqual(await vote(c), { ...expected, repeated: false });
  assert.deepEqual(await vote(c, accessToken), expected);
  assert.deepEqual(await vote(c), expected);
});

test('the guest cookie keeps the vote if local storage is reset', async () => {
  async function vote(cookie) {
    return fetch(base + '/choices/vote', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Gora-Client': 'web',
        origin: 'http://localhost:5173',
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify({ questionId: 'lag', optionId: 'fps', browserId: randomUUID() }),
    });
  }
  const response = await vote();
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/);
  assert.equal((await response.json()).repeated, false);
  const retry = await vote(cookie.split(';')[0]);
  assert.deepEqual(await retry.json(), {
    optionId: 'fps',
    repeated: true,
    votes: { ping: 0, fps: 1 },
  });
});

test('web login leaves guest participation separate even with an archived opt-in', async () => {
  const { accessToken } = await api('/auth/login', { email, password }, 200, null, '192.0.2.70');
  const remote = randomUUID(),
    browserId = randomUUID();
  const onRemote = (questionId, optionId) =>
    api('/choices/vote', { browserId: remote, questionId, optionId }, 200, accessToken);
  await onRemote('office', 'mail');
  let cookie = '';
  const web = async (url, body) => {
    const res = await fetch(base + url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Gora-Client': 'web',
        origin: 'http://localhost:5173',
        'X-Forwarded-For': '192.0.2.71',
        cookie,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, 200);
    cookie ||= res.headers.get('set-cookie').split(';')[0];
    return res.json();
  };
  await web('/choices/vote', { browserId, questionId: 'office', optionId: 'call' });
  await web('/choices/vote', { browserId, questionId: 'perks', optionId: 'sleep' });
  await db.pool.query(
    "INSERT INTO legal_versions(key,version,required,title,body,note) VALUES('consent',1,1,'Archived','Archived','Archived') ON CONFLICT DO NOTHING",
  );
  await db.pool.query(
    "INSERT INTO legal_receipts(user_id,key,version,granted) SELECT id,'consent',1,true FROM users WHERE email=$1",
    [email],
  );
  const before = await api('/progress', null, 200, accessToken);
  await web('/auth/login', { email, password });
  const after = await api('/progress', null, 200, accessToken);
  assert.equal(after.xp, before.xp);
  assert.equal(after.wallet.balance, before.wallet.balance);
  assert.deepEqual(await onRemote('perks', 'food'), {
    optionId: 'food',
    repeated: false,
    votes: { sleep: 1, food: 1 },
  });
  assert.deepEqual(await onRemote('office', 'call'), {
    optionId: 'call',
    repeated: true,
    votes: { call: 1, mail: 1 },
  });
  assert.deepEqual(
    await web('/choices/vote', { browserId, questionId: 'office', optionId: 'call' }),
    { optionId: 'call', repeated: true, votes: { call: 1, mail: 1 } },
  );
});

async function questionApi(method, path, token, status, body) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'content-type': 'application/json',
      'X-Forwarded-For': '192.0.2.88',
      ...(token ? { authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  assert.equal(
    res.status,
    status,
    method + ' ' + path + ' returned ' + res.status + ' ' + (data.message || ''),
  );
  return data;
}
const catalog = async () => (await questionApi('GET', '/choices/questions', null, 200)).items;
const dashboard = async (token) => (await questionApi('GET', '/admin/choices', token, 200)).items;
const questionLogin = async (admin) =>
  (
    await api(
      '/auth/login',
      admin ? { email: 'admin@example.org', password: newPassword } : { email, password },
      200,
      null,
      '192.0.2.88',
    )
  ).accessToken;

test('catalog retains original pairs, moderation is restricted and suggestions stay private', async () => {
  const admin = await questionLogin(true),
    user = await questionLogin(false);
  const items = await catalog();
  assert.equal(items.length, 20);
  assert.deepEqual(
    items.find((q) => q.id === 'limbs').options.map((o) => o.id),
    ['arms', 'legs'],
  );
  const pair = { left: 'Быть невидимым', right: 'Читать мысли' };
  await questionApi('GET', '/admin/choices', user, 403);
  await questionApi('POST', '/admin/choices', user, 403, pair);
  await questionApi('POST', '/choices/suggestions', null, 401, pair);
  await questionApi('POST', '/choices/suggestions', user, 400, { ...pair, status: 'published' });
  await questionApi('POST', '/choices/suggestions', user, 400, { ...pair, right: '   ' });
  await questionApi('POST', '/admin/choices', admin, 400, { left: 'Test', right: 'test ' });
  const getProgress = () => api('/progress', null, 200, user);
  const beforeSuggestion = await getProgress();
  const pending = await questionApi('POST', '/choices/suggestions', user, 201, pair);
  assert.deepEqual(await getProgress(), beforeSuggestion);
  assert.equal(pending.status, 'pending');
  assert.equal((await catalog()).length, 20);
  assert.equal((await dashboard(admin)).find((q) => q.id === pending.id).author, email);
  assert.equal((await questionApi('GET', '/choices/suggestions', admin, 200)).items.length, 0);
  await api(
    '/choices/vote',
    { questionId: pending.id, optionId: 'left', browserId: randomUUID() },
    400,
  );
  const path = '/admin/choices/' + pending.id;
  const edit = { ...pair, right: 'Слышать мысли', version: pending.version };
  await questionApi('POST', path + '/approve', user, 403, edit);
  await questionApi('POST', path + '/approve', admin, 200, edit);
  const published = await getProgress();
  assert.equal(published.xp, beforeSuggestion.xp + 40 + 30);
  assert.ok(published.achievements.some((a) => a.id === 'author' && a.unlocked));
  await questionApi('POST', path + '/reject', admin, 409, { version: 1 });
  const added = (await catalog()).find((q) => q.id === pending.id);
  assert.equal(added.options[1].text, edit.right);
  assert.equal(added.author, undefined);
  assert.equal(
    (await questionApi('GET', '/choices/suggestions', user, 200)).items[0].status,
    'published',
  );
  const another = await questionApi('POST', '/choices/suggestions', user, 201, {
    ...pair,
    right: 'Летать',
  });
  await questionApi('POST', '/admin/choices/' + another.id + '/reject', admin, 200, { version: 1 });
  const afterRejection = await getProgress();
  const [decision, ...previous] = afterRejection.notifications;
  assert.equal(decision.kind, 'rejected');
  assert.equal(decision.questionId, another.id);
  assert.equal(decision.read, false);
  assert.deepEqual({ ...afterRejection, notifications: previous }, published);
  assert.equal(
    (await catalog()).some((q) => q.id === another.id),
    false,
  );
  assert.equal(
    (await questionApi('GET', '/choices/suggestions', user, 200)).items[0].status,
    'rejected',
  );
});

test('admin CRUD keeps totals, blocks stale edits and stale votes, and removes a pair from play', async () => {
  const admin = await questionLogin(true),
    user = await questionLogin(false);
  const pair = { left: '  Кофе  ', right: 'Чай' };
  const { id, version } = await questionApi('POST', '/admin/choices', admin, 201, pair);
  const path = '/admin/choices/' + id;
  const published = (await catalog()).find((q) => q.id === id);
  assert.equal(published.options[0].text, 'Кофе');
  await questionApi('POST', '/admin/choices', admin, 409, { left: 'Чай', right: 'Кофе' });
  const vote = { questionId: id, optionId: 'left', browserId: randomUUID(), version };
  await api('/choices/vote', vote, 200);
  const edit = { left: 'Эспрессо', right: 'Чай', version };
  await questionApi('PATCH', path, user, 403, edit);
  const changed = await questionApi('PATCH', path, admin, 200, edit);
  await questionApi('PATCH', path, admin, 409, edit);
  await api('/choices/vote', { ...vote, browserId: randomUUID() }, 409);
  await api('/choices/vote', { ...vote, version: changed.version, optionId: 'right' }, 200);
  const stats = (await dashboard(admin)).find((q) => q.id === id);
  assert.equal(stats.left, 'Эспрессо');
  assert.deepEqual([stats.leftVotes, stats.rightVotes], [1, 0]);
  await questionApi('DELETE', path, user, 403, { version: changed.version });
  await questionApi('DELETE', path, admin, 200, { version: changed.version });
  assert.equal(
    (await catalog()).some((q) => q.id === id),
    false,
  );
  assert.equal(
    (await dashboard(admin)).some((q) => q.id === id),
    false,
  );
  await api('/choices/vote', { ...vote, version: changed.version }, 400);
  const totals = await db.pool.query(
    'SELECT count(*)::int AS n FROM choice_votes WHERE question_id=$1',
    [id],
  );
  assert.equal(totals.rows[0].n, 1);
});

test('reaction starts are one-use, browser-bound and ranked by personal best', async () => {
  const { ReactionService } = require('../dist/games/reaction/reaction.service');
  const { digest } = require('../dist/auth/security');
  const game = app.get(ReactionService);
  const first = randomUUID();
  const stats = (browserId, token) => api('/reaction/stats', { browserId }, 200, token);
  const signal = async (browserId, ms, userId = null) => {
    const { attemptId } = await game.signal({ browser: digest(browserId), userId });
    await db.pool.query(
      "UPDATE reaction_players SET signal_at=clock_timestamp()-$2::int*interval '1 millisecond' WHERE signal_id=$1",
      [attemptId, ms],
    );
    return { browserId, attemptId, ms };
  };
  const finish = (body, code = 200, token) => api('/reaction/finish', body, code, token);
  assert.deepEqual(await stats(first), { players: 0, top: [], me: null });
  const start = await api('/reaction/start', { browserId: first }, 200);
  const attempt = { browserId: first, attemptId: start.attemptId, ms: 200 };
  await finish({ ...attempt, ms: 0 }, 400);
  await finish({ ...attempt, ms: 1.5 }, 400);
  await finish({ ...attempt, ms: 10001 }, 400);
  await finish({ ...attempt, ms: 9500 }, 409);
  await finish({ ...attempt, browserId: randomUUID() }, 409);
  await new Promise((resolve) => setTimeout(resolve, 205));
  const [a, b] = await Promise.all([finish(attempt), finish(attempt)]);
  assert.deepEqual(a, b);
  assert.deepEqual(a.me.recent, [200]);
  const withAverage = (browserId, token) =>
    api('/reaction/stats?include=average', { browserId }, 200, token);
  assert.deepEqual((await withAverage(first)).average, { players: 0, top: [], me: null });
  await finish({ ...attempt, ms: 180 }, 409);
  const stale = await signal(first, 3000);
  await finish({ ...stale, ms: 100 }, 409);
  const replaced = await signal(first, 170);
  await game.signal({ browser: digest(first), userId: null });
  await finish(replaced, 409);
  for (const ms of [270, 240, 380, 290, 250, 206]) await finish(await signal(first, ms));
  const board = await stats(first);
  assert.equal(board.players, 1);
  assert.equal(board.me.best, 200);
  assert.deepEqual(board.me.recent, [240, 380, 290, 250, 206]);
  for (const ms of [140, 110, 140, 170, 145, 157, 154, 180, 190, 130, 185]) {
    await finish(await signal(randomUUID(), ms));
  }
  const publicBoard = await api('/reaction/leaderboard', null, 200);
  assert.equal(publicBoard.players, 12);
  assert.equal(publicBoard.me, null);
  assert.deepEqual(
    publicBoard.top.map((e) => e.ms),
    [110, 130, 140, 140, 145, 154, 157, 170, 180, 185],
  );
  assert.deepEqual(
    publicBoard.top.map((e) => e.rank),
    [1, 2, 3, 3, 5, 6, 7, 8, 9, 10],
  );
  assert.deepEqual(Object.keys(publicBoard.top[0]).sort(), ['ms', 'nickname', 'pilot', 'rank']);
  assert.ok(publicBoard.top.every((e) => e.nickname === null));
  assert.equal((await stats(first)).me.rank, 12);
  const { average, ...single } = await api('/reaction/leaderboard?include=average', null, 200);
  assert.deepEqual(single, publicBoard);
  assert.deepEqual(average, {
    players: 1,
    me: null,
    top: [{ pilot: board.me.pilot, nickname: null, ms: 273.2, rank: 1 }],
  });
  assert.deepEqual((await withAverage(first)).average.me, {
    pilot: board.me.pilot,
    nickname: null,
    best: 273.2,
    rank: 1,
  });

  const addr = 'racer@example.org';
  await db.pool.query('INSERT INTO users(email,password_hash,verified_at) VALUES($1,$2,now())', [
    addr,
    await hashPassword(password),
  ]);
  await publicFixture(addr);
  const { accessToken, user } = await api(
    '/auth/login',
    { email: addr, password },
    200,
    null,
    '192.0.2.98',
  );
  const other = randomUUID();
  const remote = await finish(await signal(other, 210, user.id), 200, accessToken);
  assert.equal(remote.players, 13);
  const web = async (url, body) => {
    const res = await fetch(base + url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Gora-Client': 'web',
        origin: 'http://localhost:5173',
        'X-Forwarded-For': '192.0.2.99',
        cookie: 'gora-dev-choices=' + first,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, 200);
    return res.json();
  };
  assert.equal((await web('/reaction/stats', { browserId: randomUUID() })).me.best, 200);
  await web('/auth/login', { email: addr, password });
  const accountBoard = await stats(first, accessToken);
  assert.equal(accountBoard.players, 13);
  assert.equal(accountBoard.me.pilot, remote.me.pilot);
  assert.equal(accountBoard.me.best, 210);
  assert.deepEqual(accountBoard.me.recent, [210]);
  assert.equal((await withAverage(first, accessToken)).average.me, null);
  assert.deepEqual((await stats(first)).me, { ...board.me, rank: 12 });
  const better = await finish(await signal(first, 105, user.id), 200, accessToken);
  assert.equal(better.me.rank, 1);
  assert.equal(better.top[0].pilot, remote.me.pilot);
  assert.equal(better.players, 13);
  assert.equal((await stats(first)).me.best, 200);
  assert.equal((await stats(randomUUID(), accessToken)).me.best, 105);
  assert.equal(better.top[0].nickname, null);
  const rename = (nickname, code, key = accessToken) =>
    api('/auth/nickname', { nickname }, code, key);
  await rename('Nice.name', 401, null);
  await rename('гоНщик.ё_7', 409);
  await rename('bad name', 400);
  assert.equal((await rename('  Racer.007  ', 200)).user.nickname, 'Racer.007');
  assert.equal((await api('/auth/session', null, 200, accessToken)).user.nickname, 'Racer.007');
  const live = await api('/reaction/leaderboard', null, 200);
  assert.deepEqual(live.top[0], { ...better.top[0], nickname: 'Racer.007' });
  assert.equal((await stats(first, accessToken)).me.nickname, 'Racer.007');
  const publicPath = '/progress/players/' + live.top[0].publicId;
  const racer = await api(publicPath, null, 200);
  assert.equal(racer.nickname, 'Racer.007');
  assert.equal(racer.stats.bestStart, 105);
  assert.notEqual(racer.publicId, user.id);
  const preserved = (await rename(' Racer.007 ', 200)).user;
  assert.ok(Date.parse(preserved.nicknameChangeAvailableAt) > Date.now() + 27 * 86400000);
  const early = await rename('', 409);
  assert.equal(early.message, 'NICKNAME_COOLDOWN');
  assert.equal(early.nicknameChangeAvailableAt, preserved.nicknameChangeAvailableAt);
  assert.equal((await rename('RACER.007', 409)).message, 'NICKNAME_COOLDOWN');
  await db.pool.query(
    "UPDATE users SET nickname_change_available_at=now()-interval '1 second' WHERE id=$1",
    [user.id],
  );
  assert.equal((await rename('', 200)).user.nickname, null);
  assert.equal((await rename('Another', 409)).message, 'NICKNAME_COOLDOWN');
  assert.deepEqual((await api('/reaction/leaderboard', null, 200)).top[0], better.top[0]);
  assert.equal((await api(publicPath, null, 200)).nickname, null);
});

test('average standings keep the best consecutive five, ties and personal rank beyond the top ten', async () => {
  const { digest } = require('../dist/auth/security');
  const browsers = Array.from({ length: 11 }, () => randomUUID());
  // The runner at index 0 sets the same time later than index 1. Both share first place.
  for (const [i, browser] of browsers.entries()) {
    const ms = i < 2 ? 110 : 110 + i;
    await db.pool.query(
      `WITH p AS (INSERT INTO reaction_players(browser_hash) VALUES ($1) RETURNING id)
       INSERT INTO reaction_results(player_id, attempt_id, ms, recorded_at)
       SELECT id,gen_random_uuid(),t,'2026-01-01'::timestamptz + ($3::int + n)*interval '1 second'
       FROM p, unnest($2::int[]) WITH ORDINALITY AS times(t,n)`,
      [digest(browser), [20, 900, ms, ms, ms, ms, ms + 1, 950, 10], 20 - i],
    );
  }
  const load = (i) => api('/reaction/stats?include=average', { browserId: browsers[i] }, 200);
  const { average, me } = await load(10);
  assert.equal(me.best, 10);
  assert.deepEqual(me.recent, [120, 120, 121, 950, 10]);
  assert.equal(average.me.best, 120.2);
  assert.equal(average.me.rank, 11);
  assert.ok(average.players >= 11);
  assert.equal(average.top.length, 10);
  assert.equal(
    average.top.some((entry) => entry.pilot === me.pilot),
    false,
  );
  assert.deepEqual(
    average.top.map((entry) => entry.rank),
    [1, 1, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.equal(average.top[0].pilot, (await load(1)).me.pilot);
  assert.equal(average.top[1].pilot, (await load(0)).me.pilot);
  assert.equal(average.top[0].ms, 110.2);
});

test('registration accepts optional nicknames, rejects invalid and duplicate names, and handles races', async () => {
  const register = (local, nickname, status, ip = '192.0.2.141') =>
    api('/auth/register', { email: local + '@example.org', password, nickname }, status, null, ip);
  const before = messages.length;
  for (const nickname of ['ab', 'a'.repeat(21), '...', 'a@b', 'a b']) {
    await register('invalid', nickname, 400);
  }
  const duplicate = await register('copy', 'гонщик.ё_7', 409, '192.0.2.142');
  assert.equal(duplicate.message, 'NICKNAME_TAKEN');
  assert.equal(messages.length, before);
  await register('anonymous', undefined, 202, '192.0.2.142');
  assert.equal(
    (await db.pool.query("SELECT nickname FROM users WHERE email='anonymous@example.org'")).rows[0]
      .nickname,
    null,
  );
  const attempts = await Promise.all(
    ['Speed-3', 'SPEED-3'].map((nickname, index) =>
      fetch(base + '/auth/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-Forwarded-For': '192.0.2.143' },
        body: JSON.stringify({
          termsVersion: 2,
          email: 'speed' + index + '@example.org',
          password,
          nickname,
        }),
      }),
    ),
  );
  assert.deepEqual(attempts.map((r) => r.status).sort(), [202, 409]);
  assert.equal(messages.length, before + 2);
  assert.equal(
    (await db.pool.query("SELECT id FROM users WHERE email LIKE 'speed%@example.org'")).rowCount,
    1,
  );
});
test('nickname change is atomic, including two sessions racing for the first edit', async () => {
  const ip = '192.0.2.146';
  const address = 'nickname-race@example.org';
  await db.pool.query(
    "INSERT INTO users(email,nickname,password_hash,verified_at) VALUES($1,'Original',$2,now())",
    [address, await hashPassword(password)],
  );
  await publicFixture(address);
  const signIn = () => api('/auth/login', { email: address, password }, 200, null, ip);
  const [a, b] = await Promise.all([signIn(), signIn()]);
  assert.equal(a.user.nicknameChangeAvailableAt, null);
  assert.equal(
    (await api('/auth/nickname', { nickname: 'Original' }, 200, a.accessToken, ip)).user
      .nicknameChangeAvailableAt,
    null,
  );
  const replies = await Promise.all(
    [a, b].map(async (session, i) => {
      const res = await fetch(base + '/auth/nickname', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': ip,
          Authorization: 'Bearer ' + session.accessToken,
        },
        body: JSON.stringify({ nickname: 'Unique_' + i }),
      });
      return { status: res.status, data: await res.json() };
    }),
  );
  assert.deepEqual(replies.map((r) => r.status).sort(), [200, 409]);
  const winner = replies.find((r) => r.status === 200).data.user;
  const loser = replies.find((r) => r.status === 409).data;
  assert.equal(loser.message, 'NICKNAME_COOLDOWN');
  assert.equal(loser.nicknameChangeAvailableAt, winner.nicknameChangeAvailableAt);
  assert.deepEqual((await signIn()).user, winner);
});

test('memory reveals one card at a time and only records a solved board once', async () => {
  const browserId = randomUUID();
  const stats = () => api('/memory/stats', { browserId }, 200);
  assert.deepEqual(await stats(), { players: 0, top: [], me: null });
  await api('/memory/start', { browserId, index: 16 }, 400);
  const stale = await api('/memory/start', { browserId, index: 0 }, 200);
  const start = await api('/memory/start', { browserId, index: 0 }, 200);
  assert.deepEqual(Object.keys(start).sort(), ['attemptId', 'face']);
  const body = { browserId, attemptId: start.attemptId, flip: 2, index: 1 };
  await api('/memory/reveal', { ...body, attemptId: stale.attemptId }, 409);
  await api('/memory/reveal', { ...body, browserId: randomUUID() }, 409);
  await api('/memory/reveal', { ...body, flip: 3 }, 409);
  await api('/memory/reveal', { ...body, index: 0 }, 409);
  await api('/memory/reveal', { ...body, moves: 8, ms: 54 }, 400);
  const { deck } = (
    await db.pool.query('SELECT deck FROM memory_players WHERE attempt_id=$1', [start.attemptId])
  ).rows[0];
  assert.equal(deck[0], start.face);
  const positions = Array.from({ length: 8 }, (_, n) =>
    deck.flatMap((face, index) => (face === n ? [index] : [])),
  );
  assert.ok(positions.every((p) => p.length === 2));
  const miss = deck.findIndex((n) => n !== start.face);
  let flip = 2;
  const reveal = (index, code = 200) => api('/memory/reveal', { ...body, flip, index }, code);
  const first = await reveal(miss);
  assert.deepEqual(first, { face: deck[miss] });
  assert.deepEqual(await reveal(miss), first);
  assert.equal((await stats()).players, 0);
  const sequence = positions.flat();
  for (const index of sequence.slice(0, -1)) {
    flip++;
    if (flip === 5) await reveal(sequence[0], 409);
    assert.deepEqual(await reveal(index), { face: deck[index] });
  }
  assert.equal((await stats()).players, 0);
  flip++;
  const [finish, retry] = await Promise.all([reveal(sequence.at(-1)), reveal(sequence.at(-1))]);
  assert.deepEqual(finish, retry);
  assert.equal(finish.score.moves, 9);
  assert.ok(finish.score.ms > 0);
  assert.deepEqual(finish.board.me.best, finish.score);
  assert.equal(finish.board.me.rank, 1);
  assert.deepEqual(await stats(), finish.board);
  assert.equal(
    (await db.pool.query('SELECT * FROM memory_results WHERE attempt_id=$1', [body.attemptId]))
      .rowCount,
    1,
  );
  flip++;
  await reveal(1, 409);
});

test('memory ranks by moves then time and keeps guest wins separate on login and play', async () => {
  const { digest } = require('../dist/auth/security');
  const add = async (browser, id = null) => {
    const { rows } = await db.pool.query(
      'INSERT INTO memory_players(browser_hash,user_id) VALUES($1,$2) RETURNING id',
      [id ? null : digest(browser), id],
    );
    return rows[0].id;
  };
  const score = (id, moves, ms) =>
    db.pool.query(
      'INSERT INTO memory_results(attempt_id,player_id,moves,ms) VALUES(gen_random_uuid(),$1,$2,$3)',
      [id, moves, ms],
    );
  const guest = randomUUID();
  const player = await add(guest);
  await score(player, 10, 1000);
  await score(player, 8, 85000);
  await score(player, 8, 76000);
  for (const [moves, ms] of [
    [8, 88000],
    [8, 70000],
    [8, 76000],
    [11, 9000],
    [12, 7000],
    [13, 8000],
    [15, 10000],
    [18, 17000],
    [18, 16000],
    [21, 34000],
  ])
    await score(await add(randomUUID()), moves, ms);
  const stats = (browserId, token) => api('/memory/stats', { browserId }, 200, token);
  const current = await stats(guest);
  assert.equal(current.players, 12);
  assert.equal(current.top.length, 10);
  assert.deepEqual(
    current.top.slice(0, 4).map((r) => [r.moves, r.ms, r.rank]),
    [
      [8, 70000, 1],
      [8, 76000, 2],
      [8, 76000, 2],
      [8, 88000, 4],
    ],
  );
  assert.equal(current.me.rank, 2);
  assert.equal(current.top.filter((r) => r.player === player).length, 1);
  const addr = 'memory@example.org',
    ip = '192.0.2.152';
  const {
    rows: [user],
  } = await db.pool.query(
    "INSERT INTO users(email, nickname,password_hash,verified_at) VALUES($1,'MemoryWinner',$2,now()) RETURNING id, public_id",
    [addr, await hashPassword(password)],
  );
  await publicFixture(addr);
  const member = await add(null, user.id);
  await score(member, 25, 5000);
  const { accessToken } = await api('/auth/login', { email: addr, password }, 200, null, ip);
  assert.equal((await stats(randomUUID(), accessToken)).me.rank, 13);
  const loginWeb = await fetch(base + '/auth/login', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Gora-Client': 'web',
      origin: 'http://localhost:5173',
      'X-Forwarded-For': ip,
      cookie: 'gora-dev-choices=' + guest,
    },
    body: JSON.stringify({ email: addr, password }),
  });
  assert.equal(loginWeb.status, 200);
  const personal = await api('/progress', null, 200, accessToken);
  assert.equal(personal.xp, 30 + 15 + 15);
  assert.equal(personal.achievements.find((a) => a.id === 'sharp').unlocked, false);
  const own = await stats(guest, accessToken);
  assert.equal(own.players, 13);
  assert.deepEqual(own.me, {
    player: member,
    nickname: 'MemoryWinner',
    rank: 13,
    best: { moves: 25, ms: 5000 },
  });
  assert.deepEqual((await stats(guest)).me, current.me);
  await api('/memory/start', { browserId: guest, index: 0 }, 200, accessToken);
  assert.deepEqual((await stats(guest)).me, current.me);
  const leaderboard = await api('/memory/leaderboard', null, 200);
  assert.equal(leaderboard.me, null);
  assert.deepEqual(leaderboard.top, current.top);
  assert.ok(!leaderboard.top.some((entry) => entry.player === member));
  const visible = await api('/progress/players/' + user.public_id, null, 200);
  const { notifications, wallet, ...publicProgress } = personal;
  assert.equal(wallet.balance, 6);
  assert.equal(visible.progress.wallet, undefined);
  assert.equal(notifications.length, 2);
  assert.deepEqual(notifications.map((item) => item.id).sort(), ['first', 'memory']);
  assert.deepEqual(visible.progress, publicProgress);
  assert.equal(visible.stats.wins, 1);
  assert.equal(visible.stats.bestMoves, 25);
  assert.equal(visible.stats.bestTime, 5000);
  assert.equal(leaderboard.top[0].nickname, null);
  assert.equal(leaderboard.top[0].publicId, undefined);
  assert.ok(!JSON.stringify(leaderboard).includes(addr));
});

test('level boundaries keep excess XP and have no level cap', () => {
  const { levelAt } = require('../dist/progress/progress');
  let floor = 0;
  for (let level = 1; level <= 100; level++) {
    const next = floor + 50 * (level + 1);
    for (const xp of [floor, next - 1]) assert.deepEqual(levelAt(xp), { level, xp, floor, next });
    floor = next;
  }
});

async function playerForProgress(addr, ip) {
  const {
    rows: [user],
  } = await db.pool.query(
    'INSERT INTO users(email,password_hash,verified_at) VALUES($1,$2,now()) RETURNING id',
    [addr, await hashPassword(password)],
  );
  await publicFixture(addr);
  const { accessToken } = await api('/auth/login', { email: addr, password }, 200, null, ip);
  return {
    id: user.id,
    request: (route = '', body = null, status = 200) =>
      api('/progress' + route, body, status, accessToken, ip),
    accessToken,
  };
}
const earned = (p) => p.achievements.filter((a) => a.unlocked).map((a) => a.id);

test('progress is private, validates submissions and daily retries only improve skills', async () => {
  const { request, id } = await playerForProgress('badges@example.org', '192.0.2.180');
  const empty = await request();
  assert.equal(empty.xp, 0);
  assert.equal(empty.level, 1);
  assert.deepEqual(earned(empty), []);
  const quiz = { mode: 'cinema', answers: [0, 0, 0] };
  await api('/progress', null, 401);
  await api('/progress/quiz', quiz, 401);
  await request('/quiz', { ...quiz, xp: 999 }, 400);
  await request('/quiz', { ...quiz, userId: id }, 400);
  await request('/quiz', { ...quiz, mode: 'memory' }, 400);
  await request('/quiz', { ...quiz, answers: [1] }, 400);
  await request('/quiz', { ...quiz, answers: [-1, 1, 2] }, 400);
  await request('/hero', { hero: 'unknown', mix: [1, 2, 3] }, 400);
  await request('/hero', { hero: 'mario', mix: [1, 2, 256] }, 400);
  await request('/color', { goal: [0, 0, 1.5], mix: [1, 2, 3] }, 400);
  await request('/color', { goal: [1, 2, 3], mix: [] }, 400);
  const retries = await Promise.all([request('/quiz', quiz), request('/quiz', quiz)]);
  for (const p of retries) {
    assert.equal(p.xp, 40);
    assert.deepEqual(earned(p), ['first']);
  }
  const perfect = await request('/quiz', { ...quiz, answers: [1, 0, 2] });
  assert.equal(perfect.xp, 65);
  assert.deepEqual(earned(perfect), ['first', 'cinema']);
  assert.deepEqual(await request('/quiz', quiz), perfect);
  const raid = await request('/quiz', { mode: 'raid', answers: [0, 1, 2] });
  assert.equal(raid.level, 2);
  assert.equal(raid.xp, 130);
  assert.deepEqual(earned(raid), ['first', 'cinema', 'raid', 'tests']);
  await db.pool.query('UPDATE activity_results SET played_on=played_on-1 WHERE user_id=$1', [id]);
  const later = await request('/quiz', quiz);
  assert.equal(later.xp, 155);
  assert.equal(later.bonus, raid.bonus);
  assert.deepEqual(await request(), later);
});

test('XP combines across all games and quizzes and preserves a prior explorer award', async (t) => {
  const ip = '192.0.2.181';
  const { request, id, accessToken } = await playerForProgress('gamer@example.org', ip);
  t.after(() => db.pool.query('DELETE FROM users WHERE id=$1', [id]));
  assert.equal((await request()).xp, 0);
  const vote = { browserId: randomUUID(), questionId: 'limbs', optionId: 'arms' };
  await api('/choices/vote', vote, 200, accessToken, ip);
  await api('/choices/vote', { ...vote, browserId: randomUUID() }, 200, accessToken, ip);
  const first = await request();
  assert.equal(first.xp, 20);
  assert.equal(first.achievements.find((a) => a.id === 'choice').value, 1);
  await db.pool.query(
    `WITH p AS (INSERT INTO reaction_players(user_id) VALUES ($1) RETURNING id)
    INSERT INTO reaction_results(attempt_id,player_id,ms) SELECT gen_random_uuid(),id,250 FROM p`,
    [id],
  );
  await db.pool.query(
    `WITH p AS (INSERT INTO memory_players(user_id) VALUES ($1) RETURNING id)
    INSERT INTO memory_results(attempt_id,player_id,moves,ms) SELECT gen_random_uuid(),id,14,12345 FROM p`,
    [id],
  );
  const history = await request();
  assert.equal(history.xp, 20 + 5 + 25 + 30 + 15 + 40);
  assert.deepEqual(earned(history), ['first', 'reaction', 'memory', 'sharp']);
  const hero = { hero: 'mario', mix: [0, 0, 0] };
  const one = await request('/hero', hero);
  assert.equal(one.xp, history.xp + 10);
  assert.deepEqual(await request('/hero', hero), one);
  assert.equal((await request('/hero', { ...hero, mix: [27, 86, 214] })).xp, one.xp + 25);
  for (const key of ['crash', 'scorpion', 'rayman', 'baron', 'jimmy', 'kratos'])
    await request('/hero', { ...hero, hero: key });
  const full = await request();
  assert.equal(full.xp, history.xp + 70 + 25 + 40);
  assert.ok(earned(full).includes('heroes'));
  const shade = { goal: [0, 0, 0], mix: [0, 0, 0] };
  const start = await request('/color', shade);
  assert.equal(start.xp, full.xp + 5 + 25);
  assert.deepEqual(await request('/color', shade), start);
  for (let i = 1; i < 10; i++) await request('/color', { ...shade, goal: [0, 0, i] });
  const ten = await request();
  assert.equal(ten.xp, start.xp + 45 + 25);
  assert.deepEqual(await request('/color', { ...shade, goal: [0, 0, 22] }), ten);
  await request('/quiz', { mode: 'cinema', answers: [0, 0, 0] });
  const seven = await request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.ok(!earned(seven).includes('explorer'));
  assert.equal(seven.achievements.find((a) => a.id === 'explorer').value, 7);
  const all = await request('/duel', { category: 'movies', size: 4, seed: 1, picks: '110' });
  assert.equal(all.xp, seven.xp + 25 + 15 + 75);
  assert.ok(earned(all).includes('explorer'));
  assert.equal(all.xp, all.sources.reduce((n, s) => n + s.xp * s.count, 0) + all.bonus);
  assert.deepEqual(await request(), all);
  const {
    rows: [player],
  } = await db.pool.query('SELECT public_id FROM users WHERE id=$1', [id]);
  const { top } = await api('/progress/leaderboard', null, 200);
  assert.equal(top.find((p) => p.publicId === player.public_id).xp, all.xp);

  const questions = (await catalog()).filter((q) => q.id !== vote.questionId).slice(0, 19);
  for (const q of questions) {
    await api(
      '/choices/vote',
      {
        browserId: vote.browserId,
        questionId: q.id,
        optionId: q.options[0].id,
        version: q.version,
      },
      200,
      accessToken,
      ip,
    );
  }
  const voted = await request();
  assert.equal(voted.xp, all.xp + 19 * 5 + 25 + 50);
  assert.ok(['choice', 'decisive'].every((name) => earned(voted).includes(name)));

  // A player who earned the old seven-project bonus must not lose it or earn it twice.
  await db.pool.query("DELETE FROM activity_results WHERE user_id=$1 AND activity='duel'", [id]);
  const legacy = await request();
  assert.ok(earned(legacy).includes('explorer'));
  assert.equal(legacy.xp, voted.xp - 25 - 15);
  assert.equal(
    (await request('/duel', { category: 'all', size: 4, seed: 2, picks: '000' })).xp,
    voted.xp,
  );
});

test('a completed duel earns daily XP, unique badges and public stats, never crediting a draw twice', async () => {
  const { request, id } = await playerForProgress('duel@example.org', '192.0.2.208');
  const draw = { category: 'all', size: 4, seed: 0, picks: '101' };
  const finish = (changes = {}, status = 200) => request('/duel', { ...draw, ...changes }, status);
  await api('/progress/duel', draw, 401);
  for (const invalid of [
    { picks: '' },
    { picks: '01' },
    { picks: '012' },
    { picks: '0101' },
    { picks: 101 },
    { category: 'unknown' },
    { seed: -1 },
    { seed: 2 ** 32 },
    { size: 5, picks: '0101' },
    { category: 'cartoons', size: 16, picks: '1'.repeat(15) },
    { xp: 500 },
  ])
    await finish(invalid, 400);
  assert.equal((await request()).xp, 0);
  const [first, simultaneous] = await Promise.all([finish(), finish({ picks: '100' })]);
  assert.deepEqual(first, simultaneous);
  assert.equal(first.xp, 25 + 15 + 15);
  assert.deepEqual(earned(first), ['first', 'duel']);
  assert.equal(first.notifications.filter((n) => n.id === 'duel' && !n.read).length, 1);
  assert.deepEqual(await finish(), first);
  assert.equal((await finish({ seed: 1 })).xp, first.xp);
  const full = await finish({ size: 250, picks: '1'.repeat(249) });
  assert.equal(full.xp, first.xp + 50);
  assert.ok(earned(full).includes('marathon'));
  assert.deepEqual(await finish({ size: 250, picks: '0'.repeat(249) }), full);
  const movies = await finish({ category: 'movies', size: 235, picks: '0'.repeat(234) });
  assert.equal(movies.xp, full.xp + 25);
  const all = await finish({ category: 'cartoons', size: 15, picks: '0'.repeat(14) });
  assert.equal(all.xp, movies.xp + 25 + 30);
  assert.ok(earned(all).includes('festival'));
  assert.equal(all.notifications.filter((n) => n.kind === 'level').length, 1);
  const {
    rows: [player],
  } = await db.pool.query('SELECT public_id FROM users WHERE id=$1', [id]);
  const profile = await api('/progress/players/' + player.public_id, null, 200);
  assert.equal(profile.stats.duels, 5);
  assert.equal(profile.stats.largestDuel, 250);
  assert.equal(profile.progress.xp, all.xp);
  assert.doesNotMatch(JSON.stringify(profile), /seed|picks|notifications/);
  await db.pool.query('UPDATE activity_results SET played_on=played_on-1 WHERE user_id=$1', [id]);
  assert.deepEqual(await finish({ picks: '001' }), all);
  const tomorrow = await finish({ seed: 0xffffffff });
  assert.equal(tomorrow.xp, all.xp + 25);
  assert.equal(tomorrow.bonus, all.bonus);
});

test('every game and quiz has its own achievement and every selectable duel size is accepted', async () => {
  const { projects } = await import('../../frontend/shared/projects.ts');
  const { categories, sizes } = await import('../../frontend/app/components/duel/tournament.ts');
  const { request } = await playerForProgress('catalog@example.org', '192.0.2.209');
  const { achievements } = await request();
  for (const project of projects.filter((p) => ['games', 'tests'].includes(p.section))) {
    assert.ok(
      achievements.some((a) => a.project === project.id && a.bonus > 0),
      project.title,
    );
  }
  for (const category of categories) {
    for (const size of sizes(category)) {
      await request('/duel', { category, size, seed: 42, picks: '0'.repeat(size - 1) });
    }
  }
  const all = await request();
  assert.equal(all.xp, 3 * 25 + all.bonus);
  assert.deepEqual(earned(all), ['first', 'duel', 'festival', 'marathon']);
});

test('XP ranking has ten stable places, shared ranks, verified active players and no login fields', async () => {
  const { rows } = await db.pool
    .query(`INSERT INTO users(email,password_hash,verified_at,blocked_at,nickname)
 SELECT 'top-'||i||'@example.org','disabled',CASE WHEN i!=14 THEN now() END,
 CASE WHEN i=13 THEN now() END,CASE WHEN i<>11 THEN 'Leader.'||i END
 FROM generate_series(1,14)i RETURNING id,public_id,email,nickname`);
  for (const [i, player] of rows.entries()) {
    await publicFixture(player.email);
    await db.pool.query(
      `WITH p AS (INSERT INTO reaction_players(user_id) VALUES($1) RETURNING id)
     INSERT INTO reaction_results(attempt_id,player_id,ms)
     SELECT gen_random_uuid(),id,400 FROM p CROSS JOIN generate_series(1,$2)`,
      [player.id, 100 + (i === 10 ? 11 : i)],
    );
  }
  // This fixture bypasses normal finish transactions, like an offline import.
  const { rebuildSummaries } = require('../dist/leaderboard/summary');
  await rebuildSummaries(db);
  const getTop = () => api('/progress/leaderboard', null, 200);
  const { top, players } = await getTop();
  assert.ok(players >= 12);
  assert.equal(top.length, 10);
  assert.deepEqual(top, (await getTop()).top);
  assert.deepEqual(
    top.map((x) => x.rank),
    [1, 1, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.ok(top.some((x) => !x.nickname));
  assert.equal(new Set(top.map((p) => p.publicId)).size, 10);
  for (const [i, p] of top.entries()) {
    assert.ok(!i || p.xp <= top[i - 1].xp);
    const publicProfile = await api('/progress/players/' + p.publicId, null, 200);
    assert.deepEqual(Object.keys(publicProfile).sort(), [
      'nickname',
      'progress',
      'publicId',
      'stats',
    ]);
    assert.equal(publicProfile.nickname, p.nickname);
    assert.equal(publicProfile.progress.xp, p.xp);
    assert.equal(publicProfile.progress.level, p.level);
    assert.equal(publicProfile.progress.achievements.filter((a) => a.unlocked).length, p.unlocked);
    assert.equal(publicProfile.stats.bestStart, 400);
    assert.equal(publicProfile.stats.bestTime, null);
    const data = JSON.stringify([p, publicProfile]);
    assert.doesNotMatch(data, /email|password|blocked|sessions|@example|"role"|verifiedAt|userId/i);
    assert.ok(!rows.some((row) => data.includes(row.id)));
  }
  for (const key of [
    rows[12].public_id,
    rows[13].public_id,
    rows[0].id,
    'not-a-uuid',
    randomUUID(),
  ]) {
    await api('/progress/players/' + key, null, 404);
  }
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

const socketUrl = () => base.replace('http:', 'ws:') + '/progress/notifications/ws';
function openNotifications(player, origin = 'http://localhost:5173') {
  const WS = require('ws');
  return new WS(socketUrl(), {
    origin,
    handshakeTimeout: 3000,
    headers: player ? { cookie: 'gora-dev=' + player.accessToken } : {},
  });
}
const socketEvent = (socket, event) =>
  require('node:events').once(socket, event, { signal: AbortSignal.timeout(3000) });
async function subscribe(t, player) {
  const ws = openNotifications(player);
  t.after(() => ws.terminate());
  const [first] = await socketEvent(ws, 'message');
  assert.equal(first.toString(), 'ready');
  const events = [];
  ws.on('message', (data) => events.push(data.toString()));
  return { ws, events };
}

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

test('racer stays at 9/10 on a false start, an invalid finish and a superseded signal', async (t) => {
  const { ReactionService } = require('../dist/games/reaction/reaction.service');
  const game = app.get(ReactionService);
  const player = await playerForProgress('nine-starts@example.org', '192.0.2.207');
  const identity = { browser: randomBytes(32), userId: player.id };
  await db.pool.query(
    `WITH p AS (INSERT INTO reaction_players(user_id) VALUES ($1) RETURNING id)
     INSERT INTO reaction_results(attempt_id,player_id,ms)
     SELECT gen_random_uuid(),p.id,310 FROM p CROSS JOIN generate_series(1,9)`,
    [player.id],
  );
  const before = await player.request();
  const racer = (progress) => progress.achievements.find((a) => a.id === 'racer');
  assert.equal(racer(before).value, 9);
  const peer = await subscribe(t, player);
  const early = await game.signal(identity);
  await assert.rejects(game.finish(identity, early.attemptId, 9999), /INVALID_START/);
  const valid = await game.signal(identity);
  await assert.rejects(game.finish(identity, early.attemptId, 310), /INVALID_START/);
  assert.deepEqual(await player.request(), before);
  assert.deepEqual(peer.events, []);
  await db.pool.query(
    "UPDATE reaction_players SET signal_at=now()-interval '310 milliseconds' WHERE user_id=$1",
    [player.id],
  );
  const event = socketEvent(peer.ws, 'message');
  await game.finish(identity, valid.attemptId, 310);
  await event;
  await game.finish(identity, valid.attemptId, 310);
  const final = await player.request();
  assert.equal(racer(final).unlocked, true);
  assert.equal(final.xp, before.xp + 5 + 30);
  assert.equal(final.notifications.filter((n) => n.id === 'racer').length, 1);
  assert.deepEqual(peer.events, ['changed']);
});

test('average start badges require five verified finishes on the account and pay once', async () => {
  const { ReactionService } = require('../dist/games/reaction/reaction.service');
  const game = app.get(ReactionService);
  const player = await playerForProgress('five-starts@example.org', '198.51.100.220');
  const { user } = await api('/auth/session', null, 200, player.accessToken);
  const profile = () => api('/progress/players/' + user.publicId, null, 200);
  const identity = { browser: randomBytes(32), userId: player.id };
  const finish = async (ms, who = identity) => {
    const { attemptId } = await game.signal(who);
    await db.pool.query(
      "UPDATE reaction_players SET signal_at=clock_timestamp()-$2::int*interval '1 millisecond' WHERE signal_id=$1",
      [attemptId, ms],
    );
    await game.finish(who, attemptId, ms);
    return attemptId;
  };
  const badges = (summary) => earned(summary).filter((id) => id.startsWith('start-avg-'));
  const all = ['start-avg-300', 'start-avg-200', 'start-avg-100'];

  await finish(100, { ...identity, userId: null });
  for (let i = 0; i < 4; i++) {
    const id = await finish(100);
    await game.finish(identity, id, 100);
    assert.deepEqual(badges(await player.request()), []);
  }
  const invalid = await game.signal(identity);
  await assert.rejects(game.finish(identity, invalid.attemptId, 9999), /INVALID_START/);
  const four = await player.request();
  assert.deepEqual(badges(four), []);
  assert.ok(!earned(four).includes('start-series'));
  assert.deepEqual((await game.standings(identity)).me.recent, [100, 100, 100, 100]);
  assert.equal((await profile()).stats.bestStartAverage, null);

  const fifth = await game.signal(identity);
  await db.pool.query(
    "UPDATE reaction_players SET signal_at=clock_timestamp()-interval '101 milliseconds' WHERE signal_id=$1",
    [fifth.attemptId],
  );
  const submit = () =>
    api(
      '/reaction/finish?include=average',
      { browserId: randomUUID(), ...fifth, ms: 101 },
      200,
      player.accessToken,
    );
  const board = await submit(); // 100.2 ms must not round down to 100.
  assert.equal(board.average.me.best, 100.2);
  assert.equal(board.me.best, 100);
  assert.equal((await profile()).stats.bestStartAverage, board.average.me.best);
  assert.deepEqual(await submit(), board);
  const five = await player.request();
  assert.deepEqual(badges(five), all.slice(0, 2));
  assert.ok(earned(five).includes('start-series'));
  assert.equal(five.xp, four.xp + 5 + 15 + 25 + 50);
  const sixth = await finish(99); // [100, 100, 100, 101, 99] averages exactly 100.
  const six = await player.request();
  assert.deepEqual(badges(six), all);
  assert.equal(six.xp, five.xp + 5 + 100);
  await game.finish(identity, sixth, 99);
  assert.deepEqual(await player.request(), six);
  await finish(2000);
  const seven = await player.request();
  const { stats } = await profile();
  assert.equal(stats.bestStart, 99);
  assert.equal(stats.bestStartAverage, 100);
  assert.ok(!('bestFiveTotal' in stats));
  assert.deepEqual(badges(seven), all);
  assert.equal(seven.xp, six.xp + 5);
  for (const id of ['start-series', ...all]) {
    assert.equal(seven.notifications.filter((n) => n.id === id).length, 1);
  }
});

test('historical results count in consecutive fives, never as the five fastest starts', async () => {
  const player = await playerForProgress('rolling-starts@example.org', '198.51.100.221');
  const { rows } = await db.pool.query(
    'INSERT INTO reaction_players(user_id) VALUES($1) RETURNING id',
    [player.id],
  );
  const times = [301, 599, 201, 200, 200, 300, 100, 200];
  // Full windows average 300.2, 300, 200.2 and 200 ms respectively.
  const slow = 'start-avg-300';
  const fast = 'start-avg-200';
  const expected = [[], [slow], [slow], [slow, fast]];
  for (const [i, ms] of times.entries()) {
    await db.pool.query(
      `INSERT INTO reaction_results(player_id,attempt_id,ms,recorded_at)
       VALUES($1,gen_random_uuid(),$2,'2026-01-01'::timestamptz + $3::int * interval '1 second')`,
      [rows[0].id, ms, i],
    );
    if (i < 4) continue;
    const badges = earned(await player.request()).filter((id) => id.startsWith('start-avg-'));
    assert.deepEqual(badges, expected[i - 4]);
  }
});

test('legacy avatar exports never change XP, achievements or the inbox', async () => {
  const player = await playerForProgress('avatar@example.org', '192.0.2.217');
  const body = { action: 'download' };
  await api('/progress/avatar', body, 401);
  await player.request('/avatar', { ...body, userId: randomUUID() }, 400);
  await player.request('/avatar', { action: 'view' }, 400);

  const before = await player.request();
  assert.equal(before.xp, 0);
  assert.ok(!before.achievements.some((a) => a.id === 'avatar'));
  assert.ok(!before.sources.some((source) => source.label.includes('аватара')));
  const download = () => player.request('/avatar', body);
  const responses = await Promise.all([download(), download()]);
  assert.deepEqual(responses, [before, before]);
  const notices = await db.pool.query('SELECT 1 FROM achievement_notifications WHERE user_id=$1', [
    player.id,
  ]);
  assert.equal(notices.rowCount, 0);

  // The retired award may already have an unread row in an older database.
  await db.pool.query(
    "INSERT INTO achievement_notifications(user_id,achievement_id) VALUES ($1,'avatar')",
    [player.id],
  );
  assert.deepEqual(await player.request(), before);
  assert.deepEqual(await player.request('/notifications/unread'), { ids: [] });
  const quiz = await player.request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.deepEqual(earned(quiz), ['first', 'raid']);
  assert.equal(quiz.xp, 25 + 15 + 15);
  assert.deepEqual(await download(), quiz);
  assert.deepEqual((await player.request('/notifications/unread')).ids.sort(), ['first', 'raid']);
});

test('crystals follow credited activity only, with one atomic charge per confirmed portrait', async () => {
  const { request, accessToken, id } = await playerForProgress('wallet@example.org', '192.0.2.218');
  const route = '/avatar/regenerate';
  const empty = await request();
  const { avatarSeed: publicId, avatarOptions } = empty.wallet;
  const [seed, other] = avatarOptions;
  assert.equal(new Set([publicId, ...avatarOptions]).size, 4);
  assert.equal(empty.wallet.balance, 0);
  await api('/progress' + route, { seed }, 401);
  await request(route, { seed, cost: 0 }, 400);
  await request(route, { seed, userId: randomUUID() }, 400);
  await request(route, { seed: '../' }, 400);
  assert.equal((await request(route, { seed }, 409)).message, 'INSUFFICIENT_CRYSTALS');
  assert.deepEqual(await request(), empty);

  const quiz = { mode: 'cinema', answers: [1, 0, 2] };
  const [first, retry] = await Promise.all([request('/quiz', quiz), request('/quiz', quiz)]);
  assert.deepEqual(first, retry);
  assert.equal(first.xp, 65);
  assert.equal(first.wallet.balance, 5);
  assert.equal((await request(route, { seed }, 409)).message, 'INSUFFICIENT_CRYSTALS');
  const funded = await request('/quiz', { mode: 'raid', answers: [0, 0, 0] });
  assert.equal(funded.wallet.balance, 10);
  assert.equal(funded.wallet.avatarPrice, 10);
  assert.deepEqual(funded.wallet.avatarOptions, avatarOptions);

  // A failure after updating the portrait must roll back both the image and the debit.
  const { accountWallet } = require('../dist/progress/wallet');
  const { recordMilestones } = require('../dist/progress/milestones');
  const { digest } = require('../dist/auth/security');
  const rollback = new Error('test rollback');
  await assert.rejects(
    db.tx(async (client) => {
      const summary = await recordMilestones(client, id);
      const changed = await accountWallet(client, id, summary, {
        seed,
        sessionKey: digest(accessToken),
      });
      assert.equal(changed.balance, 0);
      throw rollback;
    }),
    rollback,
  );
  assert.deepEqual(await request(), funded);

  const buy = () => request(route, { seed });
  const [applied, concurrent] = await Promise.all([buy(), buy()]);
  assert.deepEqual(applied, concurrent);
  assert.equal(applied.xp, funded.xp);
  assert.deepEqual(applied.notifications, funded.notifications);
  assert.equal(applied.wallet.balance, 0);
  assert.equal(applied.wallet.earned, 10);
  assert.equal(applied.wallet.avatarSeed, seed);
  assert.deepEqual(await request(), applied);
  assert.deepEqual(await buy(), applied);
  assert.equal((await request(route, { seed: other }, 409)).message, 'AVATAR_CHANGED');
  assert.equal(
    (await request(route, { seed: applied.wallet.avatarOptions[0] }, 409)).message,
    'INSUFFICIENT_CRYSTALS',
  );
  const session = await api('/auth/session', null, 200, accessToken);
  assert.equal(session.user.avatarSeed, seed);
  assert.equal(session.user.publicId, publicId);
  const receipts = await db.pool.query(
    'SELECT cost, item FROM crystal_purchases WHERE user_id=$1',
    [id],
  );
  assert.deepEqual(receipts.rows, [{ cost: 10, item: seed }]);
  const publicView = await api('/progress/players/' + publicId, null, 200);
  assert.equal(publicView.avatarSeed, seed);
  assert.doesNotMatch(JSON.stringify(publicView), /wallet|avatarOptions|balance|purchased_at/);
  const stranger = await playerForProgress('stranger@example.org', '192.0.2.219');
  assert.equal((await stranger.request(route, { seed }, 409)).message, 'AVATAR_CHANGED');
});

test('historic results fund the wallet, concurrent choices are exclusive and spending preserves miner', async () => {
  const { request, id } = await playerForProgress('miner@example.org', '192.0.2.220');
  await db.pool.query(
    `INSERT INTO activity_results(user_id,activity,item,best,played_on)
     SELECT $1,'cinema','cinema',1,current_date-n FROM generate_series(1,19) n`,
    [id],
  );
  const before = await request();
  const miner = (result) => result.achievements.find((a) => a.id === 'miner');
  assert.equal(before.wallet.balance, 95);
  assert.equal(miner(before).value, 95);
  assert.equal(miner(before).unlocked, false);
  const [a, b] = before.wallet.avatarOptions;
  const buy = (seed, code = 200) => request('/avatar/regenerate', { seed }, code);
  const results = await Promise.allSettled([buy(a), buy(b)]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.match(results.find((r) => r.status === 'rejected').reason.message, /409.*AVATAR_CHANGED/);
  const changed = await request();
  assert.equal(changed.wallet.balance, 85);
  assert.equal(miner(changed).value, 95);
  const finish = () => request('/quiz', { mode: 'cinema', answers: [0, 0, 0] });
  const [win, repeated] = await Promise.all([finish(), finish()]);
  assert.deepEqual(repeated, win);
  assert.equal(win.xp, before.xp + 25 + 25);
  assert.equal(win.wallet.balance, 90);
  assert.equal(win.wallet.earned, 100);
  assert.equal(miner(win).unlocked, true);
  assert.equal(win.notifications.filter((n) => n.id === 'miner').length, 1);
  const again = await buy(win.wallet.avatarOptions[1]);
  assert.equal(again.wallet.balance, 80);
  assert.equal(again.xp, win.xp);
  assert.deepEqual(miner(again), miner(win));
  await buy(changed.wallet.avatarSeed, 409);
  assert.deepEqual(await request(), again);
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
  assert.deepEqual(earned(first).sort(), data.unlocked);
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
  assert.equal(ranked.unlocked, 2);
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
  assert.deepEqual(earned(again), []);
  assert.equal(again.notifications.length, 0);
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
  assert.deepEqual(earned(reset), ['first', 'raid']);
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
  const changed = await db.pool.query('SELECT * FROM legendary_editions_before_032 EXCEPT SELECT * FROM legendary_editions');
  assert.equal(changed.rowCount, 0);
  for (const theme of ['racing', 'newyear', 'magic', 'citadel', 'ruins', 'vhs']) {
    const added = catalog.editions.filter((e) => e.theme === theme);
    assert.deepEqual(added.map((e) => e.slot), ['background', 'frame', 'nickname']);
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
  assert.deepEqual(retry.received, before.items.map((item) => item.id));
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
  t.mock.method(require('node:crypto'), 'randomInt', (max) => max === 10 ? draws.shift() : rolls.shift());
  const [first, retry] = await Promise.all([open(), open()]);
  assert.deepEqual(first, retry);
  assert.equal(first.items.length, 3);
  assert.equal(first.balance, 15);
  assert.equal(first.opened, 1);
  assert.equal(new Set(first.received).size, 3);
  assert.deepEqual(first.items.map((x) => x.slot).sort(), ['background', 'frame', 'nickname']);
  assert.ok(first.items.every((x) => !x.equipped));
  assert.deepEqual(Object.fromEntries(first.items.map((x) => [x.slot, [x.theme, x.rarity]])), {
    frame: ['neon', 'common'], background: ['forest', 'uncommon'], nickname: ['sun', 'rare'],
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
  const copy = async (slot = 'frame', rarity = 'common', theme = 'neon', serial = null, owner = id) => {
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
  for (const invalid of [keep.slice(1), [spare, ...keep.slice(1)], [frame, spare, rare, sun, numbered],
    [frame, otherFrame, rare, sun, numbered]]) {
    await request(path, { ...sale, keep: invalid }, 409);
  }
  const { inventory } = require('../dist/shop/shop');
  const { AuthService } = require('../dist/auth/auth.service');
  const session = await app.get(AuthService).session('Bearer ' + accessToken);
  await assert.rejects(db.tx(async (c) => {
    assert.equal((await inventory(c, session, sale)).sold, 3);
    throw Error('abort sale');
  }), /abort sale/);
  assert.deepEqual(await current(), before);
  const progressBefore = await request();
  const daily = async () => (await db.tx((c) => require('../dist/analytics/dashboard').dashboard(c, 1))).daily.at(-1);
  const firstDay = await daily();
  const results = await Promise.all([request(path, sale), request(path, sale)]);
  assert.deepEqual(results.map((r) => r.sold).sort(), [0, 3]);
  for (const result of results) {
    assert.equal(result.duplicateSale, undefined);
    assert.equal(result.balance, before.balance + 3);
    assert.equal(result.opened, before.opened);
    assert.deepEqual(result.items, before.items.filter((i) => keep.includes(i.id)));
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
  const [worn, spare, extra, single, background, sun, chosen, numbered, foreign] = rows.map((r) => r.id);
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
    assert.deepEqual(result.items, before.items.filter((i) => ![spare, extra].includes(i.id)));
    assert.equal(result.duplicateSale.count, 1);
  }
  await request(path, { ...sale, keepId: chosen }, 409);
  const last = await request(path, { quote: results[0].duplicateSale.quote, keepId: chosen });
  assert.equal(last.duplicateSale, undefined);
  assert.equal(last.sold, 1);
  assert.deepEqual(last.items, results[0].items.filter((i) => i.id !== numbered));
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
  const { separateParticipants, participant, browserTag } = require('../dist/games/choices/vote-privacy');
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

test('Wikidata autocomplete handles layout, aliases and typos without exposing editing fields', async () => {
  const cases = {
    wow: 'World of Warcraft',
    вов: 'World of Warcraft',
    цщц: 'World of Warcraft',
    'пеф 5': 'Grand Theft Auto V',
    'гта 5': 'Grand Theft Auto V',
    'КС-2': 'Counter-Strike 2',
    'сs2': 'Counter-Strike 2',
    'ведьмак 3': 'The Witcher 3: Wild Hunt',
    Minecrfat: 'Minecraft',
    Mincraft: 'Minecraft',
    'World of Wacraft': 'World of Warcraft',
    'BG3': "Baldur's Gate 3",
  };
  for (const [q, title] of Object.entries(cases)) {
    const { items } = await api('/games/search?q=' + encodeURIComponent(q), null, 200);
    assert.equal(items[0]?.title, title, q);
    assert.deepEqual(Object.keys(items[0]).sort(), ['id', 'title', 'titleRu', 'year']);
    assert.ok(items.length <= 8);
    assert.equal(new Set(items.map((r) => r.id)).size, items.length);
  }
  assert.equal((await api('/games/search?q=ma', null, 200)).items.length, 8);
  assert.deepEqual((await api('/games/search?q=a', null, 200)).items, []);
  await api('/games/search?q=' + 'x'.repeat(101), null, 400);
  await api('/games/search?q=a&q=b', null, 400);
  await api('/games/search?q=test&state=hidden', null, 400);
});

test('catalog editing is admin-only, consistent across imports and safe against stale writes', async () => {
  const { importGames } = require('../dist/game-import');
  const hash = await hashPassword(password);
  const tokens = {};
  for (const role of ['admin', 'user']) {
    const email = 'games-' + role + '@example.org';
    await db.pool.query(
      'INSERT INTO users(email,password_hash,verified_at,role) VALUES($1,$2,now(),$3)',
      [email, hash, role],
    );
    tokens[role] = (await api('/auth/login', { email, password }, 200, null, '192.0.2.178')).accessToken;
  }
  const { user, admin } = tokens;
  const path = '/admin/games';
  const create = { title: 'Gora Game', titleRu: 'Гора', year: 2026, visible: true, aliases: ['Rocktest'], igdbId: 178 };
  await api(path, null, 401);
  await api(path, null, 403, user);
  await api(path, create, 403, user);
  await api(path, { ...create, wikidataId: 'Q42' }, 400, admin);
  await api(path, { ...create, aliases: ['Кот', ' к-от '] }, 400, admin);
  await api(path, { ...create, year: 2600 }, 400, admin);
  await api(path, { ...create, title: '   ' }, 400, admin);
  const first = await api(path, null, 200, admin);
  assert.ok(first.total >= 10000 && first.total <= 15000);
  assert.equal(first.items.length, first.limit);
  const second = await api(path + '?page=2', null, 200, admin);
  assert.ok(!second.items.some((r) => first.items.some((i) => i.id === r.id)));
  const manual = await api(path, create, 201, admin);
  assert.equal(manual.wikidataId, null);
  await api(path, { ...create, igdbId: null }, 409, admin);
  await api(path, { ...create, title: 'Different title' }, 409, admin);
  assert.equal((await api('/games/search?q=rocktest', null, 200)).items[0].id, manual.id);

  const { items: [original] } = await api(path + '?q=wow', null, 200, admin);
  const { id, wikidataId, ...before } = original;
  assert.equal(wikidataId, 'Q131007');
  const update = { ...before, titleRu: 'Мир военного ремесла', visible: false, aliases: ['orchestra42'] };
  const patch = async (data, token, status) => {
    const res = await fetch(base + path + '/' + id, {
      method: 'PATCH',
      body: JSON.stringify(data),
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    });
    assert.equal(res.status, status);
    return res.json();
  };
  await patch(update, user, 403);
  const hidden = await patch(update, admin, 200);
  await patch(update, admin, 409);
  assert.equal(await db.tx(importGames), 0);
  assert.deepEqual((await api(path + '?state=hidden&q=orchestra42', null, 200, admin)).items, [hidden]);
  for (const q of ['wow', 'orchestra42', 'orchetsra42', 'worldofwarcraft']) {
    assert.ok(!(await api('/games/search?q=' + q, null, 200)).items.some((r) => r.id === id));
  }
  await patch({ ...update, visible: true, revision: hidden.revision }, admin, 200);
  assert.equal((await api('/games/search?q=orchestra42', null, 200)).items[0].id, id);
  assert.ok(!(await api('/games/search?q=wow', null, 200)).items.some((r) => r.id === id));
});

async function hudAdmin(name, ip) {
  const email = name + '@example.org';
  await db.pool.query(
    "INSERT INTO users(email,password_hash,verified_at,role) VALUES($1,$2,now(),'admin')",
    [email, await hashPassword(password)],
  );
  return (await api('/auth/login', { email, password }, 200, null, ip)).accessToken;
}

async function hudPatch(url, body, token, status = 200) {
  const res = await fetch(base + url, {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
  });
  const result = await res.json();
  assert.equal(res.status, status, url + ' ' + JSON.stringify(result));
  return result;
}

test('tasks belong to one administrator and close, reopen and filter without lost edits', async () => {
  const a = await hudAdmin('task-one', '192.0.2.151');
  const b = await hudAdmin('task-two', '192.0.2.152');
  const { accessToken } = await playerForProgress('tasks@example.org', '192.0.2.153');
  const path = '/admin/tasks';
  const task = { id: randomUUID(), title: 'План', notes: 'Личные заметки' };
  await api(path, null, 401);
  await api(path, null, 403, accessToken);
  await api(path, task, 403, accessToken);
  await api(path, { ...task, title: '   ' }, 400, a);
  await api(path, task, 201, a);
  await api(path, task, 201, a);
  assert.equal((await api(path, null, 200, a)).open, 1);
  assert.equal((await api(path + '?state=all', null, 200, b)).items.length, 0);
  const edit = { title: 'Сделано', notes: 'OK', closed: true, revision: 1 };
  const url = path + '/' + task.id;
  await hudPatch(url, edit, b, 404);
  const closed = await hudPatch(url, edit, a);
  assert.ok(closed.closedAt);
  await hudPatch(url, edit, a, 409);
  assert.equal((await api(path, null, 200, a)).items.length, 0);
  assert.deepEqual((await api(path + '?state=closed', null, 200, a)).items, [closed]);
  await hudPatch(url, { ...edit, closed: false, revision: closed.revision }, a);
  assert.equal((await api(path + '?state=all', null, 200, a)).items[0].closedAt, null);
});

test('interface editor verifies ownership, publication, revisions and WebP uploads', async () => {
  const admin = await hudAdmin('hud-one', '192.0.2.154');
  const other = await hudAdmin('hud-two', '192.0.2.155');
  const { accessToken } = await playerForProgress('editor@example.org', '192.0.2.156');
  const path = '/admin/interface';
  await api(path, null, 401);
  await api(path, null, 403, accessToken);
  const { items } = await api(path + '?state=published', null, 200, admin);
  assert.equal(items.length, 10);
  assert.ok(items.every((r) => !r.needsScreenshot && r.gameVisible));
  const drafts = await api(path + '?state=draft', null, 200, admin);
  assert.equal(drafts.total, 10);
  for (const r of [...items, ...drafts.items]) {
    assert.ok(r.hint.length > 20 && r.hint.length <= 220);
    assert.ok(!r.hint.toLowerCase().includes(r.game.title.toLowerCase()));
  }
  assert.ok(drafts.items.every((r) => r.needsScreenshot));
  const draft = drafts.items[0];
  const noImage = {
    gameId: draft.game.id,
    note: draft.note,
    revision: draft.revision,
    published: true,
    uploadId: null,
    parts: 0,
  };
  const invalid = await hudPatch(path + '/' + draft.id, noImage, admin, 400);
  assert.equal(invalid.message, 'IMAGE_REQUIRED');
  const round = {
    id: randomUUID(),
    gameId: items[0].game.id,
    note: 'Clue',
    hint: 'Начальная подсказка',
    published: false,
    uploadId: randomUUID(),
    parts: 1,
  };
  const upload = {
    uploadId: round.uploadId,
    part: 0,
    data: Buffer.from('<svg></svg>').toString('base64'),
  };
  await api(path + '/upload', upload, 403, accessToken);
  await api(path + '/upload', upload, 201, admin);
  await api(path, round, 400, admin);
  upload.data =
    'UklGRjgAAABXRUJQVlA4ICwAAADQAQCdASoMAAwAAgA0JaACdLoB+AADsAD+8Oj3/yC5YXXI1/5sCua5+agAAA==';
  await api(path + '/upload', upload, 201, admin);
  await api(path, round, 409, other);
  await api(path, { ...round, parts: 2 }, 409, admin);
  await api(path, { ...round, hint: 'Д'.repeat(221) }, 400, admin);
  await api(path, round, 201, admin);
  const url = path + '/' + round.id;
  await api(url, null, 403, accessToken);
  assert.equal((await api(url, null, 200, admin)).image, 'data:image/webp;base64,' + upload.data);
  assert.equal((await api(path + '?state=draft', null, 200, admin)).total, 11);
  const edit = {
    gameId: round.gameId,
    note: 'Edited',
    uploadId: null,
    parts: 0,
    published: true,
    revision: 1,
  };
  await hudPatch(url, edit, admin);
  await hudPatch(url, edit, other, 409);
  const visible = await api(path + '?state=published', null, 200, admin);
  assert.equal(visible.total, 11);
  assert.equal(visible.items.find((r) => r.id === round.id).hint, round.hint);
  // Canvas exports from Chromium have a VP8X prefix and an sRGB profile.
  const plain = Buffer.from(upload.data, 'base64');
  const prefixed = Buffer.concat([
    plain.subarray(0, 12),
    Buffer.from('VP8X'),
    Buffer.from([10, 0, 0, 0, 32, 0, 0, 0, 11, 0, 0, 11, 0, 0]),
    Buffer.from('ICCP'),
    Buffer.from([1, 0, 0, 0, 1, 0]),
    plain.subarray(12),
  ]);
  prefixed.writeUInt32LE(prefixed.length - 8, 4);
  const uploadId = randomUUID();
  await api(
    path + '/upload',
    { uploadId, part: 0, data: prefixed.subarray(0, 30).toString('base64') },
    201,
    admin,
  );
  await api(
    path + '/upload',
    { uploadId, part: 1, data: prefixed.subarray(30).toString('base64') },
    201,
    admin,
  );
  await hudPatch(
    url,
    { ...edit, hint: 'Правка подсказки', published: false, revision: 2, uploadId, parts: 2 },
    admin,
  );
  const saved = await api(path + '?state=draft', null, 200, admin);
  assert.equal(saved.items.find((r) => r.id === round.id).hint, 'Правка подсказки');
  assert.equal((await api(url, null, 200, admin)).image, 'data:image/webp;base64,' + upload.data);
  assert.equal(
    (await db.pool.query('SELECT 1 FROM interface_uploads WHERE upload_id=$1', [uploadId]))
      .rowCount,
    0,
  );
});

test('interface game keeps answers private, rejects stale submissions and awards once across retries and replays', async () => {
  const ip = '192.0.2.157';
  const { id, accessToken, request } = await playerForProgress('hud@example.org', ip);
  const player = { browserId: randomUUID() };
  const next = (restart = false) =>
    api('/interface/next', { ...player, restart }, 200, accessToken, ip);
  const answer = (q, gameId, status = 200) =>
    api(
      '/interface/answer',
      { ...player, attemptId: q.attemptId, gameId },
      status,
      accessToken,
      ip,
    );
  const solution = async () =>
    (
      await db.pool.query(
        'SELECT r.id,game_id FROM interface_players p JOIN interface_rounds r ON p.current_id=r.id WHERE p.user_id=$1',
        [id],
      )
    ).rows[0];
  const guest = await api('/interface/next', player, 200, null, ip);
  const q = await next();
  assert.equal(q.state, 'play');
  assert.match(q.image, /^data:image\/webp;base64,/);
  assert.ok(!('credit' in q));
  assert.ok(q.hint.length > 20);
  assert.ok(!('gameId' in q || 'note' in q || 'correctAnswer' in q));
  assert.deepEqual(await next(true), q);
  await answer(guest, 1, 409);
  const first = await solution();
  await db.pool.query('UPDATE interface_rounds SET revision=revision+1 WHERE id=$1', [first.id]);
  await answer(q, first.game_id, 409);
  const fresh = await next();
  assert.notEqual(fresh.attemptId, q.attemptId);
  await answer(fresh, 2147483647, 400);
  const results = await Promise.all([answer(fresh, first.game_id), answer(fresh, first.game_id)]);
  assert.deepEqual(results[0], results[1]);
  assert.equal(results[0].credited, true);
  assert.ok(results[0].credit.source.startsWith('https://commons.wikimedia.org/wiki/File:'));
  const progress = await request();
  assert.equal(progress.xp, 40);
  assert.ok(earned(progress).includes('interface'));
  const seen = new Set([first.id]);
  for (let n = 1; n < 10; n++) {
    const current = await next();
    const solutionRow = await solution();
    assert.ok(!seen.has(solutionRow.id));
    seen.add(solutionRow.id);
    const wrong = n === 1;
    const result = await answer(current, wrong ? first.game_id : null);
    assert.equal(result.outcome, wrong ? 'wrong' : 'skipped');
    assert.equal(result.correctAnswer.id, solutionRow.game_id);
  }
  assert.deepEqual(await next(), { state: 'finished', played: 10, correct: 1 });
  const repeat = await next(true);
  assert.equal(repeat.replay, true);
  const replay = await answer(repeat, (await solution()).game_id);
  assert.equal(replay.credited, false);
  assert.equal((await request()).xp, 40);
  assert.equal(
    (await db.pool.query('SELECT 1 FROM interface_answers WHERE user_id=$1', [id])).rowCount,
    10,
  );
  assert.equal(
    (
      await db.pool.query(
        "SELECT 1 FROM achievement_notifications WHERE user_id=$1 AND achievement_id='interface'",
        [id],
      )
    ).rowCount,
    1,
  );
});

test('unpublishing a screenshot removes it from play immediately, keeps author credit and blocks stale attempts', async () => {
  const admin = await hudAdmin('publication-admin', '192.0.2.158');
  const player = { browserId: randomUUID() };
  const path = '/admin/interface';
  const next = () => api('/interface/next', player, 200, null, '192.0.2.159');
  const current = await next();
  const {
    rows: [row],
  } = await db.pool.query(
    'SELECT id,game_id,note,revision,credit FROM interface_rounds WHERE image=$1',
    [Buffer.from(current.image.split(',')[1], 'base64')],
  );
  const url = path + '/' + row.id;
  const change = {
    gameId: row.game_id,
    note: row.note,
    published: false,
    revision: row.revision,
    uploadId: null,
    parts: 0,
  };
  await hudPatch(url, change, admin);
  const published = await api(path + '?state=published', null, 200, admin);
  assert.ok(!published.items.some((item) => item.id === row.id));
  await api(
    '/interface/answer',
    { ...player, attemptId: current.attemptId, gameId: row.game_id },
    409,
    null,
    '192.0.2.159',
  );
  assert.notEqual((await next()).image, current.image);
  await hudPatch(url, { ...change, published: true, revision: row.revision + 1 }, admin);
  const {
    rows: [restored],
  } = await db.pool.query('SELECT credit,published FROM interface_rounds WHERE id=$1', [row.id]);
  assert.ok(restored.published);
  assert.deepEqual(restored.credit, row.credit);
  assert.equal((await api(url, null, 200, admin)).image, current.image);
});

test('an empty hint falls back to release year and never includes the title', async () => {
  const player = { browserId: randomUUID() };
  const path = '/interface/next';
  const ip = '192.0.2.160';
  const first = await api(path, player, 200, null, ip);
  const {
    rows: [row],
  } = await db.pool.query(
    'SELECT r.id,g.release_year FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id WHERE r.image=$1',
    [Buffer.from(first.image.split(',')[1], 'base64')],
  );
  await db.pool.query("UPDATE interface_rounds SET hint='' WHERE id=$1", [row.id]);
  try {
    const again = await api(path, player, 200, null, ip);
    assert.equal(again.hint, 'Год выхода игры — ' + row.release_year + '.');
    assert.equal(again.attemptId, first.attemptId);
  } finally {
    await db.pool.query('UPDATE interface_rounds SET hint=$2 WHERE id=$1', [row.id, first.hint]);
  }
});

test('only admins can generate a choice and publication requires a separate explicit request', async (t) => {
  const { AiService } = require('../dist/ai/ai.service');
  const admin = await hudAdmin('choice-admin', '192.0.2.165');
  const user = await playerForProgress('choice-player@example.org', '192.0.2.166');
  const path = '/admin/choices/generate';
  const pair = { left: 'Получать зарплату монетами', right: 'Платить за всё песнями' };
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => pair);
  const { topics } = await api('/admin/choices', null, 200, admin);
  assert.equal(topics.length, 12);
  assert.deepEqual(topics.find((t) => t.id === 'games'), { id: 'games', label: 'Видеоигры' });
  assert.equal((await api('/choices/questions', null, 200)).topics, undefined);
  await api(path, {}, 401);
  await api(path, { topic: 'games' }, 403, user.accessToken);
  await api(path, { prompt: 'custom' }, 400, admin);
  for (const topic of ['custom', '', 1, null, ['games']]) {
    await api(path, { topic }, 400, admin, '192.0.2.168');
  }
  await api(path, [], 400, admin, '192.0.2.168');
  assert.equal(ai.mock.callCount(), 0);

  const snapshot = async () =>
    (await db.pool.query('SELECT * FROM choice_questions ORDER BY id')).rows;
  const before = await snapshot();
  const request = (status) => api(path, {}, status, admin, '192.0.2.167');
  const draft = await request(200);
  assert.deepEqual(draft, pair);
  assert.deepEqual(Object.keys(ai.mock.calls[0].arguments[1].input), ['topic']);
  ai.mock.mockImplementationOnce(async () => ({ left: 'Один вариант' }));
  assert.equal((await request(502)).message, 'AI_CHOICE_INVALID');
  const published = before.find((row) => row.status === 'published');
  ai.mock.mockImplementationOnce(async () => ({
    left: published.right_text,
    right: published.left_text,
  }));
  assert.equal((await request(409)).message, 'AI_CHOICE_DUPLICATE');
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await api(path, { topic: 'games' }, 200, admin, '192.0.2.167'), pair);
    assert.deepEqual(ai.mock.calls.at(-1).arguments[1].input, {
      topic: 'видеоигры и странные правила в реальной жизни',
    });
  }
  await request(200);
  await request(429);
  assert.equal(ai.mock.callCount(), 6);
  assert.deepEqual(await snapshot(), before);

  const edited = { ...draft, right: 'Платить за всё частушками' };
  const { id } = await api('/admin/choices', edited, 201, admin);
  const saved = (await catalog()).find((q) => q.id === id);
  assert.deepEqual(saved.options.map((o) => o.text), [edited.left, edited.right]);
  assert.equal(ai.mock.callCount(), 6);
});

test('only admins generate interface hints for a visible catalog game, without changing the round', async (t) => {
  const { AiService } = require('../dist/ai/ai.service');
  const admin = await hudAdmin('hint-admin', '192.0.2.162');
  const user = await playerForProgress('hint-player@example.org', '192.0.2.163');
  const path = '/admin/interface/hints';
  const hints = {
    easy: 'Завод должен пережить волны противников.',
    medium: 'Направляй руду по конвейерам в ядро.',
    hard: 'Графит можно получать в многократном прессе.',
  };
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => hints);
  const snapshot = async () =>
    (
      await db.pool.query(
        `SELECT r.game_id AS id, r.hint, r.revision, g.title, g.title_ru AS "titleRu", g.release_year AS year
       FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id WHERE g.title='Mindustry'`,
      )
    ).rows[0];
  const initial = await snapshot();
  const { id, title, titleRu, year } = initial;
  const input = { gameId: id };
  await api(path, input, 401);
  await api(path, input, 403, user.accessToken);
  await api(path, { ...input, prompt: 'custom' }, 400, admin);
  await api(path, { gameId: 2147483647 }, 400, admin);
  const hidden = await db.pool.query(
    "INSERT INTO game_catalog(title,visible) VALUES('Hidden hint fixture',false) RETURNING id",
  );
  await api(path, { gameId: hidden.rows[0].id }, 400, admin);
  assert.equal(ai.mock.callCount(), 0);

  const request = (status) => api(path, input, status, admin, '192.0.2.164');
  assert.deepEqual(await request(200), hints);
  assert.deepEqual(ai.mock.calls[0].arguments[1].input, { title, titleRu, year });
  ai.mock.mockImplementationOnce(async () => ({ ...hints, hard: 'Ответ — Mindustry' }));
  assert.equal((await request(502)).message, 'AI_HINT_SPOILER');
  ai.mock.mockImplementationOnce(async () => ({ ...hints, hard: 'Ответ — Mindustry' }));
  assert.deepEqual(await api(path + '?partial=1', input, 200, admin, '192.0.2.164'), {
    easy: hints.easy,
    medium: hints.medium,
  });
  for (let i = 0; i < 3; i++) await request(200);
  await request(429);
  assert.equal(ai.mock.callCount(), 6);
  assert.deepEqual(await snapshot(), initial);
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
    assert.equal(copies.filter((i) => ['available', 'returned'].includes(i.state)).length, await stock());
    return copies;
  };
  const middle = view.items.find((i) => i.serial === 47);
  view = await call('inventory/remove', { revision: view.revision, id: middle.id });
  assert.equal(await stock(), 3);
  const removed = await editions();
  assert.equal(removed[45].state, 'owned');
  assert.equal(removed[45].owner.publicId, (await db.pool.query('SELECT public_id FROM users WHERE id=$1', [id])).rows[0].public_id);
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
  assert.deepEqual((await editions()).slice(-5).map((i) => i.state), [
    'burned', 'burned', 'returned', 'burned', 'returned',
  ]);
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
  assert.ok(!/owner|nickname":|publicId|copies/.test(JSON.stringify(await api('/progress/shop', null, 200))));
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
    const order = { order: randomUUID(), price: 15 * count, theme: 'racing', count, opened: before.opened };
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
    assert.ok(retry.received.every(key => paid.items.some(item => item.id === key)));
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
  test('mixed packs can complete ' + theme + ' and award discovery and series XP once', async (t) => {
    const { id, request } = await playerForProgress(theme + '-packs@example.org', ip);
    await db.pool.query(
      `INSERT INTO activity_results(user_id,activity,item,best)
      SELECT $1,'cinema','race'||i,0 FROM generate_series(1,21)i`,
      [id],
    );
    const before = await request();
    const rolls = [0, 55, 82, ...[0,55,82,95,99].flatMap(n => [n,n,n])];
    t.mock.method(require('node:crypto'), 'randomInt', (max) => max === 10 ? index : rolls.shift() ?? 0);
    const single = { order: randomUUID(), price: 15, opened: 0 };
    const route = '/shop/open';
    const first = await request(route, single);
    assert.equal(first.balance, 90);
    assert.deepEqual(await request(route, single), first);
    assert.ok(first.items.every(i => i.theme === theme));
    assert.equal((await request()).xp, before.xp + 15 + 20);
    await request(route, { ...single, theme }, theme === 'racing' ? 409 : 400);
    const batch = { order: randomUUID(), price: 75, count: 5, opened: 1 };
    const result = await request(route, batch);
    assert.equal(result.received.length, 15);
    assert.equal(result.balance, 15);
    assert.equal(result.collected.length, 15);
    assert.ok(result.items.every(i => i.theme === theme));
    assert.equal(result.items.filter(i => i.serial !== null).length, 3);
    assert.deepEqual(await request(route, batch), result);
    await request(route, { ...batch, theme }, theme === 'racing' ? 409 : 400);
    const full = await request();
    assert.equal(full.xp, before.xp + 15 + 20 + 25 + 25 + 75 + 40 + 50 + 100 + 100 + 25);
    for (const [badge, bonus] of [[theme, 20], ['series-' + theme, 100], ['five-packs', 25]]) {
      assert.equal(full.achievements.find(a => a.id === badge && a.unlocked)?.bonus, bonus);
      assert.equal(full.notifications.filter(n => n.id === badge).length, 1);
    }
    const mixed = await request(route, { order: randomUUID(), price: 15, opened: 6 });
    assert.equal(mixed.balance, 0);
    assert.ok(mixed.items.every(i => i.theme === theme));
    assert.equal((await request()).xp, full.xp);
  });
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
  const copies = new Map(view.items.map(i => [[i.theme,i.slot,i.rarity].join(':'),i.id]));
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
  const { id, request, accessToken } = await playerForProgress('craft-safe@example.org', '198.51.100.231');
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
  const ids = (rarity) => original.items.filter((item) => item.rarity === rarity).map((item) => item.id);
  const ingredients = ids('common');
  const body = { ingredients, revision: original.craftRevision };
  const session = await app.get(require('../dist/auth/auth.service').AuthService).session('Bearer ' + accessToken);
  const { inventory } = require('../dist/shop/shop');
  await assert.rejects(db.tx(async (c) => {
    const result = await inventory(c, session, body);
    assert.ok(result.crafted);
    throw new Error('rollback craft');
  }), /rollback craft/);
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

test('ascent checks every jump and credits the first camp once per route, with a single badge', async () => {
  const { dayNumber, jump, route, start } = require('@gora/shared/ascent.mjs');
  const { request, id } = await playerForProgress('climb@example.org', '192.0.2.238');
  function replay(day) {
    const ledge = route(day);
    let at = start;
    const jumps = [];
    for (let i = 1; i <= 10; i++) {
      const choices = Array.from({ length: 85 }, (_, n) => (n + 28) * 100 + 99);
      const pick = choices
        .map((input) => ({ input, to: jump(ledge, at, input).to }))
        .filter((c) => c.to.level === i)
        .sort((a, b) => Math.abs(a.to.x - ledge(i).x) - Math.abs(b.to.x - ledge(i).x))[0];
      jumps.push(pick.input);
      at = pick.to;
    }
    return { day, jumps };
  }
  const run = replay(dayNumber());
  await api('/progress/ascent', run, 401);
  await request('/ascent', { ...run, height: 100 }, 400);
  await request('/ascent', { ...run, jumps: Array(10).fill(7000) }, 400);
  await request('/ascent', { ...run, jumps: Array(10).fill(14100) }, 400);
  await request('/ascent', { ...run, day: run.day + 1 }, 400);
  await request('/ascent', { ...run, day: run.day - 2 }, 400);
  const responses = await Promise.all([request('/ascent', run), request('/ascent', run)]);
  for (const first of responses) {
    assert.equal(first.xp, 25 + 15 + 20);
    assert.deepEqual(earned(first), ['first', 'ascent']);
    assert.equal(first.wallet.earned, 5);
  }
  const twice = await request('/ascent', replay(run.day - 1));
  assert.equal(twice.xp, 85);
  assert.equal(twice.notifications.filter((n) => n.id === 'ascent').length, 1);
  assert.equal((await db.pool.query('SELECT * FROM ascent_summits WHERE user_id=$1', [id])).rowCount, 2);
});

test('trail accounts replay death, bank gold once and persist post-run training independently of XP', async () => {
  const { request, id } = await playerForProgress('expedition@example.org', '192.0.2.239');
  const path = '/expedition';
  const open = () => request(path, { action: 'open' });
  await api('/progress' + path, { action: 'open' }, 401);
  const initial = await open();
  const revision = initial.trail.revision;
  const setSeed = (seed) =>
    db.pool.query(
      "UPDATE ascent_camps SET state=jsonb_set(state,'{seed}',to_jsonb($2::int)) WHERE user_id=$1",
      [id, seed],
    );
  await setSeed(0);
  const death = {
    action: 'finish',
    revision,
    frames: [
      9, 18, 1, 22, 19, 18, 1, 22, 23, 18, 21, 16, 1, 22, 19, 18, 1, 22, 25, 18, 19, 16, 1, 22, 19,
      18, 1, 22, 16, 18, 31, 16, 1, 22, 19, 18, 1, 22, 15, 18, 60, 16, 1, 22, 19, 18, 1, 22, 24, 18,
      19, 16, 1, 22, 19, 18, 1, 22, 18, 18, 26, 16, 1, 22, 19, 18, 1, 22, 7, 18, 34, 16, 1, 22, 19,
      18, 1, 22, 10, 18, 115, 16, 1, 22, 19, 18, 1, 22, 6, 18, 33, 16, 1, 22, 19, 18, 1, 22, 16, 18,
      23, 16, 1, 22, 19, 18, 1, 22, 19, 18, 26, 16, 7, 18, 1, 22, 51, 18, 1, 22, 19, 18, 1, 22, 23,
      18, 23, 16, 1, 22, 19, 18, 1, 22, 16, 18, 23, 16, 1, 22, 19, 18, 1, 22, 18, 18, 25, 16, 1, 22,
      19, 18, 1, 22, 15, 18, 30, 16, 1, 22, 19, 18, 1, 22, 22, 18, 17, 16, 1, 22, 19, 18, 1, 22, 16,
      18, 28, 16, 1, 22, 19, 18, 1, 22, 20, 18, 25, 16, 1, 22, 34, 18,
    ],
  };
  for (const bad of [
    { seed: 1 },
    { bank: 999 },
    { frames: [1, 64] },
    { frames: [36001, 2] },
    { frames: [999, 0] },
    { frames: death.frames.slice(0, -2) },
    { frames: [...death.frames, 1, 0] },
  ])
    await request(path, { ...death, ...bad }, 400);
  await request(path, { action: 'buy', perk: 'heart', revision }, 400);
  const [a, b] = await Promise.all([request(path, death), request(path, death)]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 36);
  assert.equal(a.trail.state.deaths, 1);
  assert.equal(a.xp, 0);
  await request(path, { action: 'buy', perk: 'heart', revision }, 409);
  await request(path, { action: 'buy', perk: 'feather', revision: a.trail.revision }, 400);
  const buy = { action: 'buy', perk: 'heart', revision: a.trail.revision };
  const trained = await Promise.all([request(path, buy), request(path, buy)]);
  for (const p of trained) {
    assert.equal(p.trail.state.bank, 30);
    assert.equal(p.trail.state.perks.heart, 1);
    assert.equal(p.xp, 15);
    assert.deepEqual(earned(p), ['trail-training']);
    assert.equal(p.wallet.earned, 0);
  }
  assert.deepEqual((await open()).trail, trained[0].trail);
  const next = await request(path, { action: 'start', revision: trained[0].trail.revision });
  assert.equal(next.trail.state.hp, 4);
  assert.notEqual(next.trail.state.seed, 0);
  assert.equal(next.trail.state.bank, 30);
  assert.equal(next.trail.state.gold, 0);
  assert.equal(next.trail.state.zone, 0);
  assert.equal(next.trail.state.height, 0);
  assert.equal((await request()).trail, undefined);
});

test('talent dependencies are checked before spending, terminal talent XP cannot be duplicated', async () => {
  const { request, id } = await playerForProgress('talent@example.org', '192.0.2.242');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const { state, revision } = await open();
  Object.assign(state, { phase: 'dead', hp: 0, deaths: 1, bank: 600 });
  await db.pool.query('UPDATE ascent_camps SET state=$2 WHERE user_id=$1', [id, state]);
  const buy = (perk, revision, status = 200) =>
    request(path, { action: 'buy', perk, revision }, status);
  await buy('boots', revision, 400);
  await buy('sun', revision, 400);
  await buy('feather', revision, 400);
  assert.deepEqual(await open(), { state, revision, rulesVersion: 2 });
  const first = await buy('heart', revision);
  await buy('dash', first.trail.revision, 400);
  const second = await buy('boots', first.trail.revision);
  const third = await buy('dash', second.trail.revision);
  assert.equal(third.xp, 15);
  const [a, b] = await Promise.all([
    buy('feather', third.trail.revision),
    buy('feather', third.trail.revision),
  ]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 600 - 6 - 22 - 48 - 89);
  assert.equal(a.xp, 40);
  assert.deepEqual(earned(a), ['trail-training', 'trail-mastery']);
  const purse = await buy('purse', a.trail.revision);
  const sun = await buy('sun', purse.trail.revision);
  assert.equal(sun.xp, 40);
  assert.deepEqual(earned(sun), earned(a));
  assert.equal((await request()).xp, 40);
});

test('crit training requires sword, is permanent, and grants XP only once on concurrent requests', async () => {
  const { request, id } = await playerForProgress('trailcrit@example.org', '192.0.2.244');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const { state, revision } = await open();
  Object.assign(state, { phase: 'dead', hp: 0, deaths: 1, bank: 1000 });
  state.perks = { heart: 1, ram: 1, fury: 1, combo: 1, sword: 0 };
  state.loadout = ['fury', 'ram', 'combo'];
  state.fullBuild = true;
  await db.pool.query('UPDATE ascent_camps SET state=$2 WHERE user_id=$1', [id, state]);
  for (let i = 0; i < 2; i++) {
    const restored = await open();
    assert.equal(restored.state.bank, 1022);
    assert.deepEqual(restored.state.loadout, ['combo']);
    assert.equal(restored.state.perks.impact, 1);
    assert.equal(restored.state.fullBuild, true);
  }
  const buy = (perk, revision, status = 200) =>
    request(path, { action: 'buy', perk, revision }, status);
  await buy('crit', revision, 400);
  const sword = await buy('sword', revision);
  await buy('precision', sword.trail.revision, 400);
  const [a, b] = await Promise.all([
    buy('crit', sword.trail.revision),
    buy('crit', sword.trail.revision),
  ]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 1022 - 12 - 15);
  assert.equal(a.xp, sword.xp + 20);
  assert.ok(earned(a).includes('trail-crit'));
  assert.equal(b.xp, a.xp);
  const second = await buy('crit', a.trail.revision);
  assert.equal(second.xp, a.xp);
  assert.equal(second.notifications.filter(n => n.id === 'trail-crit').length, 1);
  const start = await request(path, { action: 'start', revision: second.trail.revision });
  assert.equal(start.trail.state.perks.crit, 2);
  assert.deepEqual(start.trail.state.loadout, ['combo']);
  assert.equal(start.trail.state.refund, undefined);
  await buy('crit', start.trail.revision, 400);
});

test('trail builds validate owned techniques and award full slots once, including old camps', async () => {
  const { request, id } = await playerForProgress('trailbuild@example.org', '192.0.2.243');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const first = await open();
  const old = { ...first.state, phase: 'dead', hp: 0, deaths: 1, bank: 1000 };
  delete old.loadout;
  delete old.fullBuild;
  old.perks = { heart: 1, sword: 1, boots: 1, purse: 1, sun: 0, dash: 0, feather: 0, reach: 0, blood: 0 };
  await db.pool.query('UPDATE ascent_camps SET state=$2, trained=true WHERE user_id=$1', [id, old]);
  let { revision, state } = await open();
  assert.equal(revision, first.revision);
  assert.deepEqual(state.loadout, []);
  assert.equal(state.perks.sword, 1);
  assert.equal(state.perks.gild, 0);
  const buy = (perk, status = 200) => request(path, { action: 'buy', perk, revision }, status);
  const equip = (loadout, status = 200) => request(path, { action: 'equip', loadout, revision }, status);
  await buy('gild', 400);
  await equip(['magnet'], 400);
  await equip(['heart'], 400);
  await equip(null, 400);
  const magnet = await buy('magnet');
  revision = magnet.trail.revision;
  await equip(['magnet', 'magnet'], 400);
  revision = (await equip([])).trail.revision;
  revision = (await buy('gild')).trail.revision;
  const two = await buy('spark');
  assert.deepEqual(two.trail.state.loadout, ['gild', 'spark']);
  assert.equal(two.xp, 15);
  revision = two.trail.revision;
  const [a, b] = await Promise.all([buy('combo'), buy('combo')]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 1000 - 14 - 40 - 18 - 18);
  assert.equal(a.xp, 45);
  assert.deepEqual(earned(a), ['trail-training', 'trail-build']);
  await equip([], 409);
  revision = a.trail.revision;
  const another = await buy('sweep');
  assert.deepEqual(another.trail.state.loadout, ['gild', 'spark', 'combo']);
  revision = another.trail.revision;
  await equip(['gild', 'spark', 'combo', 'magnet'], 400);
  await request(path, { action: 'start', loadout: ['spark'], revision }, 400);
  await request(path, { action: 'finish', loadout: [], frames: [1, 0], revision }, 400);
  assert.deepEqual(await open(), another.trail);
  const empty = await equip([]);
  revision = empty.trail.revision;
  assert.equal(empty.xp, 45);
  const loadout = ['sweep', 'gild', 'magnet'];
  const [c, d] = await Promise.all([equip(loadout), equip(loadout)]);
  assert.deepEqual(c.trail, d.trail);
  assert.equal(d.xp, 45);
  assert.equal(d.trail.state.bank, another.trail.state.bank);
  assert.equal(d.notifications.filter(n => n.id === 'trail-build').length, 1);
  const start = await request(path, { action: 'start', revision: d.trail.revision });
  revision = start.trail.revision;
  await equip(['combo'], 400);
  assert.deepEqual((await open()).state.loadout, loadout);
  assert.equal(start.xp, 45);
});

const { baseCamp, expedition, prices, restart } = require('@gora/shared/expedition.mjs');
const { play } = require('@gora/shared/test/expedition-pilot.mjs');

test('first guardian is beatable without training, rewards only once, archives survive', async () => {
  const { request, id } = await playerForProgress('summit@example.org', '192.0.2.241');
  const path = '/expedition';
  const { trail } = await request(path, { action: 'open' });
  await db.pool.query(
    "UPDATE ascent_camps SET state=jsonb_set(state,'{seed}','19') WHERE user_id=$1",
    [id],
  );
  const win = {
    action: 'finish',
    revision: trail.revision,
    frames: play(expedition(baseCamp(19))),
  };
  const runs = await Promise.all([request(path, win), request(path, win)]);
  for (const run of runs) {
    assert.equal(run.xp, 60);
    assert.equal(run.trail.state.zone, 1);
    assert.equal(run.trail.state.bank, 0);
    assert.deepEqual(earned(run), ['first', 'eruption']);
    assert.equal(run.wallet.earned, 5);
    assert.ok(!run.achievements.some((a) => a.id === 'ice-pick'));
  }
  await request(path, { action: 'buy', perk: 'heart', revision: runs[0].trail.revision }, 400);
  const { dayNumber } = require('@gora/shared/ascent.mjs');
  await db.pool.query(
    "INSERT INTO ascent_trials(user_id,mode,route_day) VALUES ($1,'lava',$2),($1,'lava',$3),($1,'hook',$2)",
    [id, dayNumber() - 1, dayNumber() - 2],
  );
  const run = await request(path, win);
  assert.equal(run.xp, 60 + 50 + 30 + 25 + 20);
  assert.deepEqual(earned(run), ['first', 'eruption', 'trail-days', 'ice-pick']);
  assert.equal(run.wallet.earned, 20);
  assert.equal(
    (await db.pool.query('SELECT * FROM ascent_trials WHERE user_id=$1', [id])).rowCount,
    4,
  );
});

test('one continuous expedition grants summit XP once and a reset cannot replay old saves or rewards', async () => {
  const { request, id } = await playerForProgress('trailreset@example.org', '192.0.2.246');
  const path = '/expedition';
  const open = () => request(path, { action: 'open' });
  await open();
  const camp = baseCamp(0);
  for (const [k, costs] of Object.entries(prices)) camp.perks[k] = costs.length;
  Object.assign(camp, { bank: 100, deaths: 5, fullBuild: true, loadout: ['combo', 'magnet', 'gild'] });
  await db.pool.query('UPDATE ascent_camps SET state=$2, trained=true WHERE user_id=$1', [
    id,
    restart(camp, 0),
  ]);
  let result = await open();
  let last;
  let before;
  for (let zone = 0; zone < 5; zone++) {
    const { state, revision } = result.trail;
    assert.equal(state.zone, zone);
    assert.equal(state.wins, 0);
    before = result.xp;
    const run = expedition(state);
    last = { action: 'finish', revision, frames: play(run) };
    result = await request(path, last);
    assert.equal(result.trail.state.hp, run.hp);
    assert.equal(earned(result).includes('trail-summit'), zone === 4);
  }
  assert.equal(result.trail.state.wins, 1);
  assert.equal(result.xp, before + 50);
  assert.equal((await request(path, last)).xp, result.xp);
  const reset = { action: 'reset', revision: result.trail.revision };
  await request(path, { action: 'reset' }, 400);
  await request(path, { ...reset, perk: 'heart' }, 400);
  const [a, b] = await Promise.all([request(path, reset), request(path, reset)]);
  assert.deepEqual(a.trail, b.trail);
  assert.notEqual(a.trail.revision, reset.revision);
  assert.notEqual(a.trail.state.seed, camp.seed);
  assert.deepEqual(a.trail.state, { ...baseCamp(a.trail.state.seed), resetId: reset.revision });
  assert.equal(a.xp, result.xp);
  assert.equal(a.wallet.earned, result.wallet.earned);
  assert.deepEqual(earned(a), earned(result));
  assert.equal(a.notifications.filter(n => n.id === 'trail-summit').length, 1);
  await request(path, last, 409);
  await request(path, { ...reset, action: 'start' }, 409);
  const fresh = await request(path, { action: 'start', revision: a.trail.revision });
  assert.equal(fresh.trail.state.resetId, reset.revision);
  assert.equal(fresh.xp, a.xp);
  await request(path, reset, 409);
  assert.deepEqual((await open()).trail, fresh.trail);
  assert.equal((await db.pool.query('SELECT * FROM ascent_trials WHERE user_id=$1', [id])).rowCount, 1);
});

test('035 verifies a populated recovery copy, retains old writes and cascades deletions', async () => {
  const c = await db.pool.connect();
  const sql = (name) =>
    require('node:fs').readFileSync(require.resolve('../migrations/' + name), 'utf8');
  try {
    await c.query('BEGIN');
    await c.query('CREATE SCHEMA ' + schema + '_upgrade');
    await c.query('SET LOCAL search_path TO ' + schema + '_upgrade');
    await c.query('CREATE TABLE users (id uuid PRIMARY KEY)');
    await c.query(sql('034_ascent_modes.sql'));
    const id = randomUUID();
    await c.query('INSERT INTO users VALUES ($1)', [id]);
    await c.query("INSERT INTO ascent_trials VALUES ($1,'lava',12),($1,'hook',13)", [id]);
    await c.query(sql('035_ascent_camps.sql'));
    const all = async (table) => (await c.query('SELECT * FROM ' + table + ' ORDER BY 1,2')).rows;
    assert.deepEqual(await all('ascent_trials_before_035'), await all('ascent_trials'));
    await c.query("INSERT INTO ascent_trials VALUES ($1,'lava',14)", [id]);
    await c.query("INSERT INTO ascent_camps(user_id,state) VALUES($1,'{}')", [id]);
    assert.equal((await all('ascent_trials_before_035')).length, 2);
    await c.query('DELETE FROM users WHERE id=$1', [id]);
    for (const t of ['ascent_trials', 'ascent_trials_before_035', 'ascent_camps']) {
      assert.deepEqual(await all(t), []);
    }
  } finally {
    await c.query('ROLLBACK');
    c.release();
  }
});

test('only admins see bounded metrics, client faults require consent and accept no raw details', async () => {
  const player = await playerForProgress('metrics-member@example.org', '192.0.2.229');
  const admin = await playerForProgress('metrics-staff@example.org', '192.0.2.230');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  await api('/admin/metrics', null, 401);
  await api('/admin/metrics', null, 403, player.accessToken);
  const post = (path, body, cookie = '') =>
    fetch(base + path, {
      method: 'POST',
      headers: {
        origin: 'http://localhost:5173',
        'X-Gora-Client': 'web',
        'content-type': 'application/json',
        cookie,
      },
      body: JSON.stringify(body),
    });
  const fault = { area: 'inventory', kind: 'vue' };
  assert.equal((await post('/analytics/fault', fault)).status, 403);
  const consent = await post('/legal/cookies', { granted: true, version: 1 });
  const cookie = consent.headers.get('set-cookie').split(';')[0];
  assert.equal(
    (await post('/analytics/fault', { ...fault, message: 'ignore me' }, cookie)).status,
    400,
  );
  assert.equal((await post('/analytics/fault', fault, cookie)).status, 204);
  const report = await api('/admin/metrics', null, 200, admin.accessToken);
  assert.equal(report.browser.inventory.vue, 1);
  assert.ok(report.http.samples > 0 && report.http.samples <= 1024);
  assert.ok(report.sql.samples > 0 && report.sql.samples <= 1024);
  assert.ok(!JSON.stringify(report).includes(player.id));
});

test('summaries track a live score, privacy, reset and five consecutive starts, including an out-of-order import', async () => {
  const { id, request } = await playerForProgress('summary-test@example.org', '192.0.2.231');
  await db.pool.query(
    `INSERT INTO legal_receipts(user_id,key,version,granted,options)
    SELECT $1,key,version,true,'{"ranking":true,"profile":true,"stats":true,"badges":true}' FROM legal_current
    WHERE key IN ('terms','publication')`,
    [id],
  );
  const before = await request('/quiz', { mode: 'cinema', answers: [0, 1, 1] });
  const read = async () =>
    (
      await db.pool.query(
        'SELECT xmin::text AS write,xp::float8 AS xp FROM player_summary WHERE user_id=$1',
        [id],
      )
    ).rows[0];
  const snapshot = await read();
  assert.equal(snapshot.xp, before.xp);
  await request();
  assert.deepEqual(await read(), snapshot);
  const total = async () => (await api('/progress/leaderboard', null, 200)).players;
  const count = await total();
  assert.ok(count > 0);
  await db.pool.query(
    "INSERT INTO legal_receipts(user_id,key,version,granted,options) VALUES ($1,'publication',2,false,'{}')",
    [id],
  );
  assert.equal(await total(), count - 1);
  const pilot = (
    await db.pool.query('INSERT INTO reaction_players(user_id) VALUES($1) RETURNING id', [id])
  ).rows[0].id;
  const compare = async () => {
    const row = async (table) =>
      (await db.pool.query('SELECT * FROM ' + table + ' WHERE player_id=$1', [pilot])).rows;
    assert.deepEqual(await row('reaction_summary'), await row('reaction_history_summary'));
  };
  for (const n of [1, 2, 4, 5, 6, 3, 7, 8]) {
    await db.pool.query(
      "INSERT INTO reaction_results VALUES(gen_random_uuid(),$1,$2,'2026-01-01'::timestamptz + interval '1 second' * $3)",
      [pilot, 300 - n, n],
    );
    await compare();
  }
  await db.pool.query('UPDATE reaction_results SET ms=100 WHERE player_id=$1 AND ms<295', [pilot]);
  await compare();
  await db.pool.query('DELETE FROM reaction_results WHERE player_id=$1 AND ms=100', [pilot]);
  await compare();
  await db.pool.query('DELETE FROM users WHERE id=$1', [id]);
  assert.equal(await read(), undefined);
  await compare();
});

test('a pinned pre-update slope finishes once, a client cannot select older rules', async () => {
  const { rulesVersion, replay } = require('@gora/shared/expedition.mjs');
  const { request, id } = await playerForProgress('rules@example.org', '192.0.2.232');
  const { trail } = await request('/expedition', { action: 'open' });
  assert.equal(trail.rulesVersion, rulesVersion);
  let state, frames;
  for (let seed = 0; seed < 100; seed++) {
    state = baseCamp(seed);
    frames = play(expedition(state, 1));
    if (!replay(state, frames)) break;
  }
  assert.ok(replay(state, frames, 1));
  assert.equal(replay(state, frames), null);
  const finish = { action: 'finish', revision: trail.revision, frames, rulesVersion: 1 };
  assert.equal((await request('/expedition', finish, 409)).message, 'RULES_CHANGED');
  await db.pool.query('UPDATE ascent_camps SET state=$2,rules_version=1 WHERE user_id=$1', [
    id,
    state,
  ]);
  const result = await request('/expedition', finish);
  assert.deepEqual(result.trail.state, replay(state, frames, 1));
  assert.equal(result.trail.rulesVersion, rulesVersion);
  assert.deepEqual((await request('/expedition', finish)).trail, result.trail);
  await db.pool.query('UPDATE ascent_camps SET state=$2,rules_version=NULL WHERE user_id=$1', [
    id,
    state,
  ]);
  const fallback = await request('/expedition', {
    action: 'finish',
    revision: result.trail.revision,
    frames,
  });
  assert.deepEqual(fallback.trail.state, result.trail.state);
});

test('036 preserves existing users, camps and historical starts and accepts old writers', async () => {
  const c = await db.pool.connect();
  const sql = (name) =>
    require('node:fs').readFileSync(require.resolve('../migrations/' + name), 'utf8');
  try {
    await c.query('BEGIN');
    await c.query('CREATE SCHEMA ' + schema + '_upgrade36');
    await c.query('SET LOCAL search_path TO ' + schema + '_upgrade36');
    await c.query('CREATE TABLE users (id uuid PRIMARY KEY)');
    for (const file of ['005_reaction.sql', '034_ascent_modes.sql', '035_ascent_camps.sql'])
      await c.query(sql(file));
    const id = randomUUID();
    await c.query('INSERT INTO users VALUES ($1)', [id]);
    await c.query('INSERT INTO ascent_camps(user_id,state) VALUES($1,$2)', [id, baseCamp(77)]);
    await c.query('INSERT INTO reaction_players(user_id) VALUES($1)', [id]);
    await c.query(`INSERT INTO reaction_results SELECT gen_random_uuid(),1,ms,now()+ms*interval '1 second'
       FROM generate_series(200,204) ms`);
    const data = async () =>
      (await c.query('SELECT user_id,state,revision FROM ascent_camps')).rows;
    const original = await data();
    await c.query(sql('036_leaderboards.sql'));
    assert.deepEqual(await data(), original);
    assert.equal(
      (await c.query('SELECT five_total FROM reaction_summary')).rows[0].five_total,
      1010,
    );
    await c.query(
      "INSERT INTO reaction_results VALUES(gen_random_uuid(),1,190,now()+interval '1 hour')",
    );
    const saved = (await c.query('SELECT * FROM reaction_summary')).rows;
    assert.equal(saved[0].five_total, 1000);
    assert.deepEqual(saved, (await c.query('SELECT * FROM reaction_history_summary')).rows);
    await c.query('DELETE FROM users WHERE id=$1', [id]);
    assert.equal((await c.query('SELECT * FROM reaction_summary')).rowCount, 0);
  } finally {
    await c.query('ROLLBACK');
    c.release();
  }
});

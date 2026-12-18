const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { createApp } = require('../dist/app');
const { Db } = require('../dist/db');
const { Mailer } = require('../dist/mail');
const { migrate } = require('../dist/migrate');
const { hashPassword } = require('../dist/security');

const schema = 'test_' + randomBytes(10).toString('hex');
const password = 'first test passphrase',
  newPassword = 'second test passphrase';
const email = 'user@example.org';
let db, app, base;
const messages = [];
before(async () => {
  assert.match(
    process.env.TEST_PGDATABASE || '',
    /_test$/,
    'Set TEST_PGDATABASE to a local database ending in _test',
  );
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
async function api(url, body, expected, token, ip = '192.0.2.21') {
  const res = await fetch(base + url, {
    method: body === null ? 'GET' : url.endsWith('/role') ? 'PATCH' : 'POST',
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
  await api('/auth/register', { email: email.toUpperCase(), password }, 202);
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
  await api('/auth/register', { email, password: newPassword }, 202);
  assert.equal(messages.length, 1);
  const { accessToken, user } = await login(email, password);
  assert.equal(user.role, 'user');
  assert.equal(user.password_hash, undefined);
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
    const res = await fetch(base + '/auth/' + path);
    assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
    assert.match(await res.text(), /account.js/);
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
    assert.equal(link.hash, '#/' + route + '?token=' + token);
  }
});

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, randomUUID } = require('node:crypto');
const { createApp } = require('../dist/app');
const { Db } = require('../dist/database/db');
const { applicationSchemas } = require('../dist/database/schemas');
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
    GORA_TEST_SCHEMA: schema,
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
    await db.pool.query(
      'DROP SCHEMA IF EXISTS ' + applicationSchemas(schema).join(',') + ' CASCADE',
    );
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

module.exports = {
  test,
  assert,
  randomBytes,
  randomUUID,
  createApp,
  Db,
  Mailer,
  migrate,
  hashPassword,
  schema,
  password,
  newPassword,
  email,
  messages,
  publicFixture,
  api,
  login,
  questionApi,
  catalog,
  dashboard,
  questionLogin,
  playerForProgress,
  earned,
  socketUrl,
  openNotifications,
  socketEvent,
  subscribe,
  hudAdmin,
  hudPatch,
  active: () => ({ db, app, base }),
};

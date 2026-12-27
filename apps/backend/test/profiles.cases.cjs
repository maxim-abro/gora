const {
  test,
  assert,
  hashPassword,
  password,
  email,
  messages,
  publicFixture,
  api,
  login,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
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

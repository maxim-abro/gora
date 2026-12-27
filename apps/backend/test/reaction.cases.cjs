const {
  test,
  assert,
  randomUUID,
  hashPassword,
  password,
  email,
  publicFixture,
  api,
  login,
  active,
} = require('./fixture.cjs');
let db, app, base;
require('node:test').beforeEach(() => {
  ({ db, app, base } = active());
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

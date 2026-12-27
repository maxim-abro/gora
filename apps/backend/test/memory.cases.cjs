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
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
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

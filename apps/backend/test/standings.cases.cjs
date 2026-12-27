const {
  test,
  assert,
  randomBytes,
  randomUUID,
  api,
  playerForProgress,
  earned,
  socketEvent,
  subscribe,
  active,
} = require('./fixture.cjs');
let db, app;
require('node:test').beforeEach(() => {
  ({ db, app } = active());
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

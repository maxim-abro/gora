const {
  test,
  assert,
  randomUUID,
  api,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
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

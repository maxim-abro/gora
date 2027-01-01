const {
  test,
  assert,
  randomUUID,
  password,
  email,
  publicFixture,
  api,
  login,
  catalog,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db, app;
require('node:test').beforeEach(() => {
  ({ db, app } = active());
});

test('first release acknowledgement grants one badge and 10 XP even across concurrent tabs', async () => {
  const path = '/first-release';
  const first = { version: '0.1.1' };
  const ip = '192.0.2.228';
  await api('/progress' + path, first, 401, null, ip);
  const player = await playerForProgress('history-reader@example.org', ip);
  const before = await player.request();
  assert.ok(!earned(before).includes('origins'));
  await player.request(path, { version: '0.55.0' }, 400);
  await player.request(path, { ...first, xp: 999 }, 400);
  const results = await Promise.all([player.request(path, first), player.request(path, first)]);
  for (const result of [...results, await player.request(path, first), await player.request()]) {
    assert.equal(result.xp, before.xp + 10);
    assert.ok(earned(result).includes('origins'));
  }
  const notices = await db.pool.query(
    "SELECT 1 FROM achievement_notifications WHERE user_id=$1 AND achievement_id='origins'",
    [player.id],
  );
  assert.equal(notices.rowCount, 1);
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
  await api('/progress/hero', hero, 401);
  await api('/progress/hero/guest', { ...hero, goal: [0, 0, 0] }, 400);
  await api('/progress/hero/guest', { ...hero, mix: [0, -1, 0] }, 400);
  await api('/progress/hero/guest', { ...hero, hero: 'unknown' }, 400);
  const guest = await api('/progress/hero/guest', hero, 200);
  assert.deepEqual(Object.keys(guest).sort(), ['accuracy', 'original']);
  assert.equal(guest.accuracy, 57.3);
  assert.match(guest.original, /^[a-f0-9]{20}\.webp$/);
  assert.deepEqual(await request('/hero/guest', hero), guest);
  assert.equal((await request()).xp, history.xp);
  const one = await request('/hero', hero);
  assert.deepEqual(one.heroResult, guest);
  assert.equal(one.xp, history.xp + 10);
  assert.deepEqual(await request('/hero', hero), one);
  const perfect = await request('/hero', { ...hero, mix: [27, 86, 214] });
  assert.equal(perfect.xp, one.xp + 25);
  assert.equal(perfect.heroResult.accuracy, 100);
  assert.deepEqual((await request('/hero', hero)).heroResult, guest);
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

const {
  test,
  assert,
  randomUUID,
  api,
  catalog,
  playerForProgress,
  earned,
  hudAdmin,
  hudPatch,
  active,
} = require('./fixture.cjs');
let db, app;
require('node:test').beforeEach(() => {
  ({ db, app } = active());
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
  assert.equal(q.hintUsed, false);
  assert.ok(!('hint' in q));
  const hint = (attemptId, status) =>
    api('/interface/hint', { ...player, attemptId }, status, accessToken, ip);
  await hint(guest.attemptId, 409);
  assert.ok(!('gameId' in q || 'note' in q || 'correctAnswer' in q));
  assert.deepEqual(await next(true), q);
  await answer(guest, 1, 409);
  const first = await solution();
  await db.pool.query('UPDATE interface_rounds SET revision=revision+1 WHERE id=$1', [first.id]);
  await answer(q, first.game_id, 409);
  await hint(q.attemptId, 409);
  const fresh = await next();
  assert.notEqual(fresh.attemptId, q.attemptId);
  await answer(fresh, 2147483647, 400);
  const results = await Promise.all([answer(fresh, first.game_id), answer(fresh, first.game_id)]);
  assert.deepEqual(results[0], results[1]);
  assert.equal(results[0].credited, true);
  assert.equal(results[0].answerXp, 10);
  await hint(fresh.attemptId, 409);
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
    if (n === 1 || n === 2) await hint(current.attemptId, 200);
    const result = await answer(current, wrong ? first.game_id : null);
    assert.equal(result.answerXp, 0);
    assert.equal(result.outcome, wrong ? 'wrong' : 'skipped');
    assert.equal(result.correctAnswer.id, solutionRow.game_id);
  }
  assert.deepEqual(await next(), { state: 'finished', played: 10, correct: 1 });
  const repeat = await next(true);
  assert.equal(repeat.replay, true);
  await hint(repeat.attemptId, 200);
  const replay = await answer(repeat, (await solution()).game_id);
  assert.equal(replay.credited, false);
  assert.equal(replay.answerXp, 0);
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

test('opening a hint persists for the active attempt and pays five XP exactly once', async () => {
  const ip = '192.0.2.236';
  const { id, accessToken, request } = await playerForProgress('hint-xp@example.org', ip);
  const browserId = randomUUID();
  const next = () => api('/interface/next', { browserId }, 200, accessToken, ip);
  const current = await next();
  const { attemptId } = current;
  const solution = async () =>
    (
      await db.pool.query(
        'SELECT r.game_id FROM interface_players p JOIN interface_rounds r ON r.id=p.current_id WHERE p.user_id=$1',
        [id],
      )
    ).rows[0].game_id;
  const hint = () => api('/interface/hint', { browserId, attemptId }, 200, accessToken, ip);
  const answer = (data, status = 200) =>
    api('/interface/answer', { browserId, ...data }, status, accessToken, ip);
  const [one, two] = await Promise.all([hint(), hint()]);
  assert.deepEqual(one, two);
  assert.ok(one.hint.length > 20);
  assert.deepEqual(await next(), { ...current, hintUsed: true });
  const data = { attemptId, gameId: await solution() };
  await answer({ ...data, hintUsed: false }, 400);
  const [first, retry] = await Promise.all([answer(data), answer(data)]);
  assert.deepEqual(first, retry);
  assert.equal(first.answerXp, 5);
  assert.equal(first.correct, 1);
  const earnedFirst = await request();
  assert.equal(earnedFirst.xp, 35);
  assert.equal(earnedFirst.wallet.earned, 1);
  assert.ok(earned(earnedFirst).includes('interface'));
  const second = await next();
  assert.equal(second.hintUsed, false);
  const solo = await answer({ attemptId: second.attemptId, gameId: await solution() });
  assert.equal(solo.answerXp, 10);
  assert.equal(solo.correct, 2);
  const after = await request();
  assert.equal(after.xp, 45);
  assert.equal(after.wallet.earned, 3);
  assert.equal(after.notifications.filter((n) => n.id === 'interface').length, 1);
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
    'SELECT r.id,r.hint,g.release_year FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id WHERE r.image=$1',
    [Buffer.from(first.image.split(',')[1], 'base64')],
  );
  await db.pool.query("UPDATE interface_rounds SET hint='' WHERE id=$1", [row.id]);
  try {
    const hint = await api(
      '/interface/hint',
      { ...player, attemptId: first.attemptId },
      200,
      null,
      ip,
    );
    const again = await api(path, player, 200, null, ip);
    assert.equal(hint.hint, 'Год выхода игры — ' + row.release_year + '.');
    assert.equal(again.hintUsed, true);
    assert.equal(again.attemptId, first.attemptId);
  } finally {
    await db.pool.query('UPDATE interface_rounds SET hint=$2 WHERE id=$1', [row.id, row.hint]);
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
  assert.deepEqual(
    topics.find((t) => t.id === 'games'),
    { id: 'games', label: 'Видеоигры' },
  );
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
  assert.deepEqual(
    saved.options.map((o) => o.text),
    [edited.left, edited.right],
  );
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

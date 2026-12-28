const {
  test,
  assert,
  randomUUID,
  api,
  active,
  hudAdmin,
  playerForProgress,
  hudPatch,
  socketEvent,
  socketUrl,
} = require('./fixture.cjs');
const { AiService } = require('../dist/ai/ai.service');
const { AiWorker } = require('../dist/ai/worker');
const { setTimeout: delay } = require('node:timers/promises');
const { GatewayTimeoutException } = require('@nestjs/common');
const path = '/admin/ai/jobs';
const pair = { left: 'Слушать шёпот кактусов', right: 'Понимать язык старых чайников' };
const choice = () => ({ kind: 'choice', input: { topic: 'games' }, requestId: randomUUID() });
async function waitFor(token, id, status) {
  for (let n = 0; n < 100; n++) {
    const job = await api(path + '/' + id, null, 200, token, '192.0.2.240');
    if (job.status === status) return job;
    await delay(30);
  }
  assert.fail('Job did not reach ' + status);
}
test('AI jobs isolate administrators, wake the admin socket and apply an edited pair once', async (t) => {
  const { app, db } = active();
  const ip = '192.0.2.201';
  const admin = await hudAdmin('ai-jobs', ip);
  const other = await hudAdmin('ai-other', '192.0.2.202');
  const player = await playerForProgress('ai-member@example.org', '192.0.2.203');
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => pair);
  const input = choice();
  await api(path, input, 401);
  await api(path, input, 403, player.accessToken);
  await api(path, { ...input, input: { prompt: 'anything' } }, 400, admin, ip);
  await api(path, { ...input, kind: 'constructor' }, 400, admin, ip);
  assert.equal(ai.mock.callCount(), 0);
  const ws = new (require('ws'))(socketUrl(), 'gora-analytics', {
    origin: 'http://localhost:5173',
    headers: { cookie: 'gora-dev=' + admin },
  });
  t.after(() => ws.terminate());
  assert.equal((await socketEvent(ws, 'message'))[0].toString(), 'ready');
  const event = socketEvent(ws, 'message');
  const [{ id }, second] = await Promise.all([
    api(path, input, 202, admin, ip),
    api(path, input, 202, admin, ip),
  ]);
  assert.equal(id, second.id);
  assert.equal((await event)[0].toString(), 'ai');
  await api(path, { ...input, input: {} }, 409, admin, ip);
  const ready = await waitFor(admin, id, 'succeeded');
  assert.equal(ready.label, 'Видеоигры');
  assert.deepEqual(ready.result, pair);
  assert.equal(ai.mock.callCount(), 1);
  assert.equal(ai.mock.calls[0].arguments[2], 120000);
  await api(path + '/' + id, null, 404, other);
  assert.equal((await api(path, null, 200, other)).total, 0);
  assert.equal((await api('/admin/ai/events', null, 200, admin)).unread, 1);
  await api('/admin/ai/events/read', { ids: [id] }, 200, other);
  assert.equal((await api('/admin/ai/events', null, 200, admin)).unread, 1);
  const list = await api(path + '?kind=choice&status=succeeded', null, 200, admin);
  assert.equal(list.items[0].id, id);
  assert.equal(list.items[0].result, undefined);
  await api('/admin/ai/events/read', { ids: [id] }, 200, admin);
  assert.equal((await api('/admin/ai/events', null, 200, admin)).unread, 0);
  const edited = { ...pair, generationId: id, right: 'Понимать язык самоваров' };
  await api('/admin/choices', edited, 404, other);
  const {
    rows: [q],
  } = await db.pool.query(
    "SELECT left_text AS left,right_text AS right FROM choice_questions WHERE status='published' LIMIT 1",
  );
  await api('/admin/choices', { ...q, generationId: id }, 409, admin);
  assert.equal((await api(path + '/' + id, null, 200, admin)).status, 'succeeded');
  const result = await Promise.allSettled([
    api('/admin/choices', edited, 201, admin),
    api('/admin/choices', { ...edited, right: pair.right }, 201, admin),
  ]);
  const saved = result.find((r) => r.status === 'fulfilled');
  assert.ok(saved);
  assert.match(
    result.find((r) => r.status === 'rejected').reason.message,
    /409.*AI_ALREADY_APPLIED/,
  );
  const applied = await waitFor(admin, id, 'applied');
  assert.equal(applied.entityId, saved.value.id);
  assert.equal(
    (await db.pool.query('SELECT FROM choice_questions WHERE left_text=$1', [pair.left])).rowCount,
    1,
  );
  await db.pool.query('DELETE FROM choice_questions WHERE id=$1', [applied.entityId]);
});

test('AI jobs queue survives stalled calls, enforces capacity, allows cancel and explicit retry', async (t) => {
  const { app, db } = active();
  const ip = '192.0.2.204',
    admin = await hudAdmin('ai-queue', ip);
  const gate = Promise.withResolvers();
  t.after(() => gate.resolve(pair));
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => pair);
  ai.mock.mockImplementationOnce(() => gate.promise);
  const add = () => api(path, choice(), 202, admin, ip);
  const { id } = await add();
  await waitFor(admin, id, 'running');
  await api(path + '/' + id + '/cancel', {}, 409, admin, ip);
  const backlog = await Promise.all([add(), add(), add(), add()]);
  assert.equal((await api(path, choice(), 429, admin, ip)).message, 'AI_QUEUE_FULL');
  await api(path + '/' + backlog[0].id + '/cancel', {}, 200, admin, ip);
  assert.equal(ai.mock.callCount(), 1);
  ai.mock.mockImplementationOnce(async () => {
    throw new GatewayTimeoutException('AI_TIMEOUT');
  });
  gate.resolve(pair);
  await waitFor(admin, backlog[3].id, 'succeeded');
  await waitFor(admin, backlog[0].id, 'cancelled');
  assert.equal(ai.mock.callCount(), 4);
  const failure = await waitFor(admin, backlog[1].id, 'failed');
  assert.equal(failure.errorCode, 'AI_TIMEOUT');
  const retry = await api(
    path + '/' + failure.id + '/retry',
    { requestId: randomUUID() },
    202,
    admin,
    ip,
  );
  await waitFor(admin, retry.id, 'succeeded');
  assert.equal(ai.mock.callCount(), 5);
  const {
    rows: [interrupted],
  } = await db.pool.query(
    `INSERT INTO ai_jobs(owner_id,request_id,kind,input,original_input,label,status,lease_until)
    SELECT owner_id,gen_random_uuid(),kind,input,input,label,'running',now()-interval '5 seconds' FROM ai_jobs WHERE id=$1 RETURNING id`,
    [id],
  );
  app.get(AiWorker).wake();
  assert.equal((await waitFor(admin, interrupted.id, 'failed')).errorCode, 'AI_INTERRUPTED');
  assert.equal(ai.mock.callCount(), 5);
});

test('AI jobs offer only valid hints, respect round revision and keep manual editing separate', async (t) => {
  const { app, db } = active();
  const ip = '192.0.2.205',
    admin = await hudAdmin('ai-hints', ip);
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => ({
    easy: 'Строй фабрики и конвейеры.',
    medium: 'Это Mindustry',
  }));
  const {
    rows: [r],
  } = await db.pool.query(
    "SELECT r.id FROM interface_rounds r JOIN game_catalog g ON g.id=r.game_id WHERE g.title='Mindustry' LIMIT 1",
  );
  const url = '/admin/interface/' + r.id;
  const round = await api(url + '/details', null, 200, admin);
  const input = { gameId: round.game.id, roundId: r.id, revision: round.revision };
  const add = (input, status) =>
    api(path, { requestId: randomUUID(), input, kind: 'interfaceHints' }, status, admin, ip);
  await add({ ...input, roundId: undefined }, 400);
  const { id } = await add(input, 202);
  const job = await waitFor(admin, id, 'succeeded');
  assert.deepEqual(job.result.hints, { easy: 'Строй фабрики и конвейеры.' });
  assert.equal(ai.mock.callCount(), 1);
  assert.equal((await api(url + '/details', null, 200, admin)).hint, round.hint);
  await api('/admin/choices', { ...pair, generationId: id }, 409, admin);
  const body = {
    gameId: input.gameId,
    revision: round.revision,
    published: round.published,
    note: round.note,
    parts: 0,
    uploadId: null,
  };
  await hudPatch(url, { ...body, gameId: 2147483647, hint: 'Текст', generationId: id }, admin, 409);
  await hudPatch(url, body, admin);
  await hudPatch(url, { ...body, hint: job.result.hints.easy, generationId: id }, admin, 409);
  await waitFor(admin, id, 'succeeded');
  await hudPatch(
    url,
    { ...body, revision: body.revision + 1, hint: job.result.hints.easy, generationId: id },
    admin,
  );
  await waitFor(admin, id, 'applied');
  await db.pool.query('UPDATE interface_rounds SET revision=$2,hint=$3 WHERE id=$1', [
    r.id,
    round.revision,
    round.hint,
  ]);
});

test('AI jobs enqueue five distinct random topics atomically, reuse the request key and retry one failure', async (t) => {
  const { app } = active();
  const ip = '192.0.2.208';
  const admin = await hudAdmin('batch-random', ip);
  const gate = Promise.withResolvers();
  t.after(() => gate.resolve(pair));
  let calls = 0;
  const topics = new Set();
  t.mock.method(app.get(AiService), 'generateJson', async (_, task) => {
    topics.add(task.input.topic);
    calls++;
    if (calls === 1) return gate.promise;
    if (calls === 2) throw new GatewayTimeoutException('AI_TIMEOUT');
    return { ...pair, right: pair.right + ' ' + calls };
  });
  const batch = { ...choice(), input: { count: 5 } };
  const add = () => api(path, batch, 202, admin, ip);
  const [first, duplicate] = await Promise.all([add(), add()]);
  assert.equal(first.id, duplicate.id);
  await waitFor(admin, first.id, 'running');
  const history = () => api(path + '?kind=choice', null, 200, admin, ip);
  const list = await history();
  assert.equal(list.total, 5);
  assert.equal(list.items.at(-1).id, first.id);
  assert.equal(list.items.filter((item) => item.status === 'queued').length, 4);
  assert.equal(calls, 1);
  await api(path, { ...batch, input: { count: 2 } }, 409, admin, ip);
  gate.resolve(pair);
  await waitFor(admin, list.items[0].id, 'succeeded');
  const done = await history();
  assert.equal(done.items.filter((item) => item.status === 'succeeded').length, 4);
  assert.equal(topics.size, 5);
  assert.equal(calls, 5);
  const failed = done.items.find((item) => item.status === 'failed');
  const retry = await api(
    path + '/' + failed.id + '/retry',
    { requestId: randomUUID() },
    202,
    admin,
    ip,
  );
  await waitFor(admin, retry.id, 'succeeded');
  assert.equal((await add()).id, first.id);
  assert.equal((await history()).total, 6);
  assert.equal(topics.size, 5);
  assert.equal(calls, 6);
});

test('AI jobs reject invalid counts and never enqueue a partial batch when slots are taken', async (t) => {
  const { app } = active();
  const ip = '192.0.2.209';
  const admin = await hudAdmin('batch-topic', ip);
  const gate = Promise.withResolvers();
  t.after(() => gate.resolve(pair));
  const ai = t.mock.method(app.get(AiService), 'generateJson', async () => gate.promise);
  const request = (count, expected = 202, addr = ip) =>
    api(path, { ...choice(), input: { topic: 'games', count } }, expected, admin, addr);
  for (const count of [0, 6, null, 1.5, '5', true]) await request(count, 400, '192.0.2.210');
  await api(
    path,
    { ...choice(), kind: 'interfaceHints', input: { gameId: 1, count: 2 } },
    400,
    admin,
    ip,
  );
  assert.equal(ai.mock.callCount(), 0);
  const { id } = await request(3);
  await waitFor(admin, id, 'running');
  assert.equal((await request(3, 429)).message, 'AI_QUEUE_FULL');
  assert.equal((await api(path, null, 200, admin, ip)).total, 3);
  await request(2);
  const { items } = await api(path, null, 200, admin, ip);
  assert.equal(items.length, 5);
  assert.ok(items.every((job) => job.label.startsWith('Видеоигры · ')));
  gate.resolve(pair);
  await waitFor(admin, items[0].id, 'succeeded');
  assert.equal(ai.mock.callCount(), 5);
  for (const call of ai.mock.calls)
    assert.deepEqual(call.arguments[1].input, ai.mock.calls[0].arguments[1].input);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AiService } = require('../dist/ai.service');
const { hintTask, parseHints } = require('../dist/interface-hints');

const model = 'GigaChat/GigaChat-4-708B-A41';
const game = {
  title: 'World of Warcraft',
  titleRu: 'Мир военного ремесла',
  year: 2004,
  aliases: ['WoW'],
};
const hints = {
  easy: 'Орда и Альянс делят Азерот.',
  medium: 'Из столицы орков можно отправиться на дирижабле.',
  hard: 'Осколки Вал’анира собирают в Ульдуаре.',
};
const payload = (value) =>
  Response.json({
    choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(value) } }],
  });

function service(t) {
  const saved = { ...process.env };
  t.after(() => {
    process.env = saved;
  });
  delete process.env.CLOUDRU_API_KEY_FILE;
  process.env.CLOUDRU_API_KEY = 'test-secret';
  process.env.CLOUDRU_MODEL = model;
  const ai = new AiService();
  return () => ai.generateJson('admin', hintTask(game));
}

test('one bounded, structured Cloud.ru request with catalog metadata only', async (t) => {
  const run = service(t);
  const mock = t.mock.method(globalThis, 'fetch', async () => payload(hints));
  assert.deepEqual(parseHints(await run(), game), hints);
  assert.equal(mock.mock.callCount(), 1);
  const [url, options] = mock.mock.calls[0].arguments;
  assert.equal(url, 'https://foundation-models.api.cloud.ru/v1/chat/completions');
  assert.equal(options.method, 'POST');
  assert.equal(options.redirect, 'error');
  assert.equal(options.headers.Authorization, 'Bearer test-secret');
  assert.ok(options.signal instanceof AbortSignal);
  const body = JSON.parse(options.body);
  assert.equal(body.model, model);
  assert.ok(body.max_tokens > 0 && body.max_tokens <= 500);
  assert.deepEqual(body.response_format.json_schema.schema.required, Object.keys(hints));
  assert.deepEqual(JSON.parse(body.messages[1].content), {
    title: game.title,
    titleRu: game.titleRu,
    year: game.year,
  });
});

test('missing configuration, denied access, timeouts and malformed responses are safe to retry', async (t) => {
  const run = service(t);
  const mock = t.mock.method(globalThis, 'fetch', async () => payload(hints));
  delete process.env.CLOUDRU_API_KEY;
  await assert.rejects(run, { message: 'AI_NOT_CONFIGURED' });
  assert.equal(mock.mock.callCount(), 0);
  process.env.CLOUDRU_API_KEY = 'test-secret';
  for (const [status, message] of [
    [401, 'AI_ACCESS'],
    [403, 'AI_ACCESS'],
    [429, 'AI_LIMIT'],
    [500, 'AI_UNAVAILABLE'],
    [200, 'AI_INVALID_RESPONSE'],
  ]) {
    mock.mock.mockImplementationOnce(
      async () => new Response('untrusted failure: test-secret', { status }),
    );
    await assert.rejects(run, (e) => {
      assert.equal(e.message, message);
      assert.doesNotMatch(JSON.stringify(e.getResponse()), /test-secret/);
      return true;
    });
  }
  mock.mock.mockImplementationOnce(async () => Response.json({ choices: [] }));
  await assert.rejects(run, { message: 'AI_INVALID_RESPONSE' });
  const timer = t.mock.method(AbortSignal, 'timeout', () => AbortSignal.abort());
  mock.mock.mockImplementationOnce(async (_, { signal }) => signal.throwIfAborted());
  await assert.rejects(run, { message: 'AI_TIMEOUT' });
  timer.mock.restore();
  assert.deepEqual(await run(), hints);
});

test('duplicate generation while an admin request is in flight never reaches the provider', async (t) => {
  const run = service(t);
  const pending = Promise.withResolvers();
  const mock = t.mock.method(globalThis, 'fetch', () => pending.promise);
  const first = run();
  await assert.rejects(run, { message: 'AI_BUSY' });
  assert.equal(mock.mock.callCount(), 1);
  pending.resolve(payload(hints));
  assert.deepEqual(await first, hints);
});

test('hint validation filters spoilers, duplicate or invalid options and extra metadata', () => {
  for (const easy of [
    null,
    8,
    '',
    '  ',
    'я'.repeat(221),
    'English only',
    'Игра WoW!',
    'Мир военного ремесла',
    'Вот World-of-Warcraft',
    hints.medium.toUpperCase(),
    '<b>Ответ</b>',
  ]) {
    assert.throws(() => parseHints({ ...hints, easy }, game), { message: 'AI_INVALID_RESPONSE' });
  }
  assert.throws(() => parseHints({ easy: hints.easy }, game), { message: 'AI_INVALID_RESPONSE' });
  assert.deepEqual(
    parseHints({ ...hints, extra: true, hard: '  ' + hints.hard + '\n' }, game),
    hints,
  );
});

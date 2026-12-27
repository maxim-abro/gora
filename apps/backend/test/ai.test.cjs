const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AiService } = require('../dist/ai/ai.service');
const { hintTask, parseHints } = require('../dist/games/interface/interface-hints');
const { choiceTask, choiceTopics, parseChoice } = require('../dist/games/choices/choice-generation');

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

test('choice topics resolve to fixed prompts, with a fresh random draw when omitted', (t) => {
  const ids = choiceTopics.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes('random'));
  const prompts = ids.map((id) => choiceTask(id).input.topic);
  assert.equal(new Set(prompts).size, ids.length);
  const draw = t.mock.method(Math, 'random', () => 0);
  assert.equal(choiceTask('work').input.topic, 'офис, дедлайны и созвоны');
  assert.equal(draw.mock.callCount(), 0);
  assert.equal(choiceTask().input.topic, prompts[0]);
  draw.mock.mockImplementationOnce(() => 0.99999);
  assert.equal(choiceTask().input.topic, prompts.at(-1));
  assert.equal(draw.mock.callCount(), 2);
  assert.throws(() => choiceTask('custom prompt'), { message: 'INVALID_CHOICE_TOPIC' });
});

test('a generated choice contains only two distinct, editable options', () => {
  const task = choiceTask();
  assert.deepEqual(Object.keys(task.input), ['topic']);
  assert.ok(task.input.topic);
  assert.deepEqual(task.schema.required, ['left', 'right']);
  assert.equal(task.schema.additionalProperties, false);
  const left = 'Жить с гусём',
    right = 'Работать с енотом';
  assert.deepEqual(parseChoice({ left: '  Жить  с\nгусём ', right, status: 'published' }), {
    left,
    right,
  });
  assert.equal(parseChoice({ left: 'я'.repeat(120), right }).left.length, 120);
  for (const value of [
    null,
    [],
    {},
    { left },
    { left, right: 12 },
    { left, right: '   ' },
    { left, right: 'ЖИТЬ С ГУСЁМ!' },
    { left, right: 'я'.repeat(121) },
    { left, right: 'Что выберешь?' },
    { left, right: '<b>Енот</b>' },
    { left, right: 'Ссылка https://example.org' },
    { left, right: 'No translation' },
  ]) {
    assert.throws(() => parseChoice(value), { message: 'AI_CHOICE_INVALID' });
  }
});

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
    [402, 'AI_BILLING'],
    [429, 'AI_QUOTA'],
    [500, 'AI_UNAVAILABLE'],
    [200, 'AI_PROVIDER_FORMAT'],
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
  await assert.rejects(run, { message: 'AI_EMPTY' });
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
    assert.throws(() => parseHints({ ...hints, easy }, game), /^BadGatewayException: AI_HINT_/);
  }
  assert.throws(() => parseHints({ easy: hints.easy }, game), { message: 'AI_HINT_FORMAT' });
  assert.deepEqual(
    parseHints({ ...hints, extra: true, hard: '  ' + hints.hard + '\n' }, game),
    hints,
  );
});

test('Minecraft 2011 keeps only the usable levels, matching short aliases at word boundaries', () => {
  const minecraft = {
    title: 'Minecraft',
    year: 2011,
    titleRu: null,
    aliases: ['майнкрафт', 'майн', 'MC'],
  };
  const hard = 'Перед тем как майнить алмазы, приготовь железную кирку.';
  const easy = 'Опасайся зелёного существа, которое шипит перед взрывом.';
  const medium = 'Чтобы попасть в Нижний мир, построй рамку из обсидиана.';
  const valid = { easy, medium, hard };
  assert.deepEqual(parseHints(valid, minecraft), valid);
  for (const spoiler of [
    'Сыграем в Майн?',
    'Кубы в Minecraft',
    'В мире Майнкрафта',
    'Вот это MC!',
    'Игра Майн-Крафт',
  ]) {
    assert.deepEqual(parseHints({ ...valid, medium: spoiler }, minecraft, true), { easy, hard });
    assert.throws(() => parseHints({ easy: spoiler }, minecraft, true), {
      message: 'AI_HINT_SPOILER',
    });
  }
  assert.deepEqual(
    parseHints({ easy, medium: easy.toUpperCase(), hard: 'x'.repeat(221) }, minecraft, true),
    { easy },
  );
  assert.deepEqual(parseHints({ medium }, minecraft, true), { medium });
  assert.throws(() => parseHints({}, minecraft, true), { message: 'AI_HINT_FORMAT' });
  assert.throws(
    () => parseHints({ easy: 'Шутер КС 2' }, { ...game, aliases: ['CS2', 'КС2'] }, true),
    { message: 'AI_HINT_SPOILER' },
  );
});

test('fenced JSON is parsed, while incomplete, filtered or malformed messages fail distinctly', async (t) => {
  const run = service(t);
  const mock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      choices: [
        {
          finish_reason: 'stop',
          message: { content: '\n```json\n' + JSON.stringify(hints) + '\n```\n' },
        },
      ],
    }),
  );
  assert.deepEqual(await run(), hints);
  for (const [reason, content, message] of [
    ['length', '{"easy":"', 'AI_TRUNCATED'],
    ['content_filter', JSON.stringify(hints), 'AI_FILTERED'],
    ['tool_calls', null, 'AI_INCOMPLETE'],
    ['stop', '  ', 'AI_EMPTY'],
    ['stop', 'мусор', 'AI_BAD_JSON'],
  ]) {
    mock.mock.mockImplementationOnce(async () =>
      Response.json({ choices: [{ finish_reason: reason, message: { content } }] }),
    );
    await assert.rejects(run, { message });
  }
  assert.equal(mock.mock.callCount(), 6);
});

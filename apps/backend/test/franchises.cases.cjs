const {
  test,
  assert,
  active,
  api,
  randomUUID,
  hudAdmin,
  playerForProgress,
  earned,
} = require('./fixture.cjs');
const sharp = require('sharp');
const admin = '/admin/franchises/';
const pub = '/franchises/';
const ip = '192.0.2.216';

test('franchises isolate draft edits, media, schedules and the last published revision', async () => {
  const token = await hudAdmin('franchise', ip);
  const member = await playerForProgress('editor-test@example.org', '192.0.2.215');
  const edit = (dto, status = 201) => api(admin + 'entries', dto, status, token, ip);
  const root = {
    id: randomUUID(),
    revision: 0,
    action: 'publish',
    draft: {
      title: 'Серия',
      summary: 'Описание',
      category: 'games',
      slug: 'test-series',
      cover: '/art/franchises/gta1.webp',
    },
  };
  await api(admin + 'entries', null, 401, null, ip);
  await api(admin + 'entries', root, 403, member.accessToken, ip);
  await edit(root);
  await edit({ ...root, id: randomUUID() }, 409);
  const data = await sharp({ create: { width: 24, height: 24, channels: 3, background: 'orange' } })
    .png()
    .toBuffer();
  const uploadId = randomUUID();
  await api(admin + 'chunks', { uploadId, part: 0, data: data.toString('base64') }, 201, token, ip);
  const image = await api(admin + 'assemble', { uploadId, parts: 1 }, 201, token, ip);
  assert.match(image.src, /^data:image\/webp/);
  const useImage = async () => fetch(active().base + pub + 'images/' + image.id);
  const draft = {
    year: 1999,
    position: 30,
    title: 'Альфа',
    cover: image.id,
    summary: 'Одна игра',
    body: {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Текст' }] },
        { type: 'image', attrs: { src: image.id, alt: 'Пример' } },
      ],
    },
  };
  const article = { id: randomUUID(), parentId: root.id, revision: 0, action: 'draft', draft };
  const url = pub + 'articles/' + article.id;
  const timeline = async (status = 200) =>
    api(pub + 'timeline/test-series', null, status, null, ip);
  await edit(article);
  assert.equal((await timeline()).items.length, 0);
  await api(url, null, 404, null, ip);
  assert.equal((await useImage()).status, 404);
  await edit({ ...article, action: 'publish', revision: 1 });
  assert.equal((await useImage()).status, 200);
  assert.equal((await api(url, null, 200, null, ip)).body.content[1].attrs.alt, 'Пример');
  await edit({ ...article, revision: 2, draft: { ...draft, title: 'Бета' } });
  assert.equal((await timeline()).items[0].title, 'Альфа');
  assert.equal((await api(url, null, 200, null, ip)).title, 'Альфа');
  await edit({ ...article, revision: 2 }, 409);
  const action = (action, revision) =>
    edit({ id: article.id, parentId: root.id, revision, action });
  await action('hide', 3);
  await api(url, null, 404, null, ip);
  await api(pub + 'reads/' + article.id, {}, 404, member.accessToken, ip);
  assert.equal((await timeline()).items.length, 0);
  assert.equal((await useImage()).status, 404);
  await action('show', 4);
  assert.equal((await timeline()).items[0].title, 'Альфа');
  assert.equal(
    (await api(admin + 'entries/' + article.id, null, 200, token, ip)).draft.title,
    'Бета',
  );
  for (const node of [
    { type: 'image', attrs: { src: 'https://example.org/a.png' } },
    { type: 'script' },
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'a',
          marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
        },
      ],
    },
  ]) {
    await edit(
      { ...article, revision: 5, draft: { ...draft, body: { type: 'doc', content: [node] } } },
      400,
    );
  }
  await edit({ ...article, revision: 5, draft: { ...draft, title: 'Бета' }, action: 'publish' });
  assert.equal((await timeline()).items[0].title, 'Бета');
  await edit({ ...root, action: 'hide', revision: 1 });
  await timeline(404);
  await api(url, null, 404, null, ip);
  assert.equal((await useImage()).status, 404);
  await edit({ ...root, action: 'delete', revision: 2 });
  await api(admin + 'entries/' + article.id, null, 404, token, ip);
});
test('franchises validate raw uploads, reject guests and reward each article and badge only once', async () => {
  const owner = await hudAdmin('franchise-raw', '192.0.2.217');
  const raw = (body) =>
    fetch(active().base + admin + 'images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', authorization: 'Bearer ' + owner },
      body,
    });
  assert.equal((await raw(Buffer.from('not an image'))).status, 400);
  const file = await sharp({ create: { width: 240, height: 240, channels: 3, background: 'red' } })
    .webp()
    .toBuffer();
  assert.equal(
    (await raw(Buffer.concat([file, Buffer.alloc(5 * 1024 * 1024 - file.length)]))).status,
    201,
  );
  assert.equal((await raw(Buffer.alloc(5 * 1024 * 1024 + 1))).status, 413);
  const { items } = await api(pub + 'timeline/gta', null, 200, null, ip);
  assert.ok(items.length >= 18);
  assert.ok(items.every((a, i) => !a.body && (!i || a.year >= items[i - 1].year)));
  const member = await playerForProgress('reader@example.org', '192.0.2.218');
  const mark = (i) => api(pub + 'reads/' + items[i].id, {}, 201, member.accessToken, ip);
  await api(pub + 'reads/' + items[0].id, {}, 401, null, ip);
  assert.equal((await Promise.all([mark(0), mark(0)])).filter((x) => x.added).length, 1);
  assert.equal((await member.request()).xp, 5);
  await Promise.all([mark(1), mark(2), mark(2)]);
  const progress = await member.request();
  assert.equal(progress.xp, 30);
  assert.ok(earned(progress).includes('archivist'));
  assert.equal((await api(pub + 'reads/gta', null, 200, member.accessToken, ip)).length, 3);
  assert.equal(
    (
      await active().db.pool.query(
        "SELECT FROM achievement_notifications WHERE user_id=$1 AND achievement_id='archivist'",
        [member.id],
      )
    ).rowCount,
    1,
  );
});

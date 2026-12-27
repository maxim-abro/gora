const {
  test,
  assert,
  randomUUID,
  api,
  playerForProgress,
  hudAdmin,
  hudPatch,
  active,
} = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
});

test('tasks belong to one administrator and close, reopen and filter without lost edits', async () => {
  const a = await hudAdmin('task-one', '192.0.2.151');
  const b = await hudAdmin('task-two', '192.0.2.152');
  const { accessToken } = await playerForProgress('tasks@example.org', '192.0.2.153');
  const path = '/admin/tasks';
  const task = { id: randomUUID(), title: 'План', notes: 'Личные заметки' };
  await api(path, null, 401);
  await api(path, null, 403, accessToken);
  await api(path, task, 403, accessToken);
  await api(path, { ...task, title: '   ' }, 400, a);
  await api(path, task, 201, a);
  await api(path, task, 201, a);
  assert.equal((await api(path, null, 200, a)).open, 1);
  assert.equal((await api(path + '?state=all', null, 200, b)).items.length, 0);
  const edit = { title: 'Сделано', notes: 'OK', closed: true, revision: 1 };
  const url = path + '/' + task.id;
  await hudPatch(url, edit, b, 404);
  const closed = await hudPatch(url, edit, a);
  assert.ok(closed.closedAt);
  await hudPatch(url, edit, a, 409);
  assert.equal((await api(path, null, 200, a)).items.length, 0);
  assert.deepEqual((await api(path + '?state=closed', null, 200, a)).items, [closed]);
  await hudPatch(url, { ...edit, closed: false, revision: closed.revision }, a);
  assert.equal((await api(path + '?state=all', null, 200, a)).items[0].closedAt, null);
});

test('interface editor verifies ownership, publication, revisions and WebP uploads', async () => {
  const admin = await hudAdmin('hud-one', '192.0.2.154');
  const other = await hudAdmin('hud-two', '192.0.2.155');
  const { accessToken } = await playerForProgress('editor@example.org', '192.0.2.156');
  const path = '/admin/interface';
  await api(path, null, 401);
  await api(path, null, 403, accessToken);
  const { items } = await api(path + '?state=published', null, 200, admin);
  assert.equal(items.length, 10);
  assert.ok(items.every((r) => !r.needsScreenshot && r.gameVisible));
  const drafts = await api(path + '?state=draft', null, 200, admin);
  assert.equal(drafts.total, 10);
  for (const r of [...items, ...drafts.items]) {
    assert.ok(r.hint.length > 20 && r.hint.length <= 220);
    assert.ok(!r.hint.toLowerCase().includes(r.game.title.toLowerCase()));
  }
  assert.ok(drafts.items.every((r) => r.needsScreenshot));
  const draft = drafts.items[0];
  const noImage = {
    gameId: draft.game.id,
    note: draft.note,
    revision: draft.revision,
    published: true,
    uploadId: null,
    parts: 0,
  };
  const invalid = await hudPatch(path + '/' + draft.id, noImage, admin, 400);
  assert.equal(invalid.message, 'IMAGE_REQUIRED');
  const round = {
    id: randomUUID(),
    gameId: items[0].game.id,
    note: 'Clue',
    hint: 'Начальная подсказка',
    published: false,
    uploadId: randomUUID(),
    parts: 1,
  };
  const upload = {
    uploadId: round.uploadId,
    part: 0,
    data: Buffer.from('<svg></svg>').toString('base64'),
  };
  await api(path + '/upload', upload, 403, accessToken);
  await api(path + '/upload', upload, 201, admin);
  await api(path, round, 400, admin);
  upload.data =
    'UklGRjgAAABXRUJQVlA4ICwAAADQAQCdASoMAAwAAgA0JaACdLoB+AADsAD+8Oj3/yC5YXXI1/5sCua5+agAAA==';
  await api(path + '/upload', upload, 201, admin);
  await api(path, round, 409, other);
  await api(path, { ...round, parts: 2 }, 409, admin);
  await api(path, { ...round, hint: 'Д'.repeat(221) }, 400, admin);
  await api(path, round, 201, admin);
  const url = path + '/' + round.id;
  await api(url, null, 403, accessToken);
  assert.equal((await api(url, null, 200, admin)).image, 'data:image/webp;base64,' + upload.data);
  assert.equal((await api(path + '?state=draft', null, 200, admin)).total, 11);
  const edit = {
    gameId: round.gameId,
    note: 'Edited',
    uploadId: null,
    parts: 0,
    published: true,
    revision: 1,
  };
  await hudPatch(url, edit, admin);
  await hudPatch(url, edit, other, 409);
  const visible = await api(path + '?state=published', null, 200, admin);
  assert.equal(visible.total, 11);
  assert.equal(visible.items.find((r) => r.id === round.id).hint, round.hint);
  // Canvas exports from Chromium have a VP8X prefix and an sRGB profile.
  const plain = Buffer.from(upload.data, 'base64');
  const prefixed = Buffer.concat([
    plain.subarray(0, 12),
    Buffer.from('VP8X'),
    Buffer.from([10, 0, 0, 0, 32, 0, 0, 0, 11, 0, 0, 11, 0, 0]),
    Buffer.from('ICCP'),
    Buffer.from([1, 0, 0, 0, 1, 0]),
    plain.subarray(12),
  ]);
  prefixed.writeUInt32LE(prefixed.length - 8, 4);
  const uploadId = randomUUID();
  await api(
    path + '/upload',
    { uploadId, part: 0, data: prefixed.subarray(0, 30).toString('base64') },
    201,
    admin,
  );
  await api(
    path + '/upload',
    { uploadId, part: 1, data: prefixed.subarray(30).toString('base64') },
    201,
    admin,
  );
  await hudPatch(
    url,
    { ...edit, hint: 'Правка подсказки', published: false, revision: 2, uploadId, parts: 2 },
    admin,
  );
  const saved = await api(path + '?state=draft', null, 200, admin);
  assert.equal(saved.items.find((r) => r.id === round.id).hint, 'Правка подсказки');
  assert.equal((await api(url, null, 200, admin)).image, 'data:image/webp;base64,' + upload.data);
  assert.equal(
    (await db.pool.query('SELECT 1 FROM interface_uploads WHERE upload_id=$1', [uploadId]))
      .rowCount,
    0,
  );
});

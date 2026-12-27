const {
  test,
  assert,
  hashPassword,
  password,
  email,
  api,
  login,
  catalog,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('Wikidata autocomplete handles layout, aliases and typos without exposing editing fields', async () => {
  const cases = {
    wow: 'World of Warcraft',
    вов: 'World of Warcraft',
    цщц: 'World of Warcraft',
    'пеф 5': 'Grand Theft Auto V',
    'гта 5': 'Grand Theft Auto V',
    'КС-2': 'Counter-Strike 2',
    сs2: 'Counter-Strike 2',
    'ведьмак 3': 'The Witcher 3: Wild Hunt',
    Minecrfat: 'Minecraft',
    Mincraft: 'Minecraft',
    'World of Wacraft': 'World of Warcraft',
    BG3: "Baldur's Gate 3",
  };
  for (const [q, title] of Object.entries(cases)) {
    const { items } = await api('/games/search?q=' + encodeURIComponent(q), null, 200);
    assert.equal(items[0]?.title, title, q);
    assert.deepEqual(Object.keys(items[0]).sort(), ['id', 'title', 'titleRu', 'year']);
    assert.ok(items.length <= 8);
    assert.equal(new Set(items.map((r) => r.id)).size, items.length);
  }
  assert.equal((await api('/games/search?q=ma', null, 200)).items.length, 8);
  assert.deepEqual((await api('/games/search?q=a', null, 200)).items, []);
  await api('/games/search?q=' + 'x'.repeat(101), null, 400);
  await api('/games/search?q=a&q=b', null, 400);
  await api('/games/search?q=test&state=hidden', null, 400);
});

test('catalog editing is admin-only, consistent across imports and safe against stale writes', async () => {
  const { importGames } = require('../dist/game-import');
  const hash = await hashPassword(password);
  const tokens = {};
  for (const role of ['admin', 'user']) {
    const email = 'games-' + role + '@example.org';
    await db.pool.query(
      'INSERT INTO users(email,password_hash,verified_at,role) VALUES($1,$2,now(),$3)',
      [email, hash, role],
    );
    tokens[role] = (
      await api('/auth/login', { email, password }, 200, null, '192.0.2.178')
    ).accessToken;
  }
  const { user, admin } = tokens;
  const path = '/admin/games';
  const create = {
    title: 'Gora Game',
    titleRu: 'Гора',
    year: 2026,
    visible: true,
    aliases: ['Rocktest'],
    igdbId: 178,
  };
  await api(path, null, 401);
  await api(path, null, 403, user);
  await api(path, create, 403, user);
  await api(path, { ...create, wikidataId: 'Q42' }, 400, admin);
  await api(path, { ...create, aliases: ['Кот', ' к-от '] }, 400, admin);
  await api(path, { ...create, year: 2600 }, 400, admin);
  await api(path, { ...create, title: '   ' }, 400, admin);
  const first = await api(path, null, 200, admin);
  assert.ok(first.total >= 10000 && first.total <= 15000);
  assert.equal(first.items.length, first.limit);
  const second = await api(path + '?page=2', null, 200, admin);
  assert.ok(!second.items.some((r) => first.items.some((i) => i.id === r.id)));
  const manual = await api(path, create, 201, admin);
  assert.equal(manual.wikidataId, null);
  await api(path, { ...create, igdbId: null }, 409, admin);
  await api(path, { ...create, title: 'Different title' }, 409, admin);
  assert.equal((await api('/games/search?q=rocktest', null, 200)).items[0].id, manual.id);

  const {
    items: [original],
  } = await api(path + '?q=wow', null, 200, admin);
  const { id, wikidataId, ...before } = original;
  assert.equal(wikidataId, 'Q131007');
  const update = {
    ...before,
    titleRu: 'Мир военного ремесла',
    visible: false,
    aliases: ['orchestra42'],
  };
  const patch = async (data, token, status) => {
    const res = await fetch(base + path + '/' + id, {
      method: 'PATCH',
      body: JSON.stringify(data),
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    });
    assert.equal(res.status, status);
    return res.json();
  };
  await patch(update, user, 403);
  const hidden = await patch(update, admin, 200);
  await patch(update, admin, 409);
  assert.equal(await db.tx(importGames), 0);
  assert.deepEqual((await api(path + '?state=hidden&q=orchestra42', null, 200, admin)).items, [
    hidden,
  ]);
  for (const q of ['wow', 'orchestra42', 'orchetsra42', 'worldofwarcraft']) {
    assert.ok(!(await api('/games/search?q=' + q, null, 200)).items.some((r) => r.id === id));
  }
  await patch({ ...update, visible: true, revision: hidden.revision }, admin, 200);
  assert.equal((await api('/games/search?q=orchestra42', null, 200)).items[0].id, id);
  assert.ok(!(await api('/games/search?q=wow', null, 200)).items.some((r) => r.id === id));
});

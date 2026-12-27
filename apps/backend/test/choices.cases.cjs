const {
  test,
  assert,
  randomUUID,
  password,
  email,
  api,
  login,
  questionApi,
  catalog,
  dashboard,
  questionLogin,
  active,
} = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('choice voting validates the pair and counts simultaneous guest requests only once', async () => {
  const browserId = randomUUID();
  const body = { questionId: 'limbs', optionId: 'arms', browserId };
  const vote = (extra = {}, code = 200) => api('/choices/vote', { ...body, ...extra }, code);
  await vote({ questionId: 'unknown' }, 400);
  await vote({ optionId: 'now' }, 400);
  await vote({ browserId: 'bad' }, 400);
  await vote({ userId: randomUUID() }, 400);
  const batch = await Promise.all(
    Array.from({ length: 10 }, (_, i) => vote({ optionId: i % 2 ? 'legs' : 'arms' })),
  );
  assert.equal(batch.filter((r) => !r.repeated).length, 1);
  assert.ok(batch.every((r) => r.votes.arms + r.votes.legs === 1));
  const other = batch[0].votes.legs === 1 ? 'arms' : 'legs';
  assert.deepEqual(await vote({ optionId: other }), {
    ...batch[0],
    optionId: other,
    repeated: true,
  });
  assert.deepEqual((await vote({ optionId: other, browserId: randomUUID() })).votes, {
    arms: 1,
    legs: 1,
  });
  assert.deepEqual((await vote({ questionId: 'jackpot', optionId: 'yearly' })).votes, {
    now: 0,
    yearly: 1,
  });
});

test('a guest vote stays anonymous and cannot earn XP on a repeat after sign-in', async () => {
  const { accessToken } = await api('/auth/login', { email, password }, 200, null, '192.0.2.62');
  const a = randomUUID(),
    b = randomUUID(),
    c = randomUUID();
  const vote = (browserId, token, optionId = 'flight') =>
    api('/choices/vote', { questionId: 'transport', optionId, browserId }, 200, token);
  const first = await vote(a, null, 'teleport');
  const expected = { optionId: 'teleport', repeated: true, votes: { teleport: 1, flight: 0 } };
  assert.deepEqual(first, { ...expected, repeated: false });
  expected.optionId = 'flight';
  const before = (await api('/progress', null, 200, accessToken)).xp;
  assert.deepEqual(await vote(a, accessToken), expected);
  assert.equal((await api('/progress', null, 200, accessToken)).xp, before);
  expected.votes.flight = 1;
  assert.deepEqual(await vote(b, accessToken), { ...expected, repeated: false });
  assert.deepEqual(await vote(b), expected);
  assert.deepEqual(await vote(b, accessToken), expected);
  expected.votes.flight = 2;
  assert.deepEqual(await vote(c), { ...expected, repeated: false });
  assert.deepEqual(await vote(c, accessToken), expected);
  assert.deepEqual(await vote(c), expected);
});

test('the guest cookie keeps the vote if local storage is reset', async () => {
  async function vote(cookie) {
    return fetch(base + '/choices/vote', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Gora-Client': 'web',
        origin: 'http://localhost:5173',
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify({ questionId: 'lag', optionId: 'fps', browserId: randomUUID() }),
    });
  }
  const response = await vote();
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/);
  assert.equal((await response.json()).repeated, false);
  const retry = await vote(cookie.split(';')[0]);
  assert.deepEqual(await retry.json(), {
    optionId: 'fps',
    repeated: true,
    votes: { ping: 0, fps: 1 },
  });
});

test('web login leaves guest participation separate even with an archived opt-in', async () => {
  const { accessToken } = await api('/auth/login', { email, password }, 200, null, '192.0.2.70');
  const remote = randomUUID(),
    browserId = randomUUID();
  const onRemote = (questionId, optionId) =>
    api('/choices/vote', { browserId: remote, questionId, optionId }, 200, accessToken);
  await onRemote('office', 'mail');
  let cookie = '';
  const web = async (url, body) => {
    const res = await fetch(base + url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Gora-Client': 'web',
        origin: 'http://localhost:5173',
        'X-Forwarded-For': '192.0.2.71',
        cookie,
      },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, 200);
    cookie ||= res.headers.get('set-cookie').split(';')[0];
    return res.json();
  };
  await web('/choices/vote', { browserId, questionId: 'office', optionId: 'call' });
  await web('/choices/vote', { browserId, questionId: 'perks', optionId: 'sleep' });
  await db.pool.query(
    "INSERT INTO legal_versions(key,version,required,title,body,note) VALUES('consent',1,1,'Archived','Archived','Archived') ON CONFLICT DO NOTHING",
  );
  await db.pool.query(
    "INSERT INTO legal_receipts(user_id,key,version,granted) SELECT id,'consent',1,true FROM users WHERE email=$1",
    [email],
  );
  const before = await api('/progress', null, 200, accessToken);
  await web('/auth/login', { email, password });
  const after = await api('/progress', null, 200, accessToken);
  assert.equal(after.xp, before.xp);
  assert.equal(after.wallet.balance, before.wallet.balance);
  assert.deepEqual(await onRemote('perks', 'food'), {
    optionId: 'food',
    repeated: false,
    votes: { sleep: 1, food: 1 },
  });
  assert.deepEqual(await onRemote('office', 'call'), {
    optionId: 'call',
    repeated: true,
    votes: { call: 1, mail: 1 },
  });
  assert.deepEqual(
    await web('/choices/vote', { browserId, questionId: 'office', optionId: 'call' }),
    { optionId: 'call', repeated: true, votes: { call: 1, mail: 1 } },
  );
});

test('catalog retains original pairs, moderation is restricted and suggestions stay private', async () => {
  const admin = await questionLogin(true),
    user = await questionLogin(false);
  const items = await catalog();
  assert.equal(items.length, 20);
  assert.deepEqual(
    items.find((q) => q.id === 'limbs').options.map((o) => o.id),
    ['arms', 'legs'],
  );
  const pair = { left: 'Быть невидимым', right: 'Читать мысли' };
  await questionApi('GET', '/admin/choices', user, 403);
  await questionApi('POST', '/admin/choices', user, 403, pair);
  await questionApi('POST', '/choices/suggestions', null, 401, pair);
  await questionApi('POST', '/choices/suggestions', user, 400, { ...pair, status: 'published' });
  await questionApi('POST', '/choices/suggestions', user, 400, { ...pair, right: '   ' });
  await questionApi('POST', '/admin/choices', admin, 400, { left: 'Test', right: 'test ' });
  const getProgress = () => api('/progress', null, 200, user);
  const beforeSuggestion = await getProgress();
  const pending = await questionApi('POST', '/choices/suggestions', user, 201, pair);
  assert.deepEqual(await getProgress(), beforeSuggestion);
  assert.equal(pending.status, 'pending');
  assert.equal((await catalog()).length, 20);
  assert.equal((await dashboard(admin)).find((q) => q.id === pending.id).author, email);
  assert.equal((await questionApi('GET', '/choices/suggestions', admin, 200)).items.length, 0);
  await api(
    '/choices/vote',
    { questionId: pending.id, optionId: 'left', browserId: randomUUID() },
    400,
  );
  const path = '/admin/choices/' + pending.id;
  const edit = { ...pair, right: 'Слышать мысли', version: pending.version };
  await questionApi('POST', path + '/approve', user, 403, edit);
  await questionApi('POST', path + '/approve', admin, 200, edit);
  const published = await getProgress();
  assert.equal(published.xp, beforeSuggestion.xp + 40 + 30);
  assert.ok(published.achievements.some((a) => a.id === 'author' && a.unlocked));
  await questionApi('POST', path + '/reject', admin, 409, { version: 1 });
  const added = (await catalog()).find((q) => q.id === pending.id);
  assert.equal(added.options[1].text, edit.right);
  assert.equal(added.author, undefined);
  assert.equal(
    (await questionApi('GET', '/choices/suggestions', user, 200)).items[0].status,
    'published',
  );
  const another = await questionApi('POST', '/choices/suggestions', user, 201, {
    ...pair,
    right: 'Летать',
  });
  await questionApi('POST', '/admin/choices/' + another.id + '/reject', admin, 200, { version: 1 });
  const afterRejection = await getProgress();
  const [decision, ...previous] = afterRejection.notifications;
  assert.equal(decision.kind, 'rejected');
  assert.equal(decision.questionId, another.id);
  assert.equal(decision.read, false);
  assert.deepEqual({ ...afterRejection, notifications: previous }, published);
  assert.equal(
    (await catalog()).some((q) => q.id === another.id),
    false,
  );
  assert.equal(
    (await questionApi('GET', '/choices/suggestions', user, 200)).items[0].status,
    'rejected',
  );
});

test('admin CRUD keeps totals, blocks stale edits and stale votes, and removes a pair from play', async () => {
  const admin = await questionLogin(true),
    user = await questionLogin(false);
  const pair = { left: '  Кофе  ', right: 'Чай' };
  const { id, version } = await questionApi('POST', '/admin/choices', admin, 201, pair);
  const path = '/admin/choices/' + id;
  const published = (await catalog()).find((q) => q.id === id);
  assert.equal(published.options[0].text, 'Кофе');
  await questionApi('POST', '/admin/choices', admin, 409, { left: 'Чай', right: 'Кофе' });
  const vote = { questionId: id, optionId: 'left', browserId: randomUUID(), version };
  await api('/choices/vote', vote, 200);
  const edit = { left: 'Эспрессо', right: 'Чай', version };
  await questionApi('PATCH', path, user, 403, edit);
  const changed = await questionApi('PATCH', path, admin, 200, edit);
  await questionApi('PATCH', path, admin, 409, edit);
  await api('/choices/vote', { ...vote, browserId: randomUUID() }, 409);
  await api('/choices/vote', { ...vote, version: changed.version, optionId: 'right' }, 200);
  const stats = (await dashboard(admin)).find((q) => q.id === id);
  assert.equal(stats.left, 'Эспрессо');
  assert.deepEqual([stats.leftVotes, stats.rightVotes], [1, 0]);
  await questionApi('DELETE', path, user, 403, { version: changed.version });
  await questionApi('DELETE', path, admin, 200, { version: changed.version });
  assert.equal(
    (await catalog()).some((q) => q.id === id),
    false,
  );
  assert.equal(
    (await dashboard(admin)).some((q) => q.id === id),
    false,
  );
  await api('/choices/vote', { ...vote, version: changed.version }, 400);
  const totals = await db.pool.query(
    'SELECT count(*)::int AS n FROM choice_votes WHERE question_id=$1',
    [id],
  );
  assert.equal(totals.rows[0].n, 1);
});

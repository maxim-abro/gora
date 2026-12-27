const {
  test,
  assert,
  randomUUID,
  schema,
  api,
  playerForProgress,
  earned,
  active,
} = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
});

test('ascent checks every jump and credits the first camp once per route, with a single badge', async () => {
  const { dayNumber, jump, route, start } = require('@gora/shared/ascent.mjs');
  const { request, id } = await playerForProgress('climb@example.org', '192.0.2.238');
  function replay(day) {
    const ledge = route(day);
    let at = start;
    const jumps = [];
    for (let i = 1; i <= 10; i++) {
      const choices = Array.from({ length: 85 }, (_, n) => (n + 28) * 100 + 99);
      const pick = choices
        .map((input) => ({ input, to: jump(ledge, at, input).to }))
        .filter((c) => c.to.level === i)
        .sort((a, b) => Math.abs(a.to.x - ledge(i).x) - Math.abs(b.to.x - ledge(i).x))[0];
      jumps.push(pick.input);
      at = pick.to;
    }
    return { day, jumps };
  }
  const run = replay(dayNumber());
  await api('/progress/ascent', run, 401);
  await request('/ascent', { ...run, height: 100 }, 400);
  await request('/ascent', { ...run, jumps: Array(10).fill(7000) }, 400);
  await request('/ascent', { ...run, jumps: Array(10).fill(14100) }, 400);
  await request('/ascent', { ...run, day: run.day + 1 }, 400);
  await request('/ascent', { ...run, day: run.day - 2 }, 400);
  const responses = await Promise.all([request('/ascent', run), request('/ascent', run)]);
  for (const first of responses) {
    assert.equal(first.xp, 25 + 15 + 20);
    assert.deepEqual(earned(first), ['first', 'ascent']);
    assert.equal(first.wallet.earned, 5);
  }
  const twice = await request('/ascent', replay(run.day - 1));
  assert.equal(twice.xp, 85);
  assert.equal(twice.notifications.filter((n) => n.id === 'ascent').length, 1);
  assert.equal(
    (await db.pool.query('SELECT * FROM ascent_summits WHERE user_id=$1', [id])).rowCount,
    2,
  );
});

test('trail accounts replay death, bank gold once and persist post-run training independently of XP', async () => {
  const { request, id } = await playerForProgress('expedition@example.org', '192.0.2.239');
  const path = '/expedition';
  const open = () => request(path, { action: 'open' });
  await api('/progress' + path, { action: 'open' }, 401);
  const initial = await open();
  const revision = initial.trail.revision;
  const setSeed = (seed) =>
    db.pool.query(
      "UPDATE ascent_camps SET state=jsonb_set(state,'{seed}',to_jsonb($2::int)) WHERE user_id=$1",
      [id, seed],
    );
  await setSeed(0);
  const death = {
    action: 'finish',
    revision,
    frames: [
      9, 18, 1, 22, 19, 18, 1, 22, 23, 18, 21, 16, 1, 22, 19, 18, 1, 22, 25, 18, 19, 16, 1, 22, 19,
      18, 1, 22, 16, 18, 31, 16, 1, 22, 19, 18, 1, 22, 15, 18, 60, 16, 1, 22, 19, 18, 1, 22, 24, 18,
      19, 16, 1, 22, 19, 18, 1, 22, 18, 18, 26, 16, 1, 22, 19, 18, 1, 22, 7, 18, 34, 16, 1, 22, 19,
      18, 1, 22, 10, 18, 115, 16, 1, 22, 19, 18, 1, 22, 6, 18, 33, 16, 1, 22, 19, 18, 1, 22, 16, 18,
      23, 16, 1, 22, 19, 18, 1, 22, 19, 18, 26, 16, 7, 18, 1, 22, 51, 18, 1, 22, 19, 18, 1, 22, 23,
      18, 23, 16, 1, 22, 19, 18, 1, 22, 16, 18, 23, 16, 1, 22, 19, 18, 1, 22, 18, 18, 25, 16, 1, 22,
      19, 18, 1, 22, 15, 18, 30, 16, 1, 22, 19, 18, 1, 22, 22, 18, 17, 16, 1, 22, 19, 18, 1, 22, 16,
      18, 28, 16, 1, 22, 19, 18, 1, 22, 20, 18, 25, 16, 1, 22, 34, 18,
    ],
  };
  for (const bad of [
    { seed: 1 },
    { bank: 999 },
    { frames: [1, 64] },
    { frames: [36001, 2] },
    { frames: [999, 0] },
    { frames: death.frames.slice(0, -2) },
    { frames: [...death.frames, 1, 0] },
  ])
    await request(path, { ...death, ...bad }, 400);
  await request(path, { action: 'buy', perk: 'heart', revision }, 400);
  const [a, b] = await Promise.all([request(path, death), request(path, death)]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 36);
  assert.equal(a.trail.state.deaths, 1);
  assert.equal(a.xp, 0);
  await request(path, { action: 'buy', perk: 'heart', revision }, 409);
  await request(path, { action: 'buy', perk: 'feather', revision: a.trail.revision }, 400);
  const buy = { action: 'buy', perk: 'heart', revision: a.trail.revision };
  const trained = await Promise.all([request(path, buy), request(path, buy)]);
  for (const p of trained) {
    assert.equal(p.trail.state.bank, 30);
    assert.equal(p.trail.state.perks.heart, 1);
    assert.equal(p.xp, 15);
    assert.deepEqual(earned(p), ['trail-training']);
    assert.equal(p.wallet.earned, 0);
  }
  assert.deepEqual((await open()).trail, trained[0].trail);
  const next = await request(path, { action: 'start', revision: trained[0].trail.revision });
  assert.equal(next.trail.state.hp, 4);
  assert.notEqual(next.trail.state.seed, 0);
  assert.equal(next.trail.state.bank, 30);
  assert.equal(next.trail.state.gold, 0);
  assert.equal(next.trail.state.zone, 0);
  assert.equal(next.trail.state.height, 0);
  assert.equal((await request()).trail, undefined);
});

test('talent dependencies are checked before spending, terminal talent XP cannot be duplicated', async () => {
  const { request, id } = await playerForProgress('talent@example.org', '192.0.2.242');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const { state, revision } = await open();
  Object.assign(state, { phase: 'dead', hp: 0, deaths: 1, bank: 600 });
  await db.pool.query('UPDATE ascent_camps SET state=$2 WHERE user_id=$1', [id, state]);
  const buy = (perk, revision, status = 200) =>
    request(path, { action: 'buy', perk, revision }, status);
  await buy('boots', revision, 400);
  await buy('sun', revision, 400);
  await buy('feather', revision, 400);
  assert.deepEqual(await open(), { state, revision, rulesVersion: 2 });
  const first = await buy('heart', revision);
  await buy('dash', first.trail.revision, 400);
  const second = await buy('boots', first.trail.revision);
  const third = await buy('dash', second.trail.revision);
  assert.equal(third.xp, 15);
  const [a, b] = await Promise.all([
    buy('feather', third.trail.revision),
    buy('feather', third.trail.revision),
  ]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 600 - 6 - 22 - 48 - 89);
  assert.equal(a.xp, 40);
  assert.deepEqual(earned(a), ['trail-training', 'trail-mastery']);
  const purse = await buy('purse', a.trail.revision);
  const sun = await buy('sun', purse.trail.revision);
  assert.equal(sun.xp, 40);
  assert.deepEqual(earned(sun), earned(a));
  assert.equal((await request()).xp, 40);
});

test('crit training requires sword, is permanent, and grants XP only once on concurrent requests', async () => {
  const { request, id } = await playerForProgress('trailcrit@example.org', '192.0.2.244');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const { state, revision } = await open();
  Object.assign(state, { phase: 'dead', hp: 0, deaths: 1, bank: 1000 });
  state.perks = { heart: 1, ram: 1, fury: 1, combo: 1, sword: 0 };
  state.loadout = ['fury', 'ram', 'combo'];
  state.fullBuild = true;
  await db.pool.query('UPDATE ascent_camps SET state=$2 WHERE user_id=$1', [id, state]);
  for (let i = 0; i < 2; i++) {
    const restored = await open();
    assert.equal(restored.state.bank, 1022);
    assert.deepEqual(restored.state.loadout, ['combo']);
    assert.equal(restored.state.perks.impact, 1);
    assert.equal(restored.state.fullBuild, true);
  }
  const buy = (perk, revision, status = 200) =>
    request(path, { action: 'buy', perk, revision }, status);
  await buy('crit', revision, 400);
  const sword = await buy('sword', revision);
  await buy('precision', sword.trail.revision, 400);
  const [a, b] = await Promise.all([
    buy('crit', sword.trail.revision),
    buy('crit', sword.trail.revision),
  ]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 1022 - 12 - 15);
  assert.equal(a.xp, sword.xp + 20);
  assert.ok(earned(a).includes('trail-crit'));
  assert.equal(b.xp, a.xp);
  const second = await buy('crit', a.trail.revision);
  assert.equal(second.xp, a.xp);
  assert.equal(second.notifications.filter((n) => n.id === 'trail-crit').length, 1);
  const start = await request(path, { action: 'start', revision: second.trail.revision });
  assert.equal(start.trail.state.perks.crit, 2);
  assert.deepEqual(start.trail.state.loadout, ['combo']);
  assert.equal(start.trail.state.refund, undefined);
  await buy('crit', start.trail.revision, 400);
});

test('trail builds validate owned techniques and award full slots once, including old camps', async () => {
  const { request, id } = await playerForProgress('trailbuild@example.org', '192.0.2.243');
  const path = '/expedition';
  const open = async () => (await request(path, { action: 'open' })).trail;
  const first = await open();
  const old = { ...first.state, phase: 'dead', hp: 0, deaths: 1, bank: 1000 };
  delete old.loadout;
  delete old.fullBuild;
  old.perks = {
    heart: 1,
    sword: 1,
    boots: 1,
    purse: 1,
    sun: 0,
    dash: 0,
    feather: 0,
    reach: 0,
    blood: 0,
  };
  await db.pool.query('UPDATE ascent_camps SET state=$2, trained=true WHERE user_id=$1', [id, old]);
  let { revision, state } = await open();
  assert.equal(revision, first.revision);
  assert.deepEqual(state.loadout, []);
  assert.equal(state.perks.sword, 1);
  assert.equal(state.perks.gild, 0);
  const buy = (perk, status = 200) => request(path, { action: 'buy', perk, revision }, status);
  const equip = (loadout, status = 200) =>
    request(path, { action: 'equip', loadout, revision }, status);
  await buy('gild', 400);
  await equip(['magnet'], 400);
  await equip(['heart'], 400);
  await equip(null, 400);
  const magnet = await buy('magnet');
  revision = magnet.trail.revision;
  await equip(['magnet', 'magnet'], 400);
  revision = (await equip([])).trail.revision;
  revision = (await buy('gild')).trail.revision;
  const two = await buy('spark');
  assert.deepEqual(two.trail.state.loadout, ['gild', 'spark']);
  assert.equal(two.xp, 15);
  revision = two.trail.revision;
  const [a, b] = await Promise.all([buy('combo'), buy('combo')]);
  assert.deepEqual(a.trail, b.trail);
  assert.equal(a.trail.state.bank, 1000 - 14 - 40 - 18 - 18);
  assert.equal(a.xp, 45);
  assert.deepEqual(earned(a), ['trail-training', 'trail-build']);
  await equip([], 409);
  revision = a.trail.revision;
  const another = await buy('sweep');
  assert.deepEqual(another.trail.state.loadout, ['gild', 'spark', 'combo']);
  revision = another.trail.revision;
  await equip(['gild', 'spark', 'combo', 'magnet'], 400);
  await request(path, { action: 'start', loadout: ['spark'], revision }, 400);
  await request(path, { action: 'finish', loadout: [], frames: [1, 0], revision }, 400);
  assert.deepEqual(await open(), another.trail);
  const empty = await equip([]);
  revision = empty.trail.revision;
  assert.equal(empty.xp, 45);
  const loadout = ['sweep', 'gild', 'magnet'];
  const [c, d] = await Promise.all([equip(loadout), equip(loadout)]);
  assert.deepEqual(c.trail, d.trail);
  assert.equal(d.xp, 45);
  assert.equal(d.trail.state.bank, another.trail.state.bank);
  assert.equal(d.notifications.filter((n) => n.id === 'trail-build').length, 1);
  const start = await request(path, { action: 'start', revision: d.trail.revision });
  revision = start.trail.revision;
  await equip(['combo'], 400);
  assert.deepEqual((await open()).state.loadout, loadout);
  assert.equal(start.xp, 45);
});

const { baseCamp, expedition, prices, restart } = require('@gora/shared/expedition.mjs');
const { play } = require('@gora/shared/test/expedition-pilot.mjs');

test('first guardian is beatable without training, rewards only once, archives survive', async () => {
  const { request, id } = await playerForProgress('summit@example.org', '192.0.2.241');
  const path = '/expedition';
  const { trail } = await request(path, { action: 'open' });
  await db.pool.query(
    "UPDATE ascent_camps SET state=jsonb_set(state,'{seed}','19') WHERE user_id=$1",
    [id],
  );
  const win = {
    action: 'finish',
    revision: trail.revision,
    frames: play(expedition(baseCamp(19))),
  };
  const runs = await Promise.all([request(path, win), request(path, win)]);
  for (const run of runs) {
    assert.equal(run.xp, 60);
    assert.equal(run.trail.state.zone, 1);
    assert.equal(run.trail.state.bank, 0);
    assert.deepEqual(earned(run), ['first', 'eruption']);
    assert.equal(run.wallet.earned, 5);
    assert.ok(!run.achievements.some((a) => a.id === 'ice-pick'));
  }
  await request(path, { action: 'buy', perk: 'heart', revision: runs[0].trail.revision }, 400);
  const { dayNumber } = require('@gora/shared/ascent.mjs');
  await db.pool.query(
    "INSERT INTO ascent_trials(user_id,mode,route_day) VALUES ($1,'lava',$2),($1,'lava',$3),($1,'hook',$2)",
    [id, dayNumber() - 1, dayNumber() - 2],
  );
  const run = await request(path, win);
  assert.equal(run.xp, 60 + 50 + 30 + 25 + 20);
  assert.deepEqual(earned(run), ['first', 'eruption', 'trail-days', 'ice-pick']);
  assert.equal(run.wallet.earned, 20);
  assert.equal(
    (await db.pool.query('SELECT * FROM ascent_trials WHERE user_id=$1', [id])).rowCount,
    4,
  );
});

test('one continuous expedition grants summit XP once and a reset cannot replay old saves or rewards', async () => {
  const { request, id } = await playerForProgress('trailreset@example.org', '192.0.2.246');
  const path = '/expedition';
  const open = () => request(path, { action: 'open' });
  await open();
  const camp = baseCamp(0);
  for (const [k, costs] of Object.entries(prices)) camp.perks[k] = costs.length;
  Object.assign(camp, {
    bank: 100,
    deaths: 5,
    fullBuild: true,
    loadout: ['combo', 'magnet', 'gild'],
  });
  await db.pool.query('UPDATE ascent_camps SET state=$2, trained=true WHERE user_id=$1', [
    id,
    restart(camp, 0),
  ]);
  let result = await open();
  let last;
  let before;
  for (let zone = 0; zone < 5; zone++) {
    const { state, revision } = result.trail;
    assert.equal(state.zone, zone);
    assert.equal(state.wins, 0);
    before = result.xp;
    const run = expedition(state);
    last = { action: 'finish', revision, frames: play(run) };
    result = await request(path, last);
    assert.equal(result.trail.state.hp, run.hp);
    assert.equal(earned(result).includes('trail-summit'), zone === 4);
  }
  assert.equal(result.trail.state.wins, 1);
  assert.equal(result.xp, before + 50);
  assert.equal((await request(path, last)).xp, result.xp);
  const reset = { action: 'reset', revision: result.trail.revision };
  await request(path, { action: 'reset' }, 400);
  await request(path, { ...reset, perk: 'heart' }, 400);
  const [a, b] = await Promise.all([request(path, reset), request(path, reset)]);
  assert.deepEqual(a.trail, b.trail);
  assert.notEqual(a.trail.revision, reset.revision);
  assert.notEqual(a.trail.state.seed, camp.seed);
  assert.deepEqual(a.trail.state, { ...baseCamp(a.trail.state.seed), resetId: reset.revision });
  assert.equal(a.xp, result.xp);
  assert.equal(a.wallet.earned, result.wallet.earned);
  assert.deepEqual(earned(a), earned(result));
  assert.equal(a.notifications.filter((n) => n.id === 'trail-summit').length, 1);
  await request(path, last, 409);
  await request(path, { ...reset, action: 'start' }, 409);
  const fresh = await request(path, { action: 'start', revision: a.trail.revision });
  assert.equal(fresh.trail.state.resetId, reset.revision);
  assert.equal(fresh.xp, a.xp);
  await request(path, reset, 409);
  assert.deepEqual((await open()).trail, fresh.trail);
  assert.equal(
    (await db.pool.query('SELECT * FROM ascent_trials WHERE user_id=$1', [id])).rowCount,
    1,
  );
});

test('035 verifies a populated recovery copy, retains old writes and cascades deletions', async () => {
  const c = await db.pool.connect();
  const sql = (name) =>
    require('node:fs').readFileSync(require.resolve('../migrations/' + name), 'utf8');
  try {
    await c.query('BEGIN');
    await c.query('CREATE SCHEMA ' + schema + '_upgrade');
    await c.query('SET LOCAL search_path TO ' + schema + '_upgrade');
    await c.query('CREATE TABLE users (id uuid PRIMARY KEY)');
    await c.query(sql('034_ascent_modes.sql'));
    const id = randomUUID();
    await c.query('INSERT INTO users VALUES ($1)', [id]);
    await c.query("INSERT INTO ascent_trials VALUES ($1,'lava',12),($1,'hook',13)", [id]);
    await c.query(sql('035_ascent_camps.sql'));
    const all = async (table) => (await c.query('SELECT * FROM ' + table + ' ORDER BY 1,2')).rows;
    assert.deepEqual(await all('ascent_trials_before_035'), await all('ascent_trials'));
    await c.query("INSERT INTO ascent_trials VALUES ($1,'lava',14)", [id]);
    await c.query("INSERT INTO ascent_camps(user_id,state) VALUES($1,'{}')", [id]);
    assert.equal((await all('ascent_trials_before_035')).length, 2);
    await c.query('DELETE FROM users WHERE id=$1', [id]);
    for (const t of ['ascent_trials', 'ascent_trials_before_035', 'ascent_camps']) {
      assert.deepEqual(await all(t), []);
    }
  } finally {
    await c.query('ROLLBACK');
    c.release();
  }
});

const { baseCamp, expedition } = require('@gora/shared/expedition.mjs');
const { play } = require('@gora/shared/test/expedition-pilot.mjs');
const { test, assert, randomUUID, schema, playerForProgress, active } = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
});

test('a pinned pre-update slope finishes once, a client cannot select older rules', async () => {
  const { rulesVersion, replay } = require('@gora/shared/expedition.mjs');
  const { request, id } = await playerForProgress('rules@example.org', '192.0.2.232');
  const { trail } = await request('/expedition', { action: 'open' });
  assert.equal(trail.rulesVersion, rulesVersion);
  let state, frames;
  for (let seed = 0; seed < 100; seed++) {
    state = baseCamp(seed);
    frames = play(expedition(state, 1));
    if (!replay(state, frames)) break;
  }
  assert.ok(replay(state, frames, 1));
  assert.equal(replay(state, frames), null);
  const finish = { action: 'finish', revision: trail.revision, frames, rulesVersion: 1 };
  assert.equal((await request('/expedition', finish, 409)).message, 'RULES_CHANGED');
  await db.pool.query('UPDATE ascent_camps SET state=$2,rules_version=1 WHERE user_id=$1', [
    id,
    state,
  ]);
  const result = await request('/expedition', finish);
  assert.deepEqual(result.trail.state, replay(state, frames, 1));
  assert.equal(result.trail.rulesVersion, rulesVersion);
  assert.deepEqual((await request('/expedition', finish)).trail, result.trail);
  await db.pool.query('UPDATE ascent_camps SET state=$2,rules_version=NULL WHERE user_id=$1', [
    id,
    state,
  ]);
  const fallback = await request('/expedition', {
    action: 'finish',
    revision: result.trail.revision,
    frames,
  });
  assert.deepEqual(fallback.trail.state, result.trail.state);
});

test('036 preserves existing users, camps and historical starts and accepts old writers', async () => {
  const c = await db.pool.connect();
  const sql = (name) =>
    require('node:fs').readFileSync(require.resolve('../migrations/' + name), 'utf8');
  try {
    await c.query('BEGIN');
    await c.query('CREATE SCHEMA ' + schema + '_upgrade36');
    await c.query('SET LOCAL search_path TO ' + schema + '_upgrade36');
    await c.query('CREATE TABLE users (id uuid PRIMARY KEY)');
    for (const file of ['005_reaction.sql', '034_ascent_modes.sql', '035_ascent_camps.sql'])
      await c.query(sql(file));
    const id = randomUUID();
    await c.query('INSERT INTO users VALUES ($1)', [id]);
    await c.query('INSERT INTO ascent_camps(user_id,state) VALUES($1,$2)', [id, baseCamp(77)]);
    await c.query('INSERT INTO reaction_players(user_id) VALUES($1)', [id]);
    await c.query(`INSERT INTO reaction_results SELECT gen_random_uuid(),1,ms,now()+ms*interval '1 second'
       FROM generate_series(200,204) ms`);
    const data = async () =>
      (await c.query('SELECT user_id,state,revision FROM ascent_camps')).rows;
    const original = await data();
    await c.query(sql('036_leaderboards.sql'));
    assert.deepEqual(await data(), original);
    assert.equal(
      (await c.query('SELECT five_total FROM reaction_summary')).rows[0].five_total,
      1010,
    );
    await c.query(
      "INSERT INTO reaction_results VALUES(gen_random_uuid(),1,190,now()+interval '1 hour')",
    );
    const saved = (await c.query('SELECT * FROM reaction_summary')).rows;
    assert.equal(saved[0].five_total, 1000);
    assert.deepEqual(saved, (await c.query('SELECT * FROM reaction_history_summary')).rows);
    await c.query('DELETE FROM users WHERE id=$1', [id]);
    assert.equal((await c.query('SELECT * FROM reaction_summary')).rowCount, 0);
  } finally {
    await c.query('ROLLBACK');
    c.release();
  }
});

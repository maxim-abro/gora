const { test, assert, api, playerForProgress, active } = require('./fixture.cjs');
let db;
require('node:test').beforeEach(() => {
  ({ db } = active());
});

test('summaries track a live score, privacy, reset and five consecutive starts, including an out-of-order import', async () => {
  const { id, request } = await playerForProgress('summary-test@example.org', '192.0.2.231');
  await db.pool.query(
    `INSERT INTO legal_receipts(user_id,key,version,granted,options)
    SELECT $1,key,version,true,'{"ranking":true,"profile":true,"stats":true,"badges":true}' FROM legal_current
    WHERE key IN ('terms','publication')`,
    [id],
  );
  const before = await request('/quiz', { mode: 'cinema', answers: [0, 1, 1] });
  const read = async () =>
    (
      await db.pool.query(
        'SELECT xmin::text AS write,xp::float8 AS xp FROM player_summary WHERE user_id=$1',
        [id],
      )
    ).rows[0];
  const snapshot = await read();
  assert.equal(snapshot.xp, before.xp);
  await request();
  assert.deepEqual(await read(), snapshot);
  const total = async () => (await api('/progress/leaderboard', null, 200)).players;
  const count = await total();
  assert.ok(count > 0);
  await db.pool.query(
    "INSERT INTO legal_receipts(user_id,key,version,granted,options) VALUES ($1,'publication',2,false,'{}')",
    [id],
  );
  assert.equal(await total(), count - 1);
  const pilot = (
    await db.pool.query('INSERT INTO reaction_players(user_id) VALUES($1) RETURNING id', [id])
  ).rows[0].id;
  const compare = async () => {
    const row = async (table) =>
      (await db.pool.query('SELECT * FROM ' + table + ' WHERE player_id=$1', [pilot])).rows;
    assert.deepEqual(await row('reaction_summary'), await row('reaction_history_summary'));
  };
  for (const n of [1, 2, 4, 5, 6, 3, 7, 8]) {
    await db.pool.query(
      "INSERT INTO reaction_results VALUES(gen_random_uuid(),$1,$2,'2026-01-01'::timestamptz + interval '1 second' * $3)",
      [pilot, 300 - n, n],
    );
    await compare();
  }
  await db.pool.query('UPDATE reaction_results SET ms=100 WHERE player_id=$1 AND ms<295', [pilot]);
  await compare();
  await db.pool.query('DELETE FROM reaction_results WHERE player_id=$1 AND ms=100', [pilot]);
  await compare();
  await db.pool.query('DELETE FROM users WHERE id=$1', [id]);
  assert.equal(await read(), undefined);
  await compare();
});

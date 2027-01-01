const { readFileSync } = require('node:fs');
const {
  test,
  assert,
  active,
  randomUUID,
  schema,
  playerForProgress,
  api,
  hudAdmin,
} = require('./fixture.cjs');

const { applicationSchemas } = require('../dist/database/schemas');

test('044 includes only the installation schemas in the connection search path', async () => {
  const { db } = active();
  const { rows } = await db.pool.query('SELECT unnest(current_schemas(false)) AS name');
  assert.deepEqual(
    rows.map((r) => r.name),
    applicationSchemas(schema),
  );
  assert.equal(rows.length, 16);
  assert.ok(rows.every((r) => r.name === schema || r.name.startsWith(schema + '_')));
});

test('045 moves the registered relations into real schemas, leaving just the journal at the root', async () => {
  const { db } = active();
  const { rows } = await db.pool.query(
    `SELECT schema_name,table_name,
            to_regclass(format('%I.%I',schema_name,table_name)) = to_regclass(table_name) AS visible
       FROM gora_table_catalog`,
  );
  assert.equal(rows.length, 65);
  assert.ok(rows.every((t) => t.visible));
  assert.deepEqual(
    rows.filter((t) => t.schema_name === schema).map((t) => t.table_name),
    ['schema_migrations'],
  );
  const examples = {
    accounts: 'users',
    admin: 'admin_tasks',
    legal: 'legal_operator',
    progress: 'activity_results',
    inventory: 'crystal_purchases',
    choices: 'choice_questions',
    reaction: 'reaction_players',
    memory: 'memory_players',
    ascent: 'ascent_camps',
    catalog: 'game_catalog',
    interface_quiz: 'interface_rounds',
    franchises: 'franchise_entries',
    ai: 'ai_jobs',
    analytics: 'site_visits',
    operations: 'site_controls',
  };
  for (const [domain, table] of Object.entries(examples)) {
    assert.equal(rows.find((t) => t.table_name === table)?.schema_name, schema + '_' + domain);
  }
  const mismatches = await db.pool.query(
    `SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
       JOIN pg_depend d ON d.classid='pg_class'::regclass AND d.objid=c.oid
       JOIN pg_class parent ON d.refclassid='pg_class'::regclass AND parent.oid=d.refobjid
      WHERE n.nspname = ANY(current_schemas(false)) AND c.relkind IN ('i','S')
        AND parent.relkind='r' AND d.deptype IN ('a','i') AND parent.relnamespace <> c.relnamespace`,
  );
  assert.deepEqual(mismatches.rows, []);
});

test('045 triggers also resolve tables for a SQL client outside the API search path', async () => {
  const c = await active().db.pool.connect();
  const reaction = schema + '_reaction';
  try {
    await c.query('BEGIN');
    await c.query('SET LOCAL search_path TO ' + schema);
    assert.equal((await c.query("SELECT to_regclass('users') AS users")).rows[0].users, null);
    const {
      rows: [pilot],
    } = await c.query(
      `INSERT INTO ${reaction}.reaction_players(browser_hash) VALUES ($1) RETURNING id`,
      [Buffer.from(randomUUID())],
    );
    await c.query(
      `INSERT INTO ${reaction}.reaction_results (attempt_id,player_id,ms)
                   VALUES (gen_random_uuid(),$1,233)`,
      [pilot.id],
    );
    await c.query(`UPDATE ${reaction}.reaction_results SET ms=174 WHERE player_id=$1`, [pilot.id]);
    const result = await c.query(
      `SELECT starts,best FROM ${reaction}.reaction_summary WHERE player_id=$1`,
      [pilot.id],
    );
    assert.deepEqual(result.rows, [{ starts: 1, best: 174 }]);
  } finally {
    await c.query('ROLLBACK');
    c.release();
  }
});

test('table catalog covers the application schema once and only exposes metadata to admins', async () => {
  const path = '/admin/operations/tables';
  await api(path, null, 401);
  const member = await playerForProgress('db-reader@example.org', '198.51.100.191');
  await api(path, null, 403, member.accessToken, '198.51.100.191');
  const admin = await hudAdmin('db-catalog', '198.51.100.190');
  const tables = await api(path, null, 200, admin, '198.51.100.190');
  const { rows } = await active().db.pool.query(
    `SELECT relname AS name, obj_description(oid, 'pg_class') AS description FROM pg_class
     WHERE relnamespace IN (SELECT oid FROM pg_namespace WHERE nspname = ANY(current_schemas(false)))
       AND relkind IN ('r','p')`,
  );
  assert.equal(tables.length, 65);
  assert.equal(new Set(tables.map((t) => t.entity)).size, 15);
  assert.deepEqual(tables.map((t) => t.name).sort(), rows.map((r) => r.name).sort());
  for (const t of tables) {
    assert.deepEqual(Object.keys(t).sort(), [
      'bytes',
      'entity',
      'estimatedRows',
      'name',
      'purpose',
    ]);
    assert.ok(t.entity && t.purpose && !t.name.includes('_before_'));
    assert.equal(rows.find((r) => r.name === t.name).description, t.entity + ' · ' + t.purpose);
    assert.ok(Number.isSafeInteger(t.bytes) && t.bytes >= 0);
    assert.ok(
      t.estimatedRows === null || (Number.isSafeInteger(t.estimatedRows) && t.estimatedRows >= 0),
    );
  }
});

test('042 retires only verified snapshots and rolls back on mismatches and dependencies', async () => {
  const client = await active().db.pool.connect();
  const sql = (name) => readFileSync(require.resolve('../migrations/' + name + '.sql'), 'utf8');
  const retire = sql('042_retire_snapshots');
  const query = (text, args) => client.query(text, args);
  const exists = async (name) =>
    (await query('SELECT to_regclass($1) IS NOT NULL AS present', [name])).rows[0].present;
  const copies = ['ascent_trials_before_035'];
  try {
    await query('BEGIN');
    await query('CREATE SCHEMA ' + schema + '_upgrade42');
    await query('SET LOCAL search_path TO ' + schema + '_upgrade42');
    await query('CREATE TABLE users (id uuid PRIMARY KEY)');
    await query('CREATE TABLE crystal_purchases(user_id uuid, item text, product text)');
    await query(sql('017_shop'));
    await query('UPDATE legendary_editions SET issued=3');
    for (const [file, count] of [
      ['025_forest', 9],
      ['030_racing', 12],
      ['031_newyear_magic', 15],
      ['032_citadel_ruins_vhs', 21],
    ]) {
      await query(sql(file));
      const name = 'legendary_editions_before_' + file.slice(0, 3);
      copies.push(name);
      assert.equal((await query('SELECT * FROM ' + name)).rowCount, count);
      assert.equal(
        (await query('SELECT * FROM ' + name + ' EXCEPT SELECT * FROM legendary_editions'))
          .rowCount,
        0,
      );
    }
    await query('UPDATE legendary_editions SET issued=issued+1');
    await query(sql('034_ascent_modes'));
    const id = randomUUID();
    await query('INSERT INTO users(id) VALUES ($1)', [id]);
    await query("INSERT INTO ascent_trials VALUES ($1,'hook',42),($1,'lava',42)", [id]);
    await query(sql('035_ascent_camps'));
    await query("INSERT INTO ascent_trials VALUES ($1,'lava',43)", [id]);
    await query('CREATE TABLE legendary_editions_before_999 (id integer)');
    const live = async () => [
      (await query('SELECT * FROM legendary_editions ORDER BY theme,slot')).rows,
      (await query('SELECT * FROM ascent_trials ORDER BY mode,route_day')).rows,
    ];
    const before = await live();
    await query('SAVEPOINT bad_counter');
    await query('UPDATE legendary_editions_before_032 SET issued=49');
    await assert.rejects(query(retire), /Snapshot does not match live data/);
    await query('ROLLBACK TO SAVEPOINT bad_counter');
    await query('SAVEPOINT dependency');
    await query('CREATE VIEW keep_history AS SELECT * FROM ascent_trials_before_035');
    await assert.rejects(query(retire), { code: '2BP01' });
    await query('ROLLBACK TO SAVEPOINT dependency');
    for (const name of copies) assert.ok(await exists(name));
    await query(retire);
    await query(retire);
    for (const name of copies) assert.ok(!(await exists(name)));
    assert.ok(await exists('legendary_editions_before_999'));
    assert.deepEqual(await live(), before);
  } finally {
    await query('ROLLBACK');
    client.release();
  }
});

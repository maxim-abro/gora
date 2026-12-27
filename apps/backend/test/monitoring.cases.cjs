const { test, assert, api, playerForProgress, active } = require('./fixture.cjs');
let db, base;
require('node:test').beforeEach(() => {
  ({ db, base } = active());
});

test('only admins see bounded metrics, client faults require consent and accept no raw details', async () => {
  const player = await playerForProgress('metrics-member@example.org', '192.0.2.229');
  const admin = await playerForProgress('metrics-staff@example.org', '192.0.2.230');
  await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [admin.id]);
  await api('/admin/metrics', null, 401);
  await api('/admin/metrics', null, 403, player.accessToken);
  const post = (path, body, cookie = '') =>
    fetch(base + path, {
      method: 'POST',
      headers: {
        origin: 'http://localhost:5173',
        'X-Gora-Client': 'web',
        'content-type': 'application/json',
        cookie,
      },
      body: JSON.stringify(body),
    });
  const fault = { area: 'inventory', kind: 'vue' };
  assert.equal((await post('/analytics/fault', fault)).status, 403);
  const consent = await post('/legal/cookies', { granted: true, version: 1 });
  const cookie = consent.headers.get('set-cookie').split(';')[0];
  assert.equal(
    (await post('/analytics/fault', { ...fault, message: 'ignore me' }, cookie)).status,
    400,
  );
  assert.equal((await post('/analytics/fault', fault, cookie)).status, 204);
  const report = await api('/admin/metrics', null, 200, admin.accessToken);
  assert.equal(report.browser.inventory.vue, 1);
  assert.ok(report.http.samples > 0 && report.http.samples <= 1024);
  assert.ok(report.sql.samples > 0 && report.sql.samples <= 1024);
  assert.ok(!JSON.stringify(report).includes(player.id));
});

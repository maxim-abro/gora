import test from 'node:test'
import assert from 'node:assert/strict'
import { adminLink } from '../shared/admin.ts'

test('Login only returns to known admin pages, with a single question ID', () => {
  const host = 'https://admin.gora.digital'
  assert.equal(adminLink(host, 'admin'), host + '/')
  assert.equal(adminLink(host, 'admin-users'), host + '/users')
  assert.equal(adminLink(host, 'admin-tasks'), host + '/tasks')
  assert.equal(adminLink(host, 'admin-interface'), host + '/interface')
  assert.equal(adminLink(host, 'admin-editions'), host + '/editions')
  assert.equal(adminLink(host, 'admin-games'), host + '/games')
  assert.equal(adminLink(host, 'admin-choices'), host + '/choices')
  assert.equal(adminLink(host, 'admin-review', 'q-42'), host + '/review?review=q-42')
  assert.equal(adminLink(host, 'admin-choices', 'q-42'), host + '/review?review=q-42')
  assert.equal(adminLink(host, 'admin-review', 'a&token=secret'), host + '/review')
  const player = '8714e710-4408-4ceb-bc52-bfa09dfa4770'
  assert.equal(adminLink(host, 'admin-history', undefined, player), host + '/history?player=' + player)
  assert.equal(adminLink(host, 'admin-history', undefined, 'x&token=no'), host + '/history')
  for (const next of [undefined, ['admin'], 'https://example.org/', '//example.org', '__proto__']) {
    assert.equal(adminLink(host, next), undefined)
  }
})

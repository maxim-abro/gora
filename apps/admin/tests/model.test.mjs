import test from 'node:test'
import assert from 'node:assert/strict'
import { canEnter, memberRequest, questionRequest } from '../src/model.ts'
import { percentages } from '@gora/web/choices'

const admin = { id: 'a', role: 'admin', emailVerified: true, mustChangePassword: false }
const user = { id: 'b', role: 'user', emailVerified: true, sessions: 1, blocked: false }
const item = { id: 'q-1', version: 4 }

test('Only an administrator with a permanent password can open the workspace', () => {
  assert.ok(canEnter(admin))
  for (const actor of [null, user, { ...admin, mustChangePassword: true }]) {
    assert.equal(canEnter(actor), false)
    assert.equal(memberRequest(actor, user, 'role'), undefined)
  }
})
test('Prevent self-management, unverified accounts and invalid session changes', () => {
  for (const op of ['block', 'role', 'revoke']) {
    assert.equal(memberRequest(admin, admin, op), undefined)
    assert.equal(memberRequest(admin, { ...user, emailVerified: false }, op), undefined)
  }
  assert.equal(memberRequest(admin, { ...user, sessions: 0 }, 'revoke'), undefined)
  assert.equal(memberRequest(admin, { ...user, blocked: true }, 'role'), undefined)
  assert.deepEqual(memberRequest(admin, user, 'role'), { path: '/admin/users/b/role', method: 'PATCH', body: { role: 'admin' } })
  assert.deepEqual(memberRequest(admin, user, 'revoke'), { path: '/admin/users/b/revoke', method: 'POST', body: {} })
  assert.deepEqual(memberRequest(admin, { ...user, blocked: true }, 'block').body, { blocked: false })
})
test('Validate, normalize and version question changes', () => {
  assert.equal(questionRequest('create', undefined, ' ', 'Б'), undefined)
  assert.equal(questionRequest('create', undefined, ' А Б ', 'а   б'), undefined)
  assert.equal(questionRequest('create', undefined, 'ю'.repeat(121), 'Ф'), undefined)
  const body = { left: 'Левый вариант', right: 'Правый' }
  assert.deepEqual(questionRequest('create', undefined, ' Левый   вариант ', 'Правый'), { path: '/admin/choices', method: 'POST', body })
  for (const [action, method, suffix, content] of [
    ['edit', 'PATCH', '', body], ['delete', 'DELETE', '', {}],
    ['approve', 'POST', '/approve', body], ['reject', 'POST', '/reject', {}],
  ]) {
    assert.equal(questionRequest(action, undefined, 'x', 'y'), undefined)
    assert.deepEqual(questionRequest(action, item, body.left, body.right), {
      path: '/admin/choices/q-1' + suffix, method, body: { ...content, version: 4 },
    })
  }
})
test('Vote totals match the game, including empty questions', () => {
  assert.deepEqual(percentages(0, 0), [0, 0])
  assert.deepEqual(percentages(1, 2), [33, 67])
})

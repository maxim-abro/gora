import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { ref } from 'vue'

// Match Nuxt's extensionless relative imports when running TS in Node.
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(['./notifications', './achievementIcons'].includes(name) ? name + '.ts' : name, context)
  },
})
const { createProgress } = await import('../app/progress.ts')
hooks.deregister()

function session(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  globalThis.window = globalThis
  t.after(() => { delete globalThis.window })
  const account = ref(null)
  const requests = []
  const state = createProgress(account, async path => {
    requests.push(path)
    return { notifications: [], achievements: [], xp: requests.length }
  })
  account.value = { id: 'alice' }
  return { ...state, account, requests }
}
const flush = () => new Promise(resolve => setImmediate(resolve))

test('initial WebSocket handshake shares one snapshot, a reconnect catches up', async t => {
  const { requests, scheduleProgressRefresh } = session(t)
  scheduleProgressRefresh(true)
  await flush()
  t.mock.timers.tick(1000)
  await flush()
  assert.deepEqual(requests, ['/progress'])
  scheduleProgressRefresh(true)
  scheduleProgressRefresh()
  t.mock.timers.tick(150)
  await flush()
  assert.equal(requests.length, 2)
})

test('no WebSocket still loads progress and logout cancels delayed work', async t => {
  const { account, scheduleProgressRefresh, progress, requests } = session(t)
  t.mock.timers.tick(500)
  await flush()
  assert.equal(progress.value.xp, 1)
  scheduleProgressRefresh()
  account.value = null
  account.value = { id: 'bob' }
  account.value = null
  t.mock.timers.tick(1000)
  await flush()
  assert.equal(progress.value, undefined)
  assert.deepEqual(requests, ['/progress'])
})

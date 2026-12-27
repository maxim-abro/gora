import test from 'node:test'
import assert from 'node:assert/strict'
import { inspect, alert } from './uptime.mjs'

const reply =
  (health = true, maintenance = false) =>
  async url => {
    if (url.endsWith('/health')) return Response.json({ status: health ? 'ok' : 'fail' })
    if (url.endsWith('/availability')) return Response.json({ maintenance })
    if (url.includes('api.')) return Response.json({ service: 'GORA API' })
    return maintenance ? new Response('Технические работы', { status: 503 }) : new Response('<h1>GORA</h1>')
  }
test('planned downtime is distinguished from a failed health check', async () => {
  assert.deepEqual(await inspect(reply()), [])
  assert.deepEqual(await inspect(reply(true, true)), [])
  assert.deepEqual(await inspect(reply(false)), ['Проверка БД через API'])
  assert.deepEqual(
    await inspect(async () => {
      throw new Error()
    }),
    ['Сайт', 'API'],
  )
})
test('one alert on transition and one on recovery', () => {
  assert.equal(alert('up', []), undefined)
  assert.ok(alert('up', ['API']))
  assert.equal(alert('down', ['API']), undefined)
  assert.ok(alert('down', []))
})

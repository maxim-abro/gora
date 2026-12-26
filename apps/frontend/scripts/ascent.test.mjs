import test from 'node:test'
import assert from 'node:assert/strict'
import { jump, route, position, start, rise } from '@gora/shared/ascent.mjs'

test('the route is deterministic and days have different terrain', () => {
  const section = day => Array.from({ length: 60 }, (_, i) => route(day)(i))
  assert.deepEqual(section(23000), section(23000))
  assert.notDeepEqual(section(23001), section(23000))
  assert.deepEqual(start, { x: 104, level: 0 })
  const ledge = route(23000)
  for (const n of [-1, 14100, 12.2, NaN]) assert.throws(() => jump(ledge, start, n), RangeError)
  assert.equal(jump(ledge, start, 7000).to.level, 0)
  assert.equal(jump(ledge, start, 8899).to.level, 1)
})

test('there is a continuous path up, including wind, with no mid-air or frame-dependent landings', () => {
  for (let day = 23000; day < 23030; day++) {
    const ledge = route(day)
    let at = start
    for (let level = 1; level <= 120; level++) {
      const target = ledge(level)
      assert.ok(target.x - target.width / 2 >= 0 && target.x + target.width / 2 <= 400)
      let best
      for (let angle = -42; angle <= 42; angle++) {
        const f = jump(ledge, at, (angle + 70) * 100 + 99)
        if (f.to.level === level && (!best || Math.abs(target.x - f.to.x) < Math.abs(target.x - best.to.x))) best = f
      }
      assert.ok(best, 'unreachable ledge ' + level + ' on ' + day)
      const end = position(best, best.duration)
      assert.ok(Math.abs(end.y - level * rise) < 1e-6)
      assert.ok(position(best, best.duration - .001).y > end.y)
      assert.equal(end.x, best.to.x)
      at = best.to
      const miss = jump(ledge, at, 14099)
      assert.ok(miss.to.level >= Math.floor(level / 10) * 10 && miss.to.level <= level)
    }
  }
})

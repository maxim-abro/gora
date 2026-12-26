import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, cleared, expedition, maxTicks } from '@gora/shared/expedition.mjs'

// A controller that only sends inputs. No teleportation or changed stats.
function play(s, lane = 'high') {
  const steps = s.rocks.filter(
    p => p.kind !== 'nook' && (lane === 'low' ? !['high', 'crack'].includes(p.kind) : p.kind !== 'low'),
  )
  if (lane === 'flower') {
    const detour = s.rocks.slice(-3)
    const fork = steps.findIndex(p => p.kind === 'fork' && p.x === detour[0].x + 30)
    steps.splice(fork + 2, steps.length, ...detour)
  }
  let i = 1,
    airtime = 0
  const frames = []
  for (let t = 0; t < 5000 && s.phase === 'play'; t++) {
    if (lane === 'flower' && s.flowers) break
    const boss = s.mobs.find(m => m.kind === 'boss' && m.hp)
    if (s.floor === steps[i] && i < steps.length - 1 && !(boss && s.floor.kind === 'arena')) i++
    const p = steps[i]
    const goal = p.kind === 'arena' && boss ? boss.x : p.x
    const d = goal - s.x - s.vx * 1.9
    let mask = 16 | (Math.abs(d) > 4 ? (d < 0 ? 1 : 2) : 0)
    if (s.floor) {
      airtime = 0
      if (p.kind === 'low' && s.floor.kind === 'high' && Math.abs(d) < 45) mask |= 32
      else if (s.floor !== p && Math.abs(goal - s.x) < 230) mask |= 4
    } else if (++airtime === 23 && s.y > p.y - 76) mask |= 4
    if (frames.at(-1) === mask) frames[frames.length - 2]++
    else frames.push(1, mask)
    advance(s, mask)
  }
  return frames
}
test('the two paths rejoin, caches reward exploring and a recording stops at camp', () => {
  for (let seed = 0; seed < 10; seed++) {
    const s = expedition(seed)
    const f = play(s, 'low')
    assert.ok(cleared(seed, f))
    assert.equal(s.height, 100)
    assert.equal(s.phase, 'camp')
    assert.ok(s.defeated > 0)
    assert.ok(!cleared(seed, f.slice(0, -2)))
    assert.ok(!cleared(seed, [...f, 1, 0]))
    assert.ok(!cleared(seed, [1, 64]))
    assert.ok(!cleared(seed, [1, 0, 1]))
    assert.ok(!cleared(seed, [maxTicks + 1, 0]))
    if (seed === 0) assert.ok(s.chests >= 2)
  }
})
test('new mountains have different maps and the summit is reachable using ordinary controls', () => {
  const routes = new Set()
  for (const seed of [0, 2, 3, 4, 5, 6, 7]) {
    const s = expedition(seed)
    for (let i = 0; i < 5; i++) {
      const key = JSON.stringify(s.rocks)
      assert.ok(!routes.has(key))
      routes.add(key)
      play(s)
      assert.equal(s.height, (i + 1) * 100)
      if (i === 4) {
        assert.equal(s.phase, 'summit')
        assert.equal(s.mobs.find(m => m.kind === 'boss').hp, 0)
      } else {
        assert.equal(s.phase, 'camp')
        assert.equal(new Set(s.offer).size, 3)
        choose(s, s.offer.includes('sword') ? 'sword' : s.offer[0])
      }
    }
  }
})
test('supplies buy one extra perk and a meal, the free pick starts the next zone', () => {
  const s = expedition(1)
  play(s, 'low')
  const [a, b] = s.offer
  const was = s.gems
  const hp = s.hp
  choose(s, 'meal')
  assert.equal(s.hp, 5)
  assert.equal(s.gems, was - (hp === 5 ? 0 : 3))
  const gems = s.gems
  choose(s, a, true)
  choose(s, b, true)
  assert.equal(s.gems, gems - 8)
  assert.equal(s.phase, 'camp')
  assert.equal(s.perks[a], 1)
  assert.equal(s.perks[b], 0)
  choose(s, b)
  assert.equal(s.zone, 1)
  assert.equal(s.perks[b], 1)
  assert.equal(s.phase, 'play')
  assert.equal(s.x, s.rocks[0].x)
})
test('no pursuit or chip damage at rest, death ends a run, fresh starts reset buffs and supplies', () => {
  const s = expedition(903)
  for (let i = 0; i < 6000; i++) advance(s, 0)
  assert.equal(s.hp, 5)
  assert.equal(s.y, 0)
  for (let i = 0; i < 1000 && s.phase === 'play'; i++) advance(s, 2)
  assert.equal(s.phase, 'dead')
  const tick = s.tick
  advance(s, 4)
  assert.equal(s.tick, tick)
  const fresh = expedition(904)
  assert.equal(fresh.height, 0)
  assert.equal(fresh.gems, 0)
  assert.equal(fresh.hp, 5)
  assert.ok(Object.values(fresh.perks).every(v => !v))
  assert.notDeepEqual(fresh.rocks, s.rocks)
})

test('the optional backtrack reaches an edelweiss without any upgrades', () => {
  for (const seed of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const s = expedition(seed)
    play(s, 'flower')
    assert.equal(s.flowers, 1, 'route ' + seed)
    assert.equal(s.shield, 1)
    assert.equal(s.hp, s.maxHp)
  }
})

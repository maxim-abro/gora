import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  baseCamp,
  expedition,
  settle,
  prices,
  parents,
  prerequisite,
  price,
  upgrade,
  restart,
  replay,
  maxTicks,
} from '@gora/shared/expedition.mjs'

// A deliberately simple pilot. Walk towards the next ledge and swing, never dash.
// Use the same input policy at every power level, including against keepers.
function play(s) {
  let i = 1,
    airtime = 0,
    frames = []
  for (let t = 0; t < 8000 && s.phase === 'play'; t++) {
    const boss = s.mobs.at(-1)
    if (s.floor) {
      const on = s.path.indexOf(s.floor)
      if (on >= i && on < s.path.length - 1 && !(boss.hp && on >= s.path.length - 2)) i = on + 1
      if (!boss.hp && i === s.path.length - 2) i++
    }
    const p = s.path[i]
    const fight = boss.hp && p.kind === 'arena'
    const goal = fight ? boss.x : p.x
    const d = goal - s.x - s.vx * 2.15
    let mask = 16 | (Math.abs(d) > 6 ? (d < 0 ? 1 : 2) : 0)
    if (s.floor) {
      airtime = 0
      if (s.floor !== p && (Math.abs(goal - s.x) < 221 || Math.abs(s.x - s.floor.x) > s.floor.w / 2 - 21)) {
        if (s.floor.y < p.y && Math.abs(goal - s.x) < 70) mask |= 32
        else mask |= 4
      }
      if (fight && s.floor === p && boss.action && Math.abs(boss.x - s.x) < 95) mask |= 4
    } else if (++airtime === 20 && s.y > p.y - 95) mask |= 4
    if (frames.at(-1) === mask) frames[frames.length - 2]++
    else frames.push(1, mask)
    advance(s, mask)
  }
  return frames
}

test('seeded mountain mixes routes, hazards and enemies without requiring upgrades', () => {
  const rooms = new Set(),
    mobs = new Set(),
    traps = new Set(),
    patterns = new Set()
  for (let seed = 0; seed < 100; seed++)
    for (let zone = 0; zone < 5; zone++) {
      const save = { ...baseCamp(seed), zone }
      const s = expedition(save)
      assert.deepEqual(s.rocks, expedition(save).rocks)
      assert.equal(s.rooms.length, new Set(s.rooms).size)
      assert.ok(s.rooms.length >= 4)
      patterns.add(s.rooms.join('-'))
      s.rooms.forEach(k => rooms.add(k))
      s.mobs.forEach(m => mobs.add(m.kind))
      s.traps.forEach(t => traps.add(t.kind))
      assert.equal(s.mobs.at(-1).kind, 'boss')
      assert.equal(s.path.at(-1), s.camp)
      assert.equal(s.loot.filter(v => v.kind === 'flower').length, 1)
      for (let i = 1; i < s.path.length; i++) {
        const a = s.path[i - 1],
          b = s.path[i]
        const drift = [a, b].filter(p => p.kind === 'lift').length * 36
        assert.ok(Math.abs(a.x - b.x) + drift - (a.w + b.w) / 2 < 152)
        assert.ok(a.y - b.y <= 148)
      }
    }
  assert.equal(rooms.size, 14)
  assert.ok(patterns.size > 450)
  assert.equal(mobs.size, 7)
  assert.deepEqual([...traps].sort(), ['spikes', 'teeth', 'vent'])
})

test('early training improves first-slope survival on identical seeds, without any perk gate', () => {
  const cleared = [0, 0]
  for (let seed = 0; seed < 100; seed++)
    for (const tier of [0, 1]) {
      const save = baseCamp(seed)
      save.perks.heart = save.perks.sword = tier
      save.hp += tier
      const s = expedition(save)
      play(s)
      assert.notEqual(s.phase, 'play')
      if (s.phase === 'camp') cleared[tier]++
    }
  assert.ok(cleared[0] <= 10)
  assert.ok(cleared[1] >= cleared[0] + 15 && cleared[1] < 75)
})

test('death banks gold once, upgrades carry over, invalid replays and purchases fail', () => {
  const save = baseCamp(0),
    s = expedition(save)
  const frames = play(s)
  assert.equal(s.phase, 'dead')
  const receipt = settle(save, s)
  assert.deepEqual(replay(save, frames), receipt)
  assert.equal(receipt.bank, s.gold)
  assert.equal(receipt.deaths, 1)
  assert.equal(settle(receipt, s), null)
  for (const bad of [
    [],
    [1, 64],
    [1, -1],
    [0, 2],
    [maxTicks + 1, 2],
    [1, 1.1],
    [1],
    frames.slice(0, -2),
    [...frames, 1, 1],
    Array(2402).fill(1),
  ])
    assert.equal(replay(save, bad), null)
  assert.equal(upgrade(receipt, 'bad'), null)
  assert.equal(upgrade({ ...receipt, bank: 0 }, 'heart'), null)
  const trained = upgrade(upgrade(receipt, 'heart'), 'sword')
  assert.equal(trained.bank, s.gold - 18)
  assert.equal(price(trained, 'heart'), 19)
  const next = restart(trained, 23)
  assert.equal(next.hp, 4)
  assert.equal(next.perks.sword, 1)
  assert.equal(next.bank, trained.bank)
  assert.equal(next.gold, 0)
  assert.notDeepEqual(expedition(next).rooms, s.rooms)
  assert.equal(upgrade(next, 'heart'), null)
})

test('five slopes can be replayed to the summit. Camps heal without training or crediting gold', () => {
  let save = baseCamp(0)
  for (const [k, v] of Object.entries(prices)) save.perks[k] = v.length
  save = restart(save, 0)
  for (let z = 0; z < 5; z++) {
    const s = expedition(save),
      f = play(s)
    assert.equal(s.phase, z === 4 ? 'summit' : 'camp')
    const next = replay(save, f)
    assert.deepEqual(next, settle(save, s))
    assert.deepEqual(next.perks, save.perks)
    assert.equal(next.height, (z + 1) * 100)
    assert.equal(next.bank, z === 4 ? s.gold : 0)
    if (z !== 4) assert.equal(upgrade(next, 'heart'), null)
    save = next
  }
  assert.equal(save.wins, 1)
  assert.equal(price(save, 'sword'), null)
  assert.equal(upgrade(save, 'sword'), null)
})

test('spikes hit on contact, a dash protects, fire gives a warning before firing', () => {
  for (const mask of [0, 8]) {
    const s = expedition(baseCamp(0))
    s.traps = [{ kind: 'spikes', p: s.floor, x: s.x, height: 18 }]
    advance(s, mask)
    assert.equal(s.hp, mask ? 3 : 2)
  }
  const s = expedition(baseCamp(0))
  s.traps = [{ kind: 'vent', p: s.floor, x: s.x, offset: 55, height: 0 }]
  advance(s, 0)
  assert.ok(s.traps[0].warning)
  assert.equal(s.hp, 3)
  for (let i = 0; i < 50; i++) advance(s, 0)
  assert.equal(s.hp, 2)
})

test('each talent unlocks from its parent, with a choice of branches after the first heart', () => {
  let save = { ...baseCamp(0), phase: 'dead', bank: 9999 }
  assert.deepEqual(Object.keys(parents).sort(), Object.keys(prices).sort())
  const available = () => Object.keys(parents).filter(k => upgrade(save, k))
  assert.deepEqual(available(), ['heart'])
  const initial = save
  save = upgrade(save, 'heart')
  assert.deepEqual(available(), ['heart', 'sword', 'purse', 'boots'])
  assert.equal(initial.perks.heart, 0)
  for (const [second, third, final] of [
    ['sword', 'reach', 'blood'],
    ['purse', 'sun'],
    ['boots', 'dash', 'feather'],
  ]) {
    assert.equal(prerequisite(save, third), second)
    const next = upgrade(save, second)
    assert.equal(prerequisite(next, third), null)
    if (final) {
      assert.equal(upgrade(next, final), null)
      assert.ok(upgrade(upgrade(next, third), final))
    }
  }
  save = initial
  for (const key of Object.keys(parents)) {
    for (const cost of prices[key]) {
      const bank = save.bank
      save = upgrade(save, key)
      assert.equal(save.bank, bank - cost)
    }
    assert.equal(upgrade(save, key), null)
  }
  assert.equal(available().length, 0)
})

test('old saves keep disconnected talents, including their upgrades and children', () => {
  const save = { ...baseCamp(9), phase: 'dead', bank: 200 }
  save.perks.reach = 1
  assert.ok(upgrade(save, 'reach'))
  assert.ok(upgrade(save, 'blood'))
  assert.equal(upgrade(save, 'sword'), null)
  const next = restart(save, 37)
  assert.equal(next.perks.reach, 1)
  assert.equal(upgrade(next, 'blood'), null)
})

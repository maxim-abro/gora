import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  critChance,
  critDamage,
  baseCamp,
  expedition,
  equip,
  restore,
  isTechnique,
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

// Walk towards the next ledge and swing. Dash only at the marked chasms.
// Use the same input policy at every power level, including against keepers.
function play(s) {
  let i = 1,
    airtime = 0,
    jump,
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
      jump = s.floor.jump
      const ready = jump
        ? s.x - s.floor.x >= (jump === 'dash' ? 24 : jump === 'span' ? 15 : 0)
        : Math.abs(goal - s.x) < 221 || Math.abs(s.x - s.floor.x) > s.floor.w / 2 - 21
      if (s.floor !== p && ready) {
        if (s.floor.y < p.y && Math.abs(goal - s.x) < 70) mask |= 32
        else mask |= 4
      }
      if (fight && s.floor === p && boss.action && Math.abs(boss.x - s.x) < 95) mask |= 4
    } else if (++airtime === 20 && (jump || s.y > p.y - 95)) mask |= 4
    else if (airtime === 39 && jump === 'dash') mask |= 8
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
      const flowers = s.loot.filter(v => v.kind === 'flower')
      assert.equal(flowers.filter(v => v.p.kind === 'nook').length, 1)
      assert.equal(flowers.filter(v => v.p.kind === 'ridge').length, Number(zone >= 3))
      for (let i = 1; i < s.path.length; i++) {
        const a = s.path[i - 1],
          b = s.path[i]
        const drift = [a, b].filter(p => p.kind === 'lift').length * 36
        const gap = Math.abs(a.x - b.x) + drift - (a.w + b.w) / 2
        if (!a.jump) {
          assert.ok(gap < 152 + zone * 17)
          assert.ok(a.y - b.y <= 148 + zone * 10)
        } else {
          assert.ok(gap < (a.jump === 'dash' ? 330 : 245))
          assert.ok(a.y - b.y <= 197)
        }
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

test('all 84 mixed builds are legal, swappable and keep purchased ranks in camp', () => {
  const camp = { ...baseCamp(6), phase: 'dead', bank: 4000 }
  const moves = Object.keys(prices).filter(isTechnique)
  const legacy = { ...camp, perks: { heart: 2, reach: 1 } }
  delete legacy.loadout
  delete legacy.fullBuild
  const old = restore(legacy)
  assert.equal(old.perks.heart, 2)
  assert.equal(old.perks.reach, 1)
  assert.equal(old.perks.magnet, 0)
  assert.deepEqual(old.loadout, [])
  assert.equal(equip(old, ['gild']), null)
  for (const k of moves) camp.perks[k] = 1
  let count = 0
  for (let i = 0; i < moves.length; i++) {
    for (let j = i + 1; j < moves.length; j++) {
      for (let k = j + 1; k < moves.length; k++) {
        const ids = [moves[i], moves[j], moves[k]]
        const next = equip(camp, ids)
        assert.equal(next.bank, camp.bank)
        assert.equal(next.fullBuild, true)
        const start = restart(next, 7)
        assert.deepEqual(Object.keys(expedition(start).active), ids)
        assert.equal(equip(start, []), null)
        assert.deepEqual(equip(next, []).perks, camp.perks)
        assert.equal(equip(next, []).fullBuild, true)
        count++
      }
    }
  }
  assert.equal(count, 84)
  assert.deepEqual(camp.loadout, [])
  for (const ids of [['heart'], ['gild', 'gild'], moves.slice(0, 4), ['unknown']])
    assert.equal(equip(camp, ids), null)
})

// Keep physics and collision tests deterministic by placing fixtures on the safe starting ledge.
function arena(...ids) {
  const camp = { ...baseCamp(0), phase: 'dead' }
  for (const key of Object.keys(prices)) if (isTechnique(key)) camp.perks[key] = 1
  const run = expedition(restart(equip(camp, ids), 1))
  run.mobs = []
  run.traps = []
  run.loot = []
  return run
}

function dummy(s, dx, hp = 8) {
  const m = {
    p: s.floor || s.safe,
    x: s.x + dx,
    y: s.safe.y,
    hp,
    max: hp,
    kind: 'turret',
    stun: 0,
    cooldown: 90,
    action: 0,
    direction: 1,
    age: 0,
  }
  s.mobs.push(m)
  return m
}

test('sweep and combo combine while leech can only trigger once', () => {
  for (const s of [arena(), arena('sweep', 'combo')]) {
    const target = dummy(s, -40, 6)
    target.max = 18
    s.hits = 2
    advance(s, 16)
    assert.equal(target.hp, s.active.sweep ? 3 : 6)
  }
  const s = arena('leech')
  s.perks.sword = 1
  s.hp = 1
  const target = dummy(s, 35, 2)
  advance(s, 16)
  assert.equal(target.hp, 0)
  assert.equal(s.hp, 2)
  s.hp = 1
  const next = dummy(s, 40, 4)
  advance(s, 0)
  assert.equal(next.hp, 2)
  next.stun = 0
  advance(s, 0)
  assert.equal(next.hp, 0)
  assert.equal(s.hp, 1)
})

test('magnet and dash stack on the next sword hit only', () => {
  const s = arena('magnet', 'gild', 'spark')
  const coins = (s, n) =>
    Array.from({ length: n }, () => ({
      p: { x: s.x + 98, id: 1 },
      kind: 'gem',
      y: s.y - 20,
      taken: false,
    }))
  s.loot = coins(s, 2)
  advance(s, 0)
  assert.equal(s.gold, 12)
  const first = dummy(s, 48),
    second = dummy(s, 52)
  advance(s, 16 | 8)
  assert.equal(first.hp, 3)
  assert.equal(second.hp, 7)
})

test('bomb bypasses a chest lock and only hits guards once', () => {
  for (const s of [arena(), arena('bomb')]) {
    s.hp = 1
    const guard = dummy(s, 40, 4)
    const far = dummy(s, 200, 4)
    s.loot = [{ p: s.floor, y: s.y, kind: 'chest', taken: false }]
    advance(s, 0)
    advance(s, 0)
    assert.equal(s.hp, 1)
    assert.equal(guard.hp, s.active.bomb ? 0 : 4)
    assert.equal(far.hp, 4)
    assert.equal(s.gold, s.active.bomb ? 15 : 0)
    assert.equal(s.defeated, s.active.bomb ? 1 : 0)
  }
})

test('airborne ram refunds a jump, stomp bounces higher and quake only hits neighbours', () => {
  const ram = arena('vault')
  ram.perks.impact = 2
  const enemy = dummy(ram, 14)
  Object.assign(ram, { floor: null, jumps: 2, y: ram.y - 15 })
  advance(ram, 8)
  assert.equal(enemy.hp, 5)
  assert.equal(ram.jumps, 1)
  const s = arena('quake')
  s.perks.impact = 2
  const target = dummy(s, 1)
  const neighbour = dummy(s, 130)
  Object.assign(s, { floor: null, vy: 2, y: s.y - 29 })
  advance(s, 0)
  assert.equal(target.hp, 5)
  assert.equal(neighbour.hp, 6)
  assert.equal(s.vy, -13)
})

test('server replay preserves a custom build across all five slopes, charges reset between slopes', () => {
  let camp = { ...baseCamp(0), phase: 'dead' }
  for (const [k, v] of Object.entries(prices)) camp.perks[k] = v.length
  const ids = ['combo', 'magnet', 'gild']
  let save = restart(equip(camp, ids), 0)
  for (let i = 0; i < 5; i++) {
    const s = expedition(save)
    assert.equal(s.hits, 0)
    assert.equal(s.critical, null)
    const frames = play(s)
    assert.ok(s.hits && s.loot.some(l => l.taken))
    const next = replay(save, frames)
    assert.deepEqual(next, settle(save, s))
    assert.deepEqual(next.loadout, ids)
    save = next
  }
  assert.equal(save.phase, 'summit')
})

test('the old shop refunds only retired moves and converts ram and stomp to permanent damage once', () => {
  const camp = {
    ...baseCamp(19),
    bank: 71,
    phase: 'dead',
    fullBuild: true,
    perks: { heart: 3, ram: 1, stomp: 1, fury: 1, spark: 1, mint: 1, leech: 1 },
    loadout: ['ram', 'mint', 'leech'],
  }
  const clean = restore(camp)
  assert.equal(clean.perks.heart, 3)
  assert.equal(clean.perks.spark, 1)
  assert.equal(clean.perks.impact, 2)
  assert.equal(clean.bank, 71 + 20 + 36 + 52)
  assert.deepEqual(clean.loadout, ['leech'])
  assert.deepEqual(restore(clean), clean)
  assert.equal(equip(clean, ['impact']), null)
  assert.equal(restart(clean, 1).bank, clean.bank)
  assert.equal(restart(clean, 1).refund, undefined)
})

test('critical hits are seeded, track actual sword contacts and add flat damage to a charged hit', () => {
  const hits = [0, 0, 0, 0, 0, 0]
  assert.deepEqual(
    prices.crit.map((_, i) => critChance(i + 1)),
    [5, 10, 15, 20, 25],
  )
  assert.deepEqual([0, 1, 2].map(critDamage), [2, 3, 4])
  for (let seed = 0; seed < 1000; seed++) {
    for (let rank = 0; rank <= 5; rank++) {
      const s = arena('combo', 'spark')
      s.seed = seed
      s.perks.crit = rank
      s.perks.precision = rank % 3
      s.perks.sword = 2
      advance(s, 16)
      assert.equal(s.hits, 0)
      s.hits = 2
      const target = dummy(s, 52, 16)
      advance(s, 8)
      const damage = 16 - target.hp
      assert.equal(damage, 7 + (s.critical ? 2 + (rank % 3) : 0))
      if (s.critical) {
        assert.equal(s.critical.power, damage)
        hits[rank]++
      }
    }
  }
  assert.equal(hits[0], 0)
  for (let i = 1; i <= 5; i++) assert.ok(Math.abs(hits[i] - i * 50) < 30, hits.join(','))
  const s = arena()
  s.perks.crit = 5
  dummy(s, 10)
  advance(s, 8)
  assert.equal(s.hits, 0)
  assert.equal(s.critical, null)
})

test('jump sequences increase by zone and can be landed with basic controls regardless of boot rank', () => {
  for (let zone = 1; zone < 5; zone++)
    for (let seed = 0; seed < 40; seed++)
      for (let boots = 0; boots <= 2; boots++) {
        const s = expedition({ ...baseCamp(seed), zone })
        const occupied = new Set([...s.mobs, ...s.traps].map(item => item.p))
        s.mobs = []
        s.loot = []
        s.traps = []
        s.perks.boots = boots
        s.tick = seed * 7
        const starts = s.path.filter(p => p.jump && p.kind === 'ridge')
        assert.equal(starts.length, zone)
        assert.equal(s.path.filter(p => p.jump === 'dash').length, Math.max(0, zone - 2))
        for (const start of starts) {
          Object.assign(s, { floor: start, safe: start, x: start.x, y: start.y, vx: 0, vy: 0 })
          let i = s.path.indexOf(start)
          while (s.path[i].jump) {
            const a = s.path[i++],
              b = s.path[i]
            assert.ok(!occupied.has(b))
            const before = s.tick
            let launch
            while (s.tick - before < 120) {
              let mask = Math.abs(b.x - s.x - s.vx * 2.15) > 6 ? (b.x < s.x + s.vx * 2.15 ? 1 : 2) : 0
              if (launch === undefined && s.x - a.x >= (a.jump === 'dash' ? 24 : a.jump === 'span' ? 15 : 0))
                launch = s.tick
              if (s.tick === launch || s.tick - launch === 20) mask |= 4
              if (a.jump === 'dash' && s.tick - launch === 39) mask |= 8
              advance(s, mask)
              if (launch !== undefined && s.floor) break
            }
            assert.equal(s.hp, 3)
            assert.equal(
              s.floor?.id,
              b.id,
              'Zone ' + zone + ' seed ' + seed + ' step ' + i + ' boots ' + boots,
            )
          }
          assert.equal(s.floor.kind, 'ridge')
        }
      }
})

test('later climbs get higher and narrower, and a missed chasm returns to the launch bank', () => {
  for (let seed = 0; seed < 50; seed++) {
    let high = 0,
      width = Infinity
    for (let zone = 1; zone < 5; zone++) {
      const s = expedition({ ...baseCamp(seed), zone })
      const steps = s.path.filter(p => p.jump)
      const rise = Math.max(...steps.map(p => p.y - s.path[s.path.indexOf(p) + 1].y))
      const narrow = Math.min(...steps.map(p => p.w))
      assert.ok(rise > high && narrow < width)
      high = rise
      width = narrow
      const bank = steps.find(p => p.jump === 'dash')
      if (!bank) continue
      const landing = s.path[s.path.indexOf(bank) + 1]
      assert.ok(s.loot.some(l => l.kind === 'flower' && l.p === landing))
      // Jump once and fall short. Crossing the centre of a gap wider than the
      // collision search must not consume a heart before actually falling.
      Object.assign(s, { floor: bank, safe: bank, x: bank.x, y: bank.y })
      advance(s, 6)
      for (let i = 0; i < 60 && s.hp === 3; i++) {
        advance(s, 2)
        if (s.hp < 3) assert.ok(i >= 40)
      }
      assert.equal(s.hp, 2)
      assert.equal(s.floor, bank)
      assert.equal(s.x, bank.x)
      assert.equal(s.jumps + s.dashes, 0)
    }
  }
})

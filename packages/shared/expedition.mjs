import { mountain, random } from './ridge.mjs'
// Fixed 60 Hz simulation. Coordinates refer to feet or the top centre of a ledge.
export const zones = ['У подножия', 'Аметистовые шахты', 'Снежный перевал', 'Сердце вулкана', 'Ледяной пик']
export const keepers = [
  'Каменный кабан',
  'Хранитель жилы',
  'Снежный исполин',
  'Огненный жрец',
  'Страж вершины',
]
export const maxTicks = 36000
export const controls = { left: 1, right: 2, jump: 4, dash: 8, attack: 16, drop: 32 }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
// Permanent upgrades never consume a slot. Each discipline has one opener and two specialisations.
export const slots = 3
const techniques = {
  combo: ['sword', 18],
  sweep: ['combo', 45],
  leech: ['combo', 64],
  magnet: ['purse', 14],
  gild: ['magnet', 40],
  bomb: ['magnet', 49],
  spark: ['boots', 18],
  vault: ['spark', 42],
  quake: ['spark', 50],
}
export const critChance = rank => rank * 5
export const critDamage = rank => 2 + rank
export const isTechnique = key => Object.hasOwn(techniques, key)
export const prices = {
  heart: [6, 19, 44, 86, 147, 224],
  sword: [12, 58, 162],
  crit: [15, 32, 54, 85, 130],
  precision: [48, 115],
  impact: [16, 18],
  purse: [10, 42, 116],
  reach: [16, 77],
  sun: [23, 107],
  boots: [22, 74],
  blood: [56, 182],
  dash: [48],
  feather: [89],
  ...Object.fromEntries(Object.entries(techniques).map(([k, [, cost]]) => [k, [cost]])),
}
// A first rank opens every child. Saves predating the tree keep their learned
// talents, including the ability to improve them without paying for ancestors.
export const parents = {
  heart: null,
  sword: 'heart',
  purse: 'heart',
  boots: 'heart',
  reach: 'sword',
  crit: 'sword',
  precision: 'crit',
  impact: 'boots',
  sun: 'purse',
  dash: 'boots',
  blood: 'reach',
  feather: 'dash',
  ...Object.fromEntries(Object.entries(techniques).map(([k, [parent]]) => [k, parent])),
}
export function prerequisite(save, key) {
  const parent = parents[key]
  return parent && !save.perks[key] && !save.perks[parent] ? parent : null
}
export function baseCamp(seed) {
  return {
    seed,
    loadout: [],
    fullBuild: false,
    perks: Object.fromEntries(Object.keys(prices).map(k => [k, 0])),
    bank: 0,
    deaths: 0,
    best: 0,
    wins: 0,
    phase: 'play',
    zone: 0,
    hp: 3,
    gold: 0,
    defeated: 0,
    chests: 0,
    flowers: 0,
    height: 0,
    reason: '',
  }
}
// Read pre-loadout checkpoints in place without changing their revision or seed.
export function restore(save) {
  const perks = {}
  for (const key of Object.keys(prices)) {
    const rank = save.perks?.[key]
    perks[key] = Number.isInteger(rank) && rank >= 0 && rank <= prices[key].length ? rank : 0
  }
  // Legacy costs are fixed here so later shop changes cannot affect compensation.
  // Normalised saves always contain impact, including rank zero, on both client and API.
  let refund = 0
  if (save.perks && !Object.hasOwn(save.perks, 'impact')) {
    const spent = key => Number(save.perks[key] === 1)
    perks.impact = spent('ram') + spent('stomp')
    if (spent('ram') && !spent('stomp')) refund += 2
    const retired = { fury: 20, execute: 60, revenge: 46, mint: 52, pick: 18, cache: 35, spring: 34 }
    for (const [k, cost] of Object.entries(retired)) refund += spent(k) * cost
    refund += spent('spark') * 36
  }
  const loadout = Array.isArray(save.loadout)
    ? [...new Set(save.loadout)]
        .filter(k => typeof k === 'string' && isTechnique(k) && perks[k])
        .slice(0, slots)
    : []
  return {
    ...save,
    bank: save.bank + refund,
    ...(refund && { refund }),
    perks,
    loadout,
    fullBuild: save.fullBuild === true || loadout.length === slots,
  }
}
export function equip(save, loadout) {
  if (
    save.phase === 'play' ||
    !Array.isArray(loadout) ||
    loadout.length > slots ||
    new Set(loadout).size !== loadout.length ||
    !loadout.every(k => typeof k === 'string' && isTechnique(k) && save.perks[k])
  )
    return null
  return { ...save, loadout: [...loadout], fullBuild: save.fullBuild || loadout.length === slots }
}
export function price(save, key) {
  return Object.hasOwn(prices, key) ? (prices[key][save.perks[key]] ?? null) : null
}
export function upgrade(save, key) {
  const cost = price(save, key)
  if (save.phase === 'play' || !cost || save.bank < cost || prerequisite(save, key)) return null
  const next = { ...save, bank: save.bank - cost, perks: { ...save.perks, [key]: save.perks[key] + 1 } }
  return isTechnique(key) && save.loadout.length < slots ? equip(next, [...save.loadout, key]) : next
}
export function restart(save, seed) {
  return {
    ...baseCamp(seed),
    ...(save.resetId && { resetId: save.resetId }),
    bank: save.bank,
    deaths: save.deaths,
    wins: save.wins,
    best: save.best,
    perks: { ...save.perks },
    loadout: [...save.loadout],
    fullBuild: save.fullBuild,
    hp: 3 + save.perks.heart,
  }
}
// v1 (0.50) used different keeper HP and no armour. Keep its input tapes
// playable across the transition, without changing route randomness.
export const rulesVersion = 2
export function expedition(save, version = rulesVersion) {
  if (version !== 1 && version !== rulesVersion) throw new RangeError('Unsupported rules')
  return {
    ...save,
    ...mountain(save.seed, save.zone, version === 1),
    tick: 0,
    active: Object.fromEntries(save.loadout.map(k => [k, true])),
    hits: 0,
    critical: null,
    gilded: false,
    savedByLeech: false,
    lightning: 0,
    blast: null,
    maxHp: 3 + save.perks.heart,
    vx: 0,
    vy: 0,
    facing: 1,
    grace: 6,
    buffer: 0,
    jumps: 0,
    dashes: 0,
    dash: 0,
    slash: 0,
    shield: save.perks.sun,
    hurt: 0,
    shots: [],
    event: '',
    eventX: 0,
    eventY: 0,
  }
}
export function settle(save, s) {
  if (save.phase !== 'play' || s.phase === 'play') return null
  const rest = s.phase === 'camp'
  return {
    ...save,
    zone: s.zone + Number(rest),
    phase: rest ? 'play' : s.phase,
    hp: s.hp,
    gold: s.gold,
    bank: save.bank + (rest ? 0 : s.gold),
    best: Math.max(s.height, save.best),
    deaths: save.deaths + Number(s.phase === 'dead'),
    wins: save.wins + Number(s.phase === 'summit'),
    defeated: s.defeated,
    chests: s.chests,
    flowers: s.flowers,
    height: s.height,
    reason: s.reason,
  }
}
function event(s, name, x = s.x, y = s.y - 16) {
  s.event = name
  s.eventX = x
  s.eventY = y
}
function gain(s, amount) {
  s.gold += amount + Math.floor(amount * s.perks.purse * 0.35)
}
function reachCamp(s) {
  s.height = (s.zone + 1) * 100
  s.phase = s.zone === zones.length - 1 ? 'summit' : 'camp'
  if (s.phase === 'camp') s.hp = Math.min(s.maxHp, s.hp + 2)
}
function damage(s, reason, direction = 0, heavy = false) {
  const fall = reason === 'Срыв в пропасть'
  if (!fall && (s.hurt || s.dash)) return
  if (s.shield) s.shield--
  else s.hp = Math.max(0, s.hp - (heavy ? 2 : 1))
  s.hurt = 63
  event(s, fall ? 'fall' : 'hurt')
  if (s.hp <= 0) {
    s.phase = 'dead'
    s.reason = reason
    return
  }
  if (fall) {
    s.floor = s.safe
    s.x = s.safe.x
    s.y = s.safe.y
    s.vx = s.vy = s.jumps = s.dash = s.dashes = 0
    s.grace = 6
  } else {
    s.vx = direction * 4
    s.vy = -5
    s.floor = null
  }
}
function terrain(s) {
  for (const p of s.rocks) {
    if (p.kind === 'lift') {
      const old = p.x
      p.x = p.home + Math.sin((s.tick + p.id * 37) / 42) * 36
      if (s.floor === p) s.x += p.x - old
    }
    if (p.timer === 1) p.timer = -120
    else if (p.timer) p.timer += p.timer > 0 ? -1 : 1
  }
  for (const trap of s.traps) {
    if (trap.kind === 'spikes') continue
    const t = (s.tick + trap.offset) % 160
    trap.warning = t >= 56 && t < 98
    trap.height = t < 98 ? 0 : Math.min(1, (t - 98) / 7, (160 - t) / 7) * (trap.kind === 'teeth' ? 23 : 112)
  }
}
function move(s, mask) {
  const dir = (mask & 2 ? 1 : 0) - (mask & 1 ? 1 : 0)
  if (s.hurt) s.hurt--
  if (s.lightning) s.lightning--
  if (s.slash) s.slash--
  if (!s.dash) {
    if (dir && s.slash < 12) s.facing = dir
    const acceleration = s.floor?.kind === 'ice' ? 0.23 : s.floor ? 1.32 : 0.84
    s.vx += clamp(dir * 4.65 - s.vx, -acceleration, acceleration)
  }
  if (mask & 16 && !s.slash) {
    s.slash = 24
    event(s, 'slash')
  }
  if (mask & 32 && s.floor && s.floor.kind !== 'start') {
    s.y += 3
    s.floor = null
    s.vy = 3
    s.grace = 0
    s.jumps = 1
  }
  if (s.floor) s.grace = 6
  else if (s.grace) s.grace--
  if (mask & 4) s.buffer = 7
  if (s.buffer && !s.dash) {
    if (!s.grace && !s.jumps) s.jumps = 1
    if (s.jumps < 2 + s.perks.feather) {
      s.vy = -11.5 - s.perks.boots * 0.85
      s.floor = null
      s.buffer = s.grace = 0
      s.jumps++
      event(s, 'jump', s.x, s.y)
    } else s.buffer--
  }
  if (mask & 8 && !s.dash && s.dashes < 1 + s.perks.dash) {
    s.dash = 10
    if (s.active.spark) s.lightning = 90
    s.dashes++
    event(s, 'dash')
  }
  const prev = s.y
  if (s.dash) {
    s.vx = s.facing * 12
    s.vy = 0
    s.dash--
  } else s.vy = Math.min(s.vy + 0.56, 12)
  s.x = clamp(s.x + s.vx, 18, s.camp.x + 106)
  s.y += s.vy
  const last = s.floor
  s.floor = null
  let bottom = -Infinity
  for (const p of s.rocks) {
    if (Math.abs(s.x - p.x) > p.w / 2 + 145) continue
    bottom = Math.max(bottom, p.y)
    if (p.timer < 0 || Math.abs(s.x - p.x) > p.w / 2 + 8 || prev > p.y || s.y < p.y || s.vy < 0) continue
    s.floor = p
    s.y = p.y
    s.vy = s.dashes = s.jumps = 0
    if (p.kind !== 'crack') s.safe = p
    else if (!p.timer) p.timer = 35
    if (!last) event(s, 'land', s.x, s.y)
    s.height = Math.max(s.height, s.zone * 100 + p.mark)
  }
  // In the middle of a wide chasm both banks can be outside the collision window.
  if (bottom === -Infinity) bottom = s.safe.y
  if (s.y > bottom + 168) damage(s, 'Срыв в пропасть')
  if (!s.hp) return
  for (const t of s.traps) {
    if (t.height > 0 && Math.abs(t.x - s.x) < 25 && s.y >= t.p.y - t.height && s.y < t.p.y + 8)
      damage(s, t.kind === 'vent' ? 'Струя лавы' : 'Шипы', Math.sign(s.x - t.x))
    if (!s.hp) return
  }
}
const enemyNames = {
  guard: 'Страж',
  mage: 'Маг',
  bat: 'Крылан',
  slime: 'Прыгун',
  turret: 'Самострел',
  boar: 'Кабан',
}
export const exposedTicks = 60
export function protectedByArmour(m) {
  return m.armoured && !m.exposed
}
function shoot(s, m, count) {
  const y = m.y - (m.kind === 'boss' ? 36 : 18),
    dx = s.x - m.x,
    dy = s.y - 15 - y
  const speed = (m.kind === 'turret' ? 4.9 : m.kind === 'boss' ? 4.2 : 3.4) / Math.max(1, Math.hypot(dx, dy))
  for (let i = 0; i < count; i++) {
    s.shots.push({
      x: m.x,
      y,
      vx: dx * speed,
      vy: dy * speed + (i - (count - 1) / 2) * 1.25,
      life: 118,
      heavy: protectedByArmour(m),
    })
  }
}
function behavior(s, m) {
  const boss = m.kind === 'boss'
  const dist = s.x - m.x,
    near = Math.abs(dist) < (boss ? 380 : 305) && Math.abs(s.y - m.y) < 229
  const bound = m.p.w / 2 - (boss ? 33 : 15)
  m.age++
  if (m.kind === 'bat') {
    // Patrol a small territory, then dive to a locked point and fly back.
    if (!m.action) {
      m.x = m.p.x + Math.sin(m.age / 29) * 76
      m.y = m.p.y - 90 + Math.sin(m.age / 14) * 18
      m.direction = Math.sign(dist) || 1
      if (near && --m.cooldown <= 0) {
        m.aim = clamp(s.x, m.p.x - 112, m.p.x + 112)
        m.action = 58
      }
    } else {
      const k = Math.sin((Math.PI * m.action) / 58)
      m.x = m.p.x + Math.sin(m.age / 29) * 76 * (1 - k) + (m.aim - m.p.x) * k
      m.y = m.p.y - 90 + k * 92
      if (!--m.action) m.cooldown = 55
    }
    return
  }
  if (m.kind === 'slime') {
    const t = m.age % 99
    m.y = m.p.y - (t < 48 ? Math.sin((t * Math.PI) / 48) * 85 : 0)
  }
  if (!m.action && near && (boss || ['boar', 'mage', 'turret'].includes(m.kind))) {
    if (m.cooldown === 25) m.direction = Math.sign(dist) || 1
    if (--m.cooldown <= 0) {
      if (m.kind === 'boar' || (boss && (s.zone === 0 || s.zone === 2 || s.zone === 4))) {
        m.action = boss ? 42 : 16
        if (boss && s.zone >= 2) shoot(s, m, s.zone === 4 ? 3 : 1)
      } else shoot(s, m, boss ? (s.zone === 3 ? 3 : 2) : 1)
      m.cooldown = boss ? 67 - s.zone * 3 : m.kind === 'turret' ? 68 : 91
    }
  }
  if (m.kind === 'turret' || (!m.action && m.cooldown <= 25 && m.kind !== 'guard' && m.kind !== 'slime'))
    return
  let speed = m.kind === 'mage' ? 0.43 : 0.87 + s.zone * 0.09
  if (m.kind === 'slime') speed = m.age % 99 < 48 ? 1.7 : 0
  if (m.action) {
    m.action--
    speed = boss ? 7 : 5.7
  }
  m.x += m.direction * speed
  if (Math.abs(m.x - m.p.x) > bound) {
    m.direction = m.x > m.p.x ? -1 : 1
    m.x = m.p.x - m.direction * bound
    m.action = 0
  }
}
// All damage sources use the same kill, healing and guardian reward path.
function strike(s, m, damage) {
  m.hp = Math.max(0, m.hp - (protectedByArmour(m) ? 1 : damage))
  m.stun = 12
  if (m.hp) return
  s.defeated++
  const boss = m.kind === 'boss'
  gain(s, boss ? 14 + s.zone * 4 : 4 + s.zone)
  const heal = s.perks.blood && s.defeated % (s.perks.blood === 1 ? 5 : 3) === 0
  const leech = !!s.active.leech && s.hp === 1 && !s.savedByLeech
  if (leech) s.savedByLeech = true
  s.hp = Math.min(s.maxHp, s.hp + Number(heal) + Number(leech))
  if (boss) s.shots.length = 0
}

export const blastRadius = 160
function blast(s, kind, origin, except = null) {
  const x = origin.x,
    y = origin.y - 16
  s.blast = { kind, x, y, tick: s.tick }
  for (const m of s.mobs) {
    if (!m.hp || m === except || Math.hypot(m.x - x, m.y - 16 - y) > blastRadius) continue
    strike(s, m, kind === 'bomb' ? 4 : 2)
  }
}

function hitPower(s, m, swing, stomp, ram) {
  const a = s.active
  let power = 1 + (stomp || ram ? s.perks.impact : 0)
  if (swing) {
    power += s.perks.sword
    s.hits++
    if (a.combo && s.hits % 3 === 0) power += 2
    if (s.gilded) {
      power += 2
      s.gilded = false
    }
    if (s.lightning) {
      power += 2
      s.lightning = 0
    }
    // A flat bonus keeps combo, dash and coin bonuses from multiplying each other.
    // Index by successful sword contact, independent of terrain and frame timing.
    if (
      s.perks.crit &&
      random(s.seed ^ 0xa53c91d7, s.zone + zones.length * s.hits)(1, 100) <= critChance(s.perks.crit)
    ) {
      power += critDamage(s.perks.precision)
      s.critical = {
        x: m.x,
        y: m.y - (m.kind === 'boss' ? 84 : 52),
        tick: s.tick,
        power: protectedByArmour(m) ? 1 : power,
      }
    }
  }
  return power
}

function combat(s) {
  for (const m of s.mobs) {
    if (m.exposed) m.exposed--
    if (!m.hp || Math.abs(m.x - s.x) > 520 || Math.abs(m.y - s.y) > 415) continue
    const boss = m.kind === 'boss',
      size = boss ? 33 : 16
    if (m.stun) m.stun--
    if (!m.stun || boss) behavior(s, m)
    const dx = m.x - s.x,
      dy = m.y - s.y
    const close = Math.abs(dx) < size + 10
    const stomp = close && s.vy > 1 && dy > size * 1.15 && dy <= size * 2 + 5
    const swing =
      s.slash > 15 &&
      (s.active.sweep || dx * s.facing > -size) &&
      Math.abs(dx) < size + 48 + s.perks.reach * 13 &&
      dy > -32 &&
      dy < size * 2 + 15
    const ram = s.dash && close && Math.abs(dy) < size * 2
    // A dash through the wind-up breaks armour for a second, even during hit stun.
    if (ram && protectedByArmour(m) && !m.action && m.cooldown <= 25) m.exposed = exposedTicks
    if (!m.stun && (stomp || swing || (ram && !protectedByArmour(m)))) {
      strike(s, m, hitPower(s, m, swing, stomp, ram))
      if (ram && s.active.vault && s.jumps > 1) s.jumps = Math.max(1, s.jumps - 1)
      if (stomp) {
        s.vy = s.active.quake ? -13 : -8.8
        s.jumps = 1
        s.dashes = 0
        if (s.active.quake) blast(s, 'quake', m, m)
      }
      event(s, m.hp ? 'hit' : 'kill', m.x, m.y - size)
    } else if (!m.stun && close && dy > -30 && dy < size * 1.65) {
      damage(s, boss ? keepers[s.zone] : enemyNames[m.kind], dx < 0 ? 1 : -1, protectedByArmour(m))
      if (!s.hp) return
    }
  }
  for (const b of s.shots) {
    b.x += b.vx
    b.y += b.vy
    b.life--
    if (Math.abs(b.y - s.y + 16) > 19) continue
    if (s.slash > 15 && Math.abs(b.x - s.x) < 48 + s.perks.reach * 13) b.life = 0
    else if (Math.abs(b.x - s.x) < 14) {
      b.life = 0
      damage(s, 'Попадание снаряда', Math.sign(b.vx), b.heavy)
      if (!s.hp) return
    }
  }
  if (s.shots.length) s.shots = s.shots.filter(b => b.life > 0)
}
export function advance(s, mask) {
  if (s.phase !== 'play') return
  s.tick++
  s.event = ''
  terrain(s)
  move(s, mask)
  if (!s.hp) return
  combat(s)
  if (!s.hp) return
  for (const item of s.loot) {
    if (item.taken) continue
    item.x = item.p.x
    const dx = s.x - item.x,
      dy = s.y - 13 - item.y
    const attracted = s.active.magnet && item.kind === 'gem' && Math.hypot(dx, dy) <= 108
    if (!attracted && (Math.abs(dx) > 30 || Math.abs(dy) > 37)) continue
    if (item.kind === 'chest') {
      if (!s.active.bomb && s.mobs.some(m => m.hp && m.p === item.p)) continue
      s.chests++
      gain(s, 11 + s.zone * 2)
      if (s.active.bomb) blast(s, 'bomb', item)
    } else if (item.kind === 'flower') {
      s.flowers++
      s.hp = Math.min(s.maxHp, s.hp + 2)
      s.shield = Math.max(1, s.shield)
    } else {
      gain(s, item.p.id === 1 ? 6 : 2)
      if (s.active.gild) s.gilded = true
    }
    item.taken = true
    event(s, item.kind, item.x, item.y)
  }
  if (s.floor === s.camp && s.x >= s.camp.x - 40) {
    if (s.mobs.some(m => m.kind === 'boss' && m.hp)) event(s, 'locked')
    else reachCamp(s)
  }
}

// Reproduce one slope from its server-owned checkpoint and reject input past its end.
export function replay(save, frames, version = rulesVersion) {
  if (
    save.phase !== 'play' ||
    !Array.isArray(frames) ||
    !frames.length ||
    frames.length > 2400 ||
    frames.length % 2
  )
    return null
  const s = expedition(save, version)
  for (let i = 0; i < frames.length; i += 2) {
    const n = frames[i],
      mask = frames[i + 1]
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n + s.tick > maxTicks ||
      !Number.isInteger(mask) ||
      mask < 0 ||
      mask > 63
    )
      return null
    for (let j = 0; j < n; j++) {
      advance(s, mask)
      if (s.phase !== 'play') return j === n - 1 && i === frames.length - 2 ? settle(save, s) : null
    }
  }
  return null
}

// Fixed 60 Hz simulation. Positions are in world pixels, positive Y points down.
// Player and enemy coordinates refer to their feet, ledges to their top centre.
export const zones = ['У подножия', 'Аметистовые шахты', 'Снежный перевал', 'Сердце вулкана', 'Ледяной пик']
export const maxTicks = 36000
export const controls = { left: 1, right: 2, jump: 4, dash: 8, attack: 16, drop: 32 }
const limits = { feather: 1, sword: 2, heart: 2, boots: 2, sun: 1, dash: 1, blood: 1, wings: 1 }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

function random(seed, zone) {
  let n = (seed ^ Math.imul(zone + 1, 0x9e3779b9)) >>> 0
  return (a, b) => {
    n = (n + 0x6d2b79f5) >>> 0
    let x = Math.imul(n ^ (n >>> 15), n | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return a + Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * (b - a + 1))
  }
}

function mountain(seed, zone) {
  const rand = random(seed, zone)
  const rocks = [],
    mobs = [],
    loot = []
  function add(x, y, w, kind = 'rock') {
    const p = { x, y, w, kind, id: rocks.length, timer: 0 }
    rocks.push(p)
    return p
  }
  function guard(p, kind = 'guard') {
    const hp = kind === 'boss' ? 18 : kind === 'mage' ? 2 : 2 + Math.floor(zone / 2)
    mobs.push({ p, kind, x: p.x, y: p.y, direction: -1, hp, max: hp, stun: 0, cooldown: rand(64, 110) })
  }
  function treasure(p, kind) {
    loot.push({ p, kind, x: p.x, y: p.y - (kind === 'gem' ? 25 : 0), taken: false })
  }
  // Approach, optional two-storey paths and safe ridges. Both paths can
  // be climbed without perks, including the last step back to a ridge.
  const base = add(138, 0, 340, 'start')
  let x = rand(411, 450),
    y = -rand(38, 67)
  treasure(add(x, y, rand(128, 158)), 'gem')
  const sections = zone < 2 ? 2 : 3
  for (let section = 0; section < sections; section++) {
    x += rand(198, 226)
    y -= rand(28, 64)
    const fork = add(x, y, 184, 'fork')
    if (section || zone) guard(fork)
    const count = rand(3, 5)
    const cache = rand(1, count - 1)
    const fragile = rand(1, count - 1)
    for (let j = 0; j < count; j++) {
      x += rand(176, 222)
      y -= rand(18, 54)
      const gap = j === count - 1 ? 64 : rand(72, 94)
      const low = add(x, y + gap, rand(135, 174), 'low')
      const top = add(
        x + rand(-15, 15),
        y - rand(62, 92),
        rand(86, 124) - zone * 4,
        j === fragile && (section || zone) ? 'crack' : 'high',
      )
      if (j === cache) {
        treasure(low, 'chest')
        guard(low)
      } else if (j === 0 || rand(0, 2)) guard(low, zone > 0 && rand(0, 2) === 0 ? 'mage' : 'guard')
      else treasure(low, 'gem')
      if (j === cache && zone >= 1) guard(top, 'mage')
      else if (j !== fragile || !zone) treasure(top, 'gem')
    }
    x += rand(180, 214)
    y -= rand(18, 40)
    add(x, y, 167, 'ridge')
    // A steeper stretch with an optional cache off the main line.
    const rise = rand(2, 4)
    for (let j = 0; j < rise; j++) {
      x += rand(134, 184)
      y -= rand(65, 98)
      const step = add(x, y, rand(106, 148))
      if (j === 0 && (section || zone)) {
        treasure(add(x - 136, y - 104, 98, 'nook'), 'chest')
      }
      if (j === rise - 1 || (j === 1 && zone >= 3)) guard(step, zone > 1 && rand(0, 1) ? 'mage' : 'guard')
      else treasure(step, 'gem')
    }
  }
  if (zone === zones.length - 1) {
    x += 350
    y -= 42
    guard(add(x, y, 470, 'arena'), 'boss')
    x += 200
  }
  const camp = add(x + 255, y - rand(32, 67), 276, 'camp')
  // One side trail climbs back towards the valley. Keep it out of the
  // main jump arcs and use a separate draw after generating the main path.
  const forks = rocks.filter(p => p.kind === 'fork')
  const turn = forks[rand(0, forks.length - 1)]
  const bend = add(turn.x - 30, turn.y - 250, 96, 'nook')
  treasure(bend, 'gem')
  const peak = add(bend.x - rand(138, 183), bend.y - rand(68, 96), 90, 'nook')
  treasure(peak, 'gem')
  treasure(add(peak.x - rand(128, 180), peak.y - rand(55, 96), 124, 'nook'), 'flower')
  return { rocks, mobs, loot, camp, floor: base, safe: base, x: base.x, y: base.y }
}

function stage(seed, zone) {
  return {
    ...mountain(seed, zone),
    zone,
    tick: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    grace: 6,
    buffer: 0,
    jumps: 0,
    dashes: 0,
    dash: 0,
    slash: 0,
    shield: 0,
    hurt: 0,
    shots: [],
    offer: [],
    phase: 'play',
    event: '',
    eventX: 0,
    eventY: 0,
    paid: false,
  }
}

export function expedition(seed) {
  return {
    seed,
    ...stage(seed, 0),
    hp: 5,
    maxHp: 5,
    gems: 0,
    defeated: 0,
    chests: 0,
    flowers: 0,
    height: 0,
    perks: Object.fromEntries(Object.keys(limits).map(key => [key, 0])),
  }
}

function event(s, name, x = s.x, y = s.y - 16) {
  s.event = name
  s.eventX = x
  s.eventY = y
}

function reachCamp(s) {
  s.height = (s.zone + 1) * 100
  if (s.zone === zones.length - 1) {
    s.phase = 'summit'
    return
  }
  s.phase = 'camp'
  s.hp = Math.min(s.maxHp, s.hp + 1)
  const rand = random(s.seed, 10 + s.zone)
  const pool = Object.keys(limits).filter(key => s.perks[key] < limits[key])
  while (pool.length && s.offer.length < 3) s.offer.push(...pool.splice(rand(0, pool.length - 1), 1))
}

// One free upgrade on departure. Supplies buy a meal or one extra perk.
export function choose(s, key, extra = false) {
  if (s.phase !== 'camp') return
  if (key === 'meal') {
    if (s.gems < 3 || s.hp === s.maxHp) return
    s.gems -= 3
    s.hp = Math.min(s.maxHp, s.hp + 2)
    return
  }
  if (!s.offer.includes(key)) return
  if (extra) {
    if (s.paid || s.gems < 8 || s.offer.length < 2) return
    s.paid = true
    s.gems -= 8
    s.offer.splice(s.offer.indexOf(key), 1)
  }
  s.perks[key]++
  if (key === 'heart') {
    s.maxHp += 2
    s.hp += 2
  }
  if (!extra) {
    Object.assign(s, stage(s.seed, s.zone + 1))
    s.shield = s.perks.sun
  }
}

function damage(s, fall, direction = 0) {
  if (!fall && (s.hurt || s.dash)) return
  if (s.shield) s.shield--
  else s.hp--
  s.hurt = 90
  event(s, fall ? 'fall' : 'hurt')
  if (s.hp <= 0) {
    s.phase = 'dead'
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

function move(s, mask) {
  const dir = (mask & 2 ? 1 : 0) - (mask & 1 ? 1 : 0)
  if (s.hurt) s.hurt--
  if (s.slash) s.slash--
  if (!s.dash) {
    if (dir && s.slash < 12) s.facing = dir
    const acceleration = s.floor ? 1.32 : 0.84
    s.vx += clamp(dir * 4.65 - s.vx, -acceleration, acceleration)
  }
  if (mask & 16 && !s.slash) {
    s.slash = 20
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
    s.dashes++
    event(s, 'dash')
  }
  const prev = s.y
  if (s.dash) {
    s.vx = s.facing * 12
    s.vy = 0
    s.dash--
  } else s.vy = Math.min(s.vy + 0.56, s.perks.wings ? 5 : 12)
  s.x = clamp(s.x + s.vx, 18, s.camp.x + 106)
  s.y += s.vy
  const last = s.floor
  s.floor = null
  let bottom = -Infinity
  for (const p of s.rocks) {
    if (p.timer === 1) p.timer = -120
    else if (p.timer) p.timer += p.timer > 0 ? -1 : 1
    if (Math.abs(s.x - p.x) > p.w / 2 + 145) continue
    bottom = Math.max(bottom, p.y)
    if (p.timer < 0 || Math.abs(s.x - p.x) > p.w / 2 + 8 || prev > p.y || s.y < p.y || s.vy < 0) continue
    s.floor = p
    s.y = p.y
    s.vy = s.dashes = s.jumps = 0
    if (p.kind !== 'crack') s.safe = p
    else if (!p.timer) p.timer = 35
    if (!last) event(s, 'land', s.x, s.y)
    s.height = Math.max(
      s.height,
      s.zone * 100 + clamp(Math.floor(((p.x - 138) / (s.camp.x - 138)) * 100), 0, 99),
    )
  }
  if (s.y > bottom + 165) damage(s, true)
}

function combat(s) {
  for (const m of s.mobs) {
    if (!m.hp || Math.abs(m.x - s.x) > 540) continue
    const boss = m.kind === 'boss'
    const size = boss ? 33 : 16
    if (m.stun) m.stun--
    const edge = m.p.w / 2 - size
    if (!m.stun) {
      m.x += m.direction * (boss ? 1.62 : 0.78 + 0.09 * s.zone)
      if (Math.abs(m.x - m.p.x) > edge) m.direction = m.x > m.p.x ? -1 : 1
      if (m.kind !== 'guard' && Math.abs(m.x - s.x) < 345 && --m.cooldown <= 0) {
        const dx = s.x - m.x,
          dy = s.y - 15 - (m.y - size)
        const speed = (boss ? 3.9 : 3.1) / Math.max(1, Math.hypot(dx, dy))
        for (const offset of boss ? [-0.85, 0, 0.85] : [0]) {
          s.shots.push({ x: m.x, y: m.y - size, vx: dx * speed, vy: dy * speed + offset, life: 133 })
        }
        m.cooldown = boss ? 75 : 125
      }
    }
    const dx = m.x - s.x,
      dy = m.y - s.y
    const close = Math.abs(dx) < size + 10
    const stomp = close && s.vy > 1 && dy > size * 1.15 && dy <= size * 2 + 5
    const swing =
      s.slash > 11 && dx * s.facing > -size && dx * s.facing < size + 53 && dy > -32 && dy < size * 2 + 15
    if (!m.stun && (stomp || swing || (s.dash && close && Math.abs(dy) < size * 2))) {
      m.hp = Math.max(0, m.hp - (swing ? 1 + s.perks.sword : 1))
      m.stun = 13
      if (stomp) {
        s.vy = -8.8
        s.jumps = 1
        s.dashes = 0
      }
      if (!m.hp) {
        s.defeated++
        s.gems++
        if (s.perks.blood && s.defeated % 2 === 0) s.hp = Math.min(s.maxHp, s.hp + 1)
        if (boss) s.shots.length = 0
      }
      event(s, m.hp ? 'hit' : 'kill', m.x, m.y - size)
    } else if (!m.stun && close && dy > -30 && dy < size * 1.65) {
      damage(s, false, dx < 0 ? 1 : -1)
      if (!s.hp) return
    }
  }
  for (const b of s.shots) {
    b.x += b.vx
    b.y += b.vy
    b.life--
    if (Math.abs(b.y - s.y + 16) > 19) continue
    if (s.slash > 11 && Math.abs(b.x - s.x) < 51) b.life = 0
    else if (Math.abs(b.x - s.x) < 14) {
      b.life = 0
      damage(s, false, Math.sign(b.vx))
      if (!s.hp) return
    }
  }
  if (s.shots.length) s.shots = s.shots.filter(b => b.life > 0)
}

export function advance(s, mask) {
  if (s.phase !== 'play') return
  s.tick++
  s.event = ''
  move(s, mask)
  if (!s.hp) return
  combat(s)
  if (!s.hp) return
  for (const item of s.loot) {
    if (item.taken || Math.abs(s.x - item.x) > 28 || Math.abs(s.y - 13 - item.y) > 34) continue
    if (item.kind === 'chest') {
      if (s.mobs.some(m => m.hp && m.p === item.p)) continue
      s.chests++
      s.gems += 5
    } else if (item.kind === 'flower') {
      s.flowers++
      s.hp = Math.min(s.maxHp, s.hp + 2)
      s.shield = 1
    } else s.gems++
    item.taken = true
    event(s, item.kind, item.x, item.y)
  }
  if (s.floor === s.camp && s.x >= s.camp.x - 40) {
    if (s.mobs.some(m => m.kind === 'boss' && m.hp)) event(s, 'locked')
    else reachCamp(s)
  }
}

export function cleared(seed, frames) {
  if (
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 0xffffffff ||
    !Array.isArray(frames) ||
    !frames.length ||
    frames.length > 2400 ||
    frames.length % 2
  )
    return false
  const s = expedition(seed)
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
      return false
    for (let j = 0; j < n; j++) {
      advance(s, mask)
      if (s.phase !== 'play') return s.phase === 'camp' && j === n - 1 && i === frames.length - 2
    }
  }
  return false
}

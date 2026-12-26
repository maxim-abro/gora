// Fixed 60 Hz simulation. Positions use feet as the origin and positive Y up.
// Both clients and the server use the same inputs up to the first supply drop.
export const spacing = 80
export const width = 480
export const reach = 184
export const maxTicks = 21600
const dt = 1 / 60
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const approach = (x, target, step) => x + clamp(target - x, -step, step)
const distance = (x, y) => Math.sqrt(x * x + y * y)

function hash(day, n) {
  let x = Math.imul(day + 3, 0x9e3779b1) ^ Math.imul(n + 11, 0x45d9f3b)
  x = Math.imul(x ^ x >>> 16, 0x7feb352d)
  return (x ^ x >>> 15) >>> 0
}

export function expedition(mode, day, seed = 0) {
  if (mode !== 'hook' && mode !== 'lava') throw new RangeError('mode')
  return {
    mode, day, seed, tick: 0, x: 182, y: 0, vx: 0, vy: 0, facing: 1,
    floor: 0, high: 0, air: 1, dash: 0, charge: 1, buffer: 0, grace: 6,
    wall: 0, invincible: 0, anchor: null, lava: -68, dead: false,
    perks: [], offer: [], draft: 0, shields: 0, revives: 0, ice: 0,
    meteor: null, ledges: [], event: '', stash: 0, defeated: 0,
  }
}

export function ledge(s, n) {
  while (s.ledges.length <= n) {
    const i = s.ledges.length
    const lava = s.mode === 'lava'
    const r = hash(s.day + (lava && i > 5 ? s.seed : 0), i)
    const last = i ? s.ledges[i - 1].x : 0
    const delta = 80 + r % (lava ? 63 : 49)
    const right = last - delta < 55 || (last + delta < width - 55 && (r & 256))
    const x = [240, 278, 385, 266, 146, 242][i] ?? last + (right ? delta : -delta)
    const boss = lava && i > 0 && i % 15 === 0
    const special = lava && i > 5 && i % 5 !== 0
    const kind = !i ? 'base' : boss ? 'boss' : !(i % 5) ? 'flag' :
      special && i % 5 === 3 ? 'crack' : special && i % 5 === 2 ? 'slide' : 'rock'
    const span = !i ? width : boss ? 182 : kind === 'flag' ? 142 :
      (lava ? 112 : 102) + (r >>> 12) % 17 - Math.min(46, i * 2)
    s.ledges.push({
      i, x: clamp(x, span / 2 + (i ? 2 : 0), width - span / 2 - (i ? 2 : 0)),
      y: i * spacing, span, kind, broken: 0,
      hp: boss ? 2 : special && i % 5 === 4 && (i < 25 || (r & 32)) ? 1 : 0,
      chest: special && i % 10 === 6,
    })
  }
  return s.ledges[n]
}

// A triangle wave avoids clock- or renderer-dependent collision positions.
const wave = tick => 1 - Math.abs(tick % 180 - 90) / 45
export const center = (s, p) => p.kind === 'slide' ?
  clamp(p.x + wave(s.tick + p.i * 23) * 35, p.span / 2, width - p.span / 2) : p.x
export const enemy = (s, p) => center(s, p) + wave(s.tick + p.i * 19) * (p.span / 2 - 22)
export const intact = (s, p) => !p.broken || s.tick < p.broken || s.tick >= p.broken + 145
export const height = s => s.high * 20
const count = (s, name) => s.perks.filter(id => id === name).length

// The pick can grip any point on the top edge of a reachable rock.
export function grip(s, x, y) {
  let best = null, error = 46
  const level = Math.floor(s.y / spacing)
  for (let i = Math.max(0, level - 2); i <= level + 3; i++) {
    const p = ledge(s, i)
    const dy = p.y - s.y - 16
    if (Math.abs(dy) > reach) continue
    const radius = Math.sqrt(reach * reach - dy * dy)
    const lo = Math.max(p.x - p.span / 2 + 2, s.x - radius)
    const hi = Math.min(p.x + p.span / 2 - 2, s.x + radius)
    if (lo > hi) continue
    const ax = clamp(x, lo, hi)
    const diff = distance(x - ax, y - p.y)
    if (diff < error) {
      best = { x: ax, y: p.y, i }
      error = diff
    }
  }
  return best
}

// Signed cursor offset from the harness (reach) or original grip (pull).
// One integer per tick makes recorded controls cheap to validate and transmit.
export function pickInput(dx, dy) {
  return 1 + clamp(Math.round(dx), -255, 255) + 255 + (clamp(Math.round(dy), -255, 255) + 255) * 511
}

function climb(s, input) {
  if (!input) {
    if (s.anchor) s.event = 'release'
    s.anchor = null
    s.vy -= 1120 * dt
    s.vx = approach(s.vx, 0, (s.floor >= 0 ? 1750 : 55) * dt)
    return
  }
  const dx = (input - 1) % 511 - 255, dy = Math.floor((input - 1) / 511) - 255
  if (!s.anchor) {
    const a = grip(s, s.x + dx, s.y + 16 + dy)
    if (!a) return climb(s, 0)
    s.anchor = a
    s.facing = a.x < s.x ? -1 : 1
    s.event = 'hook'
    s.vx *= .45
    s.vy *= .3
  }
  const a = s.anchor
  // A damped spring drives the two-handed shaft. The head remains pinned to
  // the rock. Pushing down lifts the climber, and release keeps the momentum.
  const scale = Math.min(1, reach / Math.max(1, distance(dx, dy)))
  const tx = a.x - dx * scale
  const ty = a.y - 16 - dy * scale
  s.vx = approach(s.vx, clamp((tx - s.x) * 16, -550, 550), 92)
  s.vy = approach(s.vy, clamp((ty - s.y) * 16, -620, 620), 105)
}

function run(s, input) {
  const dir = (input >> 1 & 1) - (input & 1)
  if (dir && !s.dash) s.facing = dir
  if (input & 4) s.buffer = 7
  if (s.floor >= 0) {
    const p = ledge(s, s.floor)
    if (!intact(s, p)) s.floor = -1
    else if (p.kind === 'slide') {
      s.x += center(s, p) - center({ tick: s.tick - 1 }, p)
    }
  }
  const wall = s.x <= 11 ? 1 : s.x >= width - 11 ? -1 : 0
  if (input & 8 && s.charge && !s.dash) {
    s.charge--
    s.dash = 9
    s.event = 'dash'
  }
  if (s.dash) {
    s.vx = 680 * s.facing
    s.vy = 120
    s.dash--
    return
  }
  if (s.wall) s.wall--
  else s.vx = approach(s.vx, dir * 300, dir ? 51 : 56)
  if (s.buffer && (s.grace || s.air || wall)) {
    if (!s.grace && wall) {
      s.vx = 320 * wall
      s.facing = wall
      s.wall = 8
    } else if (!s.grace) s.air--
    s.vy = 600 + count(s, 'spring') * 42
    s.grace = s.buffer = 0
    s.event = 'jump'
  }
  if (s.buffer) s.buffer--
  if (s.grace) s.grace--
  s.vy = Math.max(wall ? -175 : -760, s.vy - 1550 * dt)
}

function fight(s, p, lastY) {
  if (!p.hp || s.invincible || Math.abs(s.x - enemy(s, p)) > (p.kind === 'boss' ? 26 : 20)) return
  const head = p.y + (p.kind === 'boss' ? 36 : 22)
  if (s.y > head || s.y < p.y - 5) return
  if ((s.vy <= 0 && lastY >= head - 5) || s.dash > 0) {
    p.hp--
    s.defeated += Number(!p.hp)
    s.vy = 480
    s.dash = 0
    s.air = Math.max(1, s.air)
    s.invincible = 30
    s.floor = -1
    s.event = 'hit'
  } else {
    if (s.shields) s.shields--
    else {
      s.vx = s.x > enemy(s, p) ? 370 : -370
      s.vy = 280
      s.wall = 13
      s.floor = -1
      s.lava += 36
    }
    s.invincible = 70
    s.event = 'hurt'
  }
}

// The target locks first, leaving a visible escape window before impact.
function rockfall(s) {
  if (s.high < 5) return
  if (!s.meteor && s.tick % 280 === 0) {
    s.meteor = { x: s.x, y: s.y + 400, warning: 60 }
    s.event = 'quake'
  }
  const m = s.meteor
  if (!m) return
  if (m.warning > 0) {
    m.warning--
    m.y = s.y + 355
    return
  }
  m.y -= 9
  if (Math.abs(s.x - m.x) < 21 && Math.abs(s.y + 14 - m.y) < 26 && !s.invincible) {
    if (s.dash) s.event = 'hit'
    else if (s.shields) s.shields--
    else {
      s.vy = -320
      s.invincible = 50
      s.lava += 42
      s.event = 'rock'
    }
    s.meteor = null
  } else if (m.y < s.lava) s.meteor = null
}

function supplies(s) {
  const limits = { feather: 2, spring: 3, dash: 2, frost: 4, phoenix: 1, armor: 3, freeze: Infinity, boost: Infinity, guard: Infinity }
  const pool = Object.keys(limits).filter(id => count(s, id) < limits[id])
  for (let n = 0; n < 3; n++) {
    const index = hash(s.seed + s.day, s.draft * 3 + n) % pool.length
    s.offer.push(...pool.splice(index, 1))
  }
}

export function choose(s, slot) {
  const id = s.offer[slot]
  if (!id) return
  s.offer.length = 0
  if (id === 'freeze') s.ice += 480
  else if (id === 'boost') { s.vy = 925; s.floor = -1; s.grace = 0 }
  else if (id === 'guard') s.shields += 3
  else {
    s.perks.push(id)
    if (id === 'phoenix') s.revives++
    if (id === 'armor') s.shields += 2
    if (id === 'dash') s.charge++
    if (id === 'feather') s.air++
  }
}

function land(s, p) {
  s.y = p.y
  s.vy = 0
  s.floor = p.i
  if (p.i > s.high && !(p.kind === 'boss' && p.hp)) s.high = p.i
  if (s.mode !== 'lava') return
  s.air = 1 + count(s, 'feather')
  s.charge = 1 + count(s, 'dash')
  s.grace = 6
  if (p.kind === 'crack' && (!p.broken || s.tick >= p.broken + 145)) p.broken = s.tick + 40
  if (p.chest && Math.abs(center(s, p) - s.x) < 27) {
    p.chest = false
    s.stash++
    s.shields++
    s.ice += 120
    s.event = 'chest'
  }
  if (s.high >= (s.draft + 1) * 5) {
    s.draft++
    s.shields += count(s, 'armor')
    supplies(s)
  }
}

export function advance(s, input) {
  if (s.dead || s.offer.length) return
  s.event = ''
  s.tick++
  const lava = s.mode === 'lava'
  if (s.invincible) s.invincible--
  if (lava) run(s, input)
  else climb(s, input)
  const lastY = s.y
  const before = s.floor
  s.x = clamp(s.x + s.vx * dt, 10, width - 10)
  s.y += s.vy * dt
  s.floor = -1
  if (s.anchor) {
    // At full extension the shaft redirects outward momentum into a swing.
    const dx = s.x - s.anchor.x, dy = s.y + 16 - s.anchor.y
    const radius = distance(dx, dy)
    if (radius > reach) {
      const out = Math.max(0, (s.vx * dx + s.vy * dy) / (radius * radius))
      s.vx -= out * dx
      s.vy -= out * dy
      s.x = s.anchor.x + dx * reach / radius
      s.y = s.anchor.y - 16 + dy * reach / radius
    }
  }
  const level = Math.floor(lastY / spacing)
  if (s.vy <= 0) {
    for (let i = level; i >= Math.max(0, level - 1); i--) {
      const p = ledge(s, i)
      if (s.y > p.y || !intact(s, p) || Math.abs(s.x - center(s, p)) > p.span / 2 + 6) continue
      land(s, p)
      if (before !== i && !s.event) s.event = 'land'
      break
    }
  }
  if (!lava) return
  // A guardian seals the pass. It can be beaten by a stomp or a dash.
  const gate = (Math.floor(s.high / 15) + 1) * 15
  const guardian = ledge(s, gate)
  if (guardian.hp && s.y > guardian.y + 68) {
    s.y = guardian.y + 68
    s.vy = Math.min(0, s.vy)
  }
  const i = Math.floor(s.y / spacing)
  if (i > 0) fight(s, ledge(s, i), lastY)
  rockfall(s)
  if (s.ice) s.ice--
  else {
    const speed = (14 + Math.min(49, s.high * .76)) * (.84 ** count(s, 'frost'))
    s.lava = Math.max(s.high * spacing - 194, s.lava + speed * dt)
  }
  if (s.y <= s.lava) {
    if (!s.revives) { s.dead = true; return }
    s.revives--
    s.lava = s.high * spacing - 215
    s.y = s.high * spacing + 15
    s.x = center(s, ledge(s, s.high))
    s.vy = 490
    s.invincible = 100
    s.event = 'revive'
  }
}

// Input runs store [duration in frames, input]. No score, timestamps or
// upgrade choices are trusted. Stop before any ability can affect a replay.
export function cleared(mode, day, frames) {
  if (frames.length % 2 || frames.length > 2400) return false
  const s = expedition(mode, day)
  for (let i = 0; i < frames.length; i += 2) {
    const ticks = frames[i], action = frames[i + 1]
    if (!Number.isInteger(ticks) || ticks < 1 || s.tick + ticks > maxTicks ||
        !Number.isInteger(action) || action < 0 || action > (mode === 'lava' ? 15 : 511 * 511)) return false
    for (let j = 0; j < ticks; j++) {
      advance(s, action)
      if (s.dead) return false
      if (height(s) >= 100) return i + 2 === frames.length && j === ticks - 1
    }
  }
  return false
}

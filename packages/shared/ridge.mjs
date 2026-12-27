// Build the spine first. Side shelves never replace the last solid way through.
// Coordinates are relative to the preceding anchor, not screen positions.
export function random(seed, zone) {
  let n = (seed ^ Math.imul(zone + 1, 0x9e3779b9)) >>> 0
  return (a, b) => {
    n = (n + 0x6d2b79f5) >>> 0
    let x = Math.imul(n ^ (n >>> 15), n | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return a + Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * (b - a + 1))
  }
}

const biomes = [
  ['grove', 'fork', 'stairs', 'ravine', 'tower', 'bridge', 'hive', 'arches', 'thorns'],
  ['lift', 'shaft', 'bridge', 'tower', 'arches', 'ravine', 'fork', 'hive', 'vault'],
  ['ice', 'stairs', 'tower', 'lift', 'thorns', 'shaft', 'hive', 'ravine', 'grove'],
  ['vents', 'bridge', 'vault', 'lift', 'thorns', 'arches', 'shaft', 'ravine', 'tower'],
  ['ice', 'vault', 'fork', 'hive', 'tower', 'vents', 'stairs', 'bridge', 'lift', 'thorns'],
]
const signature = ['grove', 'shaft', 'ice', 'vents', 'vault']
const natives = [
  ['guard', 'boar', 'bat', 'slime', 'mage'],
  ['bat', 'turret', 'mage', 'guard', 'slime'],
  ['boar', 'bat', 'mage', 'slime', 'guard'],
  ['mage', 'turret', 'slime', 'bat', 'boar'],
  ['turret', 'boar', 'guard', 'bat', 'mage'],
]

export function mountain(seed, zone, legacy = false) {
  const rand = random(seed, zone)
  // Armour is rolled separately so it never rerolls the route, loot or other enemies.
  const armoured = !legacy && random(seed ^ 0x651fe, zone)(1, 100) <= [23, 7, 16, 24, 30][zone]
  const rocks = [],
    mobs = [],
    loot = [],
    traps = [],
    path = []
  const pick = list => list[rand(0, list.length - 1)]
  const pool = biomes[zone].filter(k => k !== signature[zone])
  const rooms = [signature[zone]]
  const count = rand(4, 5) + Math.floor(zone / 2)
  while (rooms.length < count)
    rooms.splice(rand(0, rooms.length), 0, ...pool.splice(rand(0, pool.length - 1), 1))
  const refuge = rand(0, count - 1)
  let index = 0
  function rock(x, y, w, kind = 'rock') {
    const p = { id: rocks.length, x, y, w, kind, home: x, timer: 0, mark: path.length, room: index }
    rocks.push(p)
    return p
  }
  let at = rock(138, 0, 340, 'start')
  path.push(at)
  function step(dx, rise, w = rand(110, 157), kind = 'rock') {
    at = rock(at.x + dx, at.y - rise, w, kind)
    path.push(at)
    return at
  }
  function guard(p, kind = pick(natives[zone])) {
    const boss = kind === 'boss'
    const hp = boss
      ? (legacy ? [15, 23, 32, 39, 46] : [10, 15, 24, 30, 31])[zone]
      : { guard: 4, slime: 3, bat: 2, boar: 5, mage: 3, turret: 4 }[kind] + zone
    const cooldown = rand(49, 92)
    mobs.push({
      p,
      kind,
      x: p.x,
      y: p.y - (kind === 'bat' ? 75 : 0),
      hp,
      max: hp,
      armoured: boss && armoured,
      exposed: 0,
      direction: -1,
      stun: 0,
      cooldown,
      action: 0,
      age: cooldown,
      aim: p.x,
    })
  }
  function item(p, kind = 'gem') {
    loot.push({ p, kind, x: p.x, y: p.y - (kind === 'gem' ? 25 : 0), taken: false })
  }
  function hazard(p, kind = 'spikes', side = rand(0, 1) ? 1 : -1) {
    const x = p.x + side * (p.w / 2 - 29)
    traps.push({ p, kind, x, offset: rand(0, 159), height: kind === 'spikes' ? 18 : 0, warning: false })
  }
  // Space out short traversal sequences between combat rooms. A separate stream
  // keeps the room layout, guardians and gold unchanged when tuning the jumps.
  const roll = random(seed ^ 0x375ade, zone)
  const courses = new Map()
  for (let i = 0; i < zone; i++) {
    const start = Math.floor((i * count) / zone)
    const end = Math.floor(((i + 1) * count) / zone) - 1
    courses.set(roll(start, end), i)
  }

  let firstChasm = true
  function crossing(number) {
    // All distances are centre-to-centre. Launch and recovery are stable and
    // unguarded. Never require a dash directly off a moving or breaking ledge.
    const width = [0, 115, 93, 77, 62][zone]
    const high = [0, 155, 168, 183, 197][zone]
    const span = [0, 242, 260, 278, 296][zone]
    const long = zone >= 3 && (number === zone - 1 || (zone === 4 && number === 1))
    const climbFirst = roll(0, 1)
    const steps = 2 + Number(zone >= 2) + Number(zone === 4)
    for (let i = 0; i < steps; i++) {
      const finish = i === steps - 1
      const takeoff = long && i === steps - 2
      let kind = 'rock'
      if (finish) kind = 'ridge'
      else if (!takeoff) {
        if (zone === 2) kind = number ? 'ice' : 'lift'
        if (zone >= 3 && (i + number) % 2) kind = 'crack'
        else if (zone === 4) kind = 'lift'
      }
      const w = finish ? 155 : width + roll(0, 10)
      if (long && finish) {
        at.jump = 'dash'
        step(roll(399, 414) + (zone - 3) * 16, roll(53, 78), w, kind)
        // A visible target and a breather after the first wide gap.
        if (firstChasm) item(at, 'flower')
        firstChasm = false
      } else if ((i + climbFirst) % 2) {
        at.jump = 'climb'
        step(roll(160, 194), high - roll(0, 9), w, kind)
      } else {
        at.jump = 'span'
        // A lift can drift 36px. Leave space to correct in the air.
        const drift = at.kind === 'lift' || kind === 'lift' ? 30 : 0
        step(span - roll(0, 12) - drift, roll(32, 63), w, kind)
      }
    }
  }

  // An early, safe cache so even a short first expedition can fund the next.
  item(step(rand(236, 279), rand(26, 79), rand(124, 168)))
  for (const name of rooms) {
    const entry = at
    switch (name) {
      case 'grove': {
        // A short combat clearing below a canopy of narrow branches.
        const meadow = step(244, rand(-23, 48), 270)
        guard(meadow, 'boar')
        item(rock(at.x - 64, at.y - 136, 84, 'high'))
        const other = step(242, rand(14, 48), 170)
        guard(other, 'slime')
        item(rock(at.x - 80, at.y - 150, 106, 'high'))
        item(step(173, rand(83, 116)), 'chest')
        guard(at)
        break
      }
      case 'fork':
      case 'vault': {
        step(169, 50, 136, 'fork')
        const span = rand(3, 5),
          cache = rand(0, span - 1)
        for (let i = 0; i < span; i++) {
          const high = step(
            rand(168, 211),
            i === 0 ? 122 : rand(-20, 55),
            rand(87, 120),
            i === 1 ? 'crack' : 'high',
          )
          const low = rock(at.x + rand(-14, 14), at.y + rand(145, 186), 154, 'low')
          if (i === cache) {
            item(low, 'chest')
            guard(low)
          } else if (name === 'vault') hazard(low, 'vent')
          else guard(low)
          if (i === span - 1 || (name === 'vault' && i === 0))
            guard(high, name === 'vault' ? 'turret' : 'mage')
          else item(high)
        }
        step(177, -60, 162)
        break
      }
      case 'tower':
      case 'shaft': {
        // A switchback above the entrance. Leave space to jump back across.
        const n = rand(3, 5)
        step(184, 71, 143)
        for (let i = 0; i < n; i++) {
          const right = i % 2 === 0
          const p = step(
            right ? 155 : -155,
            rand(110, 148) + zone * 6,
            rand(98, 134) - zone * 5,
            name === 'shaft' && i === 1 ? 'lift' : 'rock',
          )
          if (i === 1 || i === n - 1) guard(p, name === 'shaft' ? 'bat' : 'slime')
          else item(p)
        }
        item(rock(entry.x - 6, at.y + 70, 111, 'nook'), 'chest')
        if (at.x === entry.x + 184) step(156, 65, 123)
        break
      }
      case 'bridge':
      case 'ice': {
        const ice = name === 'ice'
        const length = rand(4, 6)
        for (let i = 0; i < length; i++) {
          const p = step(
            rand(152, 211) + zone * 11,
            rand(-26, 45),
            (ice ? 154 : 115) - zone * 6,
            ice ? 'ice' : i % 3 === 0 ? 'crack' : 'rock',
          )
          if (i === 1 || i === 3) hazard(p, ice ? 'teeth' : 'spikes')
          else if (i === 2) guard(p, ice ? 'boar' : 'bat')
          else item(p)
        }
        break
      }
      case 'thorns':
      case 'vents': {
        const vent = name === 'vents'
        for (let i = 0; i < 3; i++) {
          const p = step(rand(213, 243), rand(12, 65), rand(179, 208))
          hazard(p, vent ? 'vent' : i === 1 ? 'teeth' : 'spikes', i === 1 ? -1 : 1)
          if (i === 1) guard(p, 'bat')
          else item(p)
        }
        guard(step(200, 63, 131), vent ? 'mage' : 'guard')
        break
      }
      case 'ravine': {
        // Two ways through a chasm: lose height for loot or dash across thin outcrops.
        const pit = step(193, -111, 150)
        guard(pit)
        item(step(183, -66, 170), 'chest')
        guard(at, 'slime')
        item(rock(entry.x + 225, entry.y - 77, 88, 'crack'))
        item(rock(entry.x + 446, entry.y - 109, 88, 'high'))
        hazard(step(187, 103, 158), 'spikes')
        guard(step(176, 106), 'bat')
        step(163, 93)
        break
      }
      case 'stairs': {
        for (let i = 0; i < 4; i++) {
          const p = step(rand(123, 158) + zone * 8, rand(87, 131) + zone * 10, rand(96, 128) - zone * 6)
          if (i % 2) guard(p, i === 1 ? 'slime' : 'mage')
          else item(p)
        }
        break
      }
      case 'lift': {
        for (let i = 0; i < 4; i++) {
          const p = step(184, rand(36, 85), 115, i === 2 ? 'rock' : 'lift')
          if (i === 2) guard(p, 'turret')
          else item(p)
        }
        break
      }
      case 'arches': {
        for (let i = 0; i < 2; i++) {
          guard(step(169, 108, 124), i ? 'mage' : 'guard')
          const p = step(rand(187, 222), -69, 165)
          hazard(p, 'teeth')
          item(rock(p.x, p.y - 167, 83, 'nook'))
        }
        break
      }
      case 'hive': {
        for (let i = 0; i < 4; i++) {
          const p = step(rand(156, 224), rand(12, 76), rand(100, 136))
          if (i % 2 === 0) guard(p, 'bat')
          else item(p)
        }
        break
      }
    }
    const ridge = step(185, rand(41, 85), 146, 'ridge')
    item(ridge)
    if (index === refuge) {
      // A healing detour, above the incoming path and away from the camp.
      ridge.refuge = true
      item(rock(ridge.x - 114, ridge.y - 164, 107, 'nook'))
      item(rock(ridge.x - 298, ridge.y - 252, 122, 'nook'), 'flower')
    }
    if (courses.has(index)) crossing(courses.get(index))
    index++
  }
  const arena = step(327, 42, 462, 'arena')
  guard(arena, 'boss')
  // High flanking perches provide cover from the ground rush.
  for (const side of [-1, 1]) rock(arena.x + side * 142, arena.y - 129, 115, 'nook')
  const camp = step(405, 67, 262, 'camp')
  for (const p of rocks) p.mark = Math.min(99, Math.floor((p.mark * 100) / (path.length - 1)))
  const base = path[0]
  return { rocks, mobs, loot, traps, path, rooms, camp, floor: base, safe: base, x: base.x, y: base.y }
}

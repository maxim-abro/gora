// Deterministic game rules, free of DOM and server dependencies. Heights grow up.
// A flight is evaluated analytically, so a dropped frame can't skip a thin ledge.
export const rise = 78
export const start = { level: 0, x: 104 }
export const dayNumber = () => Math.floor(Date.now() / 86400000)

export function route(day) {
  function random(n) {
    let v = Math.imul(day + 1, 0x9e3779b1) ^ Math.imul(n + 11, 0x45d9f3b)
    v = Math.imul(v ^ (v >>> 16), 0x7feb352d)
    v = Math.imul(v ^ (v >>> 15), 0x846ca68b)
    return (v ^ (v >>> 16)) >>> 0
  }
  // Each ten-step section starts at a broad camp. Generate only the visited part.
  const ledges = []
  return function ledge(level) {
    while (ledges.length <= level) {
      const i = ledges.length
      const r = random(i)
      const camp = i % 10 === 0
      let x = 200
      if (!camp) {
        const last = ledges[i - 1].x
        const shift = 92 + r % 55
        const right = last - shift < 51 || (last + shift <= 349 && (r & 256))
        x = [200, 230, 326, 186, 72][i] ?? last + (right ? shift : -shift)
      }
      const width = camp ? 400 : ([0, 110, 88, 98, 84][i] ?? 76 + (r >>> 10) % 17 - Math.min(37, i))
      const wind = i < 10 || camp || (r & 1024) ? 0 : (r & 64 ? 1 : -1) * Math.min(94, i + 32)
      ledges.push({ level: i, x, width, wind, camp })
    }
    return ledges[level]
  }
}

export function position(flight, t) {
  const x = flight.x + flight.vx * t + flight.wind * t * t / 2
  return {
    x: Math.max(10, Math.min(390, x)),
    y: flight.y + flight.vy * t - 540 * t * t,
  }
}

// One small integer per jump. Vertical angle = 0, right positive, power 1..100.
export function jump(ledge, from, input) {
  if (!Number.isInteger(input) || input < 0 || input >= 14100) throw new RangeError('Jump')
  const angle = (Math.floor(input / 100) - 70) * Math.PI / 180
  const power = (input % 100 + 1) / 100
  const vy = 555 * power * Math.cos(angle)
  const flight = {
    x: from.x, y: from.level * rise, vx: 470 * power * Math.sin(angle), vy,
    wind: ledge(from.level).wind,
  }
  // Test intersections on the descending branch only, from highest to lowest.
  for (let i = from.level + 1; i >= 0; i--) {
    const d = vy * vy - 2160 * (i - from.level) * rise
    if (d < 0) continue
    const duration = (vy + Math.sqrt(d)) / 1080
    const x = position(flight, duration).x
    const platform = ledge(i)
    if (Math.abs(x - platform.x) <= platform.width / 2 + 3)
      return { ...flight, duration, to: { x, level: i } }
  }
  throw new Error('Missing base camp')
}

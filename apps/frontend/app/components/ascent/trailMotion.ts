import type { Run } from '@gora/shared/expedition.mjs'

type Point = { x: number; y: number }

// Only presentation is delayed by one tick. Simulation, hit tests and the replay
// use exactly the same 60 Hz states on every display.
export function trailMotion() {
  const prior = new WeakMap<Point, Point>()
  let savedTick = -1
  let stride = 0

  function remember(point: Point) {
    const sample = prior.get(point)
    if (sample) {
      sample.x = point.x
      sample.y = point.y
    } else prior.set(point, { x: point.x, y: point.y })
  }

  function capture(s: Run) {
    if (!s.tick) stride = 0
    // Accumulate actual travel, not elapsed wall time. Being carried by a
    // moving platform or standing still must not start a walk cycle.
    const last = prior.get(s)
    if (last && s.floor && !s.dash && Math.abs(s.vx) > 1) stride += Math.min(5, Math.abs(s.x - last.x))
    remember(s)
    for (const p of s.rocks) if (p.kind === 'lift') remember(p)
    for (const m of s.mobs) if (m.hp) remember(m)
    for (const b of s.shots) remember(b)
    savedTick = s.tick
  }

  function sample(s: Run, alpha: number) {
    const t = savedTick === s.tick - 1 && s.phase === 'play' ? Math.min(1, Math.max(0, alpha)) : 1
    const prev = prior.get(s) ?? s
    // A respawn is a cut, not a very fast flight through terrain.
    const snap = Math.abs(prev.y - s.y) > 24 || Math.abs(prev.x - s.x) > 24
    const mix = (a: number, b: number) => a + (b - a) * t
    const x = snap ? s.x : mix(prev.x, s.x)
    const y = snap ? s.y : mix(prev.y, s.y)
    const step = stride + (snap ? 0 : Math.min(5, Math.abs(x - prev.x)))
    return {
      x,
      y,
      snap,
      step,
      t,
      xOf: (p: Point) => mix(prior.get(p)?.x ?? p.x, p.x),
      yOf: (p: Point) => mix(prior.get(p)?.y ?? p.y, p.y),
    }
  }
  return { capture, sample }
}

// A quadratic transition into each edge avoids a sharp change in camera
// velocity when a double jump moves into the top of the viewport.
function softLimit(value: number, low: number, high: number, pad: number) {
  if (high <= low) return low
  const size = Math.min(pad, (high - low) / 2)
  if (value < low + size) return low + Math.max(0, value - low + size) ** 2 / (4 * size)
  if (value > high - size) return high - Math.max(0, high + size - value) ** 2 / (4 * size)
  return value
}
export function trailCamera() {
  let cx = 0,
    cy = 0,
    look = 0.36
  function reset(x: number, y: number) {
    cx = x
    cy = y
    look = 0.36
  }
  function follow(s: Run, hero: Point, view: number, depth: number, dt: number) {
    const blend = 1 - Math.exp(-dt * 9)
    cx += (hero.x - cx) * blend
    const anchor = s.floor?.y ?? Math.min(s.safe.y, hero.y + 115)
    cy += (anchor - cy) * blend
    if (s.vx) look += ((s.vx < 0 ? 0.58 : 0.36) - look) * (1 - Math.exp(-dt * 2.7))
    return {
      left: softLimit(cx - view * look, 0, s.camp.x + 130 - view, view * 0.09),
      top: softLimit(
        cy - depth * (depth > view ? 0.59 : 0.65),
        hero.y - depth * 0.86,
        hero.y - depth * 0.24,
        depth * 0.08,
      ),
    }
  }
  return { reset, follow }
}

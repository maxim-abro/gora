import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, baseCamp, expedition } from '@gora/shared/expedition.mjs'
import { trailCamera, trailMotion } from '../app/components/ascent/trailMotion.ts'

function jump(hz) {
  const s = expedition(baseCamp(0))
  const motion = trailMotion()
  const camera = trailCamera()
  camera.reset(s.x, s.y)
  const frames = []
  for (let i = 0; i <= hz; i++) {
    const ticks = (60 * i) / hz
    while (s.tick < Math.floor(ticks)) {
      motion.capture(s)
      advance(s, s.tick === 14 || s.tick === 32 ? 6 : 2)
    }
    const hero = motion.sample(s, ticks - s.tick)
    const { left, top } = camera.follow(s, hero, 904, 508, 1 / hz)
    assert.ok(hero.y - top >= 0.24 * 508 - 0.001 && hero.y - top <= 0.86 * 508 + 0.001)
    if (ticks > 17 && ticks < 59) frames.push({ x: hero.x, screenX: hero.x - left })
  }
  return { frames, s }
}

test('running double jump advances on every displayed frame at 30–240 Hz with identical physics', () => {
  const reference = jump(60).s
  for (const hz of [30, 60, 90, 120, 144, 165, 240]) {
    const { frames, s } = jump(hz)
    assert.deepEqual(s, reference)
    for (let i = 1; i < frames.length; i++) {
      const dx = frames[i].x - frames[i - 1].x
      assert.ok(Math.abs(dx * hz - 60 * 4.65) < 1e-6)
      assert.ok(frames[i].screenX > frames[i - 1].screenX)
    }
  }
})

test('moving platforms, creatures and projectiles use the same fraction as the hero', () => {
  const s = expedition({ ...baseCamp(0), zone: 1 })
  const motion = trailMotion()
  const lift = s.rocks.find(p => p.kind === 'lift')
  const mob = s.mobs[0]
  const shot = { x: 82, y: 1, vx: 4, vy: -2, life: 22 }
  s.shots.push(shot)
  motion.capture(s)
  s.tick++
  for (const p of [s, lift, mob, shot]) {
    p.x += 8
    p.y -= 4
    const f = motion.sample(s, 0.25)
    assert.equal(f.xOf(p), p.x - 6)
    assert.equal(f.yOf(p), p.y + 3)
  }
  const fresh = { x: 4, y: 8 }
  assert.equal(motion.sample(s, 0.25).xOf(fresh), fresh.x)
})

test('respawns and a new stage never interpolate across the map', () => {
  const s = expedition(baseCamp(2))
  const motion = trailMotion()
  motion.capture(s)
  s.tick++
  s.y += 230
  assert.equal(motion.sample(s, 0.5).y, s.y)
  const next = expedition(baseCamp(5))
  assert.equal(motion.sample(next, 0).x, next.x)
  assert.equal(motion.sample(next, 0).y, next.y)
})

import { advance } from '../expedition.mjs'

// Walk towards the next ledge and swing. Dash only at the marked chasms.
// Use the same input policy at every power level, including against keepers.
export function play(s, combatDash = false) {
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
    // Optional comparison: dash at a shield on sight without waiting for a flash.
    if (
      combatDash &&
      fight &&
      boss.armoured &&
      !boss.exposed &&
      !s.dash &&
      s.facing * (boss.x - s.x) > 0 &&
      Math.abs(boss.x - s.x) < 105 &&
      Math.abs(s.y - boss.y) < 56
    )
      mask |= 8
    if (frames.at(-1) === mask) frames[frames.length - 2]++
    else frames.push(1, mask)
    advance(s, mask)
  }
  return frames
}

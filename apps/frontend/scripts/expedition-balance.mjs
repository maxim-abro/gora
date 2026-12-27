import assert from 'node:assert/strict'
import {
  baseCamp,
  expedition,
  prices,
  restart,
  settle,
  zones,
  restore,
  prerequisite,
} from '@gora/shared/expedition.mjs'
import { play } from '@gora/shared/test/expedition-pilot.mjs'

const common = { boots: 1, purse: 1, sun: 1, impact: 1, blood: 1, combo: 1, magnet: 1, spark: 1 }
const builds = {
  base: {},
  first: { sword: 1, heart: 1 },
  medium: { ...common, sword: 2, heart: 2, crit: 2, reach: 1 },
  advanced: { ...common, sword: 3, heart: 4, crit: 3, precision: 1, reach: 2 },
  full: Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, v.length])),
}
const combatDash = process.argv.includes('--dash')
const runs = Number(process.argv[2] ?? 100),
  start = Number(process.argv[3] ?? 0)
assert(
  Number.isSafeInteger(runs) && runs > 0 && Number.isInteger(start) && start >= 0 && start + runs <= 2 ** 32,
)
console.log(
  combatDash ? 'Combat dash' : 'Standard',
  'Seeds',
  start,
  '…',
  start + runs - 1,
  '· cumulative clears from base camp, timeouts count as losses',
)
for (const [name, perks] of Object.entries(builds)) {
  const template = baseCamp(start)
  Object.assign(template.perks, perks)
  if (perks.combo) template.loadout = ['combo', 'magnet', 'spark']
  for (const key of Object.keys(perks))
    assert.equal(prerequisite({ ...template, perks: { ...template.perks, [key]: 0 } }, key), null)
  const build = restore(template)
  assert.deepEqual(build.perks, template.perks)
  assert.deepEqual(build.loadout, template.loadout)
  const passed = zones.map(() => 0)
  let timeouts = 0
  for (let seed = start; seed < start + runs; seed++) {
    let save = restart(build, seed)
    for (let i = 0; i < zones.length; i++) {
      const s = expedition(save)
      assert.equal(s.zone, i)
      assert.equal(s.seed, seed)
      assert.equal(s.hp, save.hp)
      const frames = play(s, combatDash)
      if (s.phase === 'play' || frames.length > 2400) {
        timeouts++
        break
      }
      if (s.phase === 'dead') break
      assert.equal(s.phase, i === zones.length - 1 ? 'summit' : 'camp')
      passed[i]++
      // settle carries remaining health (including the camp heal), kills and loot.
      save = settle(save, s)
      assert.equal(save.hp, s.hp)
    }
  }
  console.log(
    name,
    passed.join(' '),
    passed.map(n => ((100 * n) / runs).toFixed(1) + '%').join(' '),
    'timeouts',
    timeouts,
  )
}

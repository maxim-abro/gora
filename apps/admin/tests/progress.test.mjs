import test from 'node:test'
import assert from 'node:assert/strict'
import { progressEdit, suggestedXp, validAmount } from '../src/progress.ts'

const player = {
  revision: '1:55:5:110',
  xp: 55,
  balance: 5,
  achievements: [
    { id: 'first', unlocked: true, bonus: 15 },
    { id: 'raid', unlocked: true, bonus: 15 },
    { id: 'choice', unlocked: false, bonus: 25 },
  ],
}

test('Editing badges previews only the net change and cannot make XP negative', () => {
  const toggled = new Set(['first', 'choice'])
  assert.equal(suggestedXp(player, toggled), 65)
  assert.equal(suggestedXp(player, new Set(['first','raid'])), 55)
  assert.equal(suggestedXp({...player, xp: 5}, new Set()), 0)
  assert.deepEqual(progressEdit(player, '77', '0', toggled), {
    revision: player.revision, xp: 77, balance: 0, unlocked: ['first','choice'],
  })
})
test('XP and gems require whole, non-negative amounts and known badges', () => {
  for (const bad of ['-1', '1.2', '1e5', '12 3', '', ' ', '1000000001', 'Infinity']) {
    assert.equal(validAmount(bad), false)
    assert.equal(progressEdit(player, bad, '1', new Set()), undefined)
    assert.equal(progressEdit(player, '0', bad, new Set()), undefined)
  }
  assert.equal(progressEdit(player, '1', '2', new Set(['other'])), undefined)
})

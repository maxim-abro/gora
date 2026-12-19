import test from 'node:test'
import assert from 'node:assert/strict'
import { collections, tiers, slotKeys, itemName, tint, nickStyle } from '../app/cosmetics.ts'

test('shop has a named, legible design for every rarity and slot', () => {
  assert.deepEqual(collections, ['frost', 'neon', 'sun'])
  assert.deepEqual(slotKeys, ['frame', 'background', 'nickname'])
  assert.deepEqual(tiers, ['common', 'uncommon', 'rare', 'epic', 'legendary'])
  const names = new Set()
  const colors = new Set()
  for (const theme of collections) {
    for (const rarity of tiers) {
      const style = { theme, rarity }
      assert.ok(itemName(style))
      names.add(itemName(style))
      assert.match(tint(style), /^#[0-9a-f]{6}$/i)
      assert.equal(nickStyle(style).color, tint(style))
      colors.add(tint(style))
    }
  }
  assert.equal(colors.size, 15)
  assert.equal(names.size, 15)
  assert.equal(nickStyle(undefined), undefined)
})

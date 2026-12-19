import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { collections, tiers, slotKeys, itemName, tint, nickAttrs, artPath, frameShape } from '../app/cosmetics.ts'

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
      assert.equal(nickAttrs(style).style.color, tint(style))
      assert.equal(nickAttrs(style)['data-legendary-nick'], rarity === 'legendary' ? theme : undefined)
      colors.add(tint(style))
    }
  }
  assert.equal(colors.size, 15)
  assert.equal(names.size, 15)
  assert.equal(nickAttrs(undefined), undefined)
})

test('each style has its own pixel art for the avatar and profile', () => {
  const designs = new Set()
  for (const theme of collections) {
    for (const rarity of tiers) {
      const style = { theme, rarity }
      assert.ok(['circle', 'square', 'cut', 'oct'].includes(frameShape(style)))
      for (const [kind, w, h] of [['frame', 96, 96], ['scene', 320, 144]]) {
        const file = artPath(style, kind)
        const png = readFileSync(new URL('../public' + file, import.meta.url))
        assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', file)
        assert.equal(png.readUInt32BE(16), w, file)
        assert.equal(png.readUInt32BE(20), h, file)
        designs.add(png.toString('base64'))
      }
    }
  }
  assert.equal(designs.size, 30)
})

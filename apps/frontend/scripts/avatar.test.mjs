import { test } from 'node:test'
import assert from 'node:assert/strict'
import { avatarLayers, avatarSize } from '../app/avatar.ts'

const player = '33acff0e-939c-4530-9666-f71311630836'

test('the portrait is stable across renders, UUID casing and render order', () => {
  const avatar = avatarLayers(player)
  assert.notDeepEqual(avatarLayers(player.slice(0, -1) + '7'), avatar)
  assert.deepEqual(avatarLayers(player.toUpperCase()), avatar)
  assert.deepEqual(avatarLayers(player), avatar)
})

test('players sharing the old prefix get distinct, fully painted pixel portraits', () => {
  const portraits = new Set()
  for (let i = 0; i < 256; i++) {
    const layers = avatarLayers(player.slice(0, -2) + i.toString(16).padStart(2, '0'))
    portraits.add(JSON.stringify(layers))
    const pixels = new Set()
    for (const { fill, path } of layers) {
      assert.match(fill, /^#[0-9a-f]{6}$/)
      const runs = [...path.matchAll(/M(\d+) (\d+)H(\d+)v1H(\d+)Z/g)]
      assert.equal(runs.map(r => r[0]).join(''), path)
      for (const [, start, y, end, back] of runs) {
        assert.equal(start, back)
        assert.ok(+start < +end && +end <= avatarSize && +y < avatarSize)
        for (let x = +start; x < +end; x++) pixels.add(y * avatarSize + x)
      }
    }
    assert.equal(pixels.size, avatarSize ** 2)
  }
  assert.equal(portraits.size, 256)
})

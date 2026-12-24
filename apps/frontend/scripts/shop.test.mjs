import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  craftRecipes, craftExtras,
  collections, tiers, slotKeys, itemName, tint, nickAttrs, artPath, frameShape, stackInventory, isCollectionAchievement, collectionAlbum,
} from '../app/cosmetics.ts'

test('craft recipes protect worn items and auto-fill keeps one of every design', () => {
  const rules = { count: 10, upgrades: { common: 'uncommon', uncommon: 'rare', rare: 'epic' } }
  const base = { theme: 'frost', rarity: 'common', slot: 'frame', equipped: false }
  const items = [
    { ...base, id: 'spare' },
    { ...base, id: 'worn', equipped: true },
    { ...base, id: 'only', slot: 'nickname' },
    { ...base, id: 'equipped', slot: 'background', equipped: true },
    { ...base, id: 'rare', rarity: 'rare' },
    { ...base, id: 'epic', rarity: 'epic' },
    { ...base, id: 'serial', rarity: 'legendary' },
    ...Array.from({ length: 12 }, (_, i) => ({ ...base, theme: 'sun', id: 'copy' + i })),
  ]
  const before = structuredClone(items)
  const recipes = craftRecipes(items, rules)
  assert.deepEqual(recipes.map(r => [r.source, r.target, r.count]), [
    ['common', 'uncommon', 14], ['uncommon', 'rare', 0], ['rare', 'epic', 1],
  ])
  const { groups } = recipes[0]
  assert.deepEqual(groups[0].available.map(i => i.id), ['spare'])
  assert.equal(groups[1].available[0].id, 'only')
  const all = craftExtras(groups, [], 100)
  assert.deepEqual(all.map(item => item.id), ['spare', ...items.slice(8).map(item => item.id)])
  const rest = craftExtras(groups, all.slice(0, 3), rules.count)
  assert.deepEqual(rest, all.slice(3, 10))
  assert.deepEqual(craftExtras(groups, all.slice(0, 10), rules.count), [])
  assert.deepEqual(items, before)
})

test('the collection filter includes both pack and inventory achievements', () => {
  const badges = ['shop', 'inventory', 'games', 'tests', 'inventory'].map(project => ({ project }))
  assert.deepEqual(badges.filter(isCollectionAchievement), [badges[0], badges[1], badges[4]])
})

test('shop has a named, legible design for every rarity and slot', () => {
  assert.deepEqual(collections, ['frost', 'neon', 'sun', 'forest', 'racing', 'newyear', 'magic', 'citadel', 'ruins', 'vhs'])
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
  assert.equal(colors.size, collections.length * tiers.length)
  assert.equal(names.size, collections.length * tiers.length)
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
  assert.equal(designs.size, collections.length * tiers.length * 2)
})

test('inventory shows one card per theme, slot and rarity without changing the pack receipt', () => {
  assert.deepEqual(stackInventory([]), [])
  const base = { theme: 'frost', rarity: 'rare', slot: 'frame', equipped: false, serial: null }
  const items = [
    { ...base, id: 'new' },
    { ...base, id: 'sun', theme: 'sun' },
    { ...base, id: 'worn', equipped: true },
    { ...base, id: 'background', slot: 'background' },
    { ...base, id: 'common', rarity: 'common' },
    { ...base, id: 'old' },
  ]
  const before = structuredClone(items)
  const stacks = stackInventory(items)
  assert.deepEqual(stacks.map(({ item }) => item.id), ['worn', 'sun', 'background', 'common'])
  assert.deepEqual(stacks.map(({ keep }) => keep.id), ['worn', 'sun', 'background', 'common'])
  assert.deepEqual(stacks.map(({ copies }) => copies.length), [3, 1, 1, 1])
  assert.deepEqual(stacks[0].copies.map((copy) => copy.id), ['new', 'worn', 'old'])
  assert.deepEqual(items, before)
  const unequipped = stackInventory(items.map((item) => ({ ...item, equipped: false })))
  assert.equal(unequipped[0].item.id, 'new')
  assert.equal(unequipped[0].key, stacks[0].key)
})

test('numbered copies keep their serials and use the chosen ID for equipping', () => {
  const base = { theme: 'neon', rarity: 'legendary', slot: 'nickname', equipped: false }
  const items = [
    { ...base, id: 'b', serial: 19 },
    { ...base, id: 'a', serial: 2, equipped: true },
  ]
  const [group] = stackInventory(items)
  assert.equal(group.item.id, 'a')
  assert.deepEqual(group.copies.map((copy) => copy.serial), [19, 2])
  const [chosen] = stackInventory(items, { [group.key]: 'b' })
  assert.equal(chosen.item.id, 'b')
  assert.equal(chosen.item.equipped, false)
  assert.equal(chosen.keep.id, 'a')
  const [unworn] = stackInventory(items.map(i => ({ ...i, equipped: false })), { [group.key]: 'a' })
  assert.equal(unworn.keep.id, 'a')
  const [remaining] = stackInventory(items.slice(1), { [group.key]: 'b' })
  assert.equal(remaining.item.id, 'a')
  assert.equal(remaining.copies.length, 1)
})

test('the album shows every design and counts each discovery only in its own series', () => {
  const all = collectionAlbum([]).flatMap(series => series.designs)
  assert.equal(new Set(all.map(d => d.key)).size, 150)
  assert.equal(all.some(d => d.found), false)
  const forest = all.filter(d => d.item.theme === 'forest').map(d => d.item)
  const series = collectionAlbum([...forest, forest[0], all[0].item, all[0].item])
  assert.deepEqual(series.map(s => s.count), [1, 0, 0, 15, 0, 0, 0, 0, 0, 0])
  assert.equal(series[0].designs.filter(d => !d.found).length, 14)
  assert.equal(series[3].designs.every(d => d.found), true)
})

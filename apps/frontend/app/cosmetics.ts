import type { CosmeticDesign } from '@gora/shared'
import { collections, slotKeys, tiers } from '@gora/web/cosmetics'

export * from '@gora/web/cosmetics'

export function isCollectionAchievement({ project }: { project: string }) {
  return project === 'shop' || project === 'inventory'
}

const key = ({ theme, slot, rarity }: CosmeticDesign) => [theme, slot, rarity].join(':')

export function collectionAlbum(collected: CosmeticDesign[]) {
  const found = new Set(collected.map(key))
  return collections.map(theme => {
    const designs = slotKeys.flatMap(slot => tiers.map(rarity => {
      const item = { theme, slot, rarity }
      return { item, key: key(item), found: found.has(key(item)) }
    }))
    return { theme, designs, count: designs.filter(d => d.found).length }
  })
}

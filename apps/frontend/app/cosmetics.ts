import type { CosmeticDesign, CosmeticItem, ShopCatalog } from '@gora/shared'
import { collections, slotKeys, stackInventory, tiers } from '@gora/web/cosmetics'

export * from '@gora/web/cosmetics'

export function craftRecipes(items: CosmeticItem[], rules: NonNullable<ShopCatalog['craft']>) {
  const stacks = stackInventory(items)
  return tiers.flatMap(source => {
    const target = rules.upgrades[source]
    if (!target) return []
    const groups = stacks.filter(({ item }) => item.rarity === source).map(({ key, copies, keep }) => {
      // Offer spare copies first. Only a manual choice can use the last one.
      const spares = copies.filter(copy => !copy.equipped && copy.id !== keep.id)
      const available = keep.equipped ? spares : [...spares, keep]
      return { key, item: keep, available, spares, total: copies.length }
    }).filter(group => group.available.length)
    const count = groups.reduce((sum, group) => sum + group.available.length, 0)
    return [{ source, target, groups, count }]
  })
}

export function craftExtras(groups: ReturnType<typeof craftRecipes>[number]['groups'], selected: CosmeticItem[], limit: number) {
  const used = new Set(selected.map(item => item.id))
  return groups.flatMap(group => group.spares).filter(item => !used.has(item.id)).slice(0, Math.max(0, limit - used.size))
}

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

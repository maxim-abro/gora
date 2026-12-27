import type { CosmeticItem, CosmeticSlot, Outfit, Rarity } from '@gora/shared'
import { stackInventory, slots, itemName } from '~/cosmetics'

export function useInventoryFilters(items: ComputedRef<CosmeticItem[]>) {
  const filter = ref<CosmeticSlot | 'all'>('all')
  const rarity = ref<Rarity | 'all'>('all')
  const selectedCopies = ref<Record<string, string>>({})
  const stacks = computed(() => stackInventory(items.value, selectedCopies.value))
  const keptSerials = computed(() =>
    stacks.value
      .filter(({ copies, keep }) => copies.length > 1 && keep.serial)
      .map(({ keep }) => `${slots[keep.slot].toLowerCase()} «${itemName(keep)}» №${keep.serial}`),
  )
  const visible = computed(() =>
    stacks.value.filter(
      ({ item }) =>
        (filter.value === 'all' || item.slot === filter.value) &&
        (rarity.value === 'all' || item.rarity === rarity.value),
    ),
  )
  const equipped = computed(() => items.value.filter(item => item.equipped))
  const outfit = computed<Outfit>(() => Object.fromEntries(equipped.value.map(i => [i.slot, i])))
  return { filter, rarity, selectedCopies, stacks, keptSerials, visible, equipped, outfit }
}

import type { CosmeticItem, Inventory, SellDuplicates, SellStack } from '@gora/shared'
import type { useInventoryFilters } from './useInventoryFilters'
import { useSession } from '~/account'

export function useSellDuplicates(
  inventory: ShallowRef<Inventory | undefined>,
  filters: ReturnType<typeof useInventoryFilters>,
) {
  const { api } = useSession()
  const { stacks, selectedCopies } = filters
  const selling = ref(false)
  const sold = ref<number>()
  const sale = computed(() => inventory.value?.duplicateSale)

  async function sell(keeper?: CosmeticItem) {
    if (!sale.value) return
    selling.value = !keeper
    const quote = sale.value.quote
    const request: SellDuplicates | SellStack = keeper
      ? { quote, keepId: keeper.id }
      : { quote, keep: stacks.value.map(({ keep }) => keep.id) }
    const route = keeper ? '/progress/inventory/sell-stack' : '/progress/inventory/sell-duplicates'
    const result = await api<Inventory>(route + '?view=stacks', request)
    return () => {
      inventory.value = result
      sold.value = result.sold
      if (keeper) {
        const stack = stacks.value.find(({ keep }) => keep.id === keeper.id)
        if (stack) delete selectedCopies.value[stack.key]
      } else selectedCopies.value = {}
    }
  }
  return { sale, selling, sold, sell }
}

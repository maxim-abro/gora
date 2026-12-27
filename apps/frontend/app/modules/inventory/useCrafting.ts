import type { CraftItems, Inventory } from '@gora/shared'
import { ApiError, useSession } from '~/account'

export function useCrafting(state: {
  inventory: ShallowRef<Inventory | undefined>
  busy: Ref<boolean>
  error: Ref<string>
  loadError: Ref<string>
  owner: ComputedRef<string | undefined>
  sold: Ref<number | undefined>
  selectedCopies: Ref<Record<string, string>>
  load: () => Promise<void>
  begin: () => number
  isCurrent: (current: number) => boolean
}) {
  const { api, scheduleProgressRefresh } = useSession()
  const { inventory, busy, error, loadError, owner, sold, selectedCopies, load, begin, isCurrent } = state
  async function craft(ingredients: string[]) {
    if (busy.value || !inventory.value?.craftRevision || !owner.value || loadError.value) return
    const current = begin()
    busy.value = true
    sold.value = undefined
    error.value = ''
    try {
      const body: CraftItems = { ingredients, revision: inventory.value.craftRevision }
      const result = await api<Inventory>('/progress/inventory/craft', body)
      if (!isCurrent(current)) return
      inventory.value = result
      selectedCopies.value = {}
      scheduleProgressRefresh()
      return result.items.find(item => item.id === result.crafted)
    } catch (e) {
      if (!isCurrent(current)) return
      if (e instanceof ApiError && ['INVENTORY_CHANGED', 'INVALID_CRAFT'].includes(e.code)) {
        busy.value = false
        await load()
      }
      throw e
    } finally {
      if (isCurrent(current)) busy.value = false
    }
  }
  return { craft }
}

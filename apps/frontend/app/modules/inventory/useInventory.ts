import type { CosmeticItem, Inventory, ShopCatalog } from '@gora/shared'
import { useSession, ApiError, errorText } from '~/account'
import { collections, slotKeys, isCollectionAchievement } from '~/cosmetics'
import { useInventoryFilters } from './useInventoryFilters'
import { useCrafting } from './useCrafting'
import { useSellDuplicates } from './useSellDuplicates'
import { usePackOpening } from '../shop/usePackOpening'

export function useInventory(wardrobe: boolean) {
  const { api, account, progress, ready, scheduleProgressRefresh } = useSession()
  const route = useRoute()
  const catalog = shallowRef<ShopCatalog>()
  // The web client can be deployed before the API adds the new editions.
  const packThemes = computed(() => {
    const data = catalog.value
    return data ? collections.filter(theme => data.editions.some(e => e.theme === theme)) : collections
  })
  const inventory = shallowRef<Inventory>()
  const dialog = ref<HTMLDialogElement>()
  const loadError = ref('')
  const error = ref('')
  const busy = ref(false)
  const balance = computed(() => inventory.value?.balance ?? progress.value?.wallet?.balance)
  const seed = computed(() => progress.value?.wallet?.avatarSeed || account.value?.publicId || 'gora-shop')
  const nickname = computed(
    () =>
      account.value?.nickname ||
      (account.value ? 'Игрок ' + account.value.publicId.slice(0, 6).toUpperCase() : 'GORA'),
  )
  const items = computed(() => inventory.value?.items ?? [])
  const badges = computed(() => progress.value?.achievements.filter(isCollectionAchievement) ?? [])

  const filters = useInventoryFilters(items)
  const { selectedCopies, outfit } = filters
  const { sale, selling, sold, sell } = useSellDuplicates(inventory, filters)
  const {
    active,
    tier,
    revealing,
    waitSeconds,
    waitForPack,
    order,
    received,
    drops,
    bundles,
    stock,
    freePacks,
    priceFor,
    openPack,
  } = usePackOpening(catalog, inventory, items)
  const owner = computed(() => (ready.value ? account.value?.id : undefined))
  const short = computed(() => Math.max(0, priceFor(1) - (balance.value ?? 0)))
  const login = computed(() =>
    account.value?.mustChangePassword
      ? '/change-password'
      : '/login?next=' + (wardrobe ? 'inventory' : 'shop'),
  )
  let revision = 0

  async function load() {
    const current = ++revision
    loadError.value = ''
    try {
      const [data, closet] = await Promise.all([
        api<ShopCatalog>('/progress/shop'),
        owner.value && !account.value?.mustChangePassword
          ? api<Inventory>(
              route.query.tab === 'craft' ? '/progress/inventory' : '/progress/inventory?view=stacks',
            )
          : undefined,
      ])
      if (current !== revision) return
      catalog.value = data
      inventory.value = closet
    } catch (e) {
      if (current === revision) loadError.value = errorText(e)
    }
  }
  onMounted(() => {
    if (ready.value) void load()
  })
  watch([ready, owner, () => progress.value?.wallet?.resetVersion], () => {
    if (inventory.value) dialog.value?.close()
    received.value = []
    revealing.value = false
    inventory.value = undefined
    selectedCopies.value = {}
    selling.value = false
    sold.value = undefined
    error.value = ''
    busy.value = false
    order.value = undefined
    if (ready.value) void load()
  })
  onBeforeUnmount(() => {
    revision++
  })
  watch(
    () => progress.value?.wallet,
    (wallet, old) => {
      if (!wallet || !old || busy.value || !owner.value || order.value) return
      if (
        wallet.inventoryVersion !== old.inventoryVersion ||
        wallet.balance !== inventory.value?.balance ||
        wallet.freePacks !== inventory.value?.freePacks ||
        wallet.outfit?.levelFrame !== inventory.value?.equippedLevelFrame ||
        slotKeys.some(slot => {
          const equipped = outfit.value[slot]
          const style = wallet.outfit?.[slot]
          return style?.theme !== equipped?.theme || style?.rarity !== equipped?.rarity
        })
      )
        void load()
    },
  )

  // An admin may have returned a number since this page was opened.
  function refreshStock() {
    const current = revision
    void api<ShopCatalog>('/progress/shop')
      .then(data => {
        if (current === revision) catalog.value = data
      })
      .catch(() => {})
  }

  function inspect() {
    if (catalog.value) refreshStock()
    active.value = collections[0]
    received.value = []
    error.value = ''
    tier.value = 'legendary'
    order.value = undefined
    dialog.value?.showModal()
    if (dialog.value) dialog.value.scrollTop = 0
  }
  function dismiss() {
    if (busy.value) return
    dialog.value?.close()
  }
  function reset() {
    if (order.value) void load()
    revealing.value = false
    active.value = undefined
    order.value = undefined
    error.value = ''
    received.value = []
  }

  const { craft } = useCrafting({
    inventory,
    busy,
    error,
    loadError,
    owner,
    sold,
    selectedCopies,
    load,
    begin: () => ++revision,
    isCurrent: current => current === revision,
  })
  async function change(item: CosmeticItem | { frameLevel: number } | 'sell' | 1 | 5, keeper?: CosmeticItem) {
    if (busy.value || !inventory.value || !catalog.value || !owner.value) return
    if (order.value && item !== (order.value.count ?? 1)) return
    if (typeof item === 'number' && (!active.value || waitSeconds.value)) return
    const current = ++revision
    error.value = ''
    sold.value = undefined
    busy.value = true
    try {
      if (item === 'sell') {
        const apply = await sell(keeper)
        if (!apply || current !== revision) return
        apply()
      } else if (typeof item === 'number') {
        const apply = await openPack(item)
        if (!apply || current !== revision) return
        apply()
        dialog.value?.scrollTo(0, 0)
        refreshStock()
      } else {
        const reward = 'frameLevel' in item
        const url = '/progress/inventory/' + (reward ? 'level-frame' : 'equip')
        const result = await api<Inventory>(
          url + (wardrobe ? '?view=stacks' : ''),
          reward
            ? {
                frameLevel: item.frameLevel,
                equipped: inventory.value.equippedLevelFrame !== item.frameLevel,
              }
            : { id: item.id, equipped: !item.equipped },
        )
        if (current !== revision) return
        inventory.value = result
      }
      scheduleProgressRefresh()
    } catch (e) {
      if (current !== revision) return
      if (e instanceof ApiError && e.code === 'INVENTORY_CHANGED') {
        error.value = 'Инвентарь изменился. Проверь состав и сумму перед продажей.'
        busy.value = selling.value = false
        void load()
      } else if (typeof item === 'number' && e instanceof ApiError && e.status === 429) {
        // Keep the original order ID in case an earlier response was lost.
        waitForPack(e.retryAfterSeconds ?? 5)
      } else if (e instanceof ApiError && ['ORDER_CHANGED', 'INSUFFICIENT_CRYSTALS'].includes(e.code)) {
        error.value =
          e.code === 'ORDER_CHANGED'
            ? 'Покупки или цена изменились. Проверь баланс и подтверди заново.'
            : 'Не хватает кристаллов.'
        order.value = undefined
        busy.value = false
        void load()
      } else {
        error.value = order.value
          ? 'Не удалось подтвердить покупку. Повтори этот запрос без двойного списания.'
          : errorText(e)
      }
    } finally {
      if (current === revision) busy.value = selling.value = false
    }
  }
  return {
    account,
    ready,
    inventory,
    catalog,
    packThemes,
    dialog,
    loadError,
    error,
    busy,
    balance,
    seed,
    nickname,
    items,
    badges,
    active,
    tier,
    revealing,
    waitSeconds,
    order,
    drops,
    bundles,
    stock,
    short,
    freePacks,
    priceFor,
    login,
    load,
    inspect,
    dismiss,
    reset,
    change,
    craft,
    sale,
    selling,
    sold,
    ...filters,
  }
}

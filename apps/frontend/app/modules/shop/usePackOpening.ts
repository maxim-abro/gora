import type { CosmeticItem, Inventory, OpenPack, PackTheme, Rarity, ShopCatalog } from '@gora/shared'
import { useSession } from '~/account'

export function usePackOpening(
  catalog: ShallowRef<ShopCatalog | undefined>,
  inventory: ShallowRef<Inventory | undefined>,
  items: ComputedRef<CosmeticItem[]>,
) {
  const { api } = useSession()
  const active = ref<PackTheme>()
  const revealing = ref(false)
  const tier = ref<Rarity>('rare')
  const waitSeconds = ref(0)
  let waitTimer: number | undefined

  function waitForPack(seconds: number) {
    const until = Date.now() + seconds * 1000
    waitSeconds.value = seconds
    waitTimer = window.setInterval(() => {
      waitSeconds.value = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      if (!waitSeconds.value) window.clearInterval(waitTimer)
    }, 1000)
  }

  const order = ref<OpenPack>()
  const freePacks = computed(() => inventory.value?.freePacks ?? 0)
  function priceFor(count: 1 | 5) {
    return Math.max(0, count - freePacks.value) * (catalog.value?.price ?? 0)
  }
  // A background inventory refresh collapses duplicates. Keep every item in receipt
  // order, but use the latest equipped state when the copy is present.
  const received = shallowRef<CosmeticItem[]>([])
  const byId = computed(() => new Map(items.value.map(item => [item.id, item])))
  const drops = computed(() => received.value.map(item => byId.value.get(item.id) ?? item))
  const bundles = computed(() =>
    Array.from({ length: Math.ceil(drops.value.length / 3) }, (_, i) => drops.value.slice(i * 3, i * 3 + 3)),
  )
  const stock = computed(() => catalog.value?.editions.filter(e => e.theme === active.value) ?? [])

  onBeforeUnmount(() => window.clearInterval(waitTimer))
  async function openPack(count: 1 | 5) {
    if (
      !catalog.value ||
      !inventory.value ||
      catalog.value.pack !== 'mixed' ||
      (count === 5 && catalog.value.bulkSize !== 5)
    )
      return
    order.value ??= {
      price: priceFor(count),
      ...(inventory.value.freePacks !== undefined && { free: Math.min(freePacks.value, count) }),
      ...(count === 5 && { count }),
      opened: inventory.value.opened,
      order: crypto.randomUUID(),
    }
    const result = await api<Inventory>('/progress/shop/open?view=stacks', order.value)
    return () => {
      inventory.value = result
      received.value = (result.received ?? [])
        .map(id => byId.value.get(id))
        .filter((item): item is CosmeticItem => !!item)
      revealing.value =
        drops.value.length === 3 * count && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      order.value = undefined
    }
  }
  return {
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
  }
}

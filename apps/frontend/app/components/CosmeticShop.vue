<script setup lang="ts">
import type {
  CosmeticItem,
  CosmeticSlot,
  Inventory,
  OpenPack,
  Outfit,
  PackTheme,
  Rarity,
  SellDuplicates,
  SellStack,
  ShopCatalog,
} from '@gora/shared'
import { Backpack, Check, ChevronRight, Flag, Layers, ShoppingBag, Sparkles, Trophy, X } from '@lucide/vue'
import { useSession, ApiError, errorText } from '~/account'
import { collections, themes, designColor, rarities, tiers, slots, slotKeys, nickAttrs, stackInventory, itemName, isCollectionAchievement } from '~/cosmetics'

const { wardrobe = false } = defineProps<{ wardrobe?: boolean }>()
const { api, account, progress, ready, scheduleProgressRefresh } = useSession()
const route = useRoute()
const album = computed(() => route.query.tab === 'collections')
const catalog = shallowRef<ShopCatalog>()
const inventory = shallowRef<Inventory>()
const active = ref<PackTheme>()
// The series being previewed in the universal pack must never change the order.
const racing = ref(false)
const canOpen = computed(() => catalog.value?.pack === 'mixed' && (!racing.value || catalog.value.racing))
const packName = computed(() => racing.value ? 'Пак «Гран-при»' : 'Универсальный пак')
const revealing = ref(false)
const tier = ref<Rarity>('rare')
const filter = ref<CosmeticSlot | 'all'>('all')
const rarity = ref<Rarity | 'all'>('all')
const dialog = ref<HTMLDialogElement>()
const loadError = ref('')
const error = ref('')
const busy = ref(false)
const selling = ref(false)
const sold = ref<number>()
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
const received = ref<string[]>([])
const balance = computed(() => inventory.value?.balance ?? progress.value?.wallet?.balance)
const {state:legal}=useLegal()
const seed = computed(() => progress.value?.wallet?.avatarSeed || account.value?.publicId || 'gora-shop')
const nickname = computed(
  () =>
    account.value?.nickname ||
    (account.value ? 'Игрок ' + account.value.publicId.slice(0, 6).toUpperCase() : 'GORA'),
)
const items = computed(() => inventory.value?.items ?? [])
const selectedCopies = ref<Record<string, string>>({})
const stacks = computed(() => stackInventory(items.value, selectedCopies.value))
const badges = computed(() => progress.value?.achievements.filter(isCollectionAchievement) ?? [])
const sale = computed(() => inventory.value?.duplicateSale)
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
const equipped = computed(() => items.value.filter((item) => item.equipped))
const outfit = computed<Outfit>(() => Object.fromEntries(equipped.value.map((i) => [i.slot, i])))
// The inventory has its own sorting. Preserve receipt order to display each pack together.
const drops = computed(() => {
  if (!received.value.length) return []
  const byId = new Map(items.value.map(item => [item.id, item]))
  return received.value.map(id => byId.get(id)).filter((item): item is CosmeticItem => !!item)
})
const bundles = computed(() => Array.from({ length: Math.ceil(drops.value.length / 3) },
  (_, i) => drops.value.slice(i * 3, i * 3 + 3)))
const stock = computed(() => catalog.value?.editions.filter((e) => e.theme === active.value) ?? [])
const owner = computed(() => (ready.value ? account.value?.id : undefined))
const short = computed(() => Math.max(0, (catalog.value?.price ?? 0) - (balance.value ?? 0)))
const login = computed(() =>
  account.value?.mustChangePassword ? '/change-password' : '/login?next=' + (wardrobe ? 'inventory' : 'shop'),
)
let revision = 0

async function load() {
  const current = ++revision
  loadError.value = ''
  try {
    const [data, closet] = await Promise.all([
      api<ShopCatalog>('/progress/shop'),
      owner.value && !account.value?.mustChangePassword ? api<Inventory>('/progress/inventory') : undefined,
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
  window.clearInterval(waitTimer)
  revision++
})
watch(
  () => progress.value?.wallet,
  (wallet, old) => {
    if (!wallet || !old || busy.value || !owner.value || order.value) return
    if (
      wallet.inventoryVersion !== old.inventoryVersion ||
      wallet.balance !== inventory.value?.balance ||
      slotKeys.some((slot) => {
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
    .then((data) => {
      if (current === revision) catalog.value = data
    })
    .catch(() => {})
}

function inspect(isRacing: boolean) {
  if (catalog.value) refreshStock()
  racing.value = isRacing
  active.value = isRacing ? 'racing' : 'forest'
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
async function change(item: CosmeticItem | 'sell' | 1 | 5, keeper?: CosmeticItem) {
  if (busy.value || !inventory.value || !catalog.value || !owner.value) return
  if (order.value && item !== (order.value.count ?? 1)) return
  if (typeof item === 'number' && (!active.value || waitSeconds.value)) return
  const current = ++revision
  error.value = ''
  sold.value = undefined
  busy.value = true
  try {
    if (item === 'sell') {
      if (!sale.value) return
      selling.value = !keeper
      const quote = sale.value.quote
      const request: SellDuplicates | SellStack = keeper
        ? { quote, keepId: keeper.id }
        : { quote, keep: stacks.value.map(({ keep }) => keep.id) }
      const route = keeper ? '/progress/inventory/sell-stack' : '/progress/inventory/sell-duplicates'
      const result = await api<Inventory>(route, request)
      if (current !== revision) return
      inventory.value = result
      sold.value = result.sold
      if (keeper) {
        const stack = stacks.value.find(({ keep }) => keep.id === keeper.id)
        if (stack) delete selectedCopies.value[stack.key]
      } else selectedCopies.value = {}
    } else if (typeof item === 'number') {
      const count = item
      if (!canOpen.value || (count === 5 && catalog.value.bulkSize !== 5)) return
      order.value ??= {
        ...(racing.value ? { theme: 'racing' as const } : {}),
        price: catalog.value.price * count,
        ...(count === 5 && { count }),
        opened: inventory.value.opened,
        order: crypto.randomUUID(),
      }
      const result = await api<Inventory>('/progress/shop/open', order.value)
      if (current !== revision) return
      inventory.value = result
      received.value = result.received ?? []
      revealing.value = drops.value.length === 3 * count && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      order.value = undefined
      dialog.value?.scrollTo(0, 0)
      refreshStock()
    } else {
      const result = await api<Inventory>('/progress/inventory/equip', {
        id: item.id,
        equipped: !item.equipped,
      })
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
</script>

<template>
  <section class="shell catalog cosmetics">
    <header class="shop-head">
      <h1 class="page-title">
        <Backpack v-if="wardrobe" /><ShoppingBag v-else />{{ wardrobe ? 'Инвентарь' : 'Магазин' }}
      </h1>
      <div class="flex flex-wrap items-center gap-4">
        <span v-if="balance !== undefined" class="funds" title="Баланс кристаллов"
          ><CrystalIcon class="size-6" />{{ balance.toLocaleString('ru-RU') }}</span
        >
        <NuxtLink class="btn secondary" :to="wardrobe ? '/shop' : '/inventory'">
          <ShoppingBag v-if="wardrobe" :size="18" /><Backpack v-else :size="18" />
          {{ wardrobe ? 'Магазин' : 'Инвентарь'
          }}<span v-if="!wardrobe && items.length" class="text-muted">{{ items.length }}</span>
        </NuxtLink>
      </div>
    </header>
    <p v-if="loadError" role="alert" class="issue">
      {{ loadError }} <button class="underline" @click="load">Повторить</button>
    </p>
    <template v-if="!wardrobe">
      <div class="packs">
        <article v-if="!catalog || catalog.racing" class="pack-hero racing">
          <div class="showcase" aria-hidden="true">
            <ShopScene still class="circuit" :art="{ theme: 'racing', rarity: 'legendary' }" />
            <div class="featured-pack"><ShopPack racing /></div>
          </div>
          <div class="copy">
            <small><Flag :size="16" />Формула-1 · 3 предмета</small>
            <h2>Пак «Гран-при»</h2>
            <p>От Монако до Спа. Внутри рамка, фон и цвет ника только из гоночной коллекции.</p>
            <button class="btn primary" @click="inspect(true)">
              Посмотреть пак
              <span v-if="catalog" class="cost"><CrystalIcon class="size-5" />{{ catalog.price }}</span>
              <ChevronRight :size="18" />
            </button>
          </div>
        </article>
        <article class="pack-hero">
          <div class="showcase" aria-hidden="true">
            <div class="orbit"></div>
            <div class="featured-pack"><ShopPack /></div>
          </div>
          <div class="copy">
            <small><Layers :size="16" />{{ catalog && !catalog.racing ? '4 коллекции' : '5 коллекций' }} · 3 предмета</small>
            <h2>Универсальный пак</h2>
            <p>Рамка, фон и цвет ника из случайных коллекций. В одном паке могут встретиться разные серии.</p>
            <button class="btn primary" @click="inspect(false)">
              Посмотреть пак
              <span v-if="catalog" class="cost"><CrystalIcon class="size-5" />{{ catalog.price }}</span>
              <ChevronRight :size="18" />
            </button>
          </div>
        </article>
      </div>
      <section class="info">
        <h2><Sparkles :size="19" class="text-accent" />Шансы выпадения</h2>
        <ul class="chance-row">
          <li v-for="key in tiers" :key="key" :style="{ color: rarities[key].color }">
            {{ rarities[key].label }} <b>{{ catalog ? catalog.chances[key] + '%' : '…' }}</b>
          </li>
        </ul>
        <p>
          В универсальном паке шанс каждой серии — {{ catalog && !catalog.racing ? 25 : 20 }}%.
          <template v-if="!catalog || catalog.racing">В паке «Гран-при» все три вещи гоночные.</template> У каждого легендарного дизайна 50 экземпляров.
          Когда они закончатся, вместо легендарной вещи выпадет эпическая.
        </p>
      </section>
      <div class="notes">
        <p>
          <CrystalIcon class="size-5" /><span
            >За каждые 5 XP в играх и тестах ты получаешь 1 кристалл.
            <NuxtLink to="/games">К играм →</NuxtLink></span
          >
        </p>
        <p>
          <Sparkles :size="19" class="text-accent" />Первый пак даёт 15 XP. За первую вещь из серий «Гран-при» и «Зачарованный лес» получишь по 20 XP.
          Собери все 15 вещей «Гран-при» для достижения «Чемпион мира» и ещё 100 XP.
          За комплект из трёх надетых вещей начисляется 25 XP.
          За первое открытие пяти паков сразу получишь достижение «Дай пять!» и 25 XP.
        </p>
      </div>
    </template>
    <template v-else-if="inventory">
      <nav class="inventory-tabs" aria-label="Разделы инвентаря">
        <NuxtLink to="/inventory" :class="{ selected: !album }" :aria-current="!album ? 'page' : 'false'">
          <Backpack :size="17" />Мои вещи
        </NuxtLink>
        <NuxtLink to="/inventory?tab=collections" :class="{ selected: album }" :aria-current="album ? 'page' : 'false'">
          <Layers :size="17" />Коллекции
        </NuxtLink>
      </nav>
      <CollectionAlbum v-if="album" :collected="inventory.collected ?? items" :name="nickname" :seed="seed" :badges="badges" />
      <template v-else>
        <div class="fitting">
          <ShopScene v-if="outfit.background" class="scenery" :art="outfit.background" />
          <StyledAvatar :id="seed" :frame="outfit.frame" class="size-20" />
          <div class="min-w-0">
            <small>Твой профиль</small>
            <strong class="break-anywhere block text-2xl" v-bind="nickAttrs(outfit.nickname)">{{
              nickname
            }}</strong>
            <NuxtLink v-if="account && legal?.visibility.profile" :to="'/players/' + account.publicId">Посмотреть профиль ↗</NuxtLink>
          </div>
        </div>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p role="status" class="text-muted">
            Надето {{ equipped.length }} из 3 · Вещей {{ items.length }} · Дизайнов {{ stacks.length }}
          </p>
          <NuxtLink v-if="badges.length" to="/account?achievements=collections"
            class="inline-flex items-center gap-1.5 py-1 font-semibold text-accent hover:underline">
            <Trophy :size="16" />Достижения коллекций · {{ badges.filter(b => b.unlocked).length }} / {{ badges.length }}
            <ChevronRight :size="16" />
          </NuxtLink>
        </div>
        <p v-if="!items.length" class="empty">
          Здесь появятся вещи после открытия первого пака. <NuxtLink to="/shop">В магазин →</NuxtLink>
        </p>
        <template v-else>
          <div v-if="sale" class="sale">
            <div>
              <h2 class="flex items-center gap-2 font-bold">
                <Layers :size="18" class="shrink-0 text-accent" />Всего дубликатов · {{ sale.count }}
              </h2>
              <p>Каждая лишняя копия стоит 1 кристалл. Для продажи одного дизайна нажми «•••» на карточке.</p>
              <p v-if="filter !== 'all' || rarity !== 'all'">Продажа действует на весь инвентарь.</p>
              <p v-if="keptSerials.length" class="serials">
                Сохраним {{ keptSerials.join(', ') }}. Номера проданных дубликатов сгорят навсегда.
              </p>
            </div>
            <button class="btn secondary" :disabled="busy || !!loadError" @click="change('sell')">
              {{ selling ? 'Продаём…' : 'Продать все дубликаты' }}
              <span class="payout">+{{ sale.count }} <CrystalIcon class="size-5" /></span>
            </button>
          </div>
          <p v-if="sold !== undefined" class="sale-result" role="status">
            <Check :size="18" />
            <template v-if="sold">
              Продано дубликатов · {{ sold }}
              <span class="price">+{{ sold }} <CrystalIcon class="size-5" /><span class="sr-only">к балансу</span></span>
            </template>
            <template v-else>Эти дубликаты уже проданы.</template>
          </p>
          <p v-if="error" role="alert" class="issue">{{ error }}</p>
          <div class="filters">
            <div class="pills">
              <button
                v-for="key in ['all', ...slotKeys] as const"
                :key="key"
                :aria-pressed="filter === key"
                @click="filter = key"
              >
                {{ key === 'all' ? 'Все' : slots[key] }}
              </button>
            </div>
            <select v-model="rarity" aria-label="Редкость">
              <option value="all">Любая редкость</option>
              <option v-for="key in tiers" :key="key" :value="key">{{ rarities[key].label }}</option>
            </select>
          </div>
          <p v-if="!visible.length" class="empty">Таких предметов пока нет.</p>
          <div class="grid-items">
            <article v-for="{ key, item, copies, keep } in visible" :key="key" class="owned">
              <InventoryActions
                :keep="keep"
                :count="copies.length - 1"
                :disabled="busy || !sale || !!loadError"
                @sell="change('sell', keep)"
              />
              <ShopItem :item="item" :seed="seed" :name="nickname" :count="copies.length" />
              <small>{{ themes[item.theme].title }}</small>
              <select
                v-if="item.serial && copies.length > 1"
                class="copy-picker"
                :aria-label="`Номер экземпляра · ${slots[item.slot]} «${itemName(item)}»`"
                :disabled="busy"
                :value="item.id"
                @change="selectedCopies[key] = ($event.target as HTMLSelectElement).value"
              >
                <option v-for="copy in copies" :key="copy.id" :value="copy.id">
                  №{{ copy.serial }}{{ copy.equipped ? ' · Надето' : '' }}
                </option>
              </select>
              <button :disabled="busy" :aria-pressed="item.equipped" @click="change(item)">
                <Check v-if="item.equipped" :size="16" />{{ item.equipped ? 'Снять' : 'Надеть' }}
              </button>
            </article>
          </div>
        </template>
      </template>
    </template>
    <div v-else-if="ready && (!account || account.mustChangePassword)" class="empty">
      <p>Войди в аккаунт, чтобы управлять своими вещами.</p>
      <NuxtLink class="btn primary mt-4" :to="login">{{ account ? 'Сменить пароль' : 'Войти' }}</NuxtLink>
    </div>
    <p v-else-if="!loadError" role="status">Загрузка инвентаря…</p>
    <dialog
      ref="dialog"
      aria-labelledby="pack-title"
      @cancel="busy && $event.preventDefault()"
      @close="reset"
      @click.self="dismiss"
    >
      <div v-if="active" class="pack-content">
        <header class="shop-head">
          <h2 id="pack-title">{{ revealing ? 'Открываем…' : drops.length ? (racing ? 'Твои вещи · Гран-при' : 'Твои вещи') : packName }}</h2>
          <button aria-label="Закрыть" class="icon-btn" :disabled="busy" @click="dismiss"><X /></button>
        </header>
        <PackReveal v-if="revealing" :racing="racing" :drops="drops" @done="revealing = false" />
        <template v-else-if="drops.length">
          <p class="muted" role="status">
            {{ bundles.length > 1 ? 'Открыто 5 паков. Все 15 вещей в инвентаре.' : 'Пак открыт. Вещи уже в инвентаре.' }}
          </p>
          <section v-for="(bundle, index) in bundles" :key="index" class="bundle">
            <h3 v-if="bundles.length > 1" class="mt-4 font-bold">Пак {{ index + 1 }}</h3>
            <div class="trio">
              <article v-for="item in bundle" :key="item.id" class="owned reveal">
                <ShopItem :item="item" :seed="seed" :name="nickname" />
                <small>{{ themes[item.theme].title }}</small>
                <button :disabled="busy || !!order" :aria-pressed="item.equipped" @click="change(item)">
                  <Check v-if="item.equipped" :size="15" />{{ item.equipped ? 'Снять' : 'Надеть' }}
                </button>
              </article>
            </div>
          </section>
        </template>
        <template v-else-if="canOpen && catalog">
          <p v-if="racing" class="muted">Все три вещи из «Гран-при». Выбери редкость для примерки. В паке она выпадет случайно для каждой вещи.</p>
          <p v-else class="muted">Здесь можно примерить вещи. В паке коллекция и редкость выпадут случайно.</p>
          <div v-if="!racing" class="pills odds" role="group" aria-label="Коллекция для просмотра">
            <button
              v-for="theme in collections.filter(key => key !== 'racing' || catalog?.racing)"
              :key="theme"
              :style="{ color: themes[theme].ink }"
              :disabled="busy"
              :aria-pressed="active === theme"
              @click="active = theme"
            >
              {{ themes[theme].title }}
            </button>
          </div>
          <div class="pills odds" role="group" aria-label="Редкость для просмотра">
            <button
              v-for="key in tiers"
              :key="key"
              :style="{ color: designColor({ theme: active, rarity: key }) }"
              :disabled="busy"
              :aria-pressed="tier === key"
              @click="tier = key"
            >
              {{ rarities[key].label }} {{ catalog.chances[key] }}%
            </button>
          </div>
          <div class="trio">
            <ShopItem
              v-for="slot in slotKeys"
              :key="slot"
              :item="{ slot, theme: active, rarity: tier }"
              :seed="seed"
              :name="nickname"
            />
          </div>
          <div class="stock">
            <b :style="active === 'racing' ? { color: themes.racing.ink } : undefined">Легендарные вещи · {{ themes[active].title }}</b>
            <div class="flex flex-wrap gap-x-4 gap-y-1">
              <span v-for="edition in stock" :key="edition.slot">
                {{ slots[edition.slot] }} · {{ edition.remaining }} из {{ edition.capacity }}
                <template v-if="edition.returned"> (включая возвращённые — {{ edition.returned }})</template>
              </span>
            </div>
            <p>Если тираж закончился, шанс 1% переходит к эпической вещи. Возможны повторы.</p>
          </div>
          <NuxtLink v-if="!account || account.mustChangePassword" :to="login" class="btn primary w-full">
            {{ account ? 'Сменить пароль' : 'Войти для покупки' }}
          </NuxtLink>
        </template>
        <p v-else-if="catalog && !loadError">
          Магазин обновляется. <button class="underline" @click="load">Обновить</button>
        </p>
        <p v-else-if="!loadError">Загружаем коллекцию…</p>
        <div v-if="!revealing && canOpen && catalog && inventory" class="actions">
          <div class="funds-row">
            <span class="funds" title="Баланс кристаллов"><CrystalIcon class="size-5" />{{ balance }}</span>
            <NuxtLink v-if="short && !order" class="text-accent" to="/games">Не хватает {{ short }} · К играм →</NuxtLink>
            <NuxtLink v-if="drops.length" class="text-accent" to="/inventory" @click="dismiss">В инвентарь →</NuxtLink>
          </div>
          <button v-if="waitSeconds" class="btn primary" disabled>Повторить через {{ waitSeconds }} с</button>
          <button v-else-if="order" class="btn primary" :disabled="busy"
            @click="change(order.count ?? 1)">
            <template v-if="busy">Открываем…</template>
            <template v-else>Повторить запрос · {{ order.price }} <CrystalIcon class="size-5" /></template>
          </button>
          <template v-else>
            <button class="btn primary" :disabled="busy || !!loadError || !!short" @click="change(1)">
              {{ drops.length ? 'Открыть ещё' : 'Купить и открыть' }}
              <span class="cost">{{ catalog.price }} <CrystalIcon class="size-4" /></span>
            </button>
            <button v-if="catalog.bulkSize === 5" class="btn secondary"
              :disabled="busy || !!loadError || inventory.balance < catalog.price * 5" @click="change(5)">
              Открыть 5 шт.
              <span class="cost">{{ catalog.price * 5 }} <CrystalIcon class="size-4" /></span>
            </button>
          </template>
          <p v-if="error || loadError" role="alert" class="issue">
            {{ error || loadError }} <button v-if="loadError" class="underline" @click="load">Повторить</button>
          </p>
        </div>
        <p v-else-if="loadError" role="alert" class="issue">
          {{ loadError }} <button class="underline" @click="load">Повторить</button>
        </p>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.cosmetics {
  max-width: 72rem;
}
.shop-head,
.filters,
.actions,
.chance-row li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
}
.shop-head,
.filters,
.actions {
  flex-wrap: wrap;
}
.funds,
.price,
.info h2,
.notes p,
.owned > button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.funds,
.price {
  color: #9deeff;
  font-weight: 750;
}
.funds {
  font-size: 1.1rem;
}
.copy p,
.muted,
.info p,
.notes,
.empty {
  color: #b5bdce;
  line-height: 1.65;
}
.trio,
.grid-items,
.chance-row {
  display: grid;
  gap: 1.2rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.pack-hero,
.info,
.owned,
.empty {
  background: #10131b;
  border: 1px solid #ffffff1a;
  border-radius: 1.25rem;
  overflow: hidden;
}
.packs {
  display: grid;
  gap: 1.3rem;
  margin-top: 1.7rem;
}
.pack-hero {
  display: grid;
  grid-template-columns: 46% 1fr;
  align-items: center;
  background: radial-gradient(ellipse at 18% 0, #163538 0, transparent 56%), #10151e;
  border-color: #9af9cb36;
}
.showcase {
  display: grid;
  position: relative;
  place-items: center;
  height: 100%;
  min-height: 23rem;
  isolation: isolate;
  overflow: hidden;
  background: radial-gradient(ellipse closest-side, #97ffac46, #4ee6d517 75%, transparent);
}
.showcase::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(#a0ece99c 1px, transparent 1.2px) 0 0 / 19px 19px;
  mask-image: radial-gradient(ellipse, #000 0, transparent 70%);
}
.orbit, .orbit::after {
  position: absolute;
  width: 87%;
  height: 51%;
  border-radius: 50%;
  border: 1px solid #90efe852;
  transform: rotate(-24deg);
}
.orbit::after {
  content: '';
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(38deg);
  border-color: #a4ff9530;
}
.orbit::before {
  content: '';
  position: absolute;
  top: 17%;
  left: 10%;
  width: 0.44rem;
  height: 0.44rem;
  border-radius: 50%;
  background: #d7ffe2;
  box-shadow: 0 0 1rem 0.25rem #7bffc3;
}
.featured-pack {
  height: 17.5rem;
  transform: rotate(-8deg);
  transition: transform 0.45s;
}
.copy { padding: 2rem clamp(1.5rem, 5vw, 4rem) 2rem 0.5rem; }
.copy small, .cost {
  display: flex;
  align-items: center;
  gap: 0.48rem;
}
.copy small {
  color: #97ffc7;
  text-transform: uppercase;
  font-size: 0.74rem;
  letter-spacing: 0.11em;
  font-weight: 750;
}
.copy h2, .shop-head h2 {
  font-weight: 750;
  font-size: clamp(1.1rem, 2vw, 1.42rem);
  letter-spacing: -0.04em;
}
.copy h2 {
  margin: 0.72rem 0 0.85rem;
  font-size: clamp(1.7rem, 3.35vw, 2.8rem);
  line-height: 1.1;
}
.copy p { max-width: 29rem; }
.copy .btn { margin-top: 1.45rem; }
.racing {
  border-color: #4adfff50;
  background: radial-gradient(ellipse at 25% 0, #114773, transparent 70%), #0e1624;
}
.racing .showcase { background: none; }
.circuit {
  position: absolute;
  inset: 0;
  opacity: 0.65;
  mask-image: linear-gradient(90deg, black, transparent 100%);
}
.racing .featured-pack { transform: rotate(8deg); }
.racing .copy small { color: #75f3ff; }
.racing .btn { background: #64e7fa; color: #071927; }
.racing .btn:hover { background: #a7f5ff; }
@media (min-width: 970px) {
  .packs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pack-hero { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  .showcase { min-height: 17.5rem; }
  .featured-pack { height: 13.75rem; }
  .copy { padding: 0.5rem 1.8rem 1.8rem; display: flex; flex-direction: column; align-items: flex-start; }
  .copy h2 { font-size: clamp(1.7rem, 2.45vw, 2.2rem); }
  .copy p { flex: 1; }
  .copy .btn { width: 100%; }
}
@media (min-width: 970px), (max-width: 690px) {
  .circuit { mask-image: linear-gradient(black 5%, #0009 65%, transparent); }
}
.cost { border-left: 1px solid #16221040; padding-left: 0.68rem; gap: 0.24rem; }
.price {
  gap: 0.28rem;
  font-size: 0.96rem;
}
.info,
.empty {
  padding: clamp(1.1rem, 3vw, 1.8rem);
  margin-top: 1.5rem;
}
.info h2 {
  font-size: 1.12rem;
  font-weight: 730;
}
.info p,
.notes,
.muted {
  font-size: 0.88rem;
}
.info p {
  margin-top: 0.6rem;
}
.chance-row {
  margin: 1.1rem 0;
  gap: 0.65rem;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}
.chance-row li {
  background: #ffffff06;
  padding: 0.7rem;
  border-radius: 0.6rem;
  border-bottom: 2px solid;
  font-size: 0.82rem;
}
.notes {
  display: grid;
  gap: 0.6rem;
  margin-top: 1.5rem;
}
.notes p {
  align-items: flex-start;
}
.notes p svg {
  flex: none;
  margin-top: 0.1rem;
}
.notes a,
.empty a:not(.btn),
.fitting a {
  color: var(--color-accent);
  font-weight: 650;
}
.issue {
  padding: 0.9rem;
  border: 1px solid #94364e;
  color: #ffb5b5;
  margin: 0.8rem 0;
  border-radius: 0.75rem;
}
dialog {
  padding: 0;
  width: min(43rem, 95vw);
  max-height: 92dvh;
  overflow-y: auto;
  margin: auto;
  border-radius: 1.35rem;
  background: #10141d;
  border: 1px solid #ffffff28;
  color: white;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #02040add;
  backdrop-filter: blur(6px);
}
.pack-content {
  padding: clamp(1rem, 3vw, 1.75rem);
}
.pack-content header {
  margin-bottom: 0.6rem;
  position: sticky;
  top: 0;
  z-index: 2;
  background: #10141d;
}
.inventory-tabs {
  display: flex;
  gap: clamp(0.7rem, 3vw, 2rem);
  margin: 0.6rem 0 1.4rem;
  border-bottom: 1px solid #ffffff20;
}
.inventory-tabs a {
  display: flex;
  gap: 0.42rem;
  align-items: center;
  font-weight: 650;
  font-size: clamp(0.84rem, 3.3vw, 1rem);
  padding-block: 0.85rem;
  border-bottom: 2px solid transparent;
  color: var(--color-muted);
}
.inventory-tabs a:hover, .inventory-tabs .selected { color: var(--color-accent); border-color: currentColor }
.funds-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: space-between;
  flex-wrap: wrap;
  font-size: 0.85rem;
  font-weight: 650;
}
.actions .btn { flex: 1 1 auto }
.actions .issue, .funds-row { width: 100% }
.actions .cost { color: inherit; margin: 0 }
.bundle + .bundle { border-top: 1px solid #ffffff20 }
.pack-content .actions {
  gap: 0.6rem;
  position: sticky;
  bottom: 0;
  z-index: 2;
  background: #10141d;
  padding-block: 0.75rem;
  box-shadow: 0 -8px 12px #10141de6;
}
.trio {
  gap: 0.75rem;
  margin-block: 1.1rem;
}
.stock {
  display: grid;
  gap: 0.4rem;
  color: var(--color-muted);
  font-size: 0.8rem;
  margin: 1rem 0 1.45rem;
}
.stock b {
  color: #ffca66;
}
.stock span {
  color: #e2e8f4;
  font-weight: 620;
}
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.pills button,
select,
.owned > button {
  padding: 0.6rem 0.86rem;
  font-size: 0.84rem;
  font-weight: 630;
  border: 1px solid #ffffff1c;
  border-radius: 0.68rem;
  background: #181c27;
}
.pills button[aria-pressed='true'],
.owned > button[aria-pressed='true'] {
  border-color: currentColor;
  color: var(--color-accent);
  background: #242c2d;
}
.pills button:hover,
.owned > button:hover {
  border-color: currentColor;
}
.odds {
  margin-top: 1.05rem;
}
.odds button {
  padding: 0.5rem 0.56rem;
  font-size: 0.75rem;
}
.owned {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.62rem;
  border-radius: 1rem;
  padding: 0.45rem;
}
.owned small {
  margin-inline: 0.35rem;
  color: var(--color-muted);
  font-size: 0.78rem;
}
.copy-picker {
  width: 100%;
  min-width: 0;
  min-height: 2.25rem;
  padding: 0.48rem 0.5rem;
  font-size: 0.78rem;
  color: #ffce76;
}
.owned > button {
  width: 100%;
  margin-top: auto;
  justify-content: center;
}
.owned:has(button[aria-pressed='true']) {
  border-color: #80ed4588;
}
.owned > button:disabled,
.actions button:disabled {
  opacity: 0.63;
}
.fitting {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  position: relative;
  isolation: isolate;
  margin-top: 1.7rem;
  padding: clamp(1.3rem, 5vw, 3rem);
  border-radius: 1.25rem;
  overflow: hidden;
  background: url('/art/mountain.webp') center / cover;
}
.fitting::after,
.scenery {
  position: absolute;
  z-index: -1;
  inset: 0;
  width: 100%;
  height: 100%;
}
.fitting::after {
  content: '';
  background: linear-gradient(90deg, #070d1cf7, #0c1022b0 45%, transparent);
}
.fitting a {
  font-size: 0.85rem;
}
@media (max-width: 600px) {
  .fitting::after {
    background: linear-gradient(90deg, #070d1ce0, #060915b8 78%, #06091566);
  }
  .filters select {
    appearance: none;
    min-height: 2.5rem;
    padding-inline: 0.75rem;
  }
}
.filters {
  margin-block: 1.6rem 1rem;
}
.sale,
.sale-result {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 1rem 1.15rem;
  border: 1px solid #85ea502b;
  border-radius: 1rem;
  background: linear-gradient(110deg, #85ea500c, #131920);
}
.sale > div { flex: 1 1 23rem }
.sale h2 { font-size: 1.05rem; letter-spacing: -0.02em }
.sale p {
  margin-top: 0.3rem;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--color-muted);
}
.sale p.serials { color: #ffce76 }
.sale button { flex: 0 1 auto; font-size: 0.9rem }
.sale button:disabled { opacity: 0.65 }
.payout {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  padding-left: 0.68rem;
  color: #9deeff;
  border-left: 1px solid #ffffff38;
}
.sale-result { color: var(--color-accent); font-weight: 650 }
@media (max-width: 720px) {
  .sale { padding: 0.9rem }
  .sale button { width: 100%; padding-inline: 0.5rem }
}
.grid-items .owned {
  background: linear-gradient(165deg, #1a1f2c, #0e121b 75%);
  box-shadow: 0 0.45rem 1rem #0002;
}
.grid-items :deep(.example) { height: 8.5rem; }
.grid-items :deep(.example > :is(b,.styled-avatar)) { margin-top: 1rem; }
.grid-items :deep(.caption) { padding: 0.75rem; }
.grid-items {
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 1rem;
}
@media (prefers-reduced-motion: no-preference) {
  .pack-hero:has(button:hover) .featured-pack { transform: translateY(-0.4rem) rotate(-3deg) scale(1.04); }
  .racing:has(button:hover) .featured-pack { transform: translateY(-0.4rem) rotate(3deg) scale(1.04); }
  .reveal { animation: flip 0.38s ease-out both; }
  .reveal:nth-child(2) { animation-delay: 0.09s; }
  .reveal:nth-child(3) { animation-delay: 0.18s; }
  @keyframes flip {
    from { opacity: 0; transform: perspective(45rem) rotateY(-88deg) scale(0.9); }
  }
}
@media (max-width: 1120px) {
  .chance-row li { flex-direction: column; gap: 0.3rem; }
}
@media (max-width: 850px) {
  .chance-row {
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .chance-row li {
    flex-direction: row;
  }
  .copy { padding-right: 1.3rem; }
  .copy p { font-size: 0.9rem; }
}
@media (max-width: 690px) {
  .pack-hero { grid-template-columns: 1fr; text-align: center; }
  .featured-pack { height: 10.5rem; }
  .showcase { min-height: 13.5rem; }
  .orbit { max-width: 23rem; }
  .copy { padding: 0 1rem 1.25rem; }
  .copy small { justify-content: center; }
  .copy p { margin-inline: auto; }
  .copy .btn { max-width: 20rem; width: 100%; margin-top: 1rem; padding-inline: 0.4rem; }
}
@media (max-width: 540px) {
  .chance-row li:last-child {
    grid-column: 1 / -1;
  }
  .shop-head .btn {
    padding: 0.6rem 0.72rem;
    font-size: 0.8rem;
  }
  .trio {
    grid-template-columns: 1fr;
    gap: 0.45rem;
  }
  .trio :deep(.item) {
    display: grid;
    grid-template-columns: 34% 1fr;
    align-items: stretch;
  }
  .trio :deep(.example) {
    height: 100%;
    min-height: 5.4rem;
  }
  .trio :deep(.example b) {
    font-size: 0.8rem;
  }
  .trio .owned > button {
    font-size: 0.74rem;
    padding: 0.38rem 0.4rem;
  }
  .grid-items {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }
  .grid-items .owned {
    padding: 0.3rem;
  }
  .grid-items :deep(.example) { height: 7.5rem; }
  .grid-items :deep(.example b) {
    font-size: 0.9rem;
  }
  .fitting {
    gap: 1.35rem;
  }
  .fitting strong {
    font-size: 1.2rem;
  }
  .pills button {
    font-size: 0.75rem;
    padding: 0.5rem 0.55rem;
  }
  .actions .btn {
    width: 100%;
    font-size: 0.88rem;
    padding-inline: 0.5rem;
  }
  .pack-content .odds { gap: 0.3rem; margin-top: 0.65rem; }
  .odds button { padding: 0.48rem 0.42rem; }
  .pack-content .muted { font-size: 0.82rem; }
  .chance-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .chance-row li {
    flex-direction: column;
  }
}
@media (max-width: 360px) {
  .grid-items :deep(.caption) { padding: 0.52rem; }
  .grid-items :deep(.caption strong) { font-size: 0.81rem; letter-spacing: -0.02em; }
  .sale button { font-size: 0.8rem; }
  .copy h2 { font-size: 1.5rem; }
  .odds button { font-size: 0.71rem; }
}
</style>

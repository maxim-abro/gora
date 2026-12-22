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
  ShopCatalog,
} from '@gora/shared'
import { Backpack, Check, ChevronRight, Layers, ShoppingBag, Sparkles, X } from '@lucide/vue'
import { useSession, ApiError, errorText } from '~/account'
import { collections, themes, rarities, tiers, slots, slotKeys, nickAttrs, stackInventory, itemName } from '~/cosmetics'

const { wardrobe = false } = defineProps<{ wardrobe?: boolean }>()
const { api, account, progress, ready, scheduleProgressRefresh } = useSession()
const catalog = shallowRef<ShopCatalog>()
const inventory = shallowRef<Inventory>()
const active = ref<PackTheme>()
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
const drops = computed(() => items.value.filter((i) => received.value.includes(i.id)))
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
watch([ready, owner], () => {
  if (inventory.value) dialog.value?.close()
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

function inspect(theme: PackTheme) {
  active.value = theme
  received.value = []
  error.value = ''
  tier.value = 'rare'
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
  active.value = undefined
  order.value = undefined
  error.value = ''
  received.value = []
}
async function change(item?: CosmeticItem | 'sell') {
  if (busy.value || !inventory.value || !catalog.value || !owner.value || (!item && (!active.value || waitSeconds.value))) return
  const current = ++revision
  error.value = ''
  sold.value = undefined
  busy.value = true
  try {
    if (item === 'sell') {
      if (!sale.value) return
      selling.value = true
      const request: SellDuplicates = {
        quote: sale.value.quote,
        keep: stacks.value.map(({ keep }) => keep.id),
      }
      const result = await api<Inventory>('/progress/inventory/sell-duplicates', request)
      if (current !== revision) return
      inventory.value = result
      sold.value = result.sold
      selectedCopies.value = {}
    } else if (!item && active.value) {
      order.value ??= {
        theme: active.value,
        price: catalog.value.price,
        opened: inventory.value.opened,
        order: crypto.randomUUID(),
      }
      const result = await api<Inventory>('/progress/shop/open', order.value)
      if (current !== revision) return
      inventory.value = result
      received.value = result.received ?? []
      order.value = undefined
      dialog.value?.scrollTo(0, 0)
      void api<ShopCatalog>('/progress/shop')
        .then((data) => {
          catalog.value = data
        })
        .catch(() => {})
    } else if (item) {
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
    } else if (!item && e instanceof ApiError && e.status === 429) {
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
      <p class="intro">В каждом паке три вещи одной коллекции — рамка аватара, фон профиля и цвет никнейма.</p>
      <div class="packs">
        <article v-for="(theme, index) in collections" :key="theme" :style="{ '--ink': themes[theme].ink }">
          <ShopPack :theme="theme" />
          <div class="copy">
            <small>Серия 0{{ index + 1 }}</small>
            <h2>{{ themes[theme].title }}</h2>
            <button
              class="view"
              :aria-label="
                'Посмотреть пак «' +
                themes[theme].title +
                '»' +
                (catalog ? ' за ' + catalog.price + ' кристаллов' : '')
              "
              @click="inspect(theme)"
            >
              Посмотреть пак
              <span v-if="catalog" class="price"><CrystalIcon class="size-5" />{{ catalog.price }}</span>
              <ChevronRight v-else :size="19" />
            </button>
          </div>
        </article>
      </div>
      <section class="info">
        <h2><Sparkles :size="19" class="text-accent" />Шансы выпадения</h2>
        <p>
          Редкость определяется отдельно для каждой вещи. В инвентаре одинаковые вещи собраны на одной карточке с указанием количества.
        </p>
        <ul class="chance-row">
          <li v-for="key in tiers" :key="key" :style="{ color: rarities[key].color }">
            {{ rarities[key].label }} <b>{{ catalog ? catalog.chances[key] + '%' : '…' }}</b>
          </li>
        </ul>
        <p>
          Тираж каждого легендарного дизайна ограничен. Когда экземпляры закончатся, вместо него выпадет
          эпическая вещь.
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
          <Sparkles :size="19" class="text-accent" />Первый пак даёт 15 XP. Надень вещи всех трёх типов и получи
          ещё 25 XP.
        </p>
      </div>
    </template>
    <template v-else-if="inventory">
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
      <p role="status" class="mt-3 text-muted text-sm">
        Надето {{ equipped.length }} из 3 · Вещей {{ items.length }} · Дизайнов {{ stacks.length }}
      </p>
      <p v-if="!items.length" class="empty">
        Здесь появятся вещи после открытия первого пака. <NuxtLink to="/shop">Выбрать пак →</NuxtLink>
      </p>
      <template v-else>
        <div v-if="sale" class="sale">
          <div>
            <h2 class="flex items-center gap-2 font-bold">
              <Layers :size="18" class="shrink-0 text-accent" />Всего дубликатов · {{ sale.count }}
            </h2>
            <p>За каждую копию получишь 1 кристалл. Останется по одной вещи каждого дизайна, включая надетые.</p>
            <p v-if="filter !== 'all' || rarity !== 'all'">Продажа действует на весь инвентарь.</p>
            <p v-if="keptSerials.length" class="serials">
              Сохраним {{ keptSerials.join(', ') }}.
            </p>
          </div>
          <button class="btn primary" :disabled="busy || !!loadError" @click="change('sell')">
            {{ selling ? 'Продаём…' : 'Продать дубликаты' }}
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
          <article v-for="{ key, item, copies } in visible" :key="key" class="owned">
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
          <h2 id="pack-title">{{ drops.length ? 'Твои вещи' : themes[active].title }}</h2>
          <button aria-label="Закрыть" class="icon-btn" :disabled="busy" @click="dismiss"><X /></button>
        </header>
        <template v-if="drops.length">
          <p class="muted" role="status">Пак «{{ themes[active].title }}» открыт. Все три вещи в инвентаре.</p>
          <div class="trio">
            <article v-for="item in drops" :key="item.id" class="owned reveal">
              <ShopItem :item="item" :seed="seed" :name="nickname" />
              <button :disabled="busy" :aria-pressed="item.equipped" @click="change(item)">
                <Check v-if="item.equipped" :size="15" />{{ item.equipped ? 'Снять' : 'Надеть' }}
              </button>
            </article>
          </div>
          <div class="actions">
            <span class="funds"><CrystalIcon class="size-5" />{{ balance }}</span>
            <NuxtLink to="/inventory" class="btn primary" @click="dismiss">В инвентарь</NuxtLink>
          </div>
        </template>
        <template v-else-if="catalog">
          <p class="muted">
            Выбери редкость для просмотра. При открытии редкость каждой из трёх вещей выпадет случайно.
          </p>
          <div class="pills odds">
            <button
              v-for="key in tiers"
              :key="key"
              :style="{ color: rarities[key].color }"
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
            <b>Осталось легендарных вещей</b>
            <div class="flex flex-wrap gap-x-4 gap-y-1">
              <span v-for="edition in stock" :key="edition.slot"
                >{{ slots[edition.slot] }} · {{ edition.remaining }} из {{ edition.capacity }}</span
              >
            </div>
            <p>Если тираж закончился, шанс 1% переходит к эпической вещи. Возможны повторы.</p>
          </div>
          <div v-if="inventory" class="actions">
            <span class="funds"
              ><CrystalIcon class="size-5" />{{ balance
              }}<template v-if="!short"> → {{ (balance || 0) - catalog.price }}</template></span
            >
            <NuxtLink v-if="short && !order" class="text-accent" to="/games"
              >Не хватает {{ short }} · К играм →</NuxtLink
            >
            <button v-else class="btn primary" :disabled="busy || !!loadError || waitSeconds > 0" @click="change()">
              <template v-if="waitSeconds">Повторить через {{ waitSeconds }} с</template>
              <template v-else-if="busy">Открываем…</template>
              <template v-else-if="order">Повторить запрос · {{ catalog.price }} <CrystalIcon class="size-5" /></template>
              <template v-else>Купить и открыть за {{ catalog.price }} <CrystalIcon class="size-5" /></template>
            </button>
          </div>
          <NuxtLink v-else-if="!account || account.mustChangePassword" :to="login" class="btn primary w-full">
            {{ account ? 'Сменить пароль' : 'Войти для покупки' }}
          </NuxtLink>
        </template>
        <p v-else-if="!loadError">Загружаем коллекцию…</p>
        <p v-if="error || loadError" role="alert" class="issue">
          {{ error || loadError }} <button v-if="loadError" class="underline" @click="load">Повторить</button>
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
.view,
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
.owned button {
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
.intro,
.muted,
.info p,
.notes,
.empty {
  color: #b5bdce;
  line-height: 1.65;
}
.intro {
  margin: 0.85rem 0 1.8rem;
}
.packs,
.trio,
.grid-items,
.chance-row {
  display: grid;
  gap: 1.2rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.packs article,
.info,
.owned,
.empty {
  background: #10131b;
  border: 1px solid #ffffff1a;
  border-radius: 1.25rem;
  overflow: hidden;
}
.packs article {
  border-color: color-mix(in srgb, var(--ink) 30%, transparent);
  transition: border-color 0.2s;
}
.packs article:hover {
  border-color: var(--ink);
}
.copy {
  padding: 0 1.35rem 1.35rem;
}
.copy small {
  text-transform: uppercase;
  font-size: 0.67rem;
  color: var(--ink);
  font-weight: 800;
  letter-spacing: 0.15em;
}
.copy h2,
.shop-head h2 {
  font-weight: 750;
  font-size: clamp(1.1rem, 2vw, 1.42rem);
  letter-spacing: -0.04em;
}
.copy h2 {
  margin: 0.25rem 0 1.1rem;
}
.view {
  width: 100%;
  background: color-mix(in srgb, var(--ink) 9%, #0e1320);
  border: 1px solid color-mix(in srgb, var(--ink) 30%, transparent);
  padding: 0.81rem 0.95rem;
  border-radius: 0.78rem;
  font-size: 0.9rem;
  font-weight: 670;
}
.view:hover {
  background: color-mix(in srgb, var(--ink) 18%, #0e1320);
}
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
.pack-content .actions {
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
.owned button {
  padding: 0.6rem 0.86rem;
  font-size: 0.84rem;
  font-weight: 630;
  border: 1px solid #ffffff1c;
  border-radius: 0.68rem;
  background: #181c27;
}
.pills button[aria-pressed='true'],
.owned button[aria-pressed='true'] {
  border-color: currentColor;
  color: var(--color-accent);
  background: #242c2d;
}
.pills button:hover,
.owned button:hover {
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
.owned button {
  width: 100%;
  margin-top: auto;
  justify-content: center;
}
.owned:has(button[aria-pressed='true']) {
  border-color: #80ed4588;
}
.owned button:disabled,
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
  border-left: 1px solid #15210a44;
}
.sale-result { color: var(--color-accent); font-weight: 650 }
@media (max-width: 720px) {
  .sale { padding: 0.9rem }
  .sale button { width: 100%; padding-inline: 0.5rem }
}
.grid-items {
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 1rem;
}
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    animation: pop 0.35s both;
  }
  .reveal:nth-child(2) {
    animation-delay: 0.1s;
  }
  .reveal:nth-child(3) {
    animation-delay: 0.2s;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.96);
    }
  }
}
@media (max-width: 1120px) {
  .chance-row li {
    flex-direction: column;
    gap: 0.3rem;
  }
  .packs {
    gap: 0.75rem;
  }
  .copy {
    padding: 0 1rem 1rem;
  }
}
@media (max-width: 850px) {
  .packs {
    grid-template-columns: 1fr;
  }
  .chance-row {
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .chance-row li {
    flex-direction: row;
  }
  .copy {
    padding: 0 1.25rem 1.25rem;
  }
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
  .trio .owned {
    position: relative;
  }
  .trio .owned button {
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
  }
  .chance-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .chance-row li {
    flex-direction: column;
  }
}
</style>

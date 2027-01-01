<script setup lang="ts">
import {
  Backpack,
  Check,
  ChevronRight,
  Gift,
  Hammer,
  Layers,
  ShoppingBag,
  Sparkles,
  Trophy,
  X,
} from '@lucide/vue'
import { useSession } from '~/account'
import { useInventory } from '~/modules/inventory/useInventory'
import { themes, rarities, tiers, slots, slotKeys, nickAttrs, itemName } from '~/cosmetics'

const { wardrobe = false } = defineProps<{ wardrobe?: boolean }>()
const route = useRoute()
const album = computed(() => route.query.tab === 'collections')
const { allowed } = useAvailability()
const crafting = computed(() => route.query.tab === 'craft')
const { state: legal } = useLegal()
const {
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
  priceFor,
  freePacks,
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
  filter,
  rarity,
  selectedCopies,
  stacks,
  keptSerials,
  visible,
  equipped,
  outfit,
} = useInventory(wardrobe)
const total = computed(
  () => (inventory.value?.totalItems ?? items.value.length) + (inventory.value?.levelFrames?.length ?? 0),
)
const { progress } = useSession()
const earnedFrames = computed(() =>
  (progress.value?.achievements ?? []).filter(
    a => a.frameLevel && inventory.value?.levelFrames?.includes(a.frameLevel),
  ),
)
function count(key: string, copies: unknown[]) {
  return inventory.value?.stackSizes?.[key] ?? copies.length
}
</script>

<template>
  <section class="shell catalog cosmetics">
    <header class="shop-head">
      <h1 class="page-title">
        <Backpack v-if="wardrobe" /><ShoppingBag v-else />{{ wardrobe ? 'Инвентарь' : 'Магазин' }}
      </h1>
      <div class="flex flex-wrap items-center gap-4">
        <NuxtLink v-if="wardrobe && freePacks && allowed('shop')" to="/shop" class="gifts"
          ><Gift :size="18" />Бесплатных паков · {{ freePacks }}</NuxtLink
        >
        <span v-else-if="!wardrobe && freePacks" class="gifts"
          ><Gift :size="18" />Бесплатных паков · {{ freePacks }}</span
        >
        <span v-if="balance !== undefined" class="funds" title="Баланс кристаллов"
          ><CrystalIcon class="size-6" />{{ balance.toLocaleString('ru-RU') }}</span
        >
        <NuxtLink class="btn secondary" :to="wardrobe ? '/shop' : '/inventory'">
          <ShoppingBag v-if="wardrobe" :size="18" /><Backpack v-else :size="18" />
          {{ wardrobe ? 'Магазин' : 'Инвентарь'
          }}<span v-if="!wardrobe && total" class="text-muted">{{ total }}</span>
        </NuxtLink>
      </div>
    </header>
    <p v-if="loadError" role="alert" class="issue">
      {{ loadError }} <button class="underline" @click="load">Повторить</button>
    </p>
    <template v-if="!wardrobe">
      <article class="pack-hero">
        <div class="showcase" aria-hidden="true">
          <div class="orbit"></div>
          <div class="featured-pack"><ShopPack /></div>
        </div>
        <div class="copy">
          <small><Layers :size="16" />{{ packThemes.length }} коллекций · 3 предмета</small>
          <h2>Универсальный пак</h2>
          <p>
            Внутри рамка аватара, фон профиля и цвет ника. У каждой вещи своя случайная коллекция и редкость.
          </p>
          <button class="btn primary" @click="inspect">
            Посмотреть пак
            <span v-if="freePacks" class="cost">Бесплатно</span>
            <span v-else-if="catalog" class="cost"><CrystalIcon class="size-5" />{{ catalog.price }}</span>
            <ChevronRight :size="18" />
          </button>
        </div>
      </article>
      <section class="info">
        <h2><Sparkles :size="19" class="text-accent" />Шансы выпадения</h2>
        <ul class="chance-row">
          <li v-for="key in tiers" :key="key" :style="{ color: rarities[key].color }">
            {{ rarities[key].label }} <b>{{ catalog ? catalog.chances[key] + '%' : '…' }}</b>
          </li>
        </ul>
        <p>
          Для каждого предмета коллекция выбирается отдельно. Шанс каждой серии — 1 из
          {{ packThemes.length }}. У каждого легендарного дизайна всего 50 экземпляров. Когда они закончатся,
          вместо легендарной вещи выпадет эпическая.
        </p>
      </section>
      <div class="notes">
        <p>
          <Gift :size="19" class="text-accent" />За каждый новый уровень со второго получаешь бесплатный пак,
          за каждый пятый — сразу три. Сначала расходуются бесплатные паки. Если их меньше пяти, при открытии
          пяти ты платишь только за недостающие.
        </p>
        <p>
          <CrystalIcon class="size-5" /><span
            >За каждые 5 XP в играх и тестах ты получаешь 1 кристалл.
            <NuxtLink to="/games">К играм →</NuxtLink></span
          >
        </p>
        <p>
          <Sparkles :size="19" class="text-accent" />Первый пак даёт 15 XP. За первую вещь из каждой
          коллекции, кроме «Полярной ночи», «Неон-сити» и «Затерянного храма», получишь по 20 XP. Собери все
          15 вещей любой коллекции и получи её достижение и 100 XP. Надень вещи всех трёх типов и получи ещё
          25 XP. За первое открытие пяти паков сразу получишь достижение «Дай пять!» и 25 XP.
        </p>
      </div>
    </template>
    <template v-else-if="inventory">
      <nav class="inventory-tabs" aria-label="Разделы инвентаря">
        <NuxtLink
          to="/inventory"
          :class="{ selected: !album && !crafting }"
          :aria-current="!album && !crafting ? 'page' : 'false'"
        >
          <Backpack :size="17" />Мои вещи
        </NuxtLink>
        <NuxtLink
          to="/inventory?tab=collections"
          :class="{ selected: album }"
          :aria-current="album ? 'page' : 'false'"
        >
          <Layers :size="17" />Коллекции
        </NuxtLink>
        <NuxtLink
          v-if="allowed('craft')"
          to="/inventory?tab=craft"
          :class="{ selected: crafting }"
          :aria-current="crafting ? 'page' : 'false'"
        >
          <Hammer :size="17" />Крафт
        </NuxtLink>
      </nav>
      <CollectionAlbum
        v-if="album"
        :collected="inventory.collected ?? items"
        :name="nickname"
        :seed="seed"
        :badges="badges"
        :available="packThemes"
      />
      <template v-else-if="crafting">
        <InventoryCraft
          v-if="catalog?.craft && inventory.craftRevision"
          :rules="catalog.craft"
          :items="items"
          :revision="inventory.craftRevision"
          :name="nickname"
          :seed="seed"
          :badge="badges.find(b => b.id === 'craft')"
          :busy="busy || !!loadError"
          :submit="craft"
        />
        <p v-else class="empty">
          Крафт временно недоступен. <button class="underline" @click="load">Обновить</button>
        </p>
      </template>
      <template v-else>
        <div class="fitting">
          <ShopScene v-if="outfit.background" class="scenery" :art="outfit.background" />
          <StyledAvatar
            :id="seed"
            :level-frame="inventory.equippedLevelFrame"
            :frame="outfit.frame"
            class="size-20"
          />
          <div class="min-w-0">
            <small>Твой профиль</small>
            <strong class="break-anywhere block text-2xl" v-bind="nickAttrs(outfit.nickname)">{{
              nickname
            }}</strong>
            <NuxtLink v-if="account && legal?.visibility.profile" :to="'/players/' + account.publicId"
              >Посмотреть профиль ↗</NuxtLink
            >
          </div>
        </div>
        <LevelFrameWardrobe
          v-if="earnedFrames.length"
          :frames="earnedFrames"
          :seed="seed"
          :equipped="inventory.equippedLevelFrame"
          :disabled="busy || !!loadError"
          @select="level => change({ frameLevel: level })"
        />
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p role="status" class="text-muted">
            Надето {{ equipped.length + Number(!!inventory.equippedLevelFrame) }} из 3 · Вещей {{ total }} ·
            Дизайнов {{ stacks.length + earnedFrames.length }}
          </p>
          <NuxtLink
            v-if="badges.length"
            to="/account?achievements=collections"
            class="inline-flex items-center gap-1.5 py-1 font-semibold text-accent hover:underline"
          >
            <Trophy :size="16" />Достижения коллекций · {{ badges.filter(b => b.unlocked).length }} /
            {{ badges.length }}
            <ChevronRight :size="16" />
          </NuxtLink>
        </div>
        <p v-if="!items.length" class="empty">
          Здесь появятся вещи из паков. <NuxtLink to="/shop">В магазин →</NuxtLink>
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
              <span class="price"
                >+{{ sold }} <CrystalIcon class="size-5" /><span class="sr-only">к балансу</span></span
              >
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
                :count="count(key, copies) - 1"
                :disabled="busy || !sale || !!loadError"
                @sell="change('sell', keep)"
              />
              <ShopItem :item="item" :seed="seed" :name="nickname" :count="count(key, copies)" />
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
          <h2 id="pack-title">
            {{ revealing ? 'Открываем…' : drops.length ? 'Твои вещи' : 'Универсальный пак' }}
          </h2>
          <button aria-label="Закрыть" class="icon-btn" :disabled="busy" @click="dismiss"><X /></button>
        </header>
        <PackReveal v-if="revealing" :drops="drops" @done="revealing = false" />
        <template v-else-if="drops.length">
          <p class="muted" role="status">
            {{
              bundles.length > 1
                ? 'Открыто 5 паков. Все 15 вещей в инвентаре.'
                : 'Пак открыт. Вещи уже в инвентаре.'
            }}
          </p>
          <section
            v-for="(bundle, index) in bundles"
            :key="index"
            class="bundle"
            :class="{ batch: bundles.length > 1 }"
          >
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
        <template v-else-if="catalog?.pack === 'mixed'">
          <p class="muted">
            Выбери коллекцию и редкость для примерки. В паке они выпадут случайно для каждой вещи.
          </p>
          <div class="pills odds" role="group" aria-label="Коллекция для просмотра">
            <button
              v-for="theme in packThemes"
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
            <b>Легендарные вещи · {{ themes[active].title }}</b>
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
        <div v-if="!revealing && catalog?.pack === 'mixed' && inventory" class="actions">
          <div class="funds-row">
            <span v-if="freePacks" class="gifts"><Gift :size="18" />Бесплатных паков · {{ freePacks }}</span>
            <span class="funds" title="Баланс кристаллов"><CrystalIcon class="size-5" />{{ balance }}</span>
            <NuxtLink v-if="short && !order" class="text-accent" to="/games"
              >Не хватает {{ short }} · К играм →</NuxtLink
            >
            <NuxtLink v-if="drops.length" class="text-accent" to="/inventory" @click="dismiss"
              >В инвентарь →</NuxtLink
            >
          </div>
          <button v-if="waitSeconds" class="btn primary" disabled>Повторить через {{ waitSeconds }} с</button>
          <button v-else-if="order" class="btn primary" :disabled="busy" @click="change(order.count ?? 1)">
            <template v-if="busy">Открываем…</template>
            <template v-else-if="!order.price">Повторить бесплатное открытие</template>
            <template v-else>Повторить запрос · {{ order.price }} <CrystalIcon class="size-5" /></template>
          </button>
          <template v-else>
            <button class="btn primary" :disabled="busy || !!loadError || !!short" @click="change(1)">
              {{ drops.length ? 'Открыть ещё' : freePacks ? 'Открыть' : 'Купить и открыть' }}
              <span v-if="freePacks" class="cost">Бесплатно</span>
              <span v-else class="cost">{{ priceFor(1) }} <CrystalIcon class="size-4" /></span>
            </button>
            <button
              v-if="catalog.bulkSize === 5"
              class="btn secondary"
              :disabled="busy || !!loadError || inventory.balance < priceFor(5)"
              @click="change(5)"
            >
              Открыть 5 шт.
              <span v-if="!priceFor(5)" class="cost">Бесплатно</span>
              <span v-else class="cost">{{ priceFor(5) }} <CrystalIcon class="size-4" /></span>
            </button>
          </template>
          <p v-if="error || loadError" role="alert" class="issue">
            {{ error || loadError }}
            <button v-if="loadError" class="underline" @click="load">Повторить</button>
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
.gifts {
  display: inline-flex;
  gap: 0.45rem;
  align-items: center;
  color: var(--color-accent);
  font-weight: 650;
  font-size: 0.9rem;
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
.pack-hero {
  display: grid;
  grid-template-columns: 46% 1fr;
  align-items: center;
  margin-top: 1.7rem;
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
.orbit,
.orbit::after {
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
.copy {
  padding: 2rem clamp(1.5rem, 5vw, 4rem) 2rem 0.5rem;
}
.copy small,
.cost {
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
.copy h2,
.shop-head h2 {
  font-weight: 750;
  font-size: clamp(1.1rem, 2vw, 1.42rem);
  letter-spacing: -0.04em;
}
.copy h2 {
  margin: 0.72rem 0 0.85rem;
  font-size: clamp(1.7rem, 3.35vw, 2.8rem);
  line-height: 1.1;
}
.copy p {
  max-width: 29rem;
}
.copy .btn {
  margin-top: 1.45rem;
}
.cost {
  border-left: 1px solid #16221040;
  padding-left: 0.68rem;
  gap: 0.24rem;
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
.inventory-tabs a:hover,
.inventory-tabs .selected {
  color: var(--color-accent);
  border-color: currentColor;
}
@media (max-width: 460px) {
  .inventory-tabs {
    justify-content: space-between;
  }
  .inventory-tabs a svg {
    display: none;
  }
}
.funds-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: space-between;
  flex-wrap: wrap;
  font-size: 0.85rem;
  font-weight: 650;
}
.actions .btn {
  flex: 1 1 auto;
}
.actions .issue,
.funds-row {
  width: 100%;
}
.actions .cost {
  color: inherit;
  margin: 0;
}
.bundle + .bundle {
  border-top: 1px solid #ffffff20;
}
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
.sale > div {
  flex: 1 1 23rem;
}
.sale h2 {
  font-size: 1.05rem;
  letter-spacing: -0.02em;
}
.sale p {
  margin-top: 0.3rem;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--color-muted);
}
.sale p.serials {
  color: #ffce76;
}
.sale button {
  flex: 0 1 auto;
  font-size: 0.9rem;
}
.sale button:disabled {
  opacity: 0.65;
}
.payout {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  padding-left: 0.68rem;
  color: #9deeff;
  border-left: 1px solid #ffffff38;
}
.sale-result {
  color: var(--color-accent);
  font-weight: 650;
}
@media (max-width: 720px) {
  .sale {
    padding: 0.9rem;
  }
  .sale button {
    width: 100%;
    padding-inline: 0.5rem;
  }
}
.grid-items .owned {
  background: linear-gradient(165deg, #1a1f2c, #0e121b 75%);
  box-shadow: 0 0.45rem 1rem #0002;
}
.grid-items :deep(.example) {
  height: 8.5rem;
}
.grid-items :deep(.example > :is(b, .styled-avatar)) {
  margin-top: 1rem;
}
.grid-items :deep(.caption) {
  padding: 0.75rem;
}
.grid-items {
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 1rem;
}
@media (prefers-reduced-motion: no-preference) {
  .pack-hero:has(button:hover) .featured-pack {
    transform: translateY(-0.4rem) rotate(-3deg) scale(1.04);
  }
  .batch .trio {
    animation: show-bundle 0.24s ease-out backwards;
  }
  @keyframes show-bundle {
    from {
      opacity: 0;
      transform: translateY(0.4rem);
    }
  }
  .bundle:not(.batch) .reveal {
    animation: flip 0.38s ease-out backwards;
  }
  .reveal:nth-child(2) {
    animation-delay: 0.09s;
  }
  .reveal:nth-child(3) {
    animation-delay: 0.18s;
  }
  @keyframes flip {
    from {
      opacity: 0;
      transform: perspective(45rem) rotateY(-88deg) scale(0.9);
    }
  }
}
@media (max-width: 1120px) {
  .chance-row li {
    flex-direction: column;
    gap: 0.3rem;
  }
}
@media (max-width: 850px) {
  .chance-row {
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .chance-row li {
    flex-direction: row;
  }
  .copy {
    padding-right: 1.3rem;
  }
  .copy p {
    font-size: 0.9rem;
  }
}
@media (max-width: 690px) {
  .pack-hero {
    grid-template-columns: 1fr;
    text-align: center;
  }
  .featured-pack {
    height: 12.5rem;
  }
  .showcase {
    min-height: 16.5rem;
  }
  .orbit {
    max-width: 23rem;
  }
  .copy {
    padding: 0 1rem 1.25rem;
  }
  .copy small {
    justify-content: center;
  }
  .copy p {
    margin-inline: auto;
  }
  .copy .btn {
    max-width: 20rem;
    width: 100%;
    margin-top: 1rem;
    padding-inline: 0.4rem;
  }
}
@media (max-width: 540px) {
  .copy .btn {
    font-size: 0.88rem;
    gap: 0.45rem;
  }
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
  .grid-items :deep(.example) {
    height: 7.5rem;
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
    font-size: 0.88rem;
    padding-inline: 0.5rem;
  }
  .pack-content .odds {
    gap: 0.3rem;
    margin-top: 0.65rem;
  }
  .odds button {
    padding: 0.48rem 0.42rem;
  }
  .pack-content .muted {
    font-size: 0.82rem;
  }
  .chance-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .chance-row li {
    flex-direction: column;
  }
}
@media (max-width: 360px) {
  .grid-items :deep(.caption) {
    padding: 0.52rem;
  }
  .grid-items :deep(.caption strong) {
    font-size: 0.81rem;
    letter-spacing: -0.02em;
  }
  .sale button {
    font-size: 0.8rem;
  }
  .copy h2 {
    font-size: 1.5rem;
  }
  .odds button {
    font-size: 0.71rem;
  }
}
</style>

<script setup lang="ts">
import type { CosmeticItem, Rarity, ShopCatalog } from '@gora/shared'
import { ArrowRight, Check, Hammer, Layers, Minus, PackageOpen, Plus, Trophy, X } from '@lucide/vue'
import type { Achievement } from '~/progress'
import { ApiError, errorText } from '~/account'
import { craftExtras, craftRecipes, itemName, nickAttrs, rarities, slots, themes } from '~/cosmetics'

const { items, rules, revision, seed, name, badge, busy, submit } = defineProps<{
  items: CosmeticItem[]
  rules: NonNullable<ShopCatalog['craft']>
  revision: string
  seed: string
  name: string
  badge?: Achievement
  busy: boolean
  submit: (ingredients: string[]) => Promise<CosmeticItem | undefined>
}>()

const recipes = computed(() => craftRecipes(items, rules))
const active = ref<Rarity>()
const recipe = computed(() => recipes.value.find(r => r.source === active.value)
  ?? recipes.value.find(r => r.count >= rules.count)
  ?? recipes.value.find(r => r.count)
  ?? recipes.value[0])
const selected = ref<CosmeticItem[]>([])
const full = computed(() => selected.value.length === rules.count)
const extras = computed(() => craftExtras(recipe.value?.groups ?? [], selected.value, rules.count))
const groups = computed(() => {
  const ids = new Set(selected.value.map(item => item.id))
  return recipe.value?.groups.map(group => {
    const chosen = group.available.filter(item => ids.has(item.id))
    return { ...group, chosen, next: group.available.find(item => !ids.has(item.id)) }
  }) ?? []
})
const summary = computed(() => groups.value.filter(group => group.chosen.length))
const dialog = ref<HTMLDialogElement>()
const reviewing = ref(false)
const title = ref<HTMLElement>()
const result = shallowRef<CosmeticItem>()
const sending = ref(false)
const error = ref('')

// A reload from another tab must not silently replace the confirmed ingredients.
watch(() => revision, () => {
  if (sending.value || !selected.value.length) return
  selected.value = []
  dialog.value?.close()
  error.value = 'Инвентарь изменился. Выбери вещи заново.'
})

function choose(source: Rarity) {
  if (source !== recipe.value?.source) {
    selected.value = []
    error.value = ''
    active.value = source
  }
}

function add(copies: CosmeticItem[]) {
  if (!copies.length || busy || full.value) return
  error.value = ''
  active.value = recipe.value?.source
  selected.value.push(...copies)
}

function remove(item: CosmeticItem) {
  selected.value = selected.value.filter(copy => copy.id !== item.id)
}

function review() {
  if (!full.value || busy) return
  error.value = ''
  reviewing.value = true
  dialog.value?.showModal()
  dialog.value?.scrollTo(0, 0)
}

async function confirmCraft() {
  if (!full.value || busy || sending.value) return
  sending.value = true
  error.value = ''
  try {
    result.value = await submit(selected.value.map(item => item.id))
    if (!result.value) {
      dialog.value?.close()
      return
    }
    selected.value = []
    active.value = undefined
    await nextTick()
    title.value?.focus()
    dialog.value?.scrollTo(0, 0)
  } catch (e) {
    if (e instanceof ApiError && ['INVENTORY_CHANGED', 'INVALID_CRAFT'].includes(e.code)) {
      selected.value = []
      dialog.value?.close()
      error.value = 'Инвентарь изменился. Проверь вещи и собери набор заново.'
    } else {
      error.value = errorText(e)
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section v-if="recipe" class="craft" aria-label="Крафт предметов"
    :style="{ '--source': rarities[recipe.source].color, '--target': rarities[recipe.target].color }">
    <div class="heading">
      <h2>Крафт предметов</h2>
      <NuxtLink v-if="badge" class="reward" :to="'/account?achievement=' + badge.id">
        <Trophy :size="16" />{{ badge.unlocked ? 'Получено' : 'Первый крафт' }} · «{{ badge.title }}» · +{{ badge.bonus }} XP
      </NuxtLink>
    </div>
    <p>Обменяй {{ rules.count }} вещей одной редкости на одну уровнем выше. Легендарные вещи выпадают только из паков.</p>

    <div class="recipes" role="group" aria-label="Выбери рецепт">
      <button v-for="r in recipes" :key="r.source" :aria-pressed="recipe.source === r.source"
        :disabled="busy" @click="choose(r.source)" :style="{ '--tone': rarities[r.source].color }">
        <span class="pair">
          <span>{{ rules.count }} × {{ rarities[r.source].label }}</span>
          <ArrowRight :size="16" class="text-muted" aria-hidden="true" />
          <span :style="{ color: rarities[r.target].color }">1 × {{ rarities[r.target].label }}</span>
        </span>
        <span class="stock">Доступно {{ r.count }} <Check v-if="r.count >= rules.count" :size="16" class="text-accent" /></span>
      </button>
    </div>

    <div class="workbench">
      <div class="materials">
        <div class="heading">
          <h3 aria-live="polite">Выбрано {{ selected.length }} из {{ rules.count }}</h3>
          <button class="clear" :disabled="!selected.length || busy" @click="selected = []">Сбросить</button>
        </div>
        <ol class="sockets">
          <li v-for="item in selected" :key="item.id">
            <button :disabled="busy" :aria-label="'Убрать ' + slots[item.slot] + ' «' + itemName(item) + '»'"
              :title="slots[item.slot] + ' «' + itemName(item) + '»'" @click="remove(item)">
              <ShopScene v-if="item.slot === 'background'" class="absolute inset-0 size-full" :art="item" still />
              <StyledAvatar v-else-if="item.slot === 'frame'" :id="seed" :frame="item" class="size-3/4" />
              <b v-else v-bind="nickAttrs(item)" class="text-xl">Aa</b>
              <X class="cross" :size="16" />
            </button>
          </li>
          <li v-for="n in rules.count - selected.length" :key="n" aria-hidden="true">{{ selected.length + n }}</li>
        </ol>
        <button class="btn secondary" :disabled="!extras.length || busy" @click="add(extras)">
          <Layers :size="17" />Добавить дубликаты<span v-if="extras.length">+{{ extras.length }}</span>
        </button>
        <p>Автоподбор оставит по одной копии каждого дизайна. Надетые вещи защищены.</p>
      </div>
      <div class="output">
        <PackageOpen class="box" :size="44" :stroke-width="1.5" />
        <h3>{{ rarities[recipe.target].label }} предмет</h3>
        <p>Тип и коллекция случайны. Может выпасть дубликат.</p>
        <button class="btn primary" :disabled="!full || busy" @click="review">
          <Hammer :size="18" />{{ full ? 'Перейти к крафту' : 'Осталось выбрать ' + (rules.count - selected.length) }}
        </button>
      </div>
    </div>
    <p v-if="error && !reviewing" class="error" role="alert">{{ error }}</p>

    <div class="heading selection">
      <h3>Вещи для крафта · {{ recipe.count }}</h3>
      <button v-if="full" class="ready" :disabled="busy" @click="review">Проверить набор <ArrowRight :size="16" /></button>
      <span v-else-if="selected.length" class="text-sm text-muted">Выбрано {{ selected.length }} / {{ rules.count }}</span>
      <span v-else class="text-sm text-muted">Можно смешивать коллекции и типы вещей</span>
    </div>
    <ul v-if="groups.length" class="cards">
      <li v-for="group in groups" :key="group.key" :class="{ picked: group.chosen.length }">
        <ShopItem :item="group.item" :count="group.available.length" :name="name" :seed="seed" />
        <div class="stepper">
          <button :disabled="!group.chosen.length || busy" @click="remove(group.chosen.at(-1)!)"
            :aria-label="'Убрать ' + slots[group.item.slot] + ' «' + itemName(group.item) + '»'"><Minus :size="17" /></button>
          <span>{{ group.chosen.length }} / {{ group.available.length }}</span>
          <button :disabled="!group.next || full || busy" @click="add([group.next!])"
            :aria-label="'Добавить ' + slots[group.item.slot] + ' «' + itemName(group.item) + '»'"><Plus :size="17" /></button>
        </div>
      </li>
    </ul>
    <p v-else class="empty">Нет свободных вещей этой редкости. Выбери другой рецепт или <NuxtLink to="/shop">открой пак</NuxtLink>.</p>
    <dialog ref="dialog" aria-labelledby="craft-title" @cancel="sending && $event.preventDefault()"
      @close="result = undefined; reviewing = false">
      <h2 ref="title" id="craft-title" tabindex="-1">{{ result ? 'Предмет создан!' : 'Подтвердить крафт?' }}</h2>
      <template v-if="result">
        <div class="prize" :style="{ '--glow': rarities[result.rarity].color }">
          <ShopItem :item="result" :name="name" :seed="seed" />
        </div>
        <p role="status" class="text-center">Коллекция «{{ themes[result.theme].title }}» · Вещь уже в инвентаре</p>
        <div class="actions">
          <NuxtLink to="/inventory" class="btn secondary">Мои вещи</NuxtLink>
          <button class="btn primary" @click="dialog?.close()">Крафтить ещё</button>
        </div>
      </template>
      <template v-else>
        <p>Эти {{ rules.count }} вещей исчезнут навсегда. Взамен ты получишь один случайный предмет редкости «{{ rarities[recipe.target].label }}».</p>
        <ul class="review">
          <li v-for="group in summary" :key="group.key">
            <span>{{ slots[group.item.slot] }} «{{ itemName(group.item) }}»
              <small v-if="group.chosen.length === group.total">Последняя копия</small>
            </span>
            <b>×{{ group.chosen.length }}</b>
          </li>
        </ul>
        <p>Находки останутся в «Коллекциях». Кристаллы за обмен не списываются.</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="actions">
          <button class="btn secondary" :disabled="sending" autofocus @click="dialog?.close()">Отмена</button>
          <button class="btn primary" :disabled="busy || sending" @click="confirmCraft">
            <Hammer :size="18" />{{ sending ? 'Создаём…' : 'Создать предмет' }}
          </button>
        </div>
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.craft { --edge: #ffffff20; font-variant-numeric: tabular-nums }
.heading, .pair, .stock, .reward, .actions, .stepper, .review li {
  display: flex;
  gap: .55rem;
  align-items: center;
}
.heading, .review li, .stepper { justify-content: space-between }
.heading { flex-wrap: wrap; margin-bottom: .6rem }
h2 { font-size: clamp(1.35rem, 3vw, 1.65rem) }
h3 { font-weight: 700; font-size: 1.12rem; letter-spacing: -.025em }
p { color: var(--color-muted); font-size: .92rem; line-height: 1.55 }
.reward, .empty a { font-size: .85rem; font-weight: 650; color: var(--color-accent) }
.reward:hover, .clear:hover:not(:disabled) { text-decoration: underline }
.recipes { display: grid; grid-template-columns: repeat(3, 1fr); gap: .7rem; margin-block: 1.35rem .85rem }
.recipes button, .workbench, .cards li, .empty { border: 1px solid var(--edge); border-radius: 1rem; background: var(--color-panel) }
.recipes button { padding: .85rem 1rem; color: var(--tone); text-align: left; transition: background .2s, border-color .2s }
.recipes button:hover { border-color: #ffffff55 }
.recipes [aria-pressed=true] {
  border-color: var(--tone);
  background: linear-gradient(110deg, color-mix(in srgb, var(--tone) 12%, #10141d), #151923);
}
.pair { font-weight: 700; font-size: clamp(.85rem, 1.26vw, 1rem) }
.stock { color: var(--color-muted); font-size: .8rem; margin-top: .35rem }
.workbench { display: grid; grid-template-columns: 2fr 1fr; overflow: hidden; margin-bottom: 1.1rem }
.materials, .output { padding: clamp(1rem, 2.2vw, 1.6rem) }
.materials { background: linear-gradient(145deg, #1a1f2b, #10131b 68%) }
.clear { padding: .4rem 0 .4rem .5rem; color: var(--color-muted); font-size: .875rem }
.sockets { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: .4rem; margin: .8rem 0 1.1rem }
.sockets li, .sockets button { border-radius: .65rem; display: grid; place-items: center }
.sockets li { background: #080b12; border: 1px dashed #ffffff38; color: #9198a9; aspect-ratio: 1; font-size: .8rem }
.sockets button { width: 100%; height: 100%; position: relative; overflow: hidden; background: #151d2c }
.sockets li:has(button) { border: 1px solid color-mix(in srgb, var(--source) 75%, transparent) }
.cross { position: absolute; top: 0; right: 0; border-radius: 0 0 0 .4rem; padding: 1px; background: #070a10dc; color: white }
.sockets button:hover .cross, .stepper button:hover:not(:disabled) { color: var(--color-accent) }
.workbench p { font-size: .85rem }
.materials p { margin-top: .7rem; max-width: 57ch }
.output {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  border-left: 1px solid var(--edge);
  background: radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--target) 17%, transparent), transparent 75%), #10141d;
}
.output h3, .box { color: var(--target) }
.box { margin-bottom: .65rem; filter: drop-shadow(0 0 12px color-mix(in srgb, var(--target) 50%, transparent)) }
.output p { max-width: 30ch; margin: .25rem auto 1rem }
.output .btn { width: 100%; padding-inline: .5rem }
button:disabled { opacity: .58 }
.primary:disabled { opacity: 1; background: #292f3b; color: #bbc0cc }
.selection { position: sticky; top: var(--header); z-index: 2; background: var(--color-base); padding-block: .6rem; min-height: 3.75rem }
.ready { display: inline-flex; gap: .4rem; align-items: center; color: var(--color-accent); font-size: .9rem; font-weight: 650; min-height: 2.5rem }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr)); gap: .85rem }
.cards button { scroll-margin-block-start: 6rem }
.cards li { min-width: 0; background: #10141d }
.cards li.picked { border-color: var(--source) }
.cards :deep(.item) { border: none; border-radius: .95rem .95rem 0 0 }
.stepper { padding: .5rem; border-top: 1px solid var(--edge); font-size: .86rem; font-weight: 700 }
.stepper button { width: 2.6rem; height: 2.6rem; display: grid; place-items: center; background: #222937; border-radius: .6rem }
.picked .stepper { color: var(--source) }
.empty { padding: 1.2rem; margin-top: 1rem }
.error { margin-block: 1rem; color: #ffb5b5 }
dialog {
  margin: auto;
  padding: clamp(1rem, 3vw, 1.6rem);
  border: 1px solid var(--edge);
  border-radius: 1.3rem;
  background: #10141d;
  color: white;
  width: min(94vw, 31rem);
  max-height: 92dvh;
  overscroll-behavior: contain;
}
dialog::backdrop { background: #02040ad9; backdrop-filter: blur(6px) }
dialog h2 { margin-bottom: .7rem; outline: none }
.review { margin-block: 1rem; font-size: .92rem }
.review li { padding-block: .5rem; border-bottom: 1px solid var(--edge) }
.review small { color: #ffc97d; display: block }
.actions { margin-top: 1.2rem; flex-wrap: wrap }
.actions .btn { flex: 1 1 auto; padding-inline: .85rem }
.prize { width: min(100%, 14rem); margin: 1.4rem auto; border-radius: 1rem; box-shadow: 0 0 35px color-mix(in srgb, var(--glow) 25%, transparent) }
@media (prefers-reduced-motion: no-preference) {
  .prize { animation: reveal .4s ease-out }
  @keyframes reveal { from { opacity: 0; transform: scale(.8) translateY(10px) } }
}
@media (max-width: 1050px) {
  .recipes button { padding: .7rem }
  .pair { gap: .35rem }
  .sockets { grid-template-columns: repeat(5, minmax(0, 1fr)); max-width: 22rem }
  .workbench { grid-template-columns: 1.3fr 1fr }
}
@media (max-width: 940px) {
  .recipes { grid-template-columns: 1fr; gap: .4rem }
  .recipes button { display: flex; align-items: center; justify-content: space-between; border-radius: .75rem }
  .stock { margin: 0 }
}
@media (max-width: 700px) {
  .selection { gap: .15rem }
  .selection h3 { font-size: 1rem }
  .workbench { grid-template-columns: 1fr }
  .sockets { max-width: none }
  .materials .btn { width: 100%; padding-inline: .4rem; gap: .45rem; font-size: .92rem }
  .output { border: none; border-top: 1px solid var(--edge); display: grid; grid-template-columns: auto 1fr; column-gap: .85rem; text-align: left }
  .output .btn { grid-column: 1 / -1; margin-top: .8rem }
  .output p { margin: 0; max-width: none }
  .box { grid-row: span 2; margin: 0 }
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .55rem }
  .cards :deep(.caption) { padding: .6rem; min-height: 6rem; overflow-wrap: anywhere }
  .cards :deep(.example) { height: 5rem }
  .cards li { display: flex; flex-direction: column; justify-content: space-between }
  .stepper { gap: .2rem; padding: .35rem }
  .stepper button { width: 2.25rem }
}
@media (max-width: 410px) {
  .stock { font-size: .72rem; gap: .15rem }
  .pair { font-size: .78rem; gap: .2rem }
  .recipes button { padding: .75rem .45rem; flex-wrap: wrap; gap: .25rem }
  .actions .btn { width: 100% }
}
</style>

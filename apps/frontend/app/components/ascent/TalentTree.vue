<script setup lang="ts">
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Coins,
  LockKeyhole,
  Plus,
  Zap,
  Layers,
  TrendingUp,
  GitFork,
} from '@lucide/vue'
import {
  isTechnique,
  parents,
  prerequisite,
  price,
  prices,
  slots,
  type Technique,
  type Perk,
  type Save,
} from '@gora/shared/expedition.mjs'
import { branches, talents, presets, upgrades, type Branch } from './talents'

const props = defineProps<{ save: Save; pending: boolean; preview: boolean }>()
const emit = defineEmits<{ buy: [perk: Perk]; equip: [loadout: Technique[]] }>()
const keys = Object.keys(talents) as Perk[]
const roots = Object.keys(branches) as Branch[]
const selected = ref<Perk>('heart')
const pages = [
  { title: 'Усиления', icon: TrendingUp },
  { title: 'Приёмы', icon: GitFork },
  { title: 'Сборки', icon: Layers },
]
const page = ref(0)
const lastUpgrade = ref<Perk>('heart')
const lastMove = ref<Technique>('combo')
const replacing = ref(false)
const slotGroup = ref<HTMLElement>()
const exploring = computed(() => page.value === 2)
const preset = ref(presets[0])
const missingMove = computed(() => preset.value.moves.find(k => !props.save.perks[k]))
const applied = computed(() => preset.value.moves.every(k => props.save.loadout.includes(k)))
function switchPage(index: number) {
  replacing.value = false
  page.value = index
  selected.value = index === 0 ? lastUpgrade.value : lastMove.value
}

const build = computed(() => Array.from({ length: slots }, (_, i) => props.save.loadout.at(i)))
const full = computed(() => props.save.loadout.length === slots)
const buttons = new Map<Perk, HTMLButtonElement>()

const descendants = (id: Perk) => keys.filter(k => parents[k] === id)
const children = computed(() => descendants(selected.value).map(k => talents[k].name))
const columns = roots.map(root => {
  const first = descendants(root).find(isTechnique)!
  return { root, moves: [first, ...descendants(first).filter(isTechnique)] }
})
function describe(id: Perk) {
  const rank = props.save.perks[id]
  const cost = price(props.save, id)
  const missing = prerequisite(props.save, id)
  const technique = isTechnique(id)
  const equipped = technique && props.save.loadout.includes(id)
  const max = prices[id].length
  const label = [
    talents[id].name,
    equipped ? 'в наборе' : '',
    technique ? talents[id].value(rank) : 'ранг ' + rank + ' из ' + max,
    missing ? 'нужен талант ' + talents[missing].name : cost === null ? '' : 'цена ' + cost,
  ]
    .filter(Boolean)
    .join(', ')
  return {
    ...talents[id],
    id,
    rank,
    cost,
    missing,
    technique,
    equipped,
    label,
    max,
    canBuy: !missing && cost !== null && props.save.bank >= cost,
  }
}
const stats = computed(() => upgrades.map(describe))
const tree = computed(() =>
  columns.map(group => ({
    root: group.root,
    nodes: group.moves.map(describe),
  })),
)
const current = computed(() => describe(selected.value))
function pick(id: Perk) {
  if (isTechnique(id)) {
    lastMove.value = id
    switchPage(1)
  } else {
    lastUpgrade.value = id
    switchPage(0)
  }
  nextTick(() => {
    const node = buttons.get(id)
    node?.focus({ preventScroll: true })
    node?.scrollIntoView({ block: 'nearest' })
  })
}
function bind(id: Perk, el: unknown) {
  if (el instanceof HTMLButtonElement) buttons.set(id, el)
  else buttons.delete(id)
}
function move(e: KeyboardEvent, id: Perk) {
  const grid: Perk[][] = isTechnique(id)
    ? [0, 1, 2].map(row => columns.map(c => c.moves[row]))
    : stats.value.reduce<Perk[][]>((rows, n, i) => {
        if (!(i % 2)) rows.push([])
        rows[rows.length - 1].push(n.id)
        return rows
      }, [])
  let y = grid.findIndex(row => row.includes(id))
  let x = grid[y].indexOf(id)
  if (e.key === 'ArrowUp') y--
  else if (e.key === 'ArrowDown') y++
  else if (e.key === 'ArrowLeft') x--
  else if (e.key === 'ArrowRight') x++
  else return
  e.preventDefault()
  const next = grid[y]?.[x]
  if (next) pick(next)
}

function toggle() {
  const id = selected.value
  if (props.preview || props.pending || !isTechnique(id)) return
  const equipped = props.save.loadout
  if (equipped.includes(id))
    emit(
      'equip',
      equipped.filter(k => k !== id),
    )
  else if (!full.value) emit('equip', [...equipped, id])
  else {
    replacing.value = !replacing.value
    if (replacing.value) nextTick(() => slotGroup.value?.querySelector('button')?.focus())
  }
}
function slotClick(id: Technique) {
  if (!replacing.value) return pick(id)
  const next = selected.value
  if (!props.preview && !props.pending && isTechnique(next)) {
    replacing.value = false
    emit(
      'equip',
      props.save.loadout.map(k => (k === id ? next : k)),
    )
  }
}
</script>

<template>
  <div class="tree">
    <div class="map" role="group" aria-label="Таланты героя">
      <svg class="skyline" aria-hidden="true" viewBox="0 0 600 180" preserveAspectRatio="none">
        <path
          fill="#213355"
          d="M0 26 66 83 92 70 157 128 203 93 237 112 302 57 377 119 422 83 450 95 501 48 548 77 600 16V180H0Z"
        />
        <path
          fill="#455e83"
          d="m202 95 35 17 65-55 75 62-59-38-9 5-9-13-19 24 6-14-49 37Z M450 95l51-47 47 29-34-11-8 9-6-14-17 19-4-4Z"
        />
        <path fill="#111e36" d="m0 71 107 64 50-14 90 40 77-41 53 24 112-41 23 14 88-56v119H0Z" />
        <path fill="#091325" d="m0 130 86 15 38 14 63 13 126-34 60 17 34-4 64 14 129-47v62H0Z" />
      </svg>
      <div class="pages" role="group" aria-label="Раздел прокачки">
        <button
          type="button"
          v-for="(option, index) in pages"
          :key="option.title"
          :aria-pressed="page === index"
          @click="switchPage(index)"
        >
          <component :is="option.icon" :size="15" /> {{ option.title }}
        </button>
      </div>
      <div class="bonuses" v-if="page === 0">
        <button
          v-for="n in stats"
          :key="n.id"
          type="button"
          :ref="el => bind(n.id, el)"
          :style="{ '--tint': n.color }"
          :class="{ locked: n.missing }"
          :aria-label="n.label"
          :aria-pressed="selected === n.id"
          @click="pick(n.id)"
          @keydown="move($event, n.id)"
        >
          <component :is="n.icon" :size="19" />
          <span
            >{{ n.name }}<small>{{ n.value(n.rank) }}</small></span
          >
          <LockKeyhole v-if="n.missing" :size="14" />
          <Check v-else-if="n.cost === null" :size="16" />
          <strong v-else-if="n.canBuy && !preview">+</strong>
          <small v-else>{{ n.rank }}/{{ n.max }}</small>
        </button>
      </div>
      <div v-else-if="exploring" class="recipes">
        <h3>Идеи сборок</h3>
        <button
          type="button"
          v-for="kit in presets"
          :key="kit.name"
          :aria-pressed="preset.name === kit.name"
          @click="preset = kit"
        >
          <span>{{ kit.name }}</span>
          <span class="icons">
            <component
              v-for="k in kit.moves"
              :key="k"
              :is="talents[k].icon"
              :size="16"
              :color="talents[k].color"
            />
          </span>
        </button>
      </div>
      <div class="paths" v-else>
        <section v-for="group in tree" :key="group.root" :style="{ '--tint': talents[group.root].color }">
          <h3>{{ branches[group.root] }}</h3>
          <div class="fork" :class="{ unlocked: group.nodes[0].rank }">
            <button
              type="button"
              v-for="n in group.nodes"
              :key="n.id"
              class="node"
              :ref="el => bind(n.id, el)"
              :class="{ locked: n.missing, learned: n.rank, equipped: n.equipped }"
              :aria-label="n.label"
              :aria-pressed="selected === n.id"
              @click="pick(n.id)"
              @keydown="move($event, n.id)"
            >
              <span class="rune">
                <component :is="n.icon" :size="23" />
                <small v-if="n.equipped" class="active-mark"><Zap :size="12" fill="currentColor" /></small>
                <small v-else-if="n.missing" class="lock"><LockKeyhole :size="11" /></small>
                <small v-else-if="n.rank"><Check :size="12" /></small>
                <small v-else-if="n.canBuy && !preview" class="plus">+</small>
              </span>
              <span class="name">{{ n.name }}</span>
            </button>
          </div>
        </section>
      </div>
    </div>

    <div class="inspector" :style="{ '--tint': current.color }">
      <div class="build" :class="{ replacing }">
        <div class="caption" aria-live="polite">
          <Zap :size="14" fill="currentColor" />
          {{ replacing ? 'Что заменить на «' + current.name + '»?' : 'Приёмы в походе' }}
          <span v-if="!replacing">{{ save.loadout.length }} / {{ slots }}</span>
        </div>
        <div ref="slotGroup" class="slots">
          <template v-for="(id, i) in build" :key="i">
            <button
              type="button"
              v-if="id"
              :aria-label="(replacing ? 'Заменить ' : 'В наборе · ') + talents[id].name"
              :style="{ '--color': talents[id].color }"
              :disabled="pending"
              @click="slotClick(id)"
            >
              <component :is="talents[id].icon" :size="18" />{{ talents[id].name }}
            </button>
            <span v-else><Plus :size="16" />Свободно</span>
          </template>
        </div>
      </div>
      <template v-if="exploring">
        <div class="recipe-info" aria-live="polite">
          <h3>{{ preset.name }}</h3>
          <p>{{ preset.play }}</p>
          <div class="ingredients">
            <button
              type="button"
              v-for="k in preset.moves"
              :key="k"
              :style="{ color: talents[k].color }"
              @click="pick(k)"
            >
              <component
                :is="save.perks[k] ? Check : LockKeyhole"
                :size="12"
                :aria-label="save.perks[k] ? 'Изучен' : 'Не изучен'"
              />{{ talents[k].name }}
            </button>
          </div>
        </div>
        <div class="purchase">
          <span v-if="applied" class="done"><Check :size="17" />В походе</span>
          <button v-else-if="missingMove" type="button" class="parent" @click="pick(missingMove)">
            К недостающему приёму <ArrowRight :size="16" />
          </button>
          <span v-else-if="preview" class="condition">Смена доступна в базовом лагере</span>
          <button
            v-else
            type="button"
            class="buy"
            :disabled="pending"
            @click="emit('equip', [...preset.moves])"
          >
            Применить сборку
          </button>
        </div>
      </template>
      <template v-else>
        <div aria-live="polite" aria-atomic="true" class="info">
          <div class="rank">
            <component :is="current.icon" :size="25" />
            <span v-if="current.technique">{{
              current.equipped ? 'В наборе' : current.rank ? 'Изученный приём' : 'Приём'
            }}</span>
            <span v-else>Ранг {{ current.rank }} / {{ current.max }}</span>
            <span v-if="!current.technique" class="pips" aria-hidden="true">
              <i v-for="i in current.max" :key="i" :class="{ on: i <= current.rank }" />
            </span>
          </div>
          <h3>{{ current.name }}</h3>
          <p>{{ current.effect }}</p>
          <div v-if="!current.technique" class="delta">
            {{ current.value(current.rank) }}
            <template v-if="current.cost !== null">
              <ArrowRight :size="16" /><b>{{ current.value(current.rank + 1) }}</b>
            </template>
          </div>
          <p v-if="current.id === 'heart'" class="next">
            Усиления действуют постоянно. Первый ранг открывает бой, добычу и ловкость. На вкладке «Приёмы»
            выбери три навыка для похода.
          </p>
          <p v-else-if="children.length" class="next">
            {{ current.rank ? 'Открыто' : 'Откроет' }}
            <span>{{ children.join(' · ') }}</span>
          </p>
          <p v-else-if="current.technique" class="next">
            Можно сочетать с приёмами любой ветки. Смена в лагере бесплатна.
          </p>
          <p v-else-if="['blood', 'sun', 'feather'].includes(current.id)" class="next">
            Вершина ветки · «До конца ветки»
          </p>
          <p v-else class="next">Действует постоянно и не занимает место в наборе.</p>
        </div>
        <div class="purchase">
          <template v-if="current.missing">
            <span class="condition"
              ><LockKeyhole :size="13" /> Нужен первый ранг · <Coins :size="13" /> {{ current.cost }}</span
            >
            <button type="button" class="parent" @click="pick(current.missing)">
              <ChevronLeft :size="17" /> {{ talents[current.missing].name }}
            </button>
          </template>
          <template v-else-if="current.technique && current.rank">
            <span v-if="preview" class="done">{{ current.equipped ? 'В походе' : 'Изучен' }}</span>
            <button
              v-else
              type="button"
              :class="{ buy: !current.equipped && !replacing }"
              :disabled="pending"
              @click="toggle"
            >
              {{
                replacing
                  ? 'Отмена'
                  : current.equipped
                    ? 'Убрать из набора'
                    : full
                      ? 'Заменить приём'
                      : 'Взять в поход'
              }}
            </button>
          </template>
          <span v-else-if="current.cost === null" class="done"><Check :size="18" /> Максимальный ранг</span>
          <span v-else-if="preview" class="condition"
            ><Coins :size="16" /> {{ current.cost }} · В базовом лагере</span
          >
          <template v-else>
            <span v-if="!current.canBuy && !pending" class="condition"
              >Не хватает {{ current.cost - save.bank }} золота</span
            >
            <span v-else-if="current.technique && !pending" class="condition">{{
              full ? 'После покупки выбери, что заменить' : 'Сразу займёт свободное место'
            }}</span>
            <button
              type="button"
              class="buy"
              :disabled="!current.canBuy || pending"
              @click="emit('buy', current.id)"
            >
              {{ pending ? 'Сохраняю…' : current.rank ? 'Улучшить' : 'Изучить' }} <Coins :size="17" />
              {{ current.cost }}
            </button>
          </template>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tree {
  display: grid;
  grid-template-columns: minmax(0, 1.96fr) minmax(285px, 1fr);
  background: #101b31;
  border: 1px solid #ffffff1e;
  border-radius: 16px;
  overflow: hidden;
  text-align: left;
  isolation: isolate;
}
.map {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
  align-content: center;
  min-height: clamp(360px, 45vh, 410px);
  isolation: isolate;
  background: radial-gradient(ellipse at 50% 95%, #28426d, #0f1f3a 49%, #0a1428 95%);
}
.map:before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -3;
  background:
    radial-gradient(1px 1px at 11px 22px, #bedbff 77%, transparent),
    radial-gradient(1.3px 1.3px at 40px 10px, #fff 60%, transparent);
  background-size:
    61px 77px,
    107px 95px;
  opacity: 0.34;
}
.skyline {
  z-index: -1;
  position: absolute;
  width: 100%;
  height: 100%;
  bottom: 0;
  pointer-events: none;
}
.skyline {
  height: 39%;
  z-index: -2;
}
.pages,
.paths,
.bonuses {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 10px;
  gap: 6px;
}
.pages {
  padding-bottom: 0;
}
.pages button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #c2d3eb;
  background: #132440;
  font-size: 13px;
  font-weight: 700;
  min-height: 36px;
  border-radius: 9px;
}
.pages [aria-pressed='true'] {
  background: #c2ff92;
  color: #0a1a2c;
}
.bonuses {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.bonuses button {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  text-align: left;
  background: #101f39ee;
  border: 1px solid #354c6c;
  border-radius: 10px;
  padding: 4px 11px;
  color: var(--tint);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.18;
}
.bonuses button[aria-pressed='true'],
.bonuses button:hover {
  border-color: var(--tint);
  background: color-mix(in srgb, var(--tint) 14%, #101f39);
}
.bonuses span {
  color: white;
}
.bonuses .locked span,
.bonuses .locked {
  color: #b4c3db;
}
.bonuses small {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: #b1c8e8;
}
.bonuses strong {
  color: #bcff8f;
  font-size: 18px;
}
.paths section {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
}
.paths h3 {
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: var(--tint);
}
.fork {
  display: grid;
  position: relative;
  grid-template-rows: repeat(3, 1fr);
  --line: 2px dashed #516686;
}
.fork.unlocked {
  --line: 2px solid var(--tint);
}
.fork:before,
.node:nth-child(2):before {
  content: '';
  position: absolute;
  z-index: -1;
  top: 16.67%;
  bottom: 16.67%;
  left: 7%;
  right: 50%;
  border: var(--line);
  border-right: none;
  border-radius: 12px 0 0 12px;
}
.node:nth-child(2):before {
  top: 50%;
  border-width: 2px 0 0;
  border-radius: 0;
}
.node {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 4px;
  line-height: 1.15;
  outline-offset: -3px;
  border-radius: 14px;
  min-width: 0;
  background: none;
  color: white;
}
.node:focus-visible,
.purchase button:focus-visible {
  outline: 2px solid #ceff97;
}
.rune {
  display: grid;
  place-items: center;
  position: relative;
  height: 45px;
  width: 45px;
  color: var(--tint);
  background: linear-gradient(145deg, color-mix(in srgb, var(--tint) 20%, #11213b), #0b172e);
  border-radius: 14px;
  border: 2px solid var(--tint);
  box-shadow:
    0 3px 0 #050d20,
    inset 0 0 0 2px #0e162a,
    0 0 15px color-mix(in srgb, var(--tint) 18%, transparent);
}
.rune small {
  display: grid;
  place-items: center;
  position: absolute;
  right: -8px;
  bottom: -4px;
  min-width: 19px;
  height: 19px;
  padding: 0 3px;
  color: #0b1528;
  border: 2px solid #101d34;
  background: var(--tint);
  border-radius: 12px;
  font-size: 11px;
  font-weight: 850;
}
.rune .lock {
  background: #374864;
  color: #dee7fb;
}
.rune .plus {
  font-size: 15px;
  background: #b5ff72;
}
.name {
  z-index: 1;
  max-width: 100%;
  border-radius: 6px;
  padding: 2px 6px;
  font-size: 12px;
  line-height: 1.16;
  font-weight: 680;
  background: #0d1930f0;
}
.locked .rune {
  background: #182743;
  box-shadow: none;
  border-color: #485979;
  color: #a6bad8;
}
.locked .name {
  color: #c3d1e8;
}
.learned .rune {
  background: var(--tint);
  color: #152039;
}
.node[aria-pressed='true'] .rune,
.node:hover .rune {
  outline: 2px solid var(--tint);
  outline-offset: 3px;
  box-shadow: 0 0 20px color-mix(in srgb, var(--tint) 40%, transparent);
}
.node[aria-pressed='true'] .name {
  color: var(--tint);
}
.inspector {
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: space-between;
  padding: 14px 16px;
  border-left: 1px solid #ffffff14;
  font-size: 13px;
  color: #d3dcef;
  line-height: 1.4;
  background: linear-gradient(160deg, color-mix(in srgb, var(--tint) 10%, #111b30), #101a30 60%);
}
.rank,
.delta,
.purchase button,
.purchase > span,
.pips {
  display: flex;
  align-items: center;
  gap: 7px;
}
.rank {
  color: var(--tint);
  font-size: 12px;
  font-weight: 700;
}
.pips {
  gap: 3px;
  margin-left: auto;
}
.pips i {
  width: 7px;
  height: 7px;
  border-radius: 3px;
  background: #657494;
}
.pips .on {
  background: var(--tint);
}
.inspector h3 {
  margin: 6px 0 4px;
  font-weight: 780;
  letter-spacing: -0.03em;
  font-size: 20px;
  color: #fff;
}
.delta {
  margin: 6px 0;
  font-weight: 640;
}
.delta b,
.done {
  color: #baff81;
}
.next {
  font-size: 12px;
  color: #a3b4cf;
}
.next span {
  display: block;
  color: #e3eaf7;
  font-weight: 580;
  margin-top: 3px;
}
.purchase button,
.done {
  width: 100%;
  border-radius: 10px;
  justify-content: center;
  min-height: 44px;
  background: #ffffff0b;
  font-size: 14px;
  font-weight: 740;
  color: white;
}
.purchase .buy {
  background: #b4fa74;
  color: #0b1628;
}
.purchase button:disabled {
  background: #2c3a55;
  color: #aebdd6;
  cursor: default;
}
.purchase button:enabled:hover {
  filter: brightness(1.13);
}
.purchase .parent {
  border: 1px solid #ffffff33;
}
.purchase .condition {
  justify-content: center;
  font-size: 12px;
  margin: 0 0 6px;
}
.icons,
.ingredients,
.ingredients button {
  display: flex;
  align-items: center;
  gap: 6px;
}
.recipes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: auto repeat(3, 1fr);
  gap: 8px;
  padding: 12px;
}
.recipes h3 {
  grid-column: span 2;
  font-size: 17px;
  font-weight: 720;
  line-height: 34px;
}
.recipes button {
  padding: 5px 10px;
  border: 1px solid #344765;
  border-radius: 11px;
  background: #101f39ea;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
}
.recipes button[aria-pressed='true'] {
  border-color: #baff81;
  background: #203833;
  color: #c7ff9a;
}
.ingredients {
  flex-wrap: wrap;
  margin-top: 8px;
}
.ingredients button {
  font-size: 12px;
  background: #ffffff0d;
  font-weight: 680;
  min-height: 32px;
  padding: 4px 7px;
  border-radius: 8px;
}
.recipes button:hover,
.pages button:hover,
.ingredients button:hover {
  border-color: #baff81;
  filter: brightness(1.15);
}
.node .rune {
  border-radius: 50%;
}
.node.learned:not(.equipped) .rune {
  background: #142442;
  color: var(--tint);
}
.rune .active-mark {
  background: #baff81;
}
.build {
  padding-bottom: 10px;
  border-bottom: 1px solid #ffffff1a;
}
.caption,
.slots > * {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
}
.caption {
  margin-bottom: 7px;
  font-size: 12px;
  color: #c3ff90;
}
.caption span {
  margin-left: auto;
}
.slots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
}
.slots > * {
  justify-content: center;
  flex-direction: column;
  border-radius: 10px;
  font-size: 11px;
  line-height: 1.15;
  min-height: 50px;
  overflow-wrap: anywhere;
  border: 1px dashed #51617b;
  color: #afbdd5;
  background: #0d1830;
}
.slots button {
  color: var(--color);
  border: 1px solid color-mix(in srgb, var(--color) 55%, transparent);
  background: color-mix(in srgb, var(--color) 10%, #0b1930);
}
.replacing .slots button,
.slots button:focus-visible,
.slots button:hover {
  outline: 2px solid #c3ff90;
}

@media (prefers-reduced-motion: no-preference) {
  .rune {
    transition:
      background-color 0.2s,
      box-shadow 0.2s,
      border-color 0.2s,
      color 0.2s;
  }
  .learned .rune {
    animation: discover 0.38s ease-out;
  }
  @keyframes discover {
    50% {
      transform: scale(1.13);
    }
  }
}
@media (max-width: 720px) {
  .build {
    order: 2;
    padding: 5px 0 0;
    border-top: 1px solid #ffffff20;
    border-bottom: none;
  }
  .build .caption {
    margin: 0 0 3px;
  }
  .slots > * {
    min-height: 40px;
    flex-direction: row;
    gap: 3px;
    flex-wrap: wrap;
  }
  .tree {
    grid-template-columns: 1fr;
  }
  .map {
    min-height: clamp(298px, 40dvh, 350px);
  }
  .inspector {
    padding: 9px 12px;
    border-left: 0;
    border-top: 1px solid #ffffff22;
    gap: 6px;
  }
  .info {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    column-gap: 5px;
  }
  .rank {
    grid-area: 1/2;
    font-size: 11px;
  }
  .rank svg,
  .pips,
  .next {
    display: none;
  }
  .inspector h3 {
    grid-area: 1/1;
    margin: 0;
    font-size: 15px;
  }
  .info p {
    grid-column: 1/-1;
    font-size: 12px;
    margin: 3px 0;
  }
  .delta {
    grid-column: 1/-1;
    margin: 0;
    font-size: 12px;
  }
  .purchase button,
  .done {
    min-height: 38px;
    font-size: 13px;
  }
  .purchase .condition {
    margin-bottom: 3px;
  }
  .rune {
    height: 36px;
    width: 36px;
    border-radius: 12px;
  }
  .rune > svg {
    width: 19px;
  }
  .name {
    font-size: clamp(10px, 2.85vw, 12px);
    padding-inline: 1px;
    overflow-wrap: anywhere;
  }
  .node {
    gap: 5px;
  }
  .pages,
  .bonuses,
  .paths {
    padding: 6px;
    gap: 4px;
  }
  .pages {
    padding-bottom: 0;
  }
  .pages button {
    gap: 4px;
    font-size: 11px;
    min-height: 33px;
  }
  .bonuses button {
    font-size: 11px;
    gap: 5px;
    padding: 3px 6px;
  }
  .bonuses small {
    font-size: 10px;
  }
  .bonuses button svg {
    width: 15px;
  }
  .paths h3 {
    font-size: 11px;
  }
  .recipes {
    gap: 5px;
    padding: 7px;
  }
  .recipes button {
    padding: 5px;
    flex-direction: column;
    justify-content: center;
    font-size: 11px;
  }
  .recipe-info h3 {
    margin: 0;
  }
  .recipe-info p,
  .ingredients button {
    font-size: 12px;
  }
  .ingredients {
    margin-top: 4px;
    gap: 3px;
  }
  .ingredients button {
    padding: 3px;
    font-size: 11px;
  }
}
@media (max-height: 500px) and (min-width: 721px) {
  .map {
    min-height: 270px;
  }
  .rune {
    height: 34px;
    width: 34px;
    border-radius: 10px;
  }
  .rune > svg {
    width: 19px;
  }
  .name {
    font-size: 11px;
  }
  .inspector {
    padding: 10px 14px;
  }
  .inspector h3 {
    font-size: 18px;
    margin: 6px 0;
  }
}
@media (max-width: 370px) {
  .name {
    font-size: 9px;
  }
  .bonuses button > small,
  .pages svg {
    display: none;
  }
  .slots > * {
    font-size: 10px;
  }
  .slots svg {
    width: 14px;
  }
  .map {
    min-height: 284px;
  }
}
@media (min-width: 721px) and (max-height: 500px) {
  .tree {
    grid-template-columns: minmax(0, 1.45fr) minmax(260px, 1fr);
  }
  .inspector {
    gap: 5px;
    font-size: 12px;
  }
  .inspector h3 {
    font-size: 16px;
  }
  .slots > * {
    min-height: 40px;
  }
  .build {
    padding-bottom: 5px;
  }
  .rank svg,
  .next {
    display: none;
  }
  .purchase button,
  .done {
    min-height: 36px;
    font-size: 13px;
  }
  .recipes {
    gap: 6px;
    padding: 8px;
  }
  .recipes button {
    font-size: 11px;
  }
}
</style>

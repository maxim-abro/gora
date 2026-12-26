<script setup lang="ts">
import { ArrowRight, Check, ChevronLeft, Coins, LockKeyhole, Sparkles } from '@lucide/vue'
import { parents, prerequisite, price, prices, type Perk, type Save } from '@gora/shared/expedition.mjs'
import { talents } from './talents'

const props = defineProps<{ save: Save; pending: boolean; preview: boolean }>()
const emit = defineEmits<{ buy: [perk: Perk] }>()
const keys = Object.keys(talents) as Perk[]
const nodes = computed(() =>
  keys.map(id => {
    const { column, row } = talents[id]
    const parent = parents[id]
    const x = (column - 0.5) * 200
    const y = row * 100 - 61
    const px = parent ? (talents[parent].column - 0.5) * 200 : x
    const connection =
      px === x
        ? 'M' + x + ' ' + (y - 100) + ' V' + y
        : 'M' +
          px +
          ' ' +
          (y - 100) +
          ' C' +
          x +
          ' ' +
          (y - 100) +
          ' ' +
          x +
          ' ' +
          (y - 85) +
          ' ' +
          x +
          ' ' +
          y
    const rank = props.save.perks[id]
    const cost = price(props.save, id)
    const missing = prerequisite(props.save, id)
    return {
      ...talents[id],
      id,
      parent,
      connection,
      rank,
      cost,
      missing,
      max: prices[id].length,
      canBuy: !missing && cost !== null && props.save.bank >= cost,
    }
  }),
)
const selected = ref<Perk>('heart')
const current = computed(() => nodes.value.find(n => n.id === selected.value)!)
const children = computed(() => nodes.value.filter(n => n.parent === selected.value))
const total = computed(() => nodes.value.reduce((sum, n) => sum + n.rank, 0))
const limit = keys.reduce((sum, k) => sum + prices[k].length, 0)
const path = computed(() => {
  const ids = new Set<Perk>()
  let key: Perk | null = selected.value
  while (key) {
    ids.add(key)
    key = parents[key]
  }
  return ids
})
const buttons = new Map<Perk, HTMLButtonElement>()
function bind(id: Perk, el: unknown) {
  if (el instanceof HTMLButtonElement) buttons.set(id, el)
  else buttons.delete(id)
}
function pick(id: Perk) {
  selected.value = id
  buttons.get(id)?.focus({ preventScroll: true })
}
function move(e: KeyboardEvent, id: Perk) {
  const node = talents[id]
  let next: Perk | undefined
  if (e.key === 'ArrowUp') next = parents[id] ?? undefined
  else if (e.key === 'ArrowDown') {
    const children = keys.filter(k => parents[k] === id)
    next = children.find(k => talents[k].column === node.column) ?? children[0]
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const row = keys.filter(k => talents[k].row === node.row)
    next = row[row.indexOf(id) + (e.key === 'ArrowLeft' ? -1 : 1)]
  } else return
  e.preventDefault()
  if (next) pick(next)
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
      <svg class="links" aria-hidden="true" viewBox="0 0 600 400" preserveAspectRatio="none">
        <template v-for="node in nodes" :key="node.id">
          <path
            v-if="node.parent"
            :d="node.connection"
            :style="{ '--tint': node.color }"
            :class="{ active: !node.missing, route: path.has(node.id) }"
            vector-effect="non-scaling-stroke"
          />
        </template>
      </svg>
      <button
        v-for="n in nodes"
        :key="n.id"
        type="button"
        class="node"
        :ref="el => bind(n.id, el)"
        :style="{ gridColumn: n.column, gridRow: n.row, '--tint': n.color }"
        :class="{ locked: n.missing, learned: n.rank }"
        :aria-pressed="selected === n.id"
        :aria-label="
          n.name +
          ', ранг ' +
          n.rank +
          ' из ' +
          n.max +
          (n.missing
            ? ', нужен талант ' + talents[n.missing].name
            : n.cost === null
              ? ', максимум'
              : ', цена ' + n.cost)
        "
        @click="selected = n.id"
        @keydown="move($event, n.id)"
      >
        <span class="rune">
          <component :is="n.icon" :size="23" />
          <small v-if="n.missing" class="lock"><LockKeyhole :size="11" /></small>
          <small v-else-if="n.rank === n.max"><Check :size="12" /></small>
          <small v-else-if="n.rank">{{ n.rank }}</small>
          <small v-else-if="n.canBuy && !preview" class="plus">+</small>
        </span>
        <span class="name">{{ n.name }}</span>
      </button>
      <span class="total"><Sparkles :size="13" /> {{ total }} / {{ limit }}</span>
    </div>

    <div class="inspector" :style="{ '--tint': current.color }">
      <div aria-live="polite" aria-atomic="true" class="info">
        <div class="rank">
          <component :is="current.icon" :size="25" />
          <span>Ранг {{ current.rank }} / {{ current.max }}</span>
          <span class="pips" aria-hidden="true">
            <i v-for="i in current.max" :key="i" :class="{ on: i <= current.rank }" />
          </span>
        </div>
        <h3>{{ current.name }}</h3>
        <p>{{ current.effect }}</p>
        <div class="delta">
          {{ current.value(current.rank) }}
          <template v-if="current.cost !== null">
            <ArrowRight :size="16" /><b>{{ current.value(current.rank + 1) }}</b>
          </template>
        </div>
        <p v-if="children.length" class="next">
          {{ current.rank ? 'Открыто' : 'Откроет' }}
          <span>{{ children.map(n => n.name).join(' · ') }}</span>
        </p>
        <p v-else class="next">Вершина ветки</p>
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
        <span v-else-if="current.cost === null" class="done"><Check :size="18" /> Максимальный ранг</span>
        <span v-else-if="preview" class="condition"
          ><Coins :size="16" /> {{ current.cost }} · В базовом лагере</span
        >
        <template v-else>
          <span v-if="!current.canBuy && !pending" class="condition"
            >Не хватает {{ current.cost - save.bank }} золота</span
          >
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
    </div>
  </div>
</template>

<style scoped>
.tree {
  display: grid;
  grid-template-columns: minmax(0, 1.96fr) minmax(240px, 1fr);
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(4, 1fr);
  align-content: center;
  min-height: clamp(335px, 43vh, 404px);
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
.links,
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
.links path {
  fill: none;
  stroke: #596884;
  stroke-width: 2;
  stroke-dasharray: 4 4;
}
.links .active,
.links .route {
  stroke: var(--tint);
}
.links .active {
  stroke-dasharray: none;
  opacity: 0.8;
}
.links .route {
  stroke-width: 3;
  opacity: 1;
  filter: drop-shadow(0 0 4px var(--tint));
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
.total {
  display: flex;
  justify-content: center;
  gap: 5px;
  align-items: center;
  grid-column: 2;
  grid-row: 4;
  font-size: 12px;
  font-weight: 650;
  color: #d4e4ff;
}
.inspector {
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: space-between;
  padding: 18px;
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
  margin: 12px 0 5px;
  font-weight: 780;
  letter-spacing: -0.03em;
  font-size: 20px;
  color: #fff;
}
.delta {
  margin: 10px 0;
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
  }
  .node {
    gap: 5px;
  }
  .total {
    font-size: 10px;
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
</style>

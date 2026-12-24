<script setup lang="ts">
import type { CosmeticDesign, PackTheme } from '@gora/shared'
import type { Achievement } from '~/progress'
import { Check, LockKeyhole, Trophy } from '@lucide/vue'
import { collectionAlbum, themes } from '~/cosmetics'

const { collected, badges, name, seed, available } = defineProps<{
  collected: CosmeticDesign[]
  available: PackTheme[]
  badges: Achievement[]
  seed: string
  name: string
}>()
const route = useRoute()
const missing = ref(false)
const series = computed(() => collectionAlbum(collected).filter(s => !available.length || available.includes(s.theme) || s.count))
const current = computed(() => series.value.find(s => s.theme === route.query.theme) ?? series.value[0]!)
const badge = computed(() => badges.find(a => a.id === 'series-' + current.value.theme))
const discovery = computed(() => badges.find(a => a.id === current.value.theme))
const visible = computed(() => current.value.designs.filter(d => !missing.value || !d.found))
</script>

<template>
  <section class="album" aria-label="Коллекции">
    <p class="text-sm text-muted">Здесь все твои находки, даже если вещи уже нет в инвентаре. Серые карточки ещё предстоит собрать.</p>
    <nav class="covers" aria-label="Выбор коллекции">
      <NuxtLink v-for="{ theme, designs, count } in series" :key="theme"
        :to="{ path: '/inventory', query: { tab: 'collections', theme } }" replace
        :style="{ '--ink': themes[theme].ink }" :class="{ selected: current.theme === theme }"
        :aria-current="current.theme === theme ? 'true' : 'false'">
        <ShopScene :art="{ theme, rarity: 'legendary' }" still class="absolute inset-0 size-full" />
        <strong>{{ themes[theme].title }}</strong>
        <span class="meter">
          <span class="track"><i :style="{ width: count / designs.length * 100 + '%' }" /></span>
          <Check v-if="count === designs.length" :size="16" />{{ count }} / {{ designs.length }}
        </span>
      </NuxtLink>
    </nav>
    <header>
      <div>
        <h2>{{ themes[current.theme].title }}</h2>
        <NuxtLink v-if="discovery" :to="'/account?achievement=' + discovery.id" class="reward" :class="{ earned: discovery.unlocked }">
          <Trophy :size="16" />
          <span>{{ discovery.unlocked ? 'Получено' : 'За первую вещь' }} · «{{ discovery.title }}» · +{{ discovery.bonus }}&nbsp;XP</span>
        </NuxtLink>
        <NuxtLink v-if="badge" to="/account?achievements=collections" class="reward" :class="{ earned: badge.unlocked }">
          <Trophy :size="16" />
          <span>{{ badge.unlocked ? 'Получено' : 'За полный набор' }} · «{{ badge.title }}» · +{{ badge.bonus }}&nbsp;XP</span>
        </NuxtLink>
      </div>
      <label><input v-model="missing" type="checkbox" /> Только недостающие</label>
    </header>
    <ul v-if="visible.length" class="designs">
      <li v-for="design in visible" :key="design.key" :class="{ missing: !design.found }">
        <ShopItem :item="design.item" :seed="seed" :name="name" />
        <span class="status">
          <Check v-if="design.found" :size="15" :stroke-width="3" /><LockKeyhole v-else :size="13" />
          <span class="sr-only">{{ design.found ? 'Собрано' : 'Не собрано' }}</span>
        </span>
      </li>
    </ul>
    <p v-else role="status" class="py-10 text-center text-accent">Коллекция собрана полностью!</p>
  </section>
</template>

<style scoped>
.covers, .designs {
  display: grid;
  gap: clamp(0.55rem, 1.4vw, 1.15rem);
  margin-top: 1.15rem;
}
.covers { grid-template-columns: repeat(5, minmax(0, 1fr)) }
.covers a {
  isolation: isolate;
  position: relative;
  overflow: hidden;
  border: 1px solid #ffffff30;
  border-radius: 0.95rem;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.32rem;
  min-height: clamp(7rem, 12vw, 9.5rem);
  padding: clamp(0.7rem, 1.4vw, 1.1rem);
}
.covers a::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent, #05091380 33%, #050913fa);
}
.covers :deep(.scene) { z-index: -1 }
.covers a:hover, .covers a.selected { border-color: var(--ink) }
.covers a.selected { outline: 2px solid var(--ink); outline-offset: 2px }
.covers strong, .meter { position: relative }
.covers strong { font-size: clamp(0.9rem, 1.5vw, 1.1rem); line-height: 1.25; text-shadow: 0 1px 5px #000; overflow-wrap: anywhere }
.meter, label, .reward { display: flex; align-items: center; gap: 0.55rem; font-size: 0.875rem }
.meter { color: var(--ink); font-weight: 700; font-variant-numeric: tabular-nums }
.track { flex: 1; background: #ffffff30; border-radius: 1rem; height: 5px }
.track i { display: block; height: 100%; background: currentColor; border-radius: inherit }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 1.9rem }
h2 { font-size: 1.5rem; font-weight: 750 }
.reward { text-wrap: pretty; color: #ffd88c; margin-top: 0.35rem }
.reward svg { flex: none }
.reward.earned { color: var(--color-accent) }
.reward:hover { text-decoration: underline }
label { min-height: 2.5rem; cursor: pointer }
input { accent-color: var(--color-accent); width: 1rem; height: 1rem }
.designs { grid-template-columns: repeat(5, minmax(0, 1fr)) }
.designs li { position: relative; min-width: 0 }
.designs :deep(.item) { height: 100% }
.status {
  display: grid;
  place-items: center;
  position: absolute;
  top: 0.45rem;
  right: 0.45rem;
  width: 1.5rem;
  height: 1.5rem;
  background: #0a121df2;
  color: var(--color-accent);
  border: 1px solid currentColor;
  border-radius: 50%;
}
.missing { filter: grayscale(1) }
.missing :deep(.example) { opacity: 0.58 }
.missing .status { color: #dadada; border-color: #ffffff42 }
@media (max-width: 920px) {
  .covers { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .covers a { min-height: 5.6rem; padding: 0.65rem }
  .covers a:last-child:nth-child(odd) { grid-column: 1 / -1 }
  .designs { grid-template-columns: repeat(3, minmax(0, 1fr)) }
}
@media (max-width: 590px) {
  .designs { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 0.5rem }
  .designs :deep(.example b) { font-size: 0.86rem }
  .covers strong { font-size: 0.83rem; text-wrap: balance }
}
</style>

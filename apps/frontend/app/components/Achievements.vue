<script setup lang="ts">
import { ArrowUpRight, Check, LockKeyhole } from '@lucide/vue'
import { achievementIcon } from '~/achievementIcons'
import { isCollectionAchievement } from '~/cosmetics'
import { projects, projectPath } from '#shared/projects'
import type { Achievement, Progress } from '~/progress'

const { progress } = defineProps<{ progress: Progress }>()
const filters = { all: 'Все', unlocked: 'Открытые', locked: 'Закрытые', collections: 'Коллекции' }
const filter = ref<keyof typeof filters>('all')
const group = computed(() => filter.value === 'collections'
  ? progress.achievements.filter(isCollectionAchievement)
  : progress.achievements)
const unlocked = computed(() => group.value.filter(a => a.unlocked).length)
const visible = computed(() => group.value
  .filter(a => filter.value === 'unlocked' ? a.unlocked : filter.value === 'locked' ? !a.unlocked : true)
  .sort((a, b) => Number(b.unlocked) - Number(a.unlocked)))

const route = useRoute()
const selected = computed(() => route.name === 'account' ? route.query.achievement : undefined)
const fromInventory = computed(() => route.name === 'account' && route.query.achievements === 'collections')
const toolbar = ref<HTMLElement>()
const shelf = ref<HTMLElement>()
async function reveal() {
  const id = selected.value
  if (fromInventory.value && !id) {
    filter.value = 'collections'
    await nextTick()
    toolbar.value?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true })
    toolbar.value?.scrollIntoView({ block: 'start' })
    return
  }
  if (typeof id !== 'string' || !progress.achievements.some(b => b.id === id && b.unlocked)) return
  filter.value = 'all'
  await nextTick()
  const link = shelf.value?.querySelector<HTMLElement>('[data-selected] a')
  link?.focus({ preventScroll: true })
  link?.scrollIntoView({ block: 'center' })
}
onMounted(reveal)
watch([selected, fromInventory], reveal, { flush: 'post' })

function target(item: Achievement) {
  if (item.id === 'craft') return '/inventory?tab=craft'
  if (item.id.startsWith('series-')) return { path: '/inventory', query: { tab: 'collections', theme: item.id.slice(7) } }
  if (item.id === 'series') return '/inventory?tab=collections'
  if (item.project === 'privacy-settings' || item.project === 'shop' || item.project === 'inventory') return '/' + item.project
  const project = projects.find(p => p.id === item.project)
  return project ? {
    path: projectPath(project),
    query: item.id === 'author' ? { suggest: '1' } : {},
    state: { openedFromList: true },
  } : item.project === 'tests' ? '/tests' : '/games'
}
</script>

<template>
  <section aria-labelledby="badges-title">
    <div ref="toolbar" class="toolbar">
      <h2 id="badges-title">
        Достижения
        <span>{{ unlocked }} / {{ group.length }}</span>
      </h2>
      <div class="tabs" role="group" aria-label="Фильтр достижений">
        <button v-for="(name, key) in filters" :key="key" :aria-pressed="filter === key" @click="filter = key">{{ name }}</button>
      </div>
    </div>
    <p v-if="filter === 'collections'" class="collection-note">
      Дизайн определяют серия, тип и редкость вещи. Копии с разными номерами тоже считаются за одну находку.
    </p>
    <ul ref="shelf" class="shelf">
      <li v-for="item in visible" :key="item.id" :data-selected="selected === item.id || undefined">
        <NuxtLink :to="target(item)" :class="{ unlocked: item.unlocked }" class="badge">
          <div class="medallion">
            <component :is="achievementIcon(item.id)" :size="24" />
            <div class="state">
              <Check v-if="item.unlocked" :size="13" :stroke-width="3.5" />
              <LockKeyhole v-else :size="11" />
            </div>
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3>{{ item.title }}</h3>
              <span class="xp">+{{ item.bonus }} XP</span>
            </div>
            <p>{{ item.description }}</p>
          </div>
          <div class="status">
            <strong v-if="item.unlocked">Открыто</strong>
            <template v-else-if="item.target > 1">
              <span class="track"><i :style="{ width: (item.value / item.target * 100) + '%' }"></i></span>
              {{ item.value }} / {{ item.target }}
            </template>
            <template v-else>Не открыто</template>
            <ArrowUpRight :size="17" class="ml-auto" />
          </div>
        </NuxtLink>
      </li>
    </ul>
    <p v-if="!visible.length" class="empty" role="status">
      {{ unlocked ? 'Все достижения открыты!' : 'Пройди тест или сыграй в мини-игру, чтобы открыть первое достижение.' }}
    </p>
  </section>
</template>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.35rem; scroll-margin-top: 1.75rem; }
.collection-note { margin: -.25rem 0 1.3rem; font-size: .88rem; color: #b2b9c8; }
h2 { display: flex; align-items: center; gap: .9rem; font-weight: 750; font-size: clamp(1.45rem, 2vw, 1.85rem); letter-spacing: -.04em; }
h2 span { color: var(--color-accent); font-size: 1rem; letter-spacing: -.01em; font-variant-numeric: tabular-nums; }
.tabs { display: flex; padding: .25rem; border-radius: .8rem; border: 1px solid #ffffff17; background: #0d1017; }
.tabs button { flex-grow: 1; font-size: .85rem; padding: .5rem 1rem; border-radius: .58rem; color: #b6bcca; font-weight: 620; }
.tabs button:hover { color: white; }
.tabs [aria-pressed=true] { color: white; background: #282d39; }
.shelf { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.badge {
  display: grid;
  height: 100%;
  align-items: start;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  gap: 1rem;
  padding: 1.35rem;
  border-radius: 1rem;
  background: #11151d;
  border: 1px solid #ffffff14;
  transition: border-color .18s;
}
[data-selected] .badge { border-color: var(--color-accent); box-shadow: 0 0 0 3px #80ed451c; }
.badge:hover { border-color: #80ed4580; }
.badge:hover .status svg { color: var(--color-accent); }
.medallion {
  display: grid;
  place-items: center;
  width: 2.85rem;
  height: 2.85rem;
  border-radius: .9rem;
  position: relative;
  color: #a5afc3;
  background: #1f2532;
  border: 1px solid #ffffff0c;
}
.state {
  position: absolute;
  bottom: -.3rem;
  right: -.3rem;
  display: grid;
  place-items: center;
  width: 1.35rem;
  height: 1.35rem;
  color: #c0c7d6;
  background: #303848;
  border-radius: 50%;
  border: 2px solid #12151c;
}
h3 { font-size: 1rem; font-weight: 710; line-height: 1.3; letter-spacing: -.02em; }
.xp { font-size: .76rem; font-weight: 700; color: #aab4c7; white-space: nowrap; }
.badge p, .empty { font-size: .86rem; margin-top: .42rem; color: #b2b9c8; line-height: 1.55; }
.status { grid-column: 2; display: flex; align-items: center; gap: .65rem; font-size: .77rem; color: #a7b0c4; font-weight: 600; font-variant-numeric: tabular-nums; }
.track { flex: 1; height: .32rem; background: #ffffff1a; border-radius: .2rem; }
.track i { display: block; height: 100%; background: var(--color-accent); border-radius: inherit; }
.unlocked { background: linear-gradient(120deg, #17231f, #10191d); border-color: #80ed4533; }
.unlocked .medallion { background: #35301e; border-color: #ffd17436; color: #ffd174; }
.unlocked .state { color: #132312; background: var(--color-accent); }
.unlocked strong, .unlocked .xp { color: var(--color-accent); }
@media (max-width: 1190px) { .shelf { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) {
  .shelf { grid-template-columns: 100%; gap: .75rem; }
  .tabs { width: 100%; }
  .tabs button { padding: .55rem .3rem; font-size: .8rem; }
  .badge { padding: 1rem; gap: .8rem; }
  .toolbar { margin-bottom: 1rem; }
}
@media (max-width: 420px) {
  .tabs { display: grid; grid-template-columns: repeat(2, 1fr); }
}
</style>

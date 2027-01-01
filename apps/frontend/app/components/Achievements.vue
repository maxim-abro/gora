<script setup lang="ts">
import { NuxtLink } from '#components'
import { ArrowUpRight, Check, LockKeyhole, ShieldCheck } from '@lucide/vue'
import { achievementIcon } from '~/achievementIcons'
import { isCollectionAchievement } from '~/cosmetics'
import { projects, projectPath } from '#shared/projects'
import type { Achievement, Progress } from '~/progress'

const { progress, seed } = defineProps<{ progress: Progress; seed?: string }>()
const { allowed } = useAvailability()
const filters = { all: 'Все', unlocked: 'Открытые', locked: 'Закрытые', collections: 'Коллекции' }
const filter = ref<keyof typeof filters>('all')
// Keep earned badges when access changes, without linking to a hidden game.
const group = computed(() => {
  const items =
    filter.value === 'collections'
      ? progress.achievements.filter(isCollectionAchievement)
      : progress.achievements
  return items
    .map(item => ({ item, to: target(item) }))
    .filter(({ item, to }) => item.frameLevel || item.unlocked || to)
})
const unlocked = computed(() => group.value.filter(({ item }) => item.unlocked).length)
const visible = computed(() =>
  group.value
    .filter(({ item }) =>
      filter.value === 'unlocked' ? item.unlocked : filter.value === 'locked' ? !item.unlocked : true,
    )
    .sort((a, b) => Number(b.item.unlocked) - Number(a.item.unlocked)),
)

// Each step still has its own ID, notification and counter entry. A series
// stays together even when its unlocked steps sort ahead of the others.
const rows = computed(() => {
  const groups = new Map<string, typeof visible.value>()
  for (const card of visible.value) {
    const key = card.item.tier?.series ?? card.item.id
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(card)
  }
  return Array.from(groups, ([id, cards]) => {
    const first = cards[0].item
    const tier = first.tier
    if (tier) cards.sort((a, b) => a.item.tier!.step - b.item.tier!.step)
    const series = tier ? group.value.filter(({ item }) => item.tier?.series === id) : []
    return {
      id,
      cards,
      tier,
      frames: !!first.frameLevel,
      completed: series.filter(c => c.item.unlocked).length,
      total: series.length,
    }
  }).sort((a, b) => Number(b.frames) - Number(a.frames))
})

const route = useRoute()
const selected = computed(() => (route.name === 'account' ? route.query.achievement : undefined))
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
  const card = shelf.value?.querySelector<HTMLElement>('[data-selected] .badge')
  card?.focus({ preventScroll: true })
  card?.scrollIntoView({ block: 'center' })
}
onMounted(reveal)
watch([selected, fromInventory], reveal, { flush: 'post' })

function target(item: Achievement) {
  if (item.project === 'versions') return '/versions'
  if (item.project === 'franchises') return allowed('franchises') ? '/franchises' : undefined
  if (item.frameLevel)
    return item.unlocked && route.name === 'account'
      ? { path: '/inventory', query: { frame: String(item.frameLevel) } }
      : undefined
  if (item.id === 'craft') return '/inventory?tab=craft'
  if (item.id.startsWith('series-'))
    return { path: '/inventory', query: { tab: 'collections', theme: item.id.slice(7) } }
  if (item.id === 'series') return '/inventory?tab=collections'
  if (item.project === 'privacy-settings' || item.project === 'shop' || item.project === 'inventory')
    return '/' + item.project
  const project = projects.find(p => p.id === item.project)
  if (project && !allowed(project.id)) return undefined
  return project
    ? {
        path: projectPath(project),
        query: item.id === 'author' ? { suggest: '1' } : {},
        state: { openedFromList: true },
      }
    : item.project === 'tests'
      ? '/tests'
      : '/games'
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
        <button
          v-for="(name, key) in filters"
          :key="key"
          :aria-pressed="filter === key"
          @click="filter = key"
        >
          {{ name }}
        </button>
      </div>
    </div>
    <p v-if="filter === 'collections'" class="collection-note">
      Дизайн определяют серия, тип и редкость вещи. Копии с разными номерами тоже считаются за одну находку.
    </p>
    <ul ref="shelf" class="shelf">
      <li v-for="row in rows" :key="row.id" :class="{ series: row.tier, frames: row.frames }">
        <header v-if="row.tier">
          <h3>
            {{ row.tier.name }} <span>{{ row.completed }} / {{ row.total }}</span>
          </h3>
          <p v-if="row.frames">
            <ShieldCheck :size="16" />Каждые 10 уровней — уникальная рамка. Продать её нельзя.
          </p>
        </header>
        <div
          v-for="{ item, to } in row.cards"
          :key="item.id"
          class="step"
          :data-selected="selected === item.id || undefined"
        >
          <component
            v-if="item.frameLevel"
            :is="to ? NuxtLink : 'div'"
            :to="to"
            :tabindex="to ? undefined : -1"
            class="badge trophy"
            :class="{ unlocked: item.unlocked }"
            :aria-label="
              item.title +
              ' · Уровень ' +
              item.frameLevel +
              (item.unlocked ? (to ? ' · Примерить в инвентаре' : ' · Открыто') : ' · Не открыто')
            "
          >
            <div class="milestone">
              <span>Ур. {{ item.frameLevel }}</span
              ><Check v-if="item.unlocked" :size="15" /><LockKeyhole v-else :size="13" />
            </div>
            <StyledAvatar :id="seed ?? 'gora'" :level-frame="item.frameLevel" class="size-16" />
            <strong>{{ item.title }}</strong>
            <span class="caption"
              >{{ item.unlocked ? (to ? 'Примерить' : 'Открыто') : 'Рамка аватара' }}
              <ArrowUpRight v-if="to" :size="14" aria-hidden="true" />
            </span>
          </component>
          <component
            v-else
            :is="to ? NuxtLink : 'div'"
            :to="to"
            :tabindex="to ? undefined : -1"
            :class="{ unlocked: item.unlocked }"
            class="badge"
          >
            <div class="medallion">
              <component :is="achievementIcon(item.id)" :size="24" />
              <div class="state">
                <Check v-if="item.unlocked" :size="13" :stroke-width="3.5" />
                <LockKeyhole v-else :size="11" />
              </div>
            </div>
            <div class="min-w-0">
              <div v-if="item.tier" class="step-label">Ступень {{ item.tier.step }}</div>
              <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <h3>{{ item.title }}</h3>
                <span class="xp">+{{ item.bonus }} XP</span>
              </div>
              <p>{{ item.description }}</p>
            </div>
            <div class="status">
              <strong v-if="item.unlocked">Открыто</strong>
              <template v-else-if="item.target > 1">
                <span class="track"><i :style="{ width: (item.value / item.target) * 100 + '%' }"></i></span>
                {{ item.value }} / {{ item.target }}
              </template>
              <template v-else>Не открыто</template>
              <ArrowUpRight v-if="to" :size="17" class="ml-auto" />
            </div>
          </component>
        </div>
      </li>
    </ul>
    <p v-if="!visible.length" class="empty" role="status">
      {{
        unlocked
          ? 'Все достижения открыты!'
          : 'Пройди тест или сыграй в мини-игру, чтобы открыть первое достижение.'
      }}
    </p>
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.35rem;
  scroll-margin-top: 1.75rem;
}
.collection-note {
  margin: -0.25rem 0 1.3rem;
  font-size: 0.88rem;
  color: #b2b9c8;
}
h2 {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  font-weight: 750;
  font-size: clamp(1.45rem, 2vw, 1.85rem);
  letter-spacing: -0.04em;
}
h2 span {
  color: var(--color-accent);
  font-size: 1rem;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}
.tabs {
  display: flex;
  padding: 0.25rem;
  border-radius: 0.8rem;
  border: 1px solid #ffffff17;
  background: #0d1017;
}
.tabs button {
  flex-grow: 1;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
  border-radius: 0.58rem;
  color: #b6bcca;
  font-weight: 620;
}
.tabs button:hover {
  color: white;
}
.tabs [aria-pressed='true'] {
  color: white;
  background: #282d39;
}
.shelf {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}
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
  transition: border-color 0.18s;
}
[data-selected] .badge {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px #80ed451c;
}
a.badge:hover {
  border-color: #80ed4580;
}
a.badge:hover .status svg {
  color: var(--color-accent);
}
.medallion {
  display: grid;
  place-items: center;
  width: 2.85rem;
  height: 2.85rem;
  border-radius: 0.9rem;
  position: relative;
  color: #a5afc3;
  background: #1f2532;
  border: 1px solid #ffffff0c;
}
.state {
  position: absolute;
  bottom: -0.3rem;
  right: -0.3rem;
  display: grid;
  place-items: center;
  width: 1.35rem;
  height: 1.35rem;
  color: #c0c7d6;
  background: #303848;
  border-radius: 50%;
  border: 2px solid #12151c;
}
h3 {
  font-size: 1rem;
  font-weight: 710;
  line-height: 1.3;
  letter-spacing: -0.02em;
}
.xp {
  font-size: 0.76rem;
  font-weight: 700;
  color: #aab4c7;
  white-space: nowrap;
}
.badge p,
.empty {
  font-size: 0.86rem;
  margin-top: 0.42rem;
  color: #b2b9c8;
  line-height: 1.55;
}
.status {
  grid-column: 2;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.77rem;
  color: #a7b0c4;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.track {
  flex: 1;
  height: 0.32rem;
  background: #ffffff1a;
  border-radius: 0.2rem;
}
.track i {
  display: block;
  height: 100%;
  background: var(--color-accent);
  border-radius: inherit;
}
.unlocked {
  background: linear-gradient(120deg, #17231f, #10191d);
  border-color: #80ed4533;
}
.unlocked .medallion {
  background: #35301e;
  border-color: #ffd17436;
  color: #ffd174;
}
.unlocked .state {
  color: #132312;
  background: var(--color-accent);
}
.unlocked strong,
.unlocked .xp {
  color: var(--color-accent);
}
.step {
  height: 100%;
  min-width: 0;
}
.series {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
  border-radius: 1.25rem;
  padding: 1.15rem;
  background: #101520;
  border: 1px solid #ffffff14;
}
.series header {
  grid-column: 1/-1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.series h3 span {
  color: var(--color-accent);
  font-size: 0.88rem;
  margin-left: 0.5rem;
  white-space: nowrap;
}
.series header p {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: #c0c8d6;
}
.series header svg {
  flex: none;
}
.step-label {
  font-size: 0.76rem;
  margin-bottom: 0.3rem;
  color: #b0bacc;
}
.frames {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  background: linear-gradient(145deg, #172332, #0e111b 55%, #191629);
}
.trophy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  padding: 0.78rem 0.75rem;
  background: radial-gradient(ellipse at 50% 43%, #25334b, #101620 73%);
  text-align: center;
}
.milestone {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-size: 0.79rem;
  color: #bfcbdf;
  font-weight: 650;
}
.trophy strong {
  font-size: 0.9rem;
  line-height: 1.25;
}
.trophy .caption {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.75rem;
  color: #aab8cf;
  margin-top: auto;
}
.trophy.unlocked {
  background: radial-gradient(ellipse at 50% 42%, #254432, #111d1d 75%);
}
.trophy.unlocked :is(.milestone, .caption) {
  color: var(--color-accent);
}
@media (max-width: 1060px) {
  .series:not(.frames) {
    grid-template-columns: 1fr;
  }
  .frames {
    grid-template-columns: repeat(auto-fit, minmax(9.3rem, 1fr));
  }
}
@media (max-width: 660px) {
  .series {
    padding: 0.75rem;
    gap: 0.55rem;
  }
  .frames {
    grid-template-columns: 1fr 1fr;
  }
  .trophy {
    padding: 0.75rem 0.45rem;
  }
  .trophy strong {
    font-size: 0.83rem;
  }
}
@media (max-width: 1190px) {
  .shelf {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .shelf {
    grid-template-columns: 100%;
    gap: 0.75rem;
  }
  .tabs {
    width: 100%;
  }
  .tabs button {
    padding: 0.55rem 0.3rem;
    font-size: 0.8rem;
  }
  .badge:not(.trophy) {
    padding: 1rem;
    gap: 0.8rem;
  }
  .toolbar {
    margin-bottom: 1rem;
  }
}
@media (max-width: 420px) {
  .tabs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

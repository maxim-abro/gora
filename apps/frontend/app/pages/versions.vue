<script setup lang="ts">
import { ArrowDown, ArrowUp, Check, History, Link2, Search, X } from '@lucide/vue'
import { useSession } from '~/account'
import data from '#shared/releases.json'
import { changeLabels, changes, filterReleases, type Change, type Release } from '#shared/release-notes'

const releases: Release[] = data
const latest = releases[0]
const first = releases[releases.length - 1]
const filters = { all: 'Все', ...changeLabels }
const filter = ref<Change | 'all'>('all')
const query = ref('')
const visible = computed(() => filterReleases(releases, query.value, filter.value))
const search = ref<HTMLInputElement>()
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const formatDate = (date: string) => dateFormat.format(new Date(date)).replace(/ г\.$/, '')
const plural = new Intl.PluralRules('ru')
function total(count: number) {
  const form = plural.select(count)
  return count + (form === 'one' ? ' выпуск' : form === 'few' ? ' выпуска' : ' выпусков')
}

function clearSearch() {
  query.value = ''
  search.value?.focus()
}

function reset(focus: boolean) {
  filter.value = 'all'
  query.value = ''
  if (focus) search.value?.focus()
}

const { account, progress, syncProgress } = useSession()
const badge = computed(() => progress.value?.achievements.find(item => item.id === 'origins'))
const busy = ref(false)
const failed = ref(false)
async function markRead() {
  if (busy.value || !account.value || !badge.value || badge.value.unlocked || first.version !== '0.1.1')
    return
  busy.value = true
  failed.value = false
  try {
    const saved = await syncProgress({ type: 'first-release', version: first.version })
    failed.value = !saved || !badge.value?.unlocked
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div id="versions" tabindex="-1">
    <header class="masthead">
      <div class="shell">
        <h1>История версий</h1>
        <p>{{ total(releases.length) }} с {{ formatDate(first.date) }} года</p>
        <a :href="'#v' + first.version" @click="reset(false)">
          К первому выпуску <ArrowDown :size="16" aria-hidden="true" />
        </a>
      </div>
    </header>
    <section class="shell archive" aria-label="Выпуски GORA">
      <div class="toolbar">
        <div class="types" role="group" aria-label="Тип изменений">
          <button
            v-for="(label, key) in filters"
            :key="key"
            :aria-pressed="filter === key"
            @click="filter = key"
          >
            <span v-if="key !== 'all'" class="dot" :class="'change-' + key" aria-hidden="true" />
            {{ label }}
          </button>
        </div>
        <div class="search">
          <Search :size="19" aria-hidden="true" />
          <input
            ref="search"
            v-model="query"
            type="search"
            placeholder="Поиск по тексту или версии"
            aria-label="Поиск по тексту или версии"
          />
          <button v-if="query" aria-label="Очистить поиск" @click="clearSearch">
            <X :size="18" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p class="sr-only" role="status">Найдено выпусков: {{ visible.length }}</p>
      <div v-if="!visible.length" class="not-found">
        <History :size="34" aria-hidden="true" />
        <p>Таких выпусков не нашлось</p>
        <button class="btn secondary" @click="reset(true)">Сбросить фильтры</button>
      </div>
      <ol v-else class="timeline" aria-label="От новых выпусков к старым">
        <li
          tabindex="-1"
          v-for="entry in visible"
          :key="entry.version"
          :id="'v' + entry.version"
          :class="{ current: entry === latest }"
        >
          <div class="stamp">
            <a :href="'#v' + entry.version" :aria-label="'Ссылка на версию ' + entry.version">
              v{{ entry.version }} <Link2 :size="16" aria-hidden="true" />
            </a>
            <time :datetime="entry.date">{{ formatDate(entry.date) }}</time>
          </div>
          <article>
            <header>
              <h2>{{ entry.title }}</h2>
              <span v-if="entry === latest" class="newest">Последняя версия</span>
            </header>
            <template v-for="key in changes" :key="key">
              <div v-if="entry[key]?.length" class="notes">
                <h3 :class="'change-' + key">{{ changeLabels[key] }}</h3>
                <ul>
                  <li v-for="note in entry[key]" :key="note">{{ note }}</li>
                </ul>
              </div>
            </template>
            <div v-if="entry === first && account && badge" class="read">
              <span v-if="badge.unlocked" role="status">
                <Check :size="18" aria-hidden="true" /> «{{ badge.title }}» · +{{ badge.bonus }} XP
              </span>
              <button v-else :disabled="busy" class="btn secondary" @click="markRead">
                {{ busy ? 'Сохраняем…' : 'Отметить как прочитанное' }}
                <span>+{{ badge.bonus }} XP</span>
              </button>
              <p v-if="failed" role="alert">Не удалось сохранить отметку. Попробуй ещё раз.</p>
            </div>
          </article>
        </li>
      </ol>
      <a v-if="visible.length" class="top-link" href="#versions"
        ><ArrowUp :size="17" aria-hidden="true" /> Наверх</a
      >
    </section>
  </div>
</template>
<style scoped>
.masthead {
  background:
    linear-gradient(90deg, #080c14 8%, #080c14cc 32%, transparent 75%),
    linear-gradient(0deg, var(--color-base), transparent 30%),
    url('/art/mountain.webp') right 42% / auto 155% no-repeat,
    #080c14;
}
.masthead .shell {
  padding-block: 3.2rem 3.5rem;
}
h1 {
  font-size: clamp(2rem, 4vw, 3.35rem);
  font-weight: 780;
  line-height: 1.15;
  letter-spacing: -0.045em;
}
.masthead p {
  margin-block: 0.8rem 1.2rem;
  color: #d5d9e3;
}
.masthead a,
.top-link,
.read span {
  display: inline-flex;
  gap: 0.45rem;
  align-items: center;
  color: var(--color-accent);
  font-weight: 650;
  font-size: 0.9rem;
}
.masthead a:hover,
.top-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}
.archive {
  padding-block: 1.4rem 4rem;
}
.toolbar,
.types,
.types button,
.search,
.stamp a,
article header {
  display: flex;
  align-items: center;
}
.toolbar {
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding-bottom: 1.75rem;
  border-bottom: 1px solid var(--color-line);
}
.types {
  flex-wrap: wrap;
  gap: 0.4rem;
}
.types button,
.search {
  border-radius: 0.75rem;
  border: 1px solid var(--color-line);
  font-size: 0.875rem;
  min-height: 2.8rem;
  background: var(--color-panel);
  color: #c6cad3;
  gap: 0.5rem;
}
.types button {
  padding: 0.6rem 1rem;
  font-weight: 600;
}
.types button:hover,
.search:focus-within {
  border-color: var(--color-accent);
}
.types button[aria-pressed='true'] {
  color: #0a1a05;
  background: var(--color-accent);
  border-color: var(--color-accent);
}
.change-added {
  color: var(--color-accent);
}
.change-changed {
  color: #80c4ff;
}
.change-fixed {
  color: #ffbb70;
}
.dot {
  height: 0.43rem;
  width: 0.43rem;
  border-radius: 50%;
  background: currentColor;
}
button[aria-pressed='true'] .dot {
  color: inherit;
}
.search {
  flex: 1 1 18rem;
  max-width: 22rem;
  padding-inline: 0.95rem 0.35rem;
  color: var(--color-muted);
}
.search input {
  max-width: 100%;
  min-width: 0;
  flex: 1;
  outline: none;
  color: white;
  height: 2.75rem;
  font-size: 1rem;
}
.search input::placeholder {
  color: var(--color-muted);
  font-size: 0.875rem;
}
.search input::-webkit-search-cancel-button {
  display: none;
}
.search button {
  padding: 0.5rem;
}
.timeline {
  --rail: clamp(10rem, 18vw, 15rem);
  --gutter: clamp(2rem, 3.5vw, 3rem);
}
.timeline > li:focus,
#versions:focus {
  outline: none;
}
.timeline > li {
  display: grid;
  grid-template-columns: var(--rail) 1fr;
  position: relative;
  padding-top: 2.25rem;
}
.timeline > li::before,
.timeline > li::after {
  content: '';
  position: absolute;
  left: var(--rail);
  transform: translateX(-50%);
}
.timeline > li::before {
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--color-line);
}
.timeline > li:first-child::before {
  top: 3.1rem;
}
.timeline > li:last-child::before {
  bottom: auto;
  height: 3.1rem;
}
.timeline > li:only-child::before {
  display: none;
}
.timeline > li::after {
  top: 2.7rem;
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 50%;
  border: 3px solid #697183;
  background: var(--color-base);
  box-shadow: 0 0 0 6px var(--color-base);
}
.timeline > li.current::after,
.timeline > li:target::after {
  background: var(--color-accent);
  border-color: var(--color-accent);
  box-shadow:
    0 0 0 6px #1c3017,
    0 0 22px #80ed4544;
}
.stamp a {
  width: fit-content;
  gap: 0.5rem;
  font: bold 1.35rem/1.35 var(--font-mono);
}
.stamp a svg {
  color: var(--color-muted);
}
.current .stamp a,
.stamp a:hover,
.stamp a:hover svg,
:target .stamp a {
  color: var(--color-accent);
}
time {
  display: block;
  margin-top: 0.4rem;
  color: var(--color-muted);
  font-size: 0.9rem;
}
article {
  margin-left: var(--gutter);
  padding-bottom: 2.25rem;
  border-bottom: 1px solid var(--color-line);
}
article header {
  flex-wrap: wrap;
  gap: 0.55rem 1rem;
}
h2 {
  font-size: clamp(1.25rem, 1.8vw, 1.5rem);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.025em;
}
.newest {
  font-size: 0.75rem;
  font-weight: 650;
  color: var(--color-accent);
  padding: 0.25rem 0.65rem;
  background: #80ed4514;
  border-radius: 2rem;
}
.notes {
  margin-top: 1.15rem;
  display: grid;
  grid-template-columns: 7.25rem 1fr;
  align-items: baseline;
  gap: 0.4rem 0.8rem;
}
h3 {
  font-size: 0.85rem;
  font-weight: 650;
}
.notes ul {
  max-width: 66ch;
  font-size: 1rem;
  color: #d5d8e0;
  line-height: 1.65;
}
.notes li + li {
  margin-top: 0.5rem;
}
.read {
  margin-top: 1.5rem;
}
.read button {
  flex-wrap: wrap;
}
.read p {
  margin-top: 0.5rem;
}
.not-found {
  text-align: center;
  padding: 4rem 0;
}
.not-found svg {
  margin: auto;
  color: var(--color-muted);
}
.not-found p {
  margin: 1rem auto;
}
.top-link {
  margin-top: 1.5rem;
}
@media (max-width: 1090px) {
  .notes {
    grid-template-columns: 1fr;
  }
  .search {
    max-width: none;
  }
}
@media (max-width: 760px) {
  .masthead {
    background:
      linear-gradient(90deg, #080c14fa, #080c14b8 60%, #080c1430),
      linear-gradient(0deg, var(--color-base), transparent 35%),
      url('/art/mountain.webp') 66% 40% / auto 120% no-repeat,
      #080c14;
  }
  .masthead p {
    font-size: 0.9rem;
  }
  .masthead .shell {
    padding-block: 2.5rem;
  }
  .toolbar {
    flex-direction: column-reverse;
    gap: 0.75rem;
    padding-bottom: 1.3rem;
  }
  .types,
  .search {
    width: 100%;
    flex: auto;
  }
  .types {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .types button {
    justify-content: center;
    padding: 0.45rem;
    font-size: 0.82rem;
    min-height: 2.5rem;
  }
  .timeline {
    --rail: 0.55rem;
    --gutter: 1.6rem;
  }
  .timeline > li {
    grid-template-columns: 1fr;
    padding: 1.6rem 0 0 calc(var(--rail) + var(--gutter));
  }
  .timeline > li::before,
  .timeline > li::after {
    left: var(--rail);
  }
  .timeline > li::after {
    top: 1.95rem;
  }
  .timeline > li:first-child::before {
    top: 2.3rem;
  }
  .timeline > li:last-child::before {
    height: 2.3rem;
  }
  .stamp {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .stamp a {
    font-size: 1.1rem;
  }
  time {
    font-size: 0.8rem;
    margin: 0;
  }
  article {
    margin: 0.9rem 0 0;
    padding-bottom: 1.6rem;
  }
  .notes ul {
    font-size: 0.94rem;
  }
  h2 {
    overflow-wrap: anywhere;
  }
}
</style>

<script setup lang="ts">
import { ArrowLeft, ChevronRight, CheckCheck } from '@lucide/vue'
import type { Timeline } from '@gora/shared'
import { useSession } from '~/account'
import { categories, useLibrary, countLabel, years } from '~/modules/franchises/library'
import Cover from '~/modules/franchises/Cover.vue'
import Reader from '~/modules/franchises/Reader.vue'
const route = useRoute(),
  router = useRouter()
const slug = String(route.params.slug)
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw createError({ statusCode: 404 })
const { load } = useLibrary()
const meta = useState<{ path: string; title: string; description: string } | null>('seriesMeta')
const { data, error, refresh } = await useAsyncData('timeline-' + slug, () =>
  load<Timeline>('/timeline/' + slug),
)
if (error.value || !data.value) throw createError({ statusCode: error.value?.statusCode === 404 ? 404 : 503 })
meta.value = {
  path: '/franchises/' + slug,
  title: data.value.title + ' — история по годам',
  description:
    data.value.summary ||
    'История франшизы «' + data.value.title + '». Хронология, обложки и факты о каждой части.',
}
const items = computed(() => data.value?.items ?? [])
const { account, api } = useSession()
const read = ref<string[]>([])
watch(
  () => account.value?.id,
  async (user, _, cleanup) => {
    let current = true
    cleanup(() => {
      current = false
    })
    read.value = []
    if (user) {
      const ids = await api<string[]>('/franchises/reads/' + slug).catch(() => [])
      if (current) read.value = [...new Set([...ids, ...read.value])]
    }
  },
  { immediate: true },
)
const current = computed(() => items.value.findIndex(item => item.id === route.query.article))
const showMissing = ref(false)
function open(index: number) {
  const item = items.value[index]
  showMissing.value = false
  return router.replace({ query: item ? { article: item.id } : {}, hash: route.hash })
}
async function unavailable() {
  await open(-1)
  showMissing.value = true
  await refresh()
  if (error.value) await navigateTo('/franchises', { replace: true })
}
</script>
<template>
  <section v-if="data" class="shell story">
    <NuxtLink to="/franchises" class="back"><ArrowLeft :size="17" />Все франшизы</NuxtLink>
    <div class="columns">
      <header>
        <div class="overline">
          {{ categories[data.category] }}
          <span v-if="items.length"> · {{ years(items[0].year, items.at(-1)!.year) }}</span>
        </div>
        <h1>{{ data.title }}</h1>
        <p>{{ data.summary }}</p>
        <div class="stats">
          {{ countLabel(items.length)
          }}<span v-if="account && read.length"> · Прочитано {{ read.length }}</span>
        </div>
        <nav v-if="items.length" aria-label="Перейти к году">
          <a v-for="year in [...new Set(items.map(item => item.year))]" :key="year" :href="'#year-' + year">{{
            year
          }}</a>
        </nav>
      </header>
      <div>
        <p
          v-if="showMissing || (route.query.article && current === -1)"
          class="mb-5 text-muted"
          role="status"
        >
          Эта статья больше недоступна.
        </p>
        <ol v-if="items.length" aria-label="Хронология">
          <li v-for="(item, i) in items" :key="item.id">
            <div v-if="!i || items[i - 1].year !== item.year" :id="'year-' + item.year" class="year">
              <time>{{ item.year }}</time>
            </div>
            <button class="chapter" @click="open(i)">
              <Cover
                :source="item.cover"
                alt=""
                width="140"
                height="180"
                :loading="i > 2 ? 'lazy' : 'eager'"
              />
              <span class="copy">
                <strong>{{ item.title }}</strong>
                <span v-if="item.summary">{{ item.summary }}</span>
                <span class="action"
                  ><template v-if="read.includes(item.id)"><CheckCheck :size="17" />Прочитано</template
                  ><template v-else>Читать статью<ChevronRight :size="15" /></template
                ></span>
              </span>
            </button>
          </li>
        </ol>
        <p v-else class="empty">В этой истории пока нет опубликованных статей.</p>
      </div>
    </div>
    <ClientOnly>
      <Reader
        v-if="current >= 0"
        :id="items[current].id"
        :first="current === 0"
        :last="current === items.length - 1"
        :read="read.includes(items[current].id)"
        :name="data.title"
        @close="open(-1)"
        @step="open(current + $event)"
        @missing="unavailable"
        @read="read.push($event)"
      />
    </ClientOnly>
  </section>
</template>
<style scoped>
.story {
  padding-block: 30px 90px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--color-muted);
  margin-bottom: 34px;
}
.back:hover {
  color: white;
}
.columns {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.65fr);
  gap: clamp(34px, 6vw, 88px);
  align-items: start;
}
header {
  position: sticky;
  top: calc(var(--header) + 32px);
  max-height: calc(100dvh - var(--header) - 48px);
  overflow: auto;
  overflow-wrap: anywhere;
}
.overline,
.action {
  font-weight: 680;
  font-size: 13px;
  color: var(--color-accent);
}
h1 {
  font-size: clamp(35px, 3.8vw, 60px);
  font-weight: 790;
  letter-spacing: -0.055em;
  line-height: 1.04;
  margin: 16px 0;
}
header p,
.copy > span:not(.action) {
  line-height: 1.65;
  color: #b8bdcb;
  font-size: 15px;
}
.stats {
  font-size: 14px;
  font-weight: 650;
  margin-top: 22px;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 17px;
}
nav a {
  background: #12151c;
  border: 1px solid #2b303c;
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 600;
}
nav a:hover,
nav a:focus-visible {
  color: var(--color-accent);
  border-color: currentColor;
}
ol {
  border-left: 1px solid #394230;
  padding-left: 34px;
  margin-left: 7px;
}
.year {
  position: relative;
  font-size: 25px;
  font-weight: 760;
  letter-spacing: -0.04em;
  color: var(--color-accent);
  margin-bottom: 14px;
  line-height: 1;
  scroll-margin-top: 22px;
}
.year:before {
  content: '';
  position: absolute;
  left: -41px;
  top: 6px;
  border-radius: 100%;
  width: 13px;
  height: 13px;
  background: var(--color-accent);
  box-shadow:
    0 0 0 6px var(--color-base),
    0 0 18px #80ed45a8;
}
li + li .year {
  margin-top: 32px;
}
.chapter {
  display: grid;
  grid-template-columns: 118px 1fr;
  width: 100%;
  align-items: center;
  gap: 24px;
  padding: 18px;
  border: 1px solid var(--color-line);
  border-radius: 18px;
  text-align: left;
  background: linear-gradient(110deg, #181d27, #11141a);
  margin: 0 0 14px;
  transition: border-color 0.2s;
}
.chapter:hover {
  border-color: var(--color-accent);
}
.chapter img {
  width: 100%;
  aspect-ratio: 0.79;
  height: auto;
  object-fit: contain;
  filter: drop-shadow(0 6px 6px #0005);
  border-radius: 6px;
}
.copy {
  display: grid;
  gap: 9px;
  min-width: 0;
  overflow-wrap: anywhere;
}
strong {
  font-size: clamp(19px, 1.8vw, 25px);
  line-height: 1.24;
  letter-spacing: -0.03em;
}
.action {
  display: flex;
  gap: 5px;
  align-items: center;
  margin-top: 6px;
}
@media (max-width: 925px) {
  .columns {
    display: block;
  }
  header {
    position: static;
    max-height: none;
    overflow: visible;
    margin-bottom: 32px;
  }
  nav {
    overflow: auto;
    flex-wrap: nowrap;
    padding-bottom: 5px;
  }
}
@media (max-width: 570px) {
  .chapter {
    grid-template-columns: 76px 1fr;
    gap: 13px;
    padding: 13px;
  }
  .copy {
    gap: 5px;
  }
  .copy > span:not(.action) {
    font-size: 13px;
    line-height: 1.5;
  }
  .action {
    font-size: 12px;
  }
  strong {
    font-size: 17px;
  }
  ol {
    padding-left: 17px;
  }
  .year:before {
    left: -24px;
  }
  .year {
    font-size: 21px;
  }
}
</style>

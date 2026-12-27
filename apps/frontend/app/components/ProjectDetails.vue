<script setup lang="ts">
import { useSession } from '~/account'
import { isAdult, projects } from '#shared/projects'
import { details } from '#shared/seo'
import { sections } from '#shared/site'

const { section } = defineProps<{ section: keyof typeof sections }>()
const adultConfirmed=ref(false)
const { account, ready, progress } = useSession()
const route = useRoute()
const router = useRouter()
const project = projects.find(item => item.id === route.params.project)
if (!project) throw createError({ statusCode: 404 })
const info = details[project.id]
const back = computed(() => ({ path: '/' + section, query: project.id === 'duel' || project.id === 'ascent' ? {} : route.query }))
const nuxt = useNuxtApp()

// The browser cannot restore focus to a link that disappeared during routing.
onBeforeRouteLeave(to => {
  if (to.path !== back.value.path && to.path !== '/') return
  const target = to.path === '/' ? 'random-project' : 'project-' + project.id
  nuxt.hooks.hookOnce('page:finish', () => {
    requestAnimationFrame(() => {
      const link = document.getElementById(target)
      if (!link || document.activeElement !== document.body) return
      link.focus({ preventScroll: true })
      link.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
  })
})

function selectTrail(mode: string) {
  router.replace({ query: { ...route.query, mode: mode || undefined },
    state: { openedFromList: !!router.options.history.state.openedFromList } })
}

function closeDialog() {
  if (router.options.history.state.openedFromList) router.back()
  else router.replace(back.value)
}
</script>

<template>
  <article class="shell catalog" aria-labelledby="project-title">
    <NuxtLink :to="back" class="text-sm font-semibold text-accent">← {{ sections[section] }}</NuxtLink>
    <div class="mt-6 grid items-center gap-9 lg:grid-cols-2">
      <div>
        <h1 class="page-title" id="project-title">{{ project.title }}{{ isAdult(project) ? ' 18+' : '' }}</h1>
        <p class="mt-5 leading-relaxed text-muted">{{ info.description }}</p>
        <h2 class="mt-6 text-xl">{{ project.section === 'games' ? 'Как играть' : 'Как пройти тест' }}</h2>
        <p class="mt-2 leading-relaxed text-muted">{{ info.how }}</p>
        <noscript>Включи JavaScript, чтобы начать.</noscript>
      </div>
      <img :src="'/art/' + (info.art || project.id) + '.webp'" class="aspect-[1.81] w-full rounded-2xl object-cover" alt="" width="685" height="378">
    </div>
    <ClientOnly :key="progress?.wallet?.resetVersion">
      <section v-if="isAdult(project) && !adultConfirmed" class="mt-8 p-6 bg-panel border border-line rounded-2xl">
        <h2 class="text-2xl font-bold" style="color:white;font-size:1.4rem">Тебе уже есть 18 лет?</h2>
        <p class="my-4 text-muted">В игре встречаются грубые выражения и темы для взрослых. Выбранный вариант попадает только в общую статистику.</p>
        <div class="flex flex-wrap gap-3"><button class="btn primary" @click="adultConfirmed=true">Мне есть 18 лет</button>
        <button class="btn secondary" @click="closeDialog">Вернуться</button></div>
      </section>
      <template v-else-if="project.id === 'ascent'">
        <LazyAscentModes v-if="ready" :key="account?.publicId ?? 'guest'"
          :mode="String(route.query.mode ?? '')" @select="selectTrail" @close="closeDialog" />
      </template>
      <template v-else-if="project.id === 'choices'">
        <LazyChoicesGame v-if="ready" :key="account?.publicId ?? 'guest'" @close="closeDialog" />
      </template>
      <LazyLabDialog v-else :project="project" @close="closeDialog" />
    </ClientOnly>
  </article>
</template>

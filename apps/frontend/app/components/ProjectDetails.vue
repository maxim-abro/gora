<script setup lang="ts">
import { isAdult, projects } from '#shared/projects'
import { details } from '#shared/seo'
import { sections } from '#shared/site'

const { section } = defineProps<{ section: keyof typeof sections }>()
const route = useRoute()
const router = useRouter()
const project = projects.find(item => item.id === route.params.project)
if (!project) throw createError({ statusCode: 404 })
const info = details[project.id]
const back = computed(() => ({ path: '/' + section, query: project.id === 'duel' ? {} : route.query }))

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
      <img :src="'/art/' + (info.art || project.id) + '.webp'" class="w-full rounded-2xl" :alt="project.title" width="685" height="378">
    </div>
    <ClientOnly>
      <LazyChoicesGame v-if="project.id === 'choices'" @close="closeDialog" />
      <LazyLabDialog v-else :project="project" @close="closeDialog" />
    </ClientOnly>
  </article>
</template>

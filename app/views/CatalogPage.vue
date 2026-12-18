<script setup lang="ts">
import { computed } from 'vue'
import { Clapperboard, Gamepad2, Grid2x2, Heart, Zap } from '@lucide/vue'
import { details } from '#shared/seo'
import { isAdult, projects, projectTarget } from '#shared/projects'
import { useFavorites } from '~/favorites'
import FavoriteButton from '../components/FavoriteButton.vue'

const { favorites } = useFavorites()

const route = useRoute()
const current = computed(() => projects.find(project => project.id === route.params.project))
const topics = [
  { id: '', title: 'Все', icon: Grid2x2 },
  { id: 'games', title: 'Игры', icon: Gamepad2 },
  { id: 'cinema', title: 'Кино', icon: Clapperboard },
]
const selected = computed(() => topics.find(topic => topic.id === route.query.topic)?.id ?? '')
const visible = computed(() => projects.filter(project => {
  if (route.name === 'favorites') return favorites.value.includes(project.id)
  if (project.section === 'tests') {
    return route.name === 'tests' && (!selected.value || project.topic === selected.value)
  }
  return project.section === route.name
}))
</script>

<template>
  <article v-if="current" class="shell catalog" aria-labelledby="project-title">
    <NuxtLink :to="'/' + String(route.name)" class="text-sm font-semibold text-accent">← {{ route.meta.title }}</NuxtLink>
    <div class="mt-6 grid items-center gap-9 lg:grid-cols-2">
      <div>
        <h1 class="page-title" id="project-title">{{ current.title }}{{ isAdult(current) ? ' 18+' : '' }}</h1>
        <p class="mt-5 leading-relaxed text-muted">{{ details[current.id].description }}</p>
        <h2 class="mt-6 text-xl">{{ current.section === 'games' ? 'Как играть' : 'Как пройти тест' }}</h2>
        <p class="mt-2 leading-relaxed text-muted">{{ details[current.id].how }}</p>
        <noscript>Включи JavaScript, чтобы начать.</noscript>
      </div>
      <img :src="'/art/' + (details[current.id].art || current.id) + '.webp'" class="w-full rounded-2xl" :alt="current.title" width="685" height="378">
    </div>
  </article>
  <section v-else class="shell catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <h1 class="page-title" id="catalog-title">
        <Zap v-if="route.name === 'tests'" />
        <Heart v-else-if="route.name === 'favorites'" />
        <Gamepad2 v-else />
        {{ route.meta.title }}
      </h1>
      <nav v-if="route.name === 'tests'" class="filters" aria-label="Темы тестов">
        <NuxtLink
          v-for="topic in topics" :key="topic.id"
          :to="{ path: '/tests', query: topic.id ? { topic: topic.id } : {} }"
          :aria-current-value="selected === topic.id ? 'true' : 'false'"
        >
          <component :is="topic.icon" :size="16" />{{ topic.title }}
        </NuxtLink>
      </nav>
    </div>

    <div
      v-if="visible.length"
      class="grid gap-5 sm:grid-cols-2 xl:gap-6"
      :class="{ 'lg:grid-cols-3': route.name === 'favorites', 'lg:grid-cols-4': route.name === 'games' }"
    >
      <article v-for="project in visible" :key="project.id" class="project-card group">
        <NuxtLink class="block h-full" :to="projectTarget(project, route)">
          <div class="cover">
            <div v-if="project.id === 'hero-rgb'" class="rgb-cover" aria-hidden="true">
              <span><img src="/art/heroes/kratos.webp" alt="" /></span>
              <span><img src="/art/heroes/scorpion.webp" alt="" /></span>
              <span><img src="/art/heroes/baron.webp" alt="" /></span>
            </div>
            <img v-else :src="'/art/' + project.id + '.webp'" alt="" width="685" height="378" />
            <span v-if="isAdult(project)" class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold">18+</span>
          </div>
          <div class="card-copy">
            <h2 class="card-title">{{ project.title }}</h2>
            <p>{{ project.description }}</p>
          </div>
        </NuxtLink>
        <FavoriteButton :project="project" />
      </article>
    </div>
    <div v-else class="empty flex flex-col items-center gap-4 py-16 text-center">
      <Heart class="text-accent" :size="32" />
      <h2 class="card-title">Здесь появятся любимые проекты</h2>
      <p>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>
      <NuxtLink class="btn secondary" to="/">К разделам</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.rgb-cover { display: flex; height: 100%; }
.rgb-cover span { width: 40%; flex: none; overflow: hidden; }
.rgb-cover span + span { margin-left: -7%; clip-path: polygon(19% 0, 100% 0, 100% 100%, 0 100%); }
.rgb-cover span:first-child { background: #ff434c; }
.rgb-cover span:nth-child(2) { background: #41ff89; }
.rgb-cover span:last-child { background: #479dff; }
.rgb-cover img { filter: grayscale(1) brightness(1.55); mix-blend-mode: luminosity; }
.rgb-cover span:first-child img { object-position: 13% center; }
.rgb-cover span:last-child img { object-position: 70% top; scale: 2.6; transform-origin: 56% top; }
</style>

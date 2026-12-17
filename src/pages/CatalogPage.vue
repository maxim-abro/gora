<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Clapperboard, Gamepad2, Grid2x2, Heart, Zap } from '@lucide/vue'
import { isAdult, projects, projectTarget } from '../projects'
import { favorites } from '../favorites'
import FavoriteButton from '../components/FavoriteButton.vue'

const route = useRoute()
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
  <section class="shell catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <h1 class="page-title" id="catalog-title">
        <Zap v-if="route.name === 'tests'" />
        <Heart v-else-if="route.name === 'favorites'" />
        <Gamepad2 v-else />
        {{ route.meta.title }}
      </h1>
      <nav v-if="route.name === 'tests'" class="filters" aria-label="Темы тестов">
        <RouterLink
          v-for="topic in topics" :key="topic.id"
          :to="{ path: '/tests', query: topic.id ? { topic: topic.id } : {} }"
          :aria-current-value="selected === topic.id ? 'true' : 'false'"
        >
          <component :is="topic.icon" :size="16" />{{ topic.title }}
        </RouterLink>
      </nav>
    </div>

    <div
      v-if="visible.length"
      class="grid gap-5 sm:grid-cols-2 xl:gap-6"
      :class="{ 'lg:grid-cols-3': route.name === 'favorites', 'lg:grid-cols-4': route.name === 'games' }"
    >
      <article v-for="project in visible" :key="project.id" class="project-card group">
        <RouterLink class="block h-full" :to="projectTarget(project, route)">
          <div class="cover">
            <div v-if="project.id === 'hero-rgb'" class="rgb-cover" aria-hidden="true">
              <span><img src="/art/heroes/kratos.webp" alt="" /></span>
              <span><img src="/art/heroes/scorpion.webp" alt="" /></span>
              <span><img src="/art/heroes/arthas.webp" alt="" /></span>
            </div>
            <img v-else :src="'./art/' + project.id + '.webp'" alt="" width="685" height="378" />
            <span v-if="isAdult(project)" class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold">18+</span>
          </div>
          <div class="card-copy">
            <h2 class="card-title">{{ project.title }}</h2>
            <p>{{ project.description }}</p>
          </div>
        </RouterLink>
        <FavoriteButton :project="project" />
      </article>
    </div>
    <div v-else class="empty flex flex-col items-center gap-4 py-16 text-center">
      <Heart class="text-accent" :size="32" />
      <h2 class="card-title">Здесь появятся любимые проекты</h2>
      <p>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>
      <RouterLink class="btn secondary" to="/">К разделам</RouterLink>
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
.rgb-cover span:last-child img { object-position: right center; scale: 2.75; transform-origin: 30% 0; }
</style>

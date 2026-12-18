<script setup lang="ts">
import { Clapperboard, Gamepad2, Grid2x2, Zap } from '@lucide/vue'
import { projects } from '#shared/projects'
import { sections } from '#shared/site'

const route = useRoute()
const topics = [
  { id: '', title: 'Все', icon: Grid2x2 },
  { id: 'games', title: 'Игры', icon: Gamepad2 },
  { id: 'cinema', title: 'Кино', icon: Clapperboard },
]
const selected = computed(() => topics.find(topic => topic.id === route.query.topic)?.id ?? '')
const tests = computed(() => projects.filter(project =>
  project.section === 'tests' && (!selected.value || project.topic === selected.value)
))
</script>

<template>
  <section class="shell catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <h1 class="page-title" id="catalog-title"><Zap />{{ sections.tests }}</h1>
      <nav class="filters" aria-label="Темы тестов">
        <NuxtLink
          v-for="topic in topics" :key="topic.id"
          :to="{ path: '/tests', query: topic.id ? { topic: topic.id } : {} }"
          :aria-current-value="selected === topic.id ? 'true' : 'false'"
        >
          <component :is="topic.icon" :size="16" />{{ topic.title }}
        </NuxtLink>
      </nav>
    </div>
    <ProjectGrid :projects="tests" />
  </section>
</template>

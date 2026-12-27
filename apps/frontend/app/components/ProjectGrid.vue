<script setup lang="ts">
import { isAdult, projectTarget, type Project } from '#shared/projects'

const { allowed } = useAvailability()
const props = defineProps<{ projects: readonly Project[] }>()
const available = computed(() => props.projects.filter(project => allowed(project.id)))
const route = useRoute()
</script>

<template>
  <p v-if="projects.length && !available.length" class="text-muted">Сейчас нет доступных проектов.</p>
  <div class="grid gap-5 sm:grid-cols-2 xl:gap-6">
    <article v-for="(project, index) in available" :key="project.id" class="project-card group">
      <NuxtLink :id="'project-' + project.id" class="block h-full" :to="projectTarget(project, route)">
        <div class="cover">
          <ProjectCover :project="project" :lazy="index >= 4" />
          <span
            v-if="isAdult(project)"
            class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold"
            >18+</span
          >
        </div>
        <div class="card-copy">
          <h2 class="card-title">{{ project.title }}</h2>
          <p>{{ project.description }}</p>
        </div>
      </NuxtLink>
      <FavoriteButton :project="project" />
    </article>
  </div>
</template>

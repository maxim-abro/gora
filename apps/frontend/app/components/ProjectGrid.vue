<script setup lang="ts">
import { isAdult, projectTarget, type Project } from '#shared/projects'

defineProps<{ projects: readonly Project[] }>()
const route = useRoute()
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2 xl:gap-6">
    <article v-for="project in projects" :key="project.id" class="project-card group">
      <NuxtLink class="block h-full" :to="projectTarget(project, route)">
        <div class="cover">
          <ProjectCover :project="project" />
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
</template>

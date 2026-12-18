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

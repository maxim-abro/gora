<script setup lang="ts">
import type { Project } from '#shared/projects'

defineProps<{ project: Project }>()
</script>

<template>
  <span v-if="project.id === 'hero-rgb'" class="rgb-cover" aria-hidden="true">
    <span><img src="/art/heroes/kratos.webp" alt="" /></span>
    <span><img src="/art/heroes/scorpion.webp" alt="" /></span>
    <span><img src="/art/heroes/baron.webp" alt="" /></span>
  </span>
  <img v-else :src="'/art/' + project.id + '.webp'" alt="" width="685" height="378" />
</template>

<style scoped>
img { width: 100%; height: 100%; object-fit: cover; }
.rgb-cover { display: flex; width: 100%; height: 100%; overflow: hidden; }
.rgb-cover span { width: 40%; flex: none; overflow: hidden; }
.rgb-cover span + span { margin-left: -7%; clip-path: polygon(19% 0, 100% 0, 100% 100%, 0 100%); }
.rgb-cover span:first-child { background: #ff434c; }
.rgb-cover span:nth-child(2) { background: #41ff89; }
.rgb-cover span:last-child { background: #479dff; }
.rgb-cover img { filter: grayscale(1) brightness(1.55); mix-blend-mode: luminosity; }
.rgb-cover span:first-child img { object-position: 13% center; }
.rgb-cover span:last-child img { object-position: 70% top; scale: 2.6; transform-origin: 56% top; }
</style>

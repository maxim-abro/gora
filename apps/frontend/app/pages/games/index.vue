<script setup lang="ts">
import { Gamepad2 } from '@lucide/vue'
import { projects } from '#shared/projects'
import { sections } from '#shared/site'

const games = projects.filter(project => project.section === 'games')
</script>

<template>
  <section class="shell catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <h1 class="page-title" id="catalog-title"><Gamepad2 />{{ sections.games }}</h1>
    </div>
    <ProjectGrid :projects="games" class="lg:grid-cols-4" />
  </section>
</template>

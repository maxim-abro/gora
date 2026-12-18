<script setup lang="ts">
import { Heart } from '@lucide/vue'
import { projects } from '#shared/projects'
import { sections } from '#shared/site'
import { useFavorites } from '~/favorites'

const { favorites } = useFavorites()
const saved = computed(() => projects.filter(project => favorites.value.includes(project.id)))
</script>

<template>
  <section class="shell catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <h1 class="page-title" id="catalog-title"><Heart />{{ sections.favorites }}</h1>
    </div>
    <ProjectGrid v-if="saved.length" :projects="saved" class="lg:grid-cols-3" />
    <div v-else class="empty flex flex-col items-center gap-4 py-16 text-center">
      <Heart class="text-accent" :size="32" />
      <h2 class="card-title">Здесь появятся любимые проекты</h2>
      <p>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>
      <NuxtLink class="btn secondary" to="/">К разделам</NuxtLink>
    </div>
  </section>
</template>

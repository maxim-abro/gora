<script setup lang="ts">
import { computed } from 'vue'
import { Heart } from '@lucide/vue'
import { useFavorites } from '~/favorites'
import type { Project } from '#shared/projects'

const { favorites, toggleFavorite } = useFavorites()

const props = defineProps<{ project: Project }>()
const saved = computed(() => favorites.value.includes(props.project.id))
</script>

<template>
  <button
    class="save-btn icon-btn"
    :aria-label="(saved ? 'Убрать из избранного — ' : 'В избранное — ') + project.title"
    :aria-pressed="saved"
    @click="toggleFavorite(project.id)"
  >
    <Heart :size="18" />
  </button>
</template>

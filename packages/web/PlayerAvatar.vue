<script setup lang="ts">
import { computed } from 'vue'
import { avatarLayers, avatarSize } from './avatar'

const { id } = defineProps<{ id: string }>()
const layers = computed(() => avatarLayers(id))
</script>

<template>
  <svg class="player-avatar" :viewBox="`0 0 ${avatarSize} ${avatarSize}`"
    shape-rendering="crispEdges" aria-hidden="true" focusable="false">
    <path v-for="layer in layers" :key="layer.fill" :fill="layer.fill" :d="layer.path" />
  </svg>
</template>

<style scoped>
.player-avatar { display: block; flex: none; aspect-ratio: 1; border-radius: 21%; overflow: hidden; }
</style>

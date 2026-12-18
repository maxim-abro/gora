<script setup lang="ts">
const { id } = defineProps<{ id: string }>()
const pixels = computed(() => {
  const bits = parseInt(id.slice(0, 4), 16)
  return Array.from({ length: 25 }, (_, i) => ({
    x: i % 5, y: Math.floor(i / 5),
  })).filter(({ x, y }) => ((bits | 16) >> (y * 3 + Math.min(x, 4 - x))) & 1)
})
const palette = ['#99ee6a', '#62dcfc', '#ffab80', '#c5a2ff', '#ff8baf', '#61ecc0', '#ffdd78']
const color = computed(() => palette[parseInt(id.slice(4, 6), 16) % palette.length])
</script>

<template>
  <svg class="avatar" :style="{ color }" viewBox="0 0 7 7" fill="currentColor" aria-hidden="true">
    <rect v-for="pixel in pixels" :key="pixel.x + pixel.y * 5" :x="pixel.x + 1" :y="pixel.y + 1" width="1" height="1" />
  </svg>
</template>

<style scoped>
.avatar { flex: none; aspect-ratio: 1; border-radius: 26%; background: color-mix(in srgb, currentColor 14%, #10141c); }
</style>

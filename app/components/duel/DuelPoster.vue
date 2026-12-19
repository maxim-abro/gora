<script setup lang="ts">
const props = defineProps<{ id: number }>()
const failed = ref<number>()
const fallback = computed(() => failed.value === props.id)
const src = computed(() => fallback.value ? '/art/duel/' + props.id + '.webp' : '/posters/' + props.id)
</script>

<template>
  <span class="poster" :class="{ fallback }" :style="{ '--art': 'url(' + src + ')' }">
    <img :key="id" :src="src" alt="" width="500" height="750" @error="failed = id">
  </span>
</template>

<style scoped>
.poster { display: block; position: relative; overflow: hidden; isolation: isolate; background: #10121a; }
.poster::before { content: ''; position: absolute; inset: -20px; z-index: -1; background: var(--art) center / cover; filter: blur(20px) brightness(.5); }
.poster img { width: 100%; height: 100%; object-fit: contain; }
.fallback img { object-fit: cover; image-rendering: pixelated; }
</style>

<script setup lang="ts">
import type { Standings } from '~/composables/useReaction'
import type { MemoryBoard } from '~/composables/useMemory'

const { game } = defineProps<{ game: 'start' | 'memory' }>()
const byAverage = ref(false)
const endpoint = computed(() => game === 'memory' ? '/memory/leaderboard'
  : '/reaction/leaderboard' + (byAverage.value ? '?include=average' : ''))
const { data, error, status, refresh } = await useFetch<Standings | MemoryBoard>(endpoint, {
  baseURL: useRuntimeConfig().public.apiOrigin,
  credentials: 'omit',
  retry: 0,
  timeout: 6000,
})
</script>

<template>
  <div class="game-board">
    <GameLeaderboard v-model:by-average="byAverage" :board="data ?? undefined" :memory="game === 'memory'" :busy="false"
      :loading="status === 'pending'" :unavailable="!!error" @refresh="refresh()" />
    <NuxtLink class="play" :to="'/games/' + game">Играть в «{{ game === 'start' ? 'Старт Формулы-1' : 'Пиксельную память' }}» →</NuxtLink>
  </div>
</template>

<style scoped>
.game-board {
  --mint: var(--color-accent);
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 1.2rem;
  background: #11151d;
}
.game-board :deep(.board) { border: 0; background: transparent; }
.game-board :deep(.leader-list li) { min-height: 3.2rem; }
.play {
  display: block;
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--color-line);
  color: var(--color-accent);
  font-size: .9rem;
  font-weight: 650;
}
</style>

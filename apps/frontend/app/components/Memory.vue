<script setup lang="ts">
import { LoaderCircle, Shuffle } from '@lucide/vue'
import { useMemory, memoryTime } from '~/composables/useMemory'

const { reward, board, loading, unavailable, pending, queued, matched, elapsed, moves, practice, notice,
  retry, won, cards, visible, reveal, restart, refresh, pairs, projects, announcement } = useMemory()
</script>

<template>
  <div class="memory-layout">
    <section class="game" aria-label="Игровое поле">
      <div class="stats">
        <div><span>Пары</span><b>{{ matched.length / 2 }}<small> / {{ pairs }}</small></b></div>
        <div><span>Ходы</span><b>{{ moves }}</b></div>
        <div><span>Время</span><b role="timer">{{ memoryTime(elapsed, won) }}</b></div>
      </div>
      <span class="sr-only" role="status" aria-atomic="true">{{ announcement }}</span>
      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="(face, i) in cards" :key="i"
          class="tile aspect-square overflow-hidden rounded-lg border border-line bg-black/40 font-pixel text-xl text-accent hover:border-accent"
          :class="{ 'border-accent/70': matched.includes(i) }"
          :aria-label="'Плитка ' + (i + 1) + (visible(i) && face !== null ? ', ' + projects[face].title : '')"
          :aria-busy="pending === i"
          :aria-disabled="visible(i) || pending === i || queued === i"
          :tabindex="matched.includes(i) ? -1 : 0"
          @click="reveal(i)"
        >
          <ProjectCover v-if="visible(i) && face !== null" :project="projects[face]" />
          <LoaderCircle v-else-if="pending === i || queued === i" class="mx-auto animate-spin" :size="21" aria-hidden="true" />
          <span v-else>?</span>
        </button>
      </div>
      <div class="controls">
        <button class="btn secondary" :disabled="pending !== null" @click="restart">
          <Shuffle :size="17" aria-hidden="true"/>{{ won ? 'Ещё раз' : 'Перемешать' }}
        </button>
        <div class="message" role="status">
          <strong v-if="won" class="block text-accent">Все пары найдены!</strong>
          <span v-if="practice">Тренировка без рейтинга</span>
          <span v-else-if="notice">{{ notice }}</span>
          <span v-else-if="!moves && !elapsed">Таймер стартует с первой карточки.</span>
          <button v-if="retry !== null" class="ml-1 text-accent underline" @click="reveal(retry)">Повторить</button>
        </div>
      </div>
      <GameReward v-if="won" class="mt-3 justify-center" :reward="reward" />
    </section>
    <GameLeaderboard memory :board="board" :loading="loading" :busy="pending !== null"
      :unavailable="unavailable" @refresh="refresh" />
  </div>
</template>

<style scoped>
.memory-layout { display:grid; grid-template-columns:minmax(0, 1fr) 23rem; }
.game { width:100%; max-width:clamp(25rem, calc(92dvh - 11.5rem), 34rem); align-self:center; margin-inline:auto; padding:1.15rem 1.65rem 1.35rem; }
.stats { display:grid; grid-template-columns:1fr 1fr 1.35fr; margin-bottom:1.1rem; }
.stats div { display:grid; text-align:center; gap:.18rem; }
.stats div + div { border-left:1px solid var(--color-line); }
.stats span, .message { font-size:.84rem; color:var(--color-muted); }
.stats b { font:600 1.28rem/1.2 var(--font-mono); font-variant-numeric:tabular-nums; }
.stats small { font-size:.95rem; color:var(--color-muted); }
.tile { touch-action:manipulation; transition:background .15s,border-color .15s; }
.tile[aria-disabled=true] { cursor: default; }
.tile[aria-disabled=false]:hover { background:#80ed450b; }
.tile[aria-busy=true] { border-color:var(--color-accent); }
.controls { display:flex; align-items:center; justify-content:space-between; gap:1rem; margin-top:1.1rem; }
.controls .btn { padding:.66rem .95rem; min-height:2.8rem; font-size:.88rem; }
.message { max-width:15rem; text-align:right; line-height:1.45; }
@media (max-width:855px) {
  .memory-layout { grid-template-columns:minmax(0,1fr); }
  .game { padding:1rem 1.15rem 1.15rem; }
}
@media (max-width:480px) {
  .controls { gap:.65rem; }
  .controls .btn { padding:.55rem .75rem; font-size:.8rem; }
  .controls .btn svg { display:none; }
  .message { font-size:.74rem; }
  .stats b { font-size:1.05rem; }
  .stats span { font-size:.76rem; }
}
</style>

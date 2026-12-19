<script setup lang="ts">
import { Check, Copy, ExternalLink, ListTree, Shuffle, Trophy, Undo2 } from '@lucide/vue'
import { encode, type Film, type Tournament } from './tournament'

const props = defineProps<{
  game: Tournament
  winner: Film
  shared: boolean
  path: { round: string; loser: Film }[]
}>()
defineEmits<{ replay: []; setup: []; undo: []; grid: [] }>()
const link = computed(() => location.origin + '/games/duel?tour=' + encode(props.game))
const copied = ref(false)
const manual = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(link.value)
    copied.value = true
  } catch {
    manual.value = true
  }
}
</script>

<template>
  <section class="text-center">
    <h3 class="flex items-center justify-center gap-2 text-lg font-bold text-amber-300">
      <Trophy :size="22" />{{ shared ? 'Победитель турнира' : 'Твой победитель' }}
    </h3>
    <div class="winner">
      <img :src="'/art/duel/' + winner.id + '.webp'" alt="">
      <div>
        <h4>{{ winner.title }}</h4>
        <a :href="'https://www.kinopoisk.ru/film/' + winner.id + '/'" target="_blank" rel="noopener noreferrer">
          {{ winner.year }} · {{ winner.country }} · {{ winner.genre }} <ExternalLink :size="13" />
        </a>
      </div>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <button class="btn primary" @click="$emit('replay')"><Shuffle :size="17" />Сыграть с теми же парами</button>
      <button class="btn secondary" @click="copy">
        <Check v-if="copied" :size="17" /><Copy v-else :size="17" />{{ copied ? 'Ссылка скопирована' : 'Поделиться итогами' }}
      </button>
    </div>
    <input v-if="manual" aria-label="Ссылка на итоги" readonly :value="link"
      class="mt-2 w-full rounded-lg bg-base p-3 text-sm" @focus="($event.target as HTMLInputElement).select()">
    <div class="mx-auto mt-5 max-w-lg text-left">
      <h4 class="mb-2 font-bold">Путь к победе</h4>
      <ol>
        <li v-for="match in path" :key="match.loser.id">
          <span class="text-muted">{{ match.round }}</span>
          <span>{{ match.loser.title }} ({{ match.loser.year }})</span>
        </li>
      </ol>
      <div class="mt-3 flex flex-wrap justify-center gap-x-6">
        <button class="tool" @click="$emit('grid')"><ListTree :size="16" />Сетка турнира</button>
        <button v-if="!shared" class="tool" @click="$emit('undo')"><Undo2 :size="16" />Переиграть финал</button>
        <button class="tool" @click="$emit('setup')">Новый турнир</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.winner { position: relative; isolation: isolate; margin: .95rem auto 1.15rem; border: 1px solid #ffdb7099; border-radius: .95rem; overflow: hidden; }
.winner img, .winner::before { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; z-index: -2; }
.winner::before { content: ''; background: linear-gradient(transparent 10%, #070914b3 55%, #090b10fa); z-index: -1; }
.winner div { padding: clamp(4.6rem, 15dvh, 8rem) 1rem 1.5rem; }
.winner h4 { font-size: clamp(1.4rem, 4vw, 2.35rem); font-weight: 800; letter-spacing: -.035em; line-height: 1.13; text-shadow: 0 2px 10px #000; }
.winner a { display: inline-flex; align-items: center; gap: .5rem; font-size: .88rem; margin-top: .75rem; }
.winner a:hover { text-decoration: underline; }
li { display: grid; grid-template-columns: minmax(7.5rem, 30%) 1fr; gap: .5rem; border-top: 1px solid var(--color-line); font-size: .85rem; padding-block: .5rem; }
.btn { padding: .68rem 1rem; font-size: .9rem; }
@media (max-width: 560px) {
  .btn { width: 100%; }
  li { grid-template-columns: 1fr; gap: .1rem; }
}
</style>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { projects } from '#shared/projects'

function shuffledDeck() {
  const cards = [...projects, ...projects]
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

const deck = ref(shuffledDeck())
const opened = ref<number[]>([])
const matched = ref<number[]>([])
const moves = ref(0)
let timer: number

function reveal(i: number) {
  if (opened.value.length === 2 || visible(i)) return
  opened.value.push(i)
  if (opened.value.length < 2) return
  moves.value++
  const [a, b] = opened.value
  if (deck.value[a].id === deck.value[b].id) {
    matched.value.push(a, b)
    opened.value = []
  } else {
    timer = window.setTimeout(() => { opened.value = [] }, 850)
  }
}

function visible(i: number) {
  return opened.value.includes(i) || matched.value.includes(i)
}

function restart() {
  window.clearTimeout(timer)
  deck.value = shuffledDeck()
  opened.value = []
  matched.value = []
  moves.value = 0
}
onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <p role="status">
    <template v-if="matched.length === deck.length">Все пары найдены!</template>
    <template v-else-if="!moves">Найди {{ deck.length / 2 }} пар одинаковых картинок.</template>
    <template v-else>Найдено пар — {{ matched.length / 2 }} из {{ deck.length / 2 }}.</template>
    Ходов — {{ moves }}
  </p>
  <div class="grid grid-cols-4 gap-2">
    <button
      v-for="(card, i) in deck" :key="i"
      class="aspect-square overflow-hidden rounded-lg border border-line bg-black/40 font-pixel text-xl text-accent hover:border-accent"
      :class="{ 'border-accent/70': matched.includes(i) }"
      :aria-label="visible(i) ? card.title : 'Плитка ' + (i + 1)"
      :disabled="visible(i)"
      @click="reveal(i)"
    >
      <ProjectCover v-if="visible(i)" :project="card" />
      <span v-else>?</span>
    </button>
  </div>
  <button class="btn secondary" @click="restart">Перемешать</button>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'

const phase = ref<'ready' | 'waiting' | 'go' | 'early' | 'finish'>('ready')
const lights = ref(0)
const reaction = ref(0)
let started = 0
let timer: number

function nextLight() {
  lights.value++
  if (lights.value < 5) {
    timer = window.setTimeout(nextLight, 600)
    return
  }
  timer = window.setTimeout(() => {
    lights.value = 0
    phase.value = 'go'
    started = performance.now()
  }, 600 + Math.random() * 2000)
}

function startOrRace() {
  if (phase.value === 'waiting') {
    window.clearTimeout(timer)
    phase.value = 'early'
    lights.value = 0
  } else if (phase.value === 'go') {
    reaction.value = Math.round(performance.now() - started)
    phase.value = 'finish'
  } else {
    phase.value = 'waiting'
    nextLight()
  }
}
onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <p>Жми «Газ», когда погаснут все пять огней. Можно использовать пробел на кнопке.</p>
  <div class="flex justify-center gap-3 rounded-xl bg-black p-5" aria-hidden="true">
    <span v-for="i in 5" :key="i" class="aspect-square w-12 rounded-full" :class="i <= lights ? 'bg-red-500 shadow-[0_0_16px_red]' : 'bg-zinc-800'"></span>
  </div>
  <p class="text-center text-xl font-bold text-accent" role="status">
    <template v-if="phase === 'finish'">{{ reaction }} мс</template>
    <template v-else-if="phase === 'early'">Фальстарт!</template>
    <template v-else-if="phase === 'waiting'">Жди…</template>
    <template v-else-if="phase === 'go'">Старт!</template>
    <template v-else>На старт</template>
  </p>
  <button class="btn primary w-full" @click="startOrRace" @keydown.enter="$event.repeat && $event.preventDefault()">
    {{ phase === 'waiting' || phase === 'go' ? 'Газ' : 'Запустить отсчёт' }}
  </button>
</template>

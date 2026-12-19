<script setup lang="ts">
import { ref } from 'vue'
import { colorAccuracy } from './rgb'

const { reward, record } = useGameReward()
const launch = useLaunch('color')
const channels = ['Красный', 'Зелёный', 'Синий']
const randomColor = () => channels.map(() => Math.floor(Math.random() * 256))
const goal = ref(randomColor())
const mix = ref([128, 128, 128])
const score = ref<number | null>(null)

function check() {
  if (score.value !== null) return

  launch.start()
  score.value = colorAccuracy(goal.value, mix.value)
  void record({ type: 'color', goal: [...goal.value], mix: [...mix.value] })
}

function next() {
  if (score.value === null) return
  launch.reset()
  goal.value = randomColor()
  mix.value = [128, 128, 128]
  score.value = null
}
</script>

<template>
  <p>Повтори цвет слева с помощью ползунков. На каждый оттенок — одна попытка.</p>
  <div class="grid grid-cols-2 gap-3">
    <div v-for="(rgb, i) in [goal, mix]" :key="i">
      <div class="mb-2 h-20 rounded-xl border border-white/20" :style="{ backgroundColor: 'rgb(' + rgb.join(',') + ')' }"></div>
      {{ i === 0 ? 'Образец' : 'Твоя смесь' }}
    </div>
  </div>
  <label v-for="(label, i) in channels" :key="label" class="flex items-center gap-3 text-sm">
    <span class="w-20">{{ label }}</span>
    <input v-model.number="mix[i]" @input="launch.start" class="min-w-0 flex-1 accent-accent" type="range" min="0" max="255" :disabled="score !== null" />
    <output class="w-7 text-right tabular-nums">{{ mix[i] }}</output>
  </label>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="empty:hidden" role="status" aria-atomic="true">
      <template v-if="score !== null">
        <span class="block text-sm text-muted">{{ score === 100 ? 'Точное совпадение!' : 'Точность' }}</span>
        <strong class="block text-3xl leading-tight font-bold text-accent tabular-nums">{{ score.toLocaleString('ru') }}%</strong>
      </template>
    </div>
    <GameReward v-if="score !== null" :reward="reward" class="order-last w-full" />
    <button v-if="score === null" class="btn primary w-full" @click="check">Проверить</button>
    <button v-else class="btn primary w-full sm:w-auto" @click="next">Следующий цвет</button>
  </div>
</template>

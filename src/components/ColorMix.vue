<script setup lang="ts">
import { computed, ref } from 'vue'
const channels = ['Красный', 'Зелёный', 'Синий']
const mix = ref([128, 128, 128])
const goal = ref([39, 150, 12])
const checked = ref(false)
const difference = computed(() =>
  goal.value.reduce((sum, channel, i) => sum + Math.abs(channel - mix.value[i]), 0),
)
function next() {
  checked.value = false
  mix.value = [128, 128, 128]
  goal.value = channels.map(() => Math.floor(Math.random() * 256))
}
</script>

<template>
  <p>Подбери пропорции RGB, чтобы повторить цвет слева.</p>
  <div class="grid grid-cols-2 gap-3">
    <div v-for="(rgb, i) in [goal, mix]" :key="i">
      <div class="mb-2 h-20 rounded-xl border border-white/20" :style="{ backgroundColor: 'rgb(' + rgb.join(',') + ')' }"></div>
      {{ i === 0 ? 'Образец' : 'Твоя смесь' }}
    </div>
  </div>
  <label v-for="(label, i) in channels" :key="label" class="flex items-center gap-3 text-sm">
    <span class="w-20">{{ label }}</span>
    <input v-model.number="mix[i]" class="min-w-0 flex-1 accent-accent" type="range" min="0" max="255" @input="checked = false" />
    <output class="w-7 text-right tabular-nums">{{ mix[i] }}</output>
  </label>
  <p v-if="checked" class="text-accent" role="status">
    {{ difference ? 'Суммарная ошибка — ' + difference + ' из 765.' : 'Точное совпадение!' }}
    RGB ({{ goal.join(', ') }})
  </p>
  <div class="flex flex-wrap gap-3">
    <button class="btn primary" @click="checked = true">Проверить</button>
    <button class="btn secondary" @click="next">Другой цвет</button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Operations } from '@gora/shared'

const props = defineProps<{
  label: string
  metric: 'cpu' | 'ram' | 'http' | 'sql' | 'errors'
  unit: string
  samples: Operations['samples']
  days: number
}>()
const pick = ref<number>()
const max = computed(() =>
  props.unit === '%' ? 100 : Math.max(1, ...props.samples.map(s => s[props.metric] ?? 0)),
)
const size = computed(() => (props.days === 1 ? 600000 : props.days === 7 ? 3600000 : 21600000))
const end = computed(
  () =>
    Math.floor(Math.max(Date.now(), Date.parse(props.samples.at(-1)?.time || '') || 0) / size.value) *
    size.value,
)
const bars = computed(() => {
  const n = (props.days * 86400000) / size.value
  return props.samples.flatMap((s, i) => {
    const value = s[props.metric]
    if (value == null) return []
    const x = 600 * (1 - (end.value - Date.parse(s.time)) / size.value / (n + 1))
    const height = (92 * value) / max.value
    return [
      {
        i,
        x: x - 600 / (n + 1),
        height,
        width: 600 / (n + 1),
        value,
        date: new Date(s.time).toLocaleString('ru-RU', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Europe/Moscow',
        }),
      },
    ]
  })
})
const current = computed(() => bars.value[pick.value ?? -1] ?? bars.value.at(-1))
function move(e: PointerEvent) {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const x = ((e.clientX - r.left) * 600) / r.width
  pick.value = bars.value.findIndex(b => x >= b.x && x <= b.x + b.width)
}
</script>
<template>
  <figure>
    <figcaption>
      {{ label }} <strong>{{ current ? current.value + unit : '—' }}</strong>
    </figcaption>
    <template v-if="current">
      <svg
        viewBox="0 0 600 100"
        preserveAspectRatio="none"
        @pointermove="move"
        @pointerleave="pick = undefined"
        aria-hidden="true"
      >
        <path stroke="var(--line)" d="M0 50H600M0 99H600M0 8H600" />
        <rect
          v-for="bar in bars"
          :key="bar.i"
          :x="bar.x"
          :y="99 - Math.max(1, bar.height)"
          :width="bar.width"
          :height="Math.max(1, bar.height)"
          :fill="bar === current ? 'white' : 'currentColor'"
        />
      </svg>
      <div>
        <input
          type="range"
          min="0"
          :max="bars.length - 1"
          :aria-label="label"
          :aria-valuetext="current.date + ' · ' + current.value + unit"
          :value="pick ?? bars.length - 1"
          @input="pick = Number(($event.target as HTMLInputElement).value)"
        /><small>{{ current.date }} МСК</small>
      </div>
    </template>
    <p v-else>Нет измерений за период</p>
  </figure>
</template>
<style scoped>
figure {
  margin: 0;
  padding: 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
  min-width: 0;
}
figcaption,
div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
strong {
  font-variant-numeric: tabular-nums;
  font-size: 19px;
}
svg {
  display: block;
  color: var(--lime);
  width: 100%;
  height: 90px;
  cursor: crosshair;
  margin: 10px 0;
}
input {
  width: 26%;
  accent-color: var(--lime);
  height: 12px;
}
small,
p {
  color: var(--muted);
}
</style>

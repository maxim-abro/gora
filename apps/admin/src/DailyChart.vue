<script setup lang="ts">
import type { DashboardDay } from '@gora/shared'
import { computed, ref, watch } from 'vue'
import { chartScale, count, series, shortDate, type Metric } from './dashboard'

const props = defineProps<{ rows: DashboardDay[]; metrics: Metric[] }>()
const focus = ref<number>()
const ticks = computed(() => chartScale(Math.max(0, ...props.rows.flatMap(d => props.metrics.map(key => d[key] ?? 0)))))
const small = new Intl.NumberFormat('ru', { notation: 'compact', maximumFractionDigits: 1 })
const dense = computed(() => props.rows.length > 10)
function label(day: DashboardDay) {
  return [shortDate(day.day), ...props.metrics.map(key => series[key].label + ' ' + count(day[key]))].join(', ')
}
watch(() => props.rows.length, () => { focus.value = undefined })
</script>

<template>
  <div class="plot" :class="{ dense }" @pointerleave="focus = undefined" @keydown.esc="focus = undefined">
    <div v-for="(tick, i) of ticks" :key="i" class="gridline" :style="{ top: i * 25 + '%' }">
      <span>{{ small.format(tick) }}</span>
    </div>
    <button v-for="(row,i) in rows" :key="row.day" class="point" :class="{ paired: metrics.length > 1 }" type="button" :aria-label="label(row)"
      @pointerenter="focus = i" @click="focus = i" @focus="focus = i" @blur="focus = undefined">
      <span v-for="key in metrics" :key="key" class="column" :class="{ missing: row[key] === null }"
        :style="{ height: ((row[key] ?? 0) * 100 / ticks[0]) + '%', backgroundColor: series[key].color }" />
      <span class="date" v-if="!dense || i === 0 || i === rows.length - 1 || i === 14 || i === 7 || i === 21"
        :class="{ first: dense && i === 0, last: dense && i === rows.length - 1 }">{{ shortDate(row.day) }}</span>
    </button>
    <div v-if="focus !== undefined && rows[focus]" class="tip" aria-hidden="true"
      :style="{ left: 'clamp(72px,' + ((focus + .5) / rows.length * 100) + '%,calc(100% - 72px))' }">
      <strong>{{ shortDate(rows[focus].day) }}</strong>
      <span v-for="key in metrics" :key="key">{{ series[key].label }} <b :style="{color:series[key].color}">{{ count(rows[focus][key]) }}</b></span>
    </div>
  </div>
</template>

<style scoped>
.plot { height: 153px; display: flex; margin: 24px 2px 27px 38px; position: relative; font-size: 10px; color: var(--muted) }
.gridline { position: absolute; width: 100%; border-top: 1px dashed #303845 }
.gridline span { position: absolute; right: calc(100% + 7px); white-space: nowrap; transform: translateY(-55%) }
.point { position: relative; display: flex; justify-content: center; align-items: flex-end; gap: 3px; flex: 1; background: none; border: 0; padding: 0; color: inherit; min-width: 0; border-radius: 5px }
.point:hover,.point:focus-visible { background: #ffffff09 }
.column { max-width: 34px; width: 46%; min-height: 2px; border-radius: 4px 4px 0 0 }
.paired .column { max-width: 21px; width: 32% }
.column.missing { min-height: 0 }
.dense .point { gap: 1px }
.dense .column { border-radius: 2px 2px 0 0; width: 76% }
.dense .paired .column { width: 36% }
.date { position: absolute; top: calc(100% + 9px); font-weight: 550; letter-spacing: -.025em }
.first { left: 0 }
.last { right: 0 }
.tip { position: absolute; z-index: 1; top: -20px; min-width: 154px; padding: 9px 12px; transform: translateX(-50%); background: #090c12f5; color: white; font-size: 11px; border: 1px solid #384451; border-radius: 9px; pointer-events: none; box-shadow: 0 6px 18px #0005 }
.tip span { display: flex; gap: 10px; margin-top: 4px; justify-content: space-between }
@media (max-width: 400px) {
  .plot { height: 130px; font-size: 9px; margin-left: 32px }
}
</style>

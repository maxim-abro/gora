<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, ref } from 'vue'
import { Activity, RefreshCw } from '@lucide/vue'
import type { ServiceMetrics } from '@gora/shared'
import { api } from './session'

const metrics = shallowRef<ServiceMetrics>()
const unavailable = ref(false)
const loading = ref(false)
const areas = { games: 'Игры', inventory: 'Инвентарь и магазин', site: 'Остальные страницы' }
const stats = computed(() => {
  const d = metrics.value
  if (!d) return []
  return [
    ['API · p95', d.http.p95 + ' мс', d.http.errors + ' ответов 5xx'],
    ['SQL · p95', d.sql.p95 + ' мс', d.sql.errors + ' ошибок'],
    [
      'Подключения к БД',
      d.pool.active + ' / ' + d.pool.limit,
      'В очереди ' + d.pool.waiting + ' · пик ' + d.pool.peakWaiting,
    ],
    ['CPU сервера', d.hostCpu + '%', 'Процесс API ' + d.cpu + '% ядра'],
    ['Память сервера', d.hostMemoryPercent + '%', 'API занимает ' + d.rssMiB + ' МиБ'],
    ['Задержка Node.js', d.lagMs + ' мс', 'API работает ' + Math.floor(d.uptime / 60) + ' мин'],
  ]
})
let timer: number | undefined
let request: AbortController | undefined
async function refresh() {
  if (document.hidden || loading.value) return
  loading.value = true
  request = new AbortController()
  try {
    metrics.value = await api<ServiceMetrics>(
      '/admin/metrics',
      undefined,
      'GET',
      AbortSignal.any([request.signal, AbortSignal.timeout(8000)]),
    )
    unavailable.value = false
  } catch {
    unavailable.value = true
  } finally {
    loading.value = false
  }
}
onMounted(() => {
  void refresh()
  timer = window.setInterval(refresh, 30000)
  document.addEventListener('visibilitychange', refresh)
})
onUnmounted(() => {
  request?.abort()
  window.clearInterval(timer)
  document.removeEventListener('visibilitychange', refresh)
})
</script>

<template>
  <section class="health" aria-labelledby="health-heading">
    <header>
      <h2 id="health-heading"><Activity :size="19" /> Состояние сервера</h2>
      <button type="button" aria-label="Обновить показатели сервера" :disabled="loading" @click="refresh">
        <RefreshCw :size="16" />
      </button>
    </header>
    <p v-if="unavailable" role="status">Не удалось обновить показатели. Повторим через 30 секунд.</p>
    <template v-if="metrics">
      <dl>
        <div v-for="[title, value, detail] in stats" :key="title">
          <dt>{{ title }}</dt>
          <dd>
            {{ value }}<small>{{ detail }}</small>
          </dd>
        </div>
      </dl>
      <p>
        95% запросов уложились во время p95. В выборке {{ metrics.http.samples }} запросов к API и
        {{ metrics.sql.samples }} к базе, до 1 024 последних каждого типа.
      </p>
      <p v-for="(sample, name) in { API: metrics.http, SQL: metrics.sql }" :key="name">
        {{ name }} · от {{ name === 'API' ? 500 : 100 }} мс — {{ sample.slow }}
        <span v-if="sample.slowest"> · максимум {{ sample.slowest.ms }} мс ({{ sample.slowest.label }})</span>
      </p>
      <h3>Ошибки сайта с запуска API</h3>
      <p v-for="(label, area) in areas" :key="area">
        {{ label }} · Vue {{ metrics.browser[area].vue }} · JS {{ metrics.browser[area].runtime }} · Promise
        {{ metrics.browser[area].promise }}
      </p>
      <p>
        Считаем по одному сообщению каждого типа на раздел до перезагрузки страницы, только при согласии на
        аналитику. Обновление каждые 30 секунд.
      </p>
    </template>
  </section>
</template>
<style scoped>
.health {
  margin-top: 24px;
  padding: 20px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 16px;
}
header,
h2 {
  display: flex;
  align-items: center;
  gap: 10px;
}
header {
  justify-content: space-between;
}
button {
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
  padding: 8px;
}
h2,
h3 {
  font-size: 16px;
  margin: 0;
}
h3 {
  margin-top: 20px;
}
dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
  gap: 18px;
  margin: 18px 0;
}
dt,
small,
p {
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.6;
  font-weight: 400;
}
p {
  margin: 6px 0;
  overflow-wrap: anywhere;
}
dd {
  font-size: 21px;
  font-weight: 700;
  margin: 4px 0 0;
  font-variant-numeric: tabular-nums;
}
small {
  display: block;
}
</style>

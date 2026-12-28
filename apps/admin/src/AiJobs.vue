<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElButton, ElDialog, ElMessage, ElOption, ElSelect, ElPagination } from 'element-plus'
import {
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  CheckCheck,
  Clock3,
  LoaderCircle,
  CircleCheck,
  TriangleAlert,
  Ban,
  Link2,
  Split,
  Lightbulb,
} from '@lucide/vue'
import type { GenerationRow, GenerationList, GenerationKind, GenerationState } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api, aiRevision } from './session'
import { stamp } from './dashboard'
import { active, getJob, jobLink, jobsPath, markJobsRead, types, states, useEnqueue } from './aiJobs'
import { generationError } from './generation'

const icons = {
  queued: Clock3,
  running: LoaderCircle,
  succeeded: CircleCheck,
  failed: TriangleAlert,
  cancelled: Ban,
  applied: Link2,
}
const router = useRouter()
const route = useRoute()
const status = ref<GenerationState | 'all'>('all')
const kind = ref<GenerationKind | 'all'>('all')
const page = ref(1)
const list = shallowRef<GenerationList>()
const loading = ref(false)
const error = ref('')
const selected = shallowRef<GenerationRow>()
const changing = ref(false)
const { sending, enqueue } = useEnqueue()
const unreadRows = computed(() => list.value?.items.filter(row => row.unread).map(row => row.id) ?? [])
const busy = computed(() => changing.value || sending.value)
const reason = (job: GenerationRow) => generationError(new ApiError(502, job.errorCode || 'AI_UNAVAILABLE'))
function resetFilters() {
  kind.value = 'all'
  status.value = 'all'
}
function action(row: GenerationRow) {
  if (row.status === 'applied') return types[row.kind].link
  if (row.status === 'succeeded') return 'Открыть форму'
  return row.status === 'failed' ? 'Причина и повтор' : 'Подробнее'
}
function open(row: GenerationRow) {
  if (row.status === 'applied' || row.status === 'succeeded') {
    void router.push(jobLink(row))
    return
  }
  selected.value = row
  if (row.unread) void markJobsRead([row.id])
}
async function change(row: GenerationRow) {
  if (busy.value) return
  changing.value = true
  try {
    if (row.status === 'queued') {
      await api(jobsPath + '/' + row.id + '/cancel', {})
      ElMessage.success('Запрос отменён')
    } else if (row.status === 'failed') {
      await enqueue({ retry: row.id })
    } else open(row)
    selected.value = undefined
  } catch (e) {
    ElMessage.error(generationError(e))
  } finally {
    changing.value = false
    aiRevision.value++
  }
}
watch([kind, status], () => {
  page.value = 1
})
watch(
  [kind, status, page, aiRevision],
  async ([type, state, n], _, cleanup) => {
    const controller = new AbortController()
    cleanup(() => controller.abort())
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15000)])
    loading.value = true
    error.value = ''
    try {
      const data = await api<GenerationList>(
        jobsPath + '?kind=' + type + '&status=' + state + '&page=' + n,
        undefined,
        'GET',
        signal,
      )
      if (controller.signal.aborted) return
      if (!data.items.length && n > 1) {
        page.value--
        return
      }
      list.value = data
      const id = selected.value?.id
      if (id) {
        const update = data.items.find(j => j.id === id) ?? (await getJob(id, signal))
        if (!controller.signal.aborted && selected.value?.id === id) selected.value = update
      }
    } catch (e) {
      if (!controller.signal.aborted) error.value = errorText(e)
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)
watch(
  () => route.query.job,
  async id => {
    if (typeof id !== 'string') return
    try {
      if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error()
      const row = await getJob(id)
      if (route.name === 'ai' && route.query.job === id) open(row)
    } catch {
      ElMessage.warning('Запрос не найден.')
    } finally {
      if (route.name === 'ai' && route.query.job === id) void router.replace('/ai')
    }
  },
  { immediate: true },
)
</script>
<template>
  <div class="titlebar">
    <h1>
      ИИ-запросы <span v-if="list" class="count">{{ list.total }}</span>
    </h1>
    <div class="controls">
      <span class="active-count"><Sparkles :size="16" />Активные · {{ active }} из 5</span>
      <ElButton title="Обновить" aria-label="Обновить" :loading="loading" @click="aiRevision++"
        ><RefreshCw v-if="!loading" :size="17"
      /></ElButton>
    </div>
  </div>
  <section class="panel" :aria-busy="loading">
    <div class="tools filters">
      <ElSelect v-model="kind" aria-label="Тип запроса">
        <ElOption value="all" label="Все типы" />
        <ElOption v-for="(type, key) of types" :key="key" :label="type.name" :value="key" />
      </ElSelect>
      <ElSelect v-model="status" aria-label="Статус">
        <ElOption value="all" label="Все статусы" />
        <ElOption v-for="(label, key) of states" :key="key" :label="label" :value="key" />
      </ElSelect>
      <ElButton v-if="unreadRows.length" text @click="markJobsRead(unreadRows)"
        ><CheckCheck :size="16" />Прочитать на странице</ElButton
      >
    </div>
    <div v-if="error" class="empty" role="alert">
      {{ error }} <ElButton text @click="aiRevision++">Обновить</ElButton>
    </div>
    <div v-else-if="!list?.items.length" class="empty">
      <template v-if="loading">Загружаем…</template>
      <template v-else-if="kind !== 'all' || status !== 'all'"
        >Подходящих запросов нет. <ElButton text @click="resetFilters">Сбросить фильтры</ElButton></template
      >
      <template v-else>
        <Sparkles class="magic" :size="30" />
        <h2>Здесь появятся твои генерации</h2>
        <p>
          Открой <RouterLink to="/choices">вопросы</RouterLink> или
          <RouterLink to="/interface">раунд со скриншотом</RouterLink> и нажми «Сгенерировать».
        </p>
      </template>
    </div>
    <template v-else>
      <table>
        <thead>
          <tr>
            <th>Запрос</th>
            <th>Создан</th>
            <th>Статус</th>
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list.items" :key="row.id" :class="{ unread: row.unread }" @click="open(row)">
            <td>
              <div class="identity">
                <span class="symbol" :class="row.kind"
                  ><component :is="row.kind === 'choice' ? Split : Lightbulb" :size="18"
                /></span>
                <span
                  ><strong
                    >{{ types[row.kind].name }}<i v-if="row.unread" aria-label="Новый результат" /></strong
                  ><small>{{ row.label }}</small></span
                >
              </div>
            </td>
            <td>
              <time :datetime="row.createdAt">{{ stamp(row.createdAt) }}</time>
            </td>
            <td>
              <span class="state" :class="row.status"
                ><component :is="icons[row.status]" :size="14" />{{ states[row.status] }}</span
              >
            </td>
            <td>
              <RouterLink
                v-if="row.status === 'succeeded' || row.status === 'applied'"
                :to="jobLink(row)"
                class="entry"
                @click.stop
                >{{ action(row) }}<ArrowUpRight :size="15"
              /></RouterLink>
              <button v-else class="entry" @click.stop="open(row)">{{ action(row) }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      <footer v-if="list.total > list.limit">
        <span>Всего · {{ list.total }}</span>
        <ElPagination
          v-model:current-page="page"
          :pager-count="5"
          :page-size="list.limit"
          :total="list.total"
          size="small"
          layout="prev, pager, next"
        />
      </footer>
    </template>
  </section>
  <ElDialog
    :model-value="!!selected"
    title="Запрос ИИ"
    width="min(94vw,460px)"
    align-center
    @update:model-value="selected = undefined"
  >
    <div v-if="selected" class="detail">
      <span class="state" :class="selected.status">{{ states[selected.status] }}</span>
      <h3>{{ types[selected.kind].name }} · {{ selected.label }}</h3>
      <span>{{ stamp(selected.createdAt) }}</span>
      <template v-if="selected.status === 'failed'"
        ><p role="alert">{{ reason(selected) }}</p>
        <small>Повтор создаст новый запрос к модели и может потратить токены.</small></template
      >
      <p v-else-if="selected.status === 'running'">
        Можно закрыть окно. Когда результат будет готов, придёт уведомление.
      </p>
      <p v-else-if="selected.status === 'queued'">
        Запрос ожидает своей очереди. Пока он не отправлен модели, его можно отменить.
      </p>
    </div>
    <template #footer
      ><div class="actions">
        <ElButton @click="selected = undefined">Закрыть</ElButton>
        <ElButton
          v-if="selected && !['running', 'cancelled'].includes(selected.status)"
          :loading="busy"
          :type="selected.status === 'queued' ? 'danger' : 'primary'"
          @click="change(selected)"
        >
          {{
            selected.status === 'queued'
              ? 'Отменить запрос'
              : selected.status === 'failed'
                ? 'Повторить'
                : action(selected)
          }}</ElButton
        >
      </div></template
    >
  </ElDialog>
</template>
<style scoped>
.controls,
.active-count,
.state,
.entry,
.symbol {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.controls {
  gap: 16px;
}
.active-count,
.magic {
  color: #c6bbff;
  font-size: 13px;
  font-weight: 600;
}
.filters {
  flex-wrap: wrap;
}
.filters .el-button {
  margin-left: auto;
  font-size: 12px;
}
table {
  width: 100%;
  border-spacing: 0;
  border-collapse: collapse;
  font-size: 13px;
  text-align: left;
}
th {
  padding: 12px 20px;
  font-size: 12px;
  background: #171c26;
  font-weight: 580;
  color: var(--muted);
}
td {
  padding: 17px 20px;
  border-top: 1px solid var(--line);
  line-height: 1.55;
}
tbody tr {
  cursor: pointer;
}
.unread {
  background: #a699ff06;
}
tbody tr:hover,
tbody tr:focus-within {
  background: #1b202b;
}
i {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lime);
  margin: 0 0 2px 8px;
}
.symbol {
  width: 38px;
  height: 38px;
  justify-content: center;
  flex: none;
  border-radius: 11px;
  background: #ac84ff1a;
  color: #c5acff;
}
.interfaceHints {
  color: #80dce5;
  background: #80dce515;
}
.identity small,
time,
.detail small {
  display: block;
  color: var(--muted);
  font-size: 12px;
}
.identity small {
  max-width: 36ch;
  line-height: 1.5;
}
.state {
  background: #9faabd14;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 620;
  padding: 5px 9px;
  width: max-content;
  color: #bdc7dc;
}
.running {
  background: #9982ff18;
  color: #c6baff;
}
.queued {
  background: #fcbf4512;
  color: #ffce7f;
}
.succeeded {
  background: #4de89d16;
  color: #73e7ac;
}
.failed {
  background: #ff768317;
  color: #ff949c;
}
.applied {
  background: #75b5ff19;
  color: #9ac8fc;
}
.entry {
  background: none;
  border: none;
  padding: 6px 0;
  color: #c6cedb;
  font: inherit;
  font-weight: 610;
  font-size: 12px;
}
a.entry,
.empty a {
  color: var(--lime);
}
.entry:hover,
.empty a:hover {
  text-decoration: underline;
}
.empty h2 {
  color: #eef2fa;
  margin: 16px 0 10px;
  font-size: 17px;
}
.empty p {
  margin: 0;
  line-height: 1.65;
}
.detail {
  display: grid;
  gap: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.detail h3,
.detail p {
  margin: 0;
}
@media (max-width: 1090px) {
  table,
  tbody,
  td {
    display: block;
  }
  thead {
    display: none;
  }
  tbody tr {
    display: grid;
    grid-template-columns: 1fr auto;
    border-top: 1px solid var(--line);
    padding: 16px;
    align-items: center;
    gap: 12px;
  }
  td {
    border: 0;
    padding: 0;
  }
  td:nth-child(3) {
    grid-area: 1/2;
  }
  td:last-child {
    justify-self: end;
  }
}
@media (max-width: 600px) {
  .filters {
    padding: 14px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .filters .el-select {
    width: 100%;
    min-width: 0;
  }
  .filters .el-button {
    grid-column: 1/-1;
  }
  .symbol {
    display: none;
  }
  .identity strong {
    font-size: 13px;
  }
  .state {
    font-size: 11px;
    padding: 5px 6px;
  }
  .state svg {
    display: none;
  }
}
</style>

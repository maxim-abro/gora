<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElAlert, ElButton, ElInput, ElOption, ElPagination, ElSelect } from 'element-plus'
import { ArrowRight, History, RefreshCw, Search, Trophy, X } from '@lucide/vue'
import type { UserHistory, UserChangeKind } from '@gora/shared'
import { errorText } from '@gora/web/client'
import { api } from './session'
import { actions, displayValue, fieldLabel, moscowTime } from './history'

const route = useRoute()
const player = computed(() => route.query.player)
const kind = ref<UserChangeKind | ''>('')
const search = ref('')
const page = ref(1)
const limit = 10
const data = shallowRef<UserHistory>({ items: [], total: 0, player: null })
const error = ref('')
const loading = ref(false)
const panel = ref<HTMLElement>()
let controller: AbortController | undefined
let timer: number | undefined
function cancel() {
  window.clearTimeout(timer)
  controller?.abort()
}
async function load() {
  cancel()
  const operation = controller = new AbortController()
  loading.value = true
  error.value = ''
  try {
    if (player.value !== undefined && (typeof player.value !== 'string' || !player.value)) {
      error.value = 'Не удалось определить пользователя.'
      return
    }
    const result = await api<UserHistory>('/admin/users/history', {
      search: search.value.trim() || undefined, player: player.value, kind: kind.value || undefined,
      offset: (page.value - 1) * limit, limit,
    }, 'POST', AbortSignal.any([operation.signal, AbortSignal.timeout(15000)]))
    if (operation.signal.aborted) return
    data.value = result
    page.value = Math.min(page.value, Math.max(1, Math.ceil(result.total / limit)))
  } catch (e) {
    if (!operation.signal.aborted) error.value = errorText(e)
  } finally { if (controller === operation) loading.value = false }
}
watch([player, search, kind], ([target, term], [previous, oldTerm]) => {
  cancel()
  if (target !== previous) data.value = { items: [], total: 0, player: null }
  loading.value = true
  if (page.value !== 1) page.value = 1
  else timer = window.setTimeout(load, term !== oldTerm ? 280 : 0)
})
watch(page, load)
onUnmounted(cancel)
void load()
</script>

<template>
  <section>
    <div class="titlebar">
      <h1>Журнал изменений <span class="count">{{ data.total }}</span></h1>
      <ElButton :loading="loading" title="Обновить" aria-label="Обновить" @click="load">
        <RefreshCw v-if="!loading" :size="16" /><span class="wide">Обновить</span>
      </ElButton>
    </div>
    <div ref="panel" class="panel journal">
      <div v-if="player !== undefined" class="scope">
        <span>Пользователь</span>
        <strong>{{ data.player?.nickname || data.player?.email || (loading ? 'Загрузка…' : 'Не найден') }}</strong>
        <RouterLink to="/history"><X :size="15" />Все пользователи</RouterLink>
      </div>
      <div class="tools log-tools">
        <ElInput v-model="search" clearable placeholder="Поиск по никнейму или почте" aria-label="Никнейм или почта игрока или администратора" maxlength="254" autocomplete="off">
          <template #prefix><Search :size="17" /></template>
        </ElInput>
        <ElSelect v-model="kind" clearable value-on-clear="" placeholder="Все действия" aria-label="Действие">
          <ElOption v-for="(label, value) in actions" :key="value" :label="label" :value="value" />
        </ElSelect>
      </div>
      <ElAlert v-if="error" :title="error" type="error" :closable="false"><ElButton @click="load">Повторить</ElButton></ElAlert>
      <div v-else-if="!data.items.length" class="empty">
        <History :size="30" />
        <p>{{ loading ? 'Загружаем журнал…' : search || kind ? 'По этим условиям ничего не найдено' : 'Изменений пока нет' }}</p>
        <ElButton v-if="!loading && (search || kind)" @click="search = ''; kind = ''">Сбросить фильтры</ElButton>
      </div>
      <template v-else>
        <ol :aria-busy="loading" aria-label="История действий администраторов">
          <li v-for="row in data.items" :key="row.id" class="event">
            <div class="meta">
              <div class="when">
                <strong :class="['kind',row.kind]">{{ actions[row.kind] }}</strong>
                <time :datetime="row.createdAt">{{ moscowTime(row.createdAt) }} МСК</time>
              </div>
              <dl class="people">
                <dt>Кто изменил</dt>
                <dd>{{ row.actor.nickname || row.actor.email || 'Удалённый аккаунт' }}
                  <small v-if="row.actor.nickname && row.actor.email">{{ row.actor.email }}</small>
                </dd>
                <dt>Пользователь</dt>
                <dd>
                  <RouterLink v-if="row.user.publicId && !player" :to="{ name: 'history', query: { player: row.user.publicId } }"
                    title="Журнал этого пользователя">{{ row.user.nickname || row.user.email }}</RouterLink>
                  <span v-else>{{ row.user.nickname || row.user.email || 'Удалённый аккаунт' }}</span>
                  <small v-if="row.user.nickname && row.user.email">{{ row.user.email }}</small>
                </dd>
              </dl>
            </div>
            <table aria-label="Значения до и после">
              <thead><tr><th>Параметр</th><th>Было</th><th aria-hidden="true"></th><th>Стало</th></tr></thead>
              <tbody>
                <tr v-for="change in row.changes" :key="change.field === 'achievement' ? 'badge-' + change.id : change.field">
                  <th scope="row"><Trophy v-if="change.field === 'achievement'" :size="14" aria-label="Достижение" />{{ fieldLabel(change) }}</th>
                  <td>{{ displayValue(change, 'before') }}</td>
                  <td aria-hidden="true"><ArrowRight :size="15" /></td>
                  <td :class="{ negative: change.field === 'blocked' ? change.after : change.field === 'achievement' && !change.after }">{{ displayValue(change, 'after') }}</td>
                </tr>
              </tbody>
            </table>
          </li>
        </ol>
        <footer><span>Найдено записей {{ data.total }}</span>
          <ElPagination v-model:current-page="page" :page-size="limit" :total="data.total" layout="prev, pager, next"
            :pager-count="5" hide-on-single-page @current-change="panel?.scrollIntoView()" />
        </footer>
      </template>
    </div>
  </section>
</template>

<style scoped>
.journal { scroll-margin-top: 18px }
.scope, .scope a, .when { display: flex; align-items: center; flex-wrap: wrap; gap: 9px }
.scope { padding: 14px 22px; background: #19212a; font-size: 13px; overflow-wrap: anywhere }
.scope span, time, .people dt { color: var(--muted) }
.scope a, .people a { color: var(--lime); font-weight: 630 }
.scope a { margin-left: auto; gap: 5px }
.people a:hover, .scope a:hover { text-decoration: underline }
.log-tools .el-select { width: 234px }
ol { list-style: none; padding: 0; margin: 0 }
.empty { display: grid; justify-items: center; gap: 12px }
.event { display: grid; grid-template-columns: minmax(295px, .87fr) minmax(0, 1.25fr); gap: 28px; padding: 24px; border-bottom: 1px solid var(--line); align-items: start }
.when { margin-bottom: 16px; row-gap: 6px }
.kind { background: #b095ff18; color: #c3adff; padding: 4px 9px; font-size: 12px; border-radius: 8px; line-height: 1.4 }
.inventory { background: #5ae1c018; color: #82eac7 }
.role { background: #75adff16; color: #90bfff }
.reset, .block { background: #fe758414; color: #ff8e97 }
.unblock { background: #2fbe861a; color: #6adbac }
.revoke { background: #fbb14a16; color: #f1c679 }
time { font-variant-numeric: tabular-nums; font-size: 12px }
.people { margin: 0; border: 0; padding: 0; grid-template-columns: auto minmax(0,1fr); gap: 10px 20px; font-size: 13px }
.people dd { font-weight: 640; text-align: left; overflow-wrap: anywhere }
.people small { display: block; font-size: 12px; font-weight: 500 }
table { width: 100%; border-spacing: 0; table-layout: fixed; font-size: 13px; border-radius: 12px; background: #0e1219; border: 1px solid var(--line) }
td, th { text-align: left; font-weight: 560; padding: 8px 10px; overflow-wrap: anywhere; font-variant-numeric: tabular-nums }
thead th { color: var(--muted); font-weight: 540; font-size: 12px }
tr > :first-child { width: 36%; padding-left: 14px }
tr > :nth-child(3) { width: 20px; padding-inline: 1px }
tbody th svg { color: #f5ca6d; vertical-align: middle; margin-right: 5px }
tbody tr > * { border-top: 1px solid #222831 }
td { color: #acb7ca }
td svg { vertical-align: middle; color: #737e90 }
td:last-child { color: #91e9b9; font-weight: 640 }
td.negative { color: #ff8e97 }
@media (max-width: 930px) {
  .event { grid-template-columns: 1fr; gap: 15px }
  .people { grid-template-columns: 1fr 1fr; gap: 3px 14px }
  .people dt { grid-row: 1; font-size: 12px }
  .when { margin-bottom: 12px }
  .log-tools { display: flex; flex-wrap: wrap }
  .log-tools > * { flex: 1 1 250px }
}
@media (max-width: 620px) {
  .event { padding: 17px 12px 21px }
  .scope { padding: 12px }
  table { font-size: 12px }
  tbody td { hyphens: auto }
  td, th { padding: 8px 4px }
  tr > :first-child { width: 34%; padding-left: 8px }
  tr > :nth-child(3) { width: 15px }
  .titlebar h1 { font-size: 21px }
}
</style>

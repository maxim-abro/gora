<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue'
import { ElButton, ElInput, ElMessage, ElOption, ElPagination, ElSelect, ElTag } from 'element-plus'
import { ChevronRight, Plus, Search, SearchCheck } from '@lucide/vue'
import type { CatalogGame, GamePage, GameSuggestion } from '@gora/shared'
import { errorText } from '@gora/web/client'
import GameAutocomplete from '@gora/web/GameAutocomplete.vue'
import { api } from './session'
import GameEditor from './GameEditor.vue'

const search = ref('')
const state = ref('all')
const page = ref(1)
const refresh = ref(0)
const data = shallowRef<GamePage>()
const error = ref('')
const loading = ref(false)
const preview = ref(false)
const selected = ref<GameSuggestion>()
const editing = ref(false)
const game = shallowRef<CatalogGame>()

async function suggest(text: string, signal: AbortSignal) {
  const result = await api<{ items: GameSuggestion[] }>('/games/search?q=' + encodeURIComponent(text), undefined, 'GET', signal)
  return result.items
}

function edit(row?: CatalogGame) {
  game.value = row
  editing.value = true
}

function saved(row: CatalogGame) {
  editing.value = false
  selected.value = undefined
  if (!game.value) {
    state.value = 'all'
    search.value = row.title.slice(0, 100)
    page.value = 1
  }
  refresh.value++
  ElMessage.success(game.value ? 'Изменения сохранены' : 'Игра добавлена')
}

watch([search, state], () => { page.value = 1 })
watch([search, state, page, refresh], ([text, filter, number], prev, cleanup) => {
  const q = text.trim()
  const controller = new AbortController()
  loading.value = true
  error.value = ''
  const timer = window.setTimeout(async () => {
    try {
      const params = new URLSearchParams({ q, state: filter, page: String(number) })
      const result = await api<GamePage>('/admin/games?' + params, undefined, 'GET',
        AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]))
      if (controller.signal.aborted) return
      if (number > 1 && !result.items.length) page.value = 1
      else data.value = result
    } catch (e) {
      if (!controller.signal.aborted) error.value = errorText(e)
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  }, q && text !== prev?.[0] ? 250 : 0)
  cleanup(() => { clearTimeout(timer); controller.abort() })
}, { immediate: true })
</script>

<template>
  <div class="titlebar">
    <h1>База игр <span v-if="data && !error" class="count">{{ data.total.toLocaleString('ru-RU') }}</span></h1>
    <div class="actions">
      <ElButton :aria-expanded="preview" @click="preview = !preview"><SearchCheck :size="17" />Проверить поиск</ElButton>
      <ElButton type="primary" @click="edit()"><Plus :size="17" />Добавить</ElButton>
    </div>
  </div>
  <section v-show="preview" class="panel test-search">
    <div>
      <strong>Подсказки для игроков</strong>
      <p class="muted">Введи хотя бы два символа. Выбери игру мышкой или стрелками и Enter.</p>
    </div>
    <div>
      <GameAutocomplete :key="refresh" :search="suggest" @select="selected = $event" @change="selected = undefined" />
      <small v-if="selected" role="status">Выбрано — {{ selected.title }} {{ selected.year || '' }} · ID {{ selected.id }}</small>
    </div>
  </section>
  <section class="panel" :aria-busy="loading" aria-label="Каталог игр">
    <div class="tools">
      <ElInput v-model="search" clearable :maxlength="100" placeholder="Название или псевдоним" aria-label="Поиск по базе">
        <template #prefix><Search :size="16" /></template>
      </ElInput>
      <ElSelect v-model="state" aria-label="Видимость">
        <ElOption value="all" label="Все игры" />
        <ElOption value="visible" label="В поиске" />
        <ElOption value="hidden" label="Скрытые" />
      </ElSelect>
    </div>
    <div v-if="error" class="empty" role="alert">
      <p>{{ error }}</p>
      <ElButton text @click="refresh++">Повторить</ElButton>
    </div>
    <div v-else-if="!data || !data.items.length" class="empty" role="status">
      {{ loading ? 'Загрузка…' : search.trim().length === 1 ? 'Введи хотя бы два символа' : 'Ничего не найдено' }}
    </div>
    <template v-else>
      <div class="game-row headings"><span>Игра</span><span>Год</span><span>Псевдонимы</span><span>Видимость</span></div>
      <button v-for="row in data.items" :key="row.id" type="button" class="game-row" :disabled="loading" @click="edit(row)">
        <span class="game-name">
          <strong>{{ row.title }}</strong>
          <small v-if="row.titleRu">{{ row.titleRu }}</small>
        </span>
        <span class="year">{{ row.year || '—' }}</span>
        <span class="aliases">
          <span v-if="!row.aliases.length" class="wide">—</span>
          <ElTag v-for="alias in row.aliases.slice(0, 3)" :key="alias" type="info">{{ alias }}</ElTag>
          <small v-if="row.aliases.length > 3">+{{ row.aliases.length - 3 }}</small>
        </span>
        <span class="visibility" :class="{ shown: row.visible }">{{ row.visible ? 'В поиске' : 'Скрыта' }}</span>
        <ChevronRight :size="16" />
      </button>
      <footer>
        <span>{{ (page - 1) * data.limit + 1 }}–{{ (page - 1) * data.limit + data.items.length }} из {{ data.total.toLocaleString('ru-RU') }}</span>
        <ElPagination v-model:current-page="page" :pager-count="5" :page-size="data.limit" :total="data.total"
          size="small" layout="prev, pager, next" hide-on-single-page />
      </footer>
    </template>
  </section>
  <GameEditor v-if="editing" :game="game" @close="editing = false" @saved="saved" />
</template>

<style scoped>
.test-search { overflow: visible; display: grid; grid-template-columns: 1fr 1fr; align-items: center; padding: 21px; margin-bottom: 18px; gap: 18px }
.test-search p { font-size: 13px; margin-top: 3px }
.test-search small { overflow-wrap: anywhere }
.game-row { width: 100%; display: grid; align-items: center; grid-template-columns: minmax(0, 1.4fr) 56px minmax(0, 1fr) 100px 16px; gap: 16px; padding: 16px 22px; background: none; text-align: left; color: var(--muted); font-size: 13px; border: 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere }
.headings { font-size: 12px; font-weight: 640; background: #161b24; padding-block: 10px }
button.game-row:hover { background: #1b202b }
button.game-row:focus-visible { outline-offset: -2px }
button.game-row:disabled { opacity: .6 }
.game-name strong { color: #f5f7fb; font-size: 14px }
.game-name small { margin-top: 3px; display: block; font-size: 12px }
.aliases { display: flex; flex-wrap: wrap; align-items: center; gap: 5px }
.aliases .el-tag { max-width: 100%; padding: 4px 8px; color: #ccd5e2; background: #202734 }
.visibility { font-size: 12px; display: flex; gap: 7px; align-items: center }
.visibility::before { content: ''; width: 6px; height: 6px; background: currentColor; border-radius: 50% }
.shown { color: #6adbac }
@media (max-width: 850px) {
  .test-search { grid-template-columns: 1fr; padding: 15px }
  .tools .el-select { grid-column: 1/-1 }
  .titlebar { gap: 14px }
  .game-row { padding: 15px; grid-template-columns: 1fr auto 16px; gap: 5px 10px }
  .game-name { grid-column: 1/3 }
  .year { grid-row: 2; grid-column: 1 }
  .visibility { grid-row: 2; grid-column: 2 }
  .aliases { grid-row: 3; grid-column: 1/3 }
  .game-row svg { grid-column: 3; grid-row: 1/3 }
  .headings, .aliases .wide { display: none }
}
</style>

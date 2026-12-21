<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { ChevronRight, Plus } from '@lucide/vue'
import { ElButton, ElMessage, ElPagination, ElTag } from 'element-plus'
import type { InterfaceList, InterfaceRound } from '@gora/shared'
import { stamp } from './dashboard'
import { useAdminList } from './useAdminList'
import RoundEditor from './RoundEditor.vue'

const { state, page, data, error, loading, reload } = useAdminList<InterfaceList>('/admin/interface', 'all')
const editor = ref(false)
const current = shallowRef<InterfaceRound>()
const filters = { all: 'Все', published: 'Опубликованные', draft: 'Черновики' }

function edit(row?: InterfaceRound) {
  current.value = row
  editor.value = true
}

function saved(published: boolean) {
  editor.value = false
  if (!current.value) page.value = 1
  if (state.value !== 'all') state.value = published ? 'published' : 'draft'
  reload()
  ElMessage.success(published ? 'Раунд опубликован' : 'Черновик сохранён')
}
</script>

<template>
  <div class="titlebar">
    <h1>Угадай игру по интерфейсу <span v-if="data" class="count">{{ data.total }}</span></h1>
    <ElButton type="primary" @click="edit()"><Plus :size="17" />Добавить раунд</ElButton>
  </div>
  <section class="panel" :aria-busy="loading">
    <div class="filters">
      <button v-for="(label, key) of filters" :key="key" :aria-pressed="state === key" @click="state = key">{{ label }}</button>
    </div>
    <div v-if="error" class="empty" role="alert">{{ error }} <ElButton text @click="reload">Повторить</ElButton></div>
    <div v-else-if="!data?.items.length" class="empty">{{ loading ? 'Загрузка…' : 'Здесь пока нет раундов' }}</div>
    <template v-else>
      <button v-for="item in data.items" :key="item.id" class="round" :disabled="loading" @click="edit(item)">
        <span class="game">
          <strong>{{ item.game.title }} {{ item.game.year || '' }}</strong>
          <span>{{ item.note || 'Без пояснения' }}</span>
        </span>
        <small>{{ stamp(item.createdAt) }}</small>
        <ElTag :type="!item.gameVisible ? 'warning' : item.published ? 'success' : 'info'">
          {{ !item.gameVisible ? 'Игра скрыта' : item.published ? 'Опубликован' : 'Черновик' }}
        </ElTag>
        <ChevronRight :size="16" />
      </button>
      <footer>
        <span>Раундов — {{ data.total }}</span>
        <ElPagination v-model:current-page="page" :pager-count="5" :page-size="data.limit" :total="data.total"
          size="small" layout="prev, pager, next" hide-on-single-page />
      </footer>
    </template>
  </section>
  <RoundEditor v-if="editor" :round="current" @close="editor = false" @saved="saved" />
</template>

<style scoped>
.filters button, .round { border: 0; color: var(--muted); font-size: 13px; background: none; padding: 0 }
.filters { display: flex; padding: 13px; gap: 5px; flex-wrap: wrap }
.filters button { padding: 10px 12px; font-weight: 630; border-radius: 9px }
.filters button[aria-pressed=true] { color: #a4f574; background: #86ed501d }
.round { display: grid; width: 100%; padding: 18px 22px; text-align: left; border-top: 1px solid var(--line); grid-template-columns: minmax(0,1fr) 135px 116px 16px; gap: 18px; align-items: center }
.round:hover { background: #1b202b }
.game { display: grid; gap: 6px; overflow-wrap: anywhere }
.game strong { color: #eef4fc; font-size: 15px }
.game span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis }
.round .el-tag { justify-self: start }
@media (max-width: 760px) {
  .filters { padding: 9px 5px; gap: 1px }
  .filters button { font-size: 12px; padding: 8px }
  .round { padding: 15px; grid-template-columns: 1fr auto 16px; gap: 8px }
  .game { grid-column: 1/-1 }
}
</style>

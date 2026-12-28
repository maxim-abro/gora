<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { ChevronRight, Plus } from '@lucide/vue'
import { ElButton, ElMessage, ElPagination, ElTag } from 'element-plus'
import type { GenerationDetail, InterfaceList, InterfaceRound } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'
import { stamp } from './dashboard'
import { useAdminList } from './useAdminList'
import { useGenerationLink } from './aiJobs'
import RoundEditor from './RoundEditor.vue'

const { state, page, data, error, loading, reload } = useAdminList<InterfaceList>('/admin/interface', 'all')
const editor = ref(false)
const changing = ref('')
const current = shallowRef<InterfaceRound>()
const draft = shallowRef<Extract<GenerationDetail, { kind: 'interfaceHints' }>>()
const opening = useGenerationLink(
  'interfaceHints',
  () => editor.value,
  async (job, signal) => {
    if (job.kind !== 'interfaceHints' || !job.result || editor.value) throw new Error()
    const id = job.entityId || job.input.roundId
    const round = id
      ? await api<InterfaceRound>(
          '/admin/interface/' + id + '/details',
          undefined,
          'GET',
          AbortSignal.any([signal, AbortSignal.timeout(15000)]),
        )
      : undefined
    if (signal.aborted) return
    if (editor.value) throw new Error()
    if (job.entityId) return edit(round)
    if (round && round.revision !== job.input.revision && round.game.id !== job.input.gameId) {
      ElMessage.warning('В этом раунде уже другая игра. Старые подсказки нельзя применить.')
      return
    }
    edit(round)
    draft.value = job
  },
)
const filters = { all: 'Все', published: 'Опубликованные', draft: 'Черновики' }

function edit(row?: InterfaceRound) {
  draft.value = undefined
  current.value = row
  editor.value = true
}

async function toggle(item: InterfaceRound) {
  if (changing.value || loading.value) return
  if (item.needsScreenshot) return edit(item)
  changing.value = item.id
  try {
    await api(
      '/admin/interface/' + item.id,
      {
        gameId: item.game.id,
        published: !item.published,
        note: item.note,
        uploadId: null,
        parts: 0,
        revision: item.revision,
      },
      'PATCH',
    )
    ElMessage.success(item.published ? 'Раунд снят с публикации' : 'Раунд опубликован')
    reload()
  } catch (e) {
    if (e instanceof ApiError && (e.status === 409 || e.code === 'UNKNOWN_GAME')) {
      ElMessage.warning('Раунд или игра изменились. Список обновлён.')
      reload()
    } else ElMessage.error(errorText(e))
  } finally {
    changing.value = ''
  }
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
    <h1>
      Угадай игру по интерфейсу <span v-if="data" class="count">{{ data.total }}</span>
    </h1>
    <ElButton type="primary" :disabled="opening" @click="edit()"><Plus :size="17" />Добавить раунд</ElButton>
  </div>
  <section class="panel" :aria-busy="loading">
    <div class="filters">
      <button v-for="(label, key) of filters" :key="key" :aria-pressed="state === key" @click="state = key">
        {{ label }}
      </button>
    </div>
    <div v-if="error" class="empty" role="alert">
      {{ error }} <ElButton text @click="reload">Повторить</ElButton>
    </div>
    <div v-else-if="!data?.items.length" class="empty">
      {{ loading ? 'Загрузка…' : 'Здесь пока нет раундов' }}
    </div>
    <template v-else>
      <div v-for="item in data.items" :key="item.id" class="entry">
        <button class="round" :disabled="opening || loading || !!changing" @click="edit(item)">
          <span class="game">
            <strong>{{ item.game.title }} {{ item.game.year || '' }}</strong>
            <span>{{ item.note || 'Без пояснения' }}</span>
          </span>
          <small>{{ stamp(item.createdAt) }}</small>
          <ElTag
            :type="
              !item.gameVisible || item.needsScreenshot ? 'warning' : item.published ? 'success' : 'info'
            "
          >
            {{
              !item.gameVisible
                ? 'Игра скрыта'
                : item.needsScreenshot
                  ? 'Нужен скриншот'
                  : item.published
                    ? 'Опубликован'
                    : 'Черновик'
            }}
          </ElTag>
          <ChevronRight :size="16" />
        </button>
        <ElButton
          size="small"
          :loading="changing === item.id"
          :disabled="loading || !!changing || (!item.published && !item.gameVisible && !item.needsScreenshot)"
          :type="item.published ? 'default' : 'primary'"
          plain
          @click="toggle(item)"
        >
          {{
            item.published
              ? 'Снять с публикации'
              : item.needsScreenshot
                ? 'Добавить скриншот'
                : 'Опубликовать'
          }}
        </ElButton>
      </div>
      <footer>
        <span>Раундов — {{ data.total }}</span>
        <ElPagination
          v-model:current-page="page"
          :pager-count="5"
          :page-size="data.limit"
          :total="data.total"
          size="small"
          layout="prev, pager, next"
          hide-on-single-page
        />
      </footer>
    </template>
  </section>
  <RoundEditor v-if="editor" :round="current" :draft="draft" @close="editor = false" @saved="saved" />
</template>

<style scoped>
.filters button,
.round {
  border: 0;
  color: var(--muted);
  font-size: 13px;
  background: none;
  padding: 0;
}
.filters {
  display: flex;
  padding: 13px;
  gap: 5px;
  flex-wrap: wrap;
}
.filters button {
  padding: 10px 12px;
  font-weight: 630;
  border-radius: 9px;
}
.filters button[aria-pressed='true'] {
  color: #a4f574;
  background: #86ed501d;
}
.entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 158px;
  border-top: 1px solid var(--line);
  padding-right: 20px;
  align-items: center;
}
.round {
  display: grid;
  width: 100%;
  padding: 18px 22px;
  text-align: left;
  grid-template-columns: minmax(0, 1fr) 124px 140px 16px;
  gap: 14px;
  align-items: center;
}
.entry .el-button {
  min-height: 34px;
  font-size: 12px;
}
.entry:hover {
  background: #1b202b;
}
.game {
  display: grid;
  gap: 6px;
  overflow-wrap: anywhere;
}
.game strong {
  color: #eef4fc;
  font-size: 15px;
}
.game span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.round .el-tag {
  justify-self: start;
}
@media (max-width: 1160px) {
  .round {
    grid-template-columns: minmax(0, 1fr) 140px 16px;
  }
  .round small {
    display: none;
  }
}
@media (max-width: 740px) {
  .filters {
    padding: 9px 5px;
    gap: 1px;
  }
  .filters button {
    font-size: 12px;
    padding: 8px;
  }
  .entry {
    grid-template-columns: minmax(0, 1fr);
    padding: 0 14px 12px;
  }
  .round {
    padding: 14px 0 8px;
    grid-template-columns: minmax(0, 1fr) auto 16px;
    gap: 8px;
  }
  .round small {
    display: block;
  }
  .game {
    grid-column: 1/-1;
  }
}
</style>

<script setup lang="ts">
import { computed, ref, shallowRef, watch, onMounted } from 'vue'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Plus, Pencil, Eye, EyeOff, Trash2, ChevronRight, RefreshCw } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import type { FranchiseEntry } from '@gora/shared'
import { api } from '../session'
import EntryEditor from './EntryEditor.vue'
import { createEntry, fail, labels, path, preview, save, status } from './content'

const route = useRoute(),
  router = useRouter()
const entries = shallowRef<FranchiseEntry[]>([])
const parent = computed(() => entries.value.find(item => item.id === route.query.series && !item.parentId))
const editing = shallowRef<FranchiseEntry>()
const direct = ref(false),
  loading = ref(false),
  error = ref('')
const covers = ref(new Map<string, string>())
const filter = ref('all')
const state = (e: FranchiseEntry) => (!e.published ? 'draft' : e.visible ? 'live' : 'hidden')
const list = computed(() => {
  const rows = entries.value.filter(
    item =>
      item.parentId === (parent.value?.id ?? null) &&
      (filter.value === 'all' || state(item) === filter.value),
  )
  if (parent.value)
    rows.sort((a, b) =>
      'year' in a.draft && 'year' in b.draft
        ? a.draft.year - b.draft.year || a.draft.position - b.draft.position
        : 0,
    )
  return rows
})
const children = (id: string) => entries.value.filter(item => item.parentId === id).length
const open = (series?: string) => router.push({ path: '/franchises', query: series ? { series } : {} })
watch(
  () => route.query.series,
  () => {
    filter.value = 'all'
  },
)
watch(list, async rows => {
  for (const key of new Set(rows.map(item => item.draft.cover))) {
    if (!key || covers.value.has(key)) continue
    covers.value.set(key, await preview(key).catch(() => ''))
  }
})
async function refresh() {
  loading.value = true
  error.value = ''
  try {
    const result = await api<{ items: FranchiseEntry[]; direct: boolean }>(path + 'entries')
    entries.value = result.items
    direct.value = result.direct
    if (route.query.series && !parent.value) await router.replace('/franchises')
  } catch (e) {
    error.value = fail(e)
  } finally {
    loading.value = false
  }
}
onMounted(refresh)
async function edit(e: FranchiseEntry) {
  loading.value = true
  try {
    editing.value = await api<FranchiseEntry>(path + 'entries/' + e.id)
  } catch (ex) {
    ElMessage.error(fail(ex))
  } finally {
    loading.value = false
  }
}
async function change(e: FranchiseEntry, action: 'delete' | 'hide' | 'show') {
  const del = action === 'delete'
  const message = del
    ? 'Удалить «' +
      e.draft.title +
      '»' +
      (e.parentId ? '' : ' и все этапы (' + children(e.id) + ')') +
      ' без возможности восстановления?'
    : action === 'hide'
      ? 'Материал исчезнет с сайта. Черновик и опубликованная версия сохранятся.'
      : 'Вернуть последнюю публикацию? Изменения в черновике не появятся на сайте.'
  const choice = del ? 'Удалить' : action === 'hide' ? 'Скрыть' : 'Вернуть'
  if (
    !(await ElMessageBox.confirm(message, choice + ' материал?', {
      confirmButtonText: choice,
      cancelButtonText: 'Отмена',
      type: 'warning',
    })
      .then(() => true)
      .catch(() => false))
  )
    return
  loading.value = true
  try {
    await save(e, action)
    await refresh()
  } catch (ex) {
    ElMessage.error(fail(ex))
  } finally {
    loading.value = false
  }
}
function saved() {
  editing.value = undefined
  filter.value = 'all'
  void refresh()
}
</script>
<template>
  <section class="library">
    <button v-if="parent" class="back" @click="open()"><ArrowLeft :size="16" />К франшизам</button>
    <div class="titlebar">
      <h1>{{ parent?.draft.title || 'Франшизы' }}</h1>
      <div class="actions">
        <ElButton :loading="loading" title="Обновить" aria-label="Обновить" @click="refresh"
          ><RefreshCw :size="16"
        /></ElButton>
        <ElButton type="primary" :disabled="loading" @click="editing = createEntry(parent?.id ?? null)"
          ><Plus :size="17" />{{ parent ? 'Новый этап' : 'Новая франшиза' }}</ElButton
        >
      </div>
    </div>
    <p class="notice" v-if="parent && !parent.visible">
      Франшиза скрыта. Даже опубликованные этапы пока доступны только в админке.
    </p>
    <div class="panel">
      <div class="tools">
        <button
          v-for="(title, key) in {
            all: 'Все',
            live: 'Опубликованные',
            draft: 'Черновики',
            hidden: 'Скрытые',
          }"
          :key="key"
          :aria-pressed="filter === key"
          @click="filter = key"
        >
          {{ title }}
        </button>
      </div>
      <p v-if="error" class="notice" role="alert">{{ error }}</p>
      <p v-else-if="!list.length" class="notice">{{ loading ? 'Загружаем…' : 'Здесь пока нет записей.' }}</p>
      <div v-for="entry in list" :key="entry.id" class="record">
        <button class="identity" :disabled="loading" @click="entry.parentId ? edit(entry) : open(entry.id)">
          <img v-if="covers.get(entry.draft.cover)" :src="covers.get(entry.draft.cover)" alt="" />
          <span v-else class="placeholder">—</span>
          <span class="caption"
            ><strong>{{ entry.draft.title }}</strong>
            <small v-if="'year' in entry.draft"
              >{{ entry.draft.year }} · Порядок {{ entry.draft.position }}</small
            >
            <small v-else>{{ labels[entry.draft.category] }} · Этапов {{ children(entry.id) }}</small></span
          >
        </button>
        <span class="badge" :class="state(entry)">{{ status(entry) }}</span>
        <div class="actions">
          <ElButton :disabled="loading" title="Редактировать" aria-label="Редактировать" @click="edit(entry)"
            ><Pencil :size="16"
          /></ElButton>
          <ElButton
            v-if="entry.published"
            :disabled="loading"
            :title="entry.visible ? 'Скрыть' : 'Вернуть на сайт'"
            :aria-label="entry.visible ? 'Скрыть' : 'Вернуть на сайт'"
            @click="change(entry, entry.visible ? 'hide' : 'show')"
            ><EyeOff v-if="entry.visible" :size="16" /><Eye v-else :size="16"
          /></ElButton>
          <ElButton :disabled="loading" title="Удалить" aria-label="Удалить" @click="change(entry, 'delete')"
            ><Trash2 :size="16"
          /></ElButton>
          <ElButton v-if="!entry.parentId" :disabled="loading" @click="open(entry.id)"
            >Этапы<ChevronRight :size="14"
          /></ElButton>
        </div>
      </div>
    </div>
    <EntryEditor
      v-if="editing"
      :key="editing.id"
      :entry="editing"
      :direct="direct"
      @close="editing = undefined"
      @saved="saved"
    />
  </section>
</template>
<style scoped>
h1 {
  overflow-wrap: anywhere;
  min-width: 0;
}
.library .back,
.library .identity,
.tools button {
  background: transparent;
  color: inherit;
  border: none;
  text-align: left;
  font-size: 13px;
}
.library .back {
  color: var(--muted);
  margin: 0 0 16px;
}
.library .tools {
  justify-content: start;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px;
}
.tools button {
  color: var(--muted);
  border-radius: 8px;
  padding: 8px 11px;
}
.tools button[aria-pressed='true'] {
  color: var(--lime);
  background: #243422;
}
.notice {
  padding: 18px;
  color: var(--muted);
  font-size: 14px;
}
.record {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 14px;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid var(--line);
}
.record:last-child {
  border: 0;
}
.identity img,
.placeholder {
  flex: none;
  display: grid;
  place-items: center;
  width: 52px;
  height: 65px;
  background: #0a0c11;
  border-radius: 6px;
  object-fit: contain;
}
.caption {
  display: grid;
  gap: 6px;
  overflow-wrap: anywhere;
  min-width: 0;
  font-size: 15px;
}
.caption small {
  font-size: 12px;
}
.identity:hover,
.library .back:hover {
  color: var(--lime);
}
.badge {
  width: fit-content;
  font-size: 12px;
  color: #ffc17b;
  border-radius: 8px;
  background: #ff980014;
  padding: 6px 9px;
}
.badge.live {
  color: #99ed79;
  background: #88d46315;
}
.badge.hidden {
  color: #c3cad4;
  background: #8895a422;
  display: inline;
}
.record .actions {
  gap: 6px;
}
.record :deep(.el-button) {
  margin: 0;
  padding-inline: 10px;
}
@media (max-width: 920px) {
  .record {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
  }
  .record .actions {
    grid-column: 1/-1;
    justify-content: flex-start;
  }
}
@media (max-width: 560px) {
  .record {
    grid-template-columns: 100%;
    padding: 14px;
  }
  .library .tools {
    padding: 9px;
  }
  .tools button {
    font-size: 12px;
    padding: 7px;
  }
  .record .actions {
    justify-content: flex-start;
  }
}
</style>

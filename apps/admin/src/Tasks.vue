<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { Check, Circle, Pencil, Plus } from '@lucide/vue'
import { ElButton, ElDrawer, ElInput, ElMessage, ElPagination, ElSwitch } from 'element-plus'
import type { AdminTask, AdminTaskList } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { stamp } from './dashboard'
import { api } from './session'
import { useAdminList } from './useAdminList'

const path = '/admin/tasks'
const { state, page, data, error, loading, reload } = useAdminList<AdminTaskList>(path, 'open')
const total = computed(() => (data.value?.open ?? 0) + (data.value?.closed ?? 0))
const filters = computed(() => [
  { id: 'open', label: 'Открытые', count: data.value?.open },
  { id: 'closed', label: 'Закрытые', count: data.value?.closed },
  { id: 'all', label: 'Все', count: total.value },
])
const editor = ref(false)
const task = shallowRef<AdminTask>()
const id = ref('')
const title = ref('')
const notes = ref('')
const closed = ref(false)
const saving = ref(false)
const issue = ref('')

function edit(row?: AdminTask) {
  task.value = row
  id.value = row?.id ?? crypto.randomUUID()
  title.value = row?.title ?? ''
  notes.value = row?.notes ?? ''
  closed.value = row?.closed ?? false
  issue.value = ''
  editor.value = true
}

async function save(toggle?: AdminTask) {
  if (saving.value) return
  const row = toggle ?? task.value
  const fields = toggle ? { title: toggle.title, notes: toggle.notes } : { title: title.value.trim(), notes: notes.value.trim() }
  if (!fields.title) return
  issue.value = ''
  saving.value = true
  try {
    if (row) await api(path + '/' + row.id, { ...fields, closed: toggle ? !toggle.closed : closed.value, revision: row.revision }, 'PATCH')
    else {
      await api(path, { ...fields, id: id.value })
      state.value = 'open'
      page.value = 1
    }
    editor.value = false
    reload()
    ElMessage.success(toggle ? toggle.closed ? 'Задача открыта' : 'Задача закрыта' : 'Задача сохранена')
  } catch (e) {
    const stale = e instanceof ApiError && e.status === 409
    if (stale) reload()
    const message = stale ? 'Задача изменилась в другой вкладке. Открой её заново.' : errorText(e)
    if (toggle) ElMessage.error(message)
    else issue.value = message
  } finally { saving.value = false }
}
</script>

<template>
  <div class="titlebar">
    <h1>Мои задачи</h1>
    <ElButton type="primary" @click="edit()"><Plus :size="17" />Новая задача</ElButton>
  </div>
  <section class="panel" :aria-busy="loading">
    <div class="filters">
      <button v-for="f in filters" :key="f.id" :aria-pressed="state === f.id" @click="state = f.id">
        {{ f.label }} <span>{{ f.count }}</span>
      </button>
    </div>
    <div v-if="error" class="empty" role="alert">{{ error }} <ElButton text @click="reload">Повторить</ElButton></div>
    <div v-else-if="!data?.items.length" class="empty">
      {{ loading ? 'Загрузка…' : state === 'closed' ? 'Пока нет закрытых задач' : total ? 'Все задачи закрыты' : 'Запиши первую идею для GORA' }}
    </div>
    <template v-else>
      <div v-for="row in data.items" :key="row.id" class="task" :class="{ done: row.closed }">
        <button class="toggle" role="checkbox" :aria-checked="row.closed" :disabled="saving || loading"
          :aria-label="(row.closed ? 'Открыть задачу ' : 'Закрыть задачу ') + row.title" @click="save(row)">
          <Check v-if="row.closed" :size="21" /><Circle v-else :size="20" />
        </button>
        <button class="edit" :disabled="saving || loading" @click="edit(row)">
          <span>
            <strong>{{ row.title }}</strong>
            <span v-if="row.notes" class="notes">{{ row.notes }}</span>
            <small>{{ row.closedAt ? 'Закрыта ' + stamp(row.closedAt) : 'Создана ' + stamp(row.createdAt) }}</small>
          </span>
          <Pencil :size="16" />
        </button>
      </div>
      <footer>
        <span>Видно только тебе</span>
        <ElPagination v-model:current-page="page" :pager-count="5" :page-size="data.limit"
          :total="filters.find(f => f.id === state)?.count" size="small" layout="prev, pager, next" hide-on-single-page />
      </footer>
    </template>
  </section>
  <ElDrawer v-model="editor" size="min(100vw, 460px)" :title="task ? 'Редактировать задачу' : 'Новая задача'"
    :show-close="!saving" :close-on-press-escape="!saving" :close-on-click-modal="false">
    <form id="task-form" @submit.prevent="save()">
      <label>Название<ElInput v-model="title" maxlength="160" placeholder="Например, добавить режим на время" required /></label>
      <label>Заметки<ElInput v-model="notes" type="textarea" :rows="7" maxlength="1500" placeholder="Детали, ссылки и планы" show-word-limit /></label>
      <label v-if="task">Задача закрыта <ElSwitch v-model="closed" aria-label="Задача закрыта" /></label>
      <p v-if="issue" class="invalid" role="alert">{{ issue }}</p>
    </form>
    <template #footer>
      <div class="actions">
        <ElButton :disabled="saving" @click="editor = false">Отмена</ElButton>
        <ElButton type="primary" native-type="submit" form="task-form" :disabled="!title.trim()" :loading="saving">Сохранить</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<style scoped>
.filters button, .task button { border: 0; color: var(--muted); font-size: 13px; background: none; padding: 0 }
.filters, .task, .edit { display: flex; align-items: center }
.filters { gap: 5px; padding: 13px; flex-wrap: wrap }
.filters button { padding: 10px 12px; font-weight: 630; border-radius: 9px }
.filters button[aria-pressed=true] { color: #a4f574; background: #86ed501d }
.filters span { margin-left: 4px; font-size: 12px }
.task { border-top: 1px solid var(--line); padding-inline: 8px 20px; align-items: flex-start }
.task:hover { background: #1b202b }
.toggle { padding: 18px 12px }
.toggle:hover, .done .toggle { color: #86ed50 }
.edit { flex: 1; min-width: 0; text-align: left; gap: 16px; justify-content: space-between; overflow-wrap: anywhere; padding-block: 17px }
.edit svg { flex: none }
.edit strong { color: #f2f5fc; font-size: 15px }
.done strong { text-decoration: line-through; color: var(--muted) }
.notes, small { display: block; margin-top: 6px; white-space: pre-wrap }
.notes { font-size: 14px; color: #c1ccda; line-height: 1.5 }
small { font-size: 12px }
form, label { display: grid; gap: 10px; font-size: 14px }
form { gap: 20px }
@media (max-width: 520px) {
  .filters { padding: 8px 6px; gap: 2px }
  .filters button { padding: 9px 7px; font-size: 12px }
}
</style>

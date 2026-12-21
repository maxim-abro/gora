<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  ElAlert,
  ElButton,
  ElCheckbox,
  ElDialog,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTabPane,
  ElTabs,
  ElTag,
} from 'element-plus'
import type { LegalOverview, LegalKey, LegalRecord, LegalTicket } from '@gora/shared'
import { errorText } from '@gora/web/client'
import { api, site } from './session'
import { moscowTime } from './history'

const overview = ref<LegalOverview>()
const operator = ref({ name: '', address: '', email: '' })
function setup() {
  if (
    !window.confirm(
      'Опубликовать эти сведения на всех страницах документов? Изменение оператора потребует отдельной проверки.',
    )
  )
    return
  void run(async () => {
    await api('/admin/legal/operator', operator.value)
    if (overview.value) overview.value.operator = { ...operator.value }
  })
}
const tickets = ref<LegalTicket[]>([]),
  journal = ref<LegalRecord[]>([])
const tab = ref('docs'),
  key = ref<LegalKey>('terms'),
  filter = ref<LegalKey | ''>('')
const body = ref(''),
  note = ref(''),
  repeat = ref(false),
  preview = ref(false),
  busy = ref(false),
  error = ref('')
const more = ref(false)
const active = computed(() => overview.value?.documents.find((d) => d.key === key.value))
const draft = computed(() => overview.value?.drafts.find((d) => d.key === key.value))
const dirty = computed(() => body.value !== (draft.value?.body ?? active.value?.body ?? ''))
const publishable = computed(() => draft.value && draft.value.base === active.value?.version && !dirty.value && body.value !== active.value?.body)
const repeatable = computed(() => ['terms', 'publication', 'cookies'].includes(key.value))
const open = computed(() => tickets.value.filter((t) => !t.closedAt).length)
const subject = { privacy: 'Персональные данные', support: 'Другой вопрос', rights: 'Авторские права' }
const checklist = [
  {
    key: 'notice',
    title: 'Уведомление Роскомнадзора',
    text: 'Проверь обязанность уведомления и запись в реестре. Укажи реальные цели, категории данных и места хранения. При необходимости подай уведомление отдельно.',
    url: 'https://pd.rkn.gov.ru/operators-registry/notification/',
  },
  {
    key: 'location',
    title: 'Размещение и передача данных',
    text: 'Запроси у провайдеров места размещения основной и тестовой БД, журналов, резервных копий и почты. Проверь локализацию в РФ, поручения на обработку и возможную трансграничную передачу.',
  },
  {
    key: 'rights',
    title: 'Права на материалы',
    text: 'Проверь разрешения на постеры Кинодуэли, иллюстрации и персонажей. Сохрани подтверждения. Замени или сними материалы без прав.',
  },
  {
    key: 'process',
    title: 'Работа с запросами и инцидентами',
    text: 'Определи ответственного, сроки, способы проверки заявителя, порядок удаления, защиты резервных копий и действий при утечке. Проверяй очередь и почту ежедневно.',
  },
  {
    key: 'documents',
    title: 'Проверка текстов и возрастных ограничений',
    text: 'Сверь текущие документы с реальными процессами и требованиями закона, включая правила для несовершеннолетних и маркировку. При каждой публикации отметка сбрасывается.',
  },
]
const reviewFor = (id: string) => overview.value?.reviews.find((r) => r.key === id)
const title = (id: string) => id === 'consent' ? 'Гостевой прогресс (архив)' : overview.value?.documents.find((d) => d.key === id)?.title ?? id
const options = (r: LegalRecord) =>
  r.options
    ? [
        r.options.ranking && 'Рейтинги',
        r.options.profile && 'Профиль',
        r.options.stats && 'Статистика',
        r.options.badges && 'Достижения',
      ]
        .filter(Boolean)
        .join(' · ')
    : ''
function discard() {
  return !dirty.value || window.confirm('Выйти без сохранения правок?')
}
onBeforeRouteLeave(discard)
function select(id: LegalKey) {
  if (id !== key.value && !discard()) return
  key.value = id
  body.value = draft.value?.body ?? active.value?.body ?? ''
  note.value = ''
  repeat.value = false
}
async function run(fn: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await fn()
  } catch (e) {
    error.value = errorText(e)
    ElMessage.error(error.value)
  } finally {
    busy.value = false
  }
}
async function receipts(append = false) {
  const search = new URLSearchParams()
  if (filter.value) search.set('key', filter.value)
  if (append && journal.value.length) search.set('before', journal.value[journal.value.length - 1].id)
  const rows = await api<LegalRecord[]>('/admin/legal/receipts?' + search)
  journal.value = append ? journal.value.concat(rows) : rows
  more.value = rows.length === 50
}
async function load() {
  overview.value = await api<LegalOverview>('/admin/legal')
  select(key.value)
}
async function queue() {
  tickets.value = await api<LegalTicket[]>('/admin/legal/tickets')
}
function reload() {
  if (!discard()) return
  void run(async () => {
    await Promise.all([load(), queue(), receipts()])
  })
}
onMounted(reload)
function edit(publish = false) {
  if (!active.value || busy.value) return
  const base = { key: key.value, base: active.value.version, revision: draft.value?.revision ?? 0 }
  void run(async () => {
    if (publish) await api('/admin/legal/publish', { ...base, note: note.value.trim(), repeat: repeat.value })
    else await api('/admin/legal/draft', { ...base, body: body.value })
    preview.value = false
    await load()
    ElMessage.success(publish ? 'Редакция опубликована' : 'Черновик сохранён')
  })
}
function close(t: LegalTicket) {
  if (!window.confirm('Ответ уже отправлен? Закрытое обращение будет удалено через 30 дней.')) return
  void run(async () => {
    await api('/admin/legal/close', { id: t.id })
    await queue()
  })
}
function mark(id: string) {
  void run(async () => {
    await api('/admin/legal/review', { key: id, done: !reviewFor(id) })
    const updated = await api<LegalOverview>('/admin/legal')
    if (overview.value) overview.value.reviews = updated.reviews
  })
}
</script>

<template>
  <div class="legal">
    <div class="actions">
      <span>Время указано по Москве</span>
      <ElButton :loading="busy" @click="reload">Обновить</ElButton>
    </div>
    <ElAlert v-if="error" type="error" :title="error" :closable="false" />
    <ElTabs v-if="overview" v-model="tab">
      <ElTabPane label="Документы" name="docs">
        <div class="row">
          <ElSelect :model-value="key" :disabled="busy" @change="select" aria-label="Документ">
            <ElOption v-for="d in overview.documents" :key="d.key" :label="d.title" :value="d.key" />
          </ElSelect>
          <a target="_blank" rel="noopener" :href="site + '/legal/' + key">На сайте ↗</a>
        </div>
        <template v-if="active">
          <div class="card">
            <h2>{{ active.title }}</h2>
            <p>
              На сайте № {{ active.version }} от {{ moscowTime(active.publishedAt) }}
              <ElTag v-if="draft">Черновик {{ draft.revision }}</ElTag>
            </p>
            <p v-if="draft && draft.base !== active.version">
              Этот черновик основан на прежней редакции. Сверь изменения с сайтом и сохрани обновлённый текст.
            </p>
            <p>
              Реквизиты берутся из настроек сервера. Пустая строка разделяет разделы. Заголовки начинаются с
              номера и точки.
            </p>
            <ElInput
              type="textarea"
              v-model="body"
              :rows="15"
              :disabled="busy"
              aria-label="Текст документа"
              maxlength="10000"
              show-word-limit
            />
            <div class="row">
              <ElButton type="primary" :disabled="busy || !dirty || body.trim().length < 60" @click="edit()"
                >Сохранить черновик</ElButton
              >
              <ElButton :disabled="busy" @click="preview = true">Предпросмотр</ElButton>
              <ElButton :disabled="busy || body === active.body" @click="body = active.body"
                >Вернуть текст с сайта</ElButton
              >
            </div>
          </div>
          <h2 class="heading">История редакций</h2>
          <details v-for="v in overview.history.filter((h) => h.key === key)" :key="v.version" class="card">
            <summary>
              № {{ v.version }} · {{ moscowTime(v.publishedAt) }} · {{ v.editor ?? 'Система' }} · {{ v.note }}
            </summary>
            <p class="copy">{{ v.body }}</p>
          </details>
        </template>
      </ElTabPane>
      <ElTabPane label="Журнал решений" name="log">
        <ElSelect
          v-model="filter"
          :disabled="busy"
          @change="run(() => receipts())"
          aria-label="Тип решения"
          placeholder="Все решения"
        >
          <ElOption label="Все решения" value="" />
          <ElOption
            v-for="d in overview.documents.filter((d) =>
              ['terms', 'publication', 'cookies'].includes(d.key),
            )"
            :key="d.key"
            :label="d.title"
            :value="d.key"
          />
        </ElSelect>
        <p v-if="!journal.length">Пока нет записей</p>
        <div class="card entry" v-for="r in journal" :key="r.id">
          <div>
            <strong>{{ r.nickname ?? 'Браузер без привязки' }}</strong>
            <p>{{ moscowTime(r.at) }}</p>
          </div>
          <div>
            {{ title(r.key) }} № {{ r.version }}
            <p v-if="options(r)">{{ options(r) }}</p>
          </div>
          <ElTag :type="r.granted ? 'success' : 'info'">{{
            r.key === 'publication'
              ? r.granted ? 'Открыто' : 'Скрыто'
              : r.granted ? 'Подтверждено' : 'Нет согласия'
          }}</ElTag>
        </div>
        <ElButton v-if="more" :loading="busy" @click="run(() => receipts(true))">Показать ещё</ElButton>
      </ElTabPane>
      <ElTabPane :label="'Обращения · ' + open" name="tickets">
        <p>Ответь с почты владельца и закрой обращение. Закрытые обращения хранятся ещё 30 дней.</p>
        <p v-if="!tickets.length">Пока нет обращений</p>
        <div v-for="t in tickets" :key="t.id" class="card">
          <h2>
            {{ subject[t.topic] }}
            <ElTag :type="t.closedAt ? 'info' : 'warning'">{{ t.closedAt ? 'Закрыто' : 'Открыто' }}</ElTag>
          </h2>
          <p>{{ moscowTime(t.createdAt) }} · {{ t.id }} · Согласие на ответ № {{ t.version }}</p>
          <div class="copy">{{ t.message }}</div>
          <div class="actions">
            <a :href="'mailto:' + encodeURIComponent(t.email) + '?subject=GORA%20' + t.id">{{ t.email }}</a>
            <ElButton v-if="!t.closedAt" :disabled="busy" @click="close(t)">Закрыть обращение</ElButton>
            <p v-else>{{ moscowTime(t.closedAt) }}</p>
          </div>
        </div>
      </ElTabPane>
      <ElTabPane label="Проверки" name="checks">
        <ElAlert
          type="info"
          :closable="false"
          title="Это внутренние отметки. Уведомления и заявления автоматически не отправляются."
        />
        <div class="card" v-if="overview.operator">
          <h2>Оператор</h2>
          <p>
            {{ overview.operator.name }} · {{ overview.operator.address }} · {{ overview.operator.email }}
          </p>
        </div>
        <form v-else class="card grid" @submit.prevent="setup">
          <h2>Публичные реквизиты оператора</h2>
          <p>Пока реквизиты не заполнены, регистрация и приём согласий недоступны.</p>
          <ElInput v-model="operator.name" placeholder="ФИО владельца" maxlength="180" required />
          <ElInput v-model="operator.address" placeholder="Адрес для публикации" maxlength="350" required />
          <ElInput v-model="operator.email" type="email" placeholder="Почта для обращений" required />
          <ElButton native-type="submit" :disabled="busy">Опубликовать реквизиты</ElButton>
        </form>
        <div v-for="c in checklist" :key="c.key" class="card">
          <h2>{{ c.title }}</h2>
          <p>
            {{ c.text }}
            <a v-if="c.url" :href="c.url" target="_blank" rel="noopener">Портал Роскомнадзора ↗</a>
          </p>
          <div class="actions">
            <span v-if="reviewFor(c.key)"
              >{{ reviewFor(c.key)?.reviewer }} · {{ moscowTime(reviewFor(c.key)!.at) }}</span
            >
            <span v-else>Ожидает проверки</span>
            <ElButton :disabled="busy" @click="mark(c.key)">{{
              reviewFor(c.key) ? 'Снять отметку' : 'Отметить проверенным'
            }}</ElButton>
          </div>
        </div>
      </ElTabPane>
    </ElTabs>
    <ElDialog v-model="preview" title="Предпросмотр" width="min(92vw,780px)" destroy-on-close>
      <h2>{{ active?.title }}</h2>
      <p>
        {{ overview?.operator?.name }} · {{ overview?.operator?.address }} · {{ overview?.operator?.email }}
      </p>
      <div class="copy preview">{{ body }}</div>
      <template v-if="publishable">
        <ElInput
          v-model="note"
          :disabled="busy"
          maxlength="250"
          placeholder="Что изменилось в этой редакции"
        />
        <ElCheckbox v-if="repeatable" v-model="repeat" :disabled="busy"
          >Запросить повторное подтверждение</ElCheckbox
        >
        <p v-if="repeat">
          Предыдущее решение перестанет действовать. Связанные функции будут приостановлены до нового подтверждения.
        </p>
      </template>
      <p v-else>Для публикации сначала сохрани изменённый текст как черновик.</p>
      <template #footer>
        <ElButton @click="preview = false">Закрыть</ElButton>
        <ElButton
          type="primary"
          :disabled="!publishable || note.trim().length < 3"
          :loading="busy"
          @click="edit(true)"
          >Опубликовать № {{ (active?.version ?? 0) + 1 }}</ElButton
        >
      </template>
    </ElDialog>
  </div>
</template>
<style scoped>
.grid {
  display: grid;
  gap: 12px;
}
.legal {
  margin-top: 1rem;
  overflow-wrap: anywhere;
  min-width: 0;
}
.actions,
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.actions {
  justify-content: space-between;
  color: var(--muted);
  font-size: 13px;
}
.row > * {
  margin-left: 0;
}
.card {
  margin-top: 15px;
  padding: clamp(14px, 2vw, 24px);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 16px;
}
h2 {
  font-size: 17px;
  margin: 0 0 8px;
}
.heading,
.card .row,
.card .actions {
  margin-top: 20px;
}
a {
  color: var(--lime);
}
p {
  color: var(--muted);
  line-height: 1.55;
  font-size: 13px;
  margin: 9px 0 14px;
}
.copy {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.7;
  color: #e3e7ed;
  font-size: 14px;
}
.preview {
  max-height: 44vh;
  overflow: auto;
  background: #0d0f15;
  padding: 18px;
  border-radius: 12px;
  margin: 15px 0;
}
summary {
  cursor: pointer;
  font-size: 14px;
}
.entry {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  gap: 12px;
  font-size: 14px;
  align-items: center;
}
.entry p {
  margin: 4px 0 0;
}
.el-select {
  max-width: 29rem;
}
@media (max-width: 680px) {
  .entry {
    grid-template-columns: 1fr;
  }
  .actions {
    align-items: flex-start;
  }
}
</style>

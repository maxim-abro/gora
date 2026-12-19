<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { Check, ChevronLeft, ChevronRight, LoaderCircle, Pencil, Plus, RefreshCw, Search, Split, Trash2, X } from '@lucide/vue'
import { useSession, errorText } from '~/account'
import { percentages, type Action, type AdminQuestion } from '~/components/choices/questions'
import QuestionDialog from '~/components/choices/QuestionDialog.vue'

definePageMeta({ layout: 'admin', scrollToTop: to => !to.query.review })

const { api, progress, syncProgress } = useSession()
const route = useRoute()
const router = useRouter()
const highlight = ref('')

const items = ref<AdminQuestion[]>([])
const pending = ref(false)
const search = ref('')
const page = ref(1)
const limit = 12
const loading = ref(false)
const error = ref('')
const feedback = ref('')
const action = ref<Action>()
const selected = ref<AdminQuestion>()
const published = computed(() => items.value.filter(q => q.status === 'published'))
const queue = computed(() => items.value.filter(q => q.status === 'pending'))
const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return (pending.value ? queue.value : published.value).filter(q =>
    [q.left, q.right, q.author].some(text => text?.toLowerCase().includes(query)))
})
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / limit)))
const visible = computed(() => filtered.value.slice((page.value - 1) * limit, page.value * limit).map(q => ({
  ...q, total: q.leftVotes + q.rightVotes, percent: percentages(q.leftVotes, q.rightVotes),
})))
const dates = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const list = ref<HTMLElement>()
let controller: AbortController | undefined
async function load() {
  controller?.abort()
  const request = controller = new AbortController()
  loading.value = true
  error.value = ''
  try {
    const result = await api<{ items: AdminQuestion[] }>('/admin/choices', undefined, 'GET',
      AbortSignal.any([request.signal, AbortSignal.timeout(15000)]))
    if (request.signal.aborted) return
    items.value = result.items
    const review = route.query.review
    if (typeof review === 'string' && review) {
      const index = queue.value.findIndex(q => q.id === review)
      switchTab(true)
      highlight.value = index >= 0 ? review : ''
      feedback.value = index >= 0 ? '' : 'Этот вопрос уже проверен.'
      page.value = index >= 0 ? Math.floor(index / limit) + 1 : 1
      await router.replace({ path: route.path })
      await nextTick()
      const target = list.value?.parentElement?.querySelector<HTMLElement>('[data-highlight]') ?? list.value
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'center' })
    } else {
      page.value = Math.min(page.value, totalPages.value)
    }
  } catch (e) { if (!request.signal.aborted) error.value = errorText(e) }
  finally { if (request === controller) loading.value = false }
}
watch(() => route.query.review, (review, previous) => {
  if (review || !previous) void load()
}, { immediate: true })
// Refresh the visible queue when another player submits or another admin reviews.
watch(() => progress.value?.notifications
  .map(n => n.kind === 'suggested' ? n.id + n.status : '')
  .filter(Boolean).join(','), (value, previous) => {
  if (value !== undefined && previous !== undefined && !loading.value) void load()
})
onUnmounted(() => controller?.abort())
watch([pending, search], () => { page.value = 1; feedback.value = '' }, { flush: 'sync' })
function switchTab(value: boolean) {
  pending.value = value
  search.value = ''
}
function move(delta: number) {
  page.value += delta
  list.value?.scrollIntoView({ block: 'start' })
}
function open(op: Action, item?: AdminQuestion) {
  selected.value = item
  feedback.value = ''
  action.value = op
}
function saved() {
  const op = action.value
  if (!op) return
  if (op === 'create') { switchTab(false); page.value = 1 }
  if (op === 'edit') search.value = ''
  if (op === 'approve' || op === 'reject') void syncProgress()
  feedback.value = { create:'Вопрос опубликован', edit:'Изменения сохранены', delete:'Вопрос удалён',
    approve:'Предложение одобрено и опубликовано', reject:'Предложение отклонено', suggest:'' }[op]
  void load()
}
</script>

<template>
  <section aria-labelledby="questions-title">
    <div class="catalog-header">
      <h1 id="questions-title" class="page-title"><Split/> Сложные выборы</h1>
      <div class="flex items-center gap-3">
        <button class="icon-btn text-muted" title="Обновить" aria-label="Обновить" :disabled="loading" @click="load">
          <RefreshCw :size="19" :class="{'animate-spin': loading}"/>
        </button>
        <button class="btn primary" @click="open('create')"><Plus :size="19"/>Добавить вопрос</button>
      </div>
    </div>
    <div ref="list" tabindex="-1" class="filters">
      <div class="tabs">
        <button :aria-pressed="!pending" @click="switchTab(false)">В игре <span>{{ published.length }}</span></button>
        <button :aria-pressed="pending" @click="switchTab(true)">Предложения <span :class="{'text-accent':queue.length}">{{ queue.length }}</span></button>
      </div>
      <label class="search"><Search :size="19"/>
        <input v-model="search" type="search" aria-label="Поиск вопросов" placeholder="Текст или автор">
      </label>
    </div>
    <p v-if="feedback" role="status" class="mb-4 flex items-center gap-2 text-sm text-accent"><Check :size="17"/>{{ feedback }}</p>
    <div class="questions" :aria-busy="loading">
      <p v-if="error" class="p-8 text-center text-red-300" role="alert">{{ error }} <button class="underline" @click="load">Повторить</button></p>
      <div v-else-if="!visible.length" class="grid place-items-center gap-4 px-5 py-12 text-center text-muted">
        <LoaderCircle v-if="loading" class="animate-spin text-accent"/>
        <template v-else>
          <p>{{ search ? 'Ничего не найдено' : pending ? 'Нет предложений на проверке' : 'В игре пока нет вопросов' }}</p>
          <button v-if="search" class="btn secondary" @click="search = ''">Сбросить поиск</button>
        </template>
      </div>
      <article v-for="q in visible" v-else :key="q.id" :data-highlight="q.id === highlight || undefined" tabindex="-1">
        <div class="pair">
          <div class="option red">
            <h2>{{ q.left }}</h2>
            <span v-if="!pending">{{ q.leftVotes.toLocaleString('ru-RU') }} <b>{{ q.percent[0] }}%</b></span>
          </div>
          <div class="option blue">
            <h2>{{ q.right }}</h2>
            <span v-if="!pending">{{ q.rightVotes.toLocaleString('ru-RU') }} <b>{{ q.percent[1] }}%</b></span>
          </div>
          <div v-if="!pending" class="distribution" :class="{ voted: q.total }" aria-hidden="true">
            <div :style="{width:q.percent[0] + '%'}"></div>
          </div>
          <p v-else class="mt-1 text-xs text-muted">{{ q.author || 'Пользователь' }} · {{ dates.format(new Date(q.createdAt)) }}</p>
        </div>
        <div v-if="pending" class="controls">
          <button class="review accept" :disabled="loading" @click="open('approve',q)"><Check :size="17"/> Одобрить</button>
          <button class="review reject" :disabled="loading" @click="open('reject',q)"><X :size="17"/> Отклонить</button>
        </div>
        <div v-else class="controls">
          <div class="total">Всего голосов <strong>{{ q.total.toLocaleString('ru-RU') }}</strong></div>
          <button class="icon-btn" title="Изменить" :aria-label="'Изменить вопрос ' + q.left" :disabled="loading" @click="open('edit',q)"><Pencil :size="18"/></button>
          <button class="icon-btn remove" title="Удалить" :aria-label="'Удалить вопрос ' + q.left" :disabled="loading" @click="open('delete',q)"><Trash2 :size="18"/></button>
        </div>
      </article>
      <div v-if="totalPages > 1 && !error" class="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted">
        <span>Найдено {{ filtered.length }}</span>
        <div class="flex items-center gap-2">
          <button class="icon-btn" aria-label="Назад" :disabled="page===1" @click="move(-1)"><ChevronLeft :size="19"/></button>
          {{ page }} / {{ totalPages }}
          <button class="icon-btn" aria-label="Вперёд" :disabled="page===totalPages" @click="move(1)"><ChevronRight :size="19"/></button>
        </div>
      </div>
    </div>
    <QuestionDialog v-if="action" :action="action" :item="selected" @saved="saved" @close="action=undefined"/>
  </section>
</template>

<style scoped>
.filters,.tabs,.tabs button,.search,article,.controls,.review,.option { display:flex; align-items:center; }
.filters { justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.3rem; scroll-margin-top:1rem; }
.tabs,.search,.questions { background:var(--color-panel); border:1px solid var(--color-line); border-radius:.8rem; }
.tabs { padding:.26rem; }
.tabs button { justify-content:center; padding:.64rem 1.1rem; gap:.5rem; border-radius:.6rem; font-weight:650; color:var(--color-muted); font-size:.9rem; }
.tabs button[aria-pressed=true] { background:#29303c; color:white; }
.tabs span { font-size:.8rem; font-variant-numeric:tabular-nums; }
.search { min-height:3.1rem; padding:0 1rem; color:var(--color-muted); gap:.65rem; }
.search input { color:white; width:100%; min-width:0; outline:none; }
.search:focus-within { border-color:var(--color-accent); }
article { padding:1.35rem 1.6rem; gap:clamp(1rem,4vw,4rem); }
article[data-highlight] { box-shadow: inset 3px 0 var(--color-accent); background: #80ed450a; }
article + article { border-top:1px solid var(--color-line); }
.pair { display:grid; gap:.5rem; flex:1; min-width:0; overflow-wrap:anywhere; }
.option { gap:.6rem; font-size:.95rem; }
.option::before { content:''; flex:none; width:.55rem; height:.55rem; border-radius:50%; background:currentColor; }
.option h2 { color:white; line-height:1.5; font-size:inherit; font-weight:580; }
.option span { margin-left:auto; font-size:.85rem; font-variant-numeric:tabular-nums; white-space:nowrap; }
.option b { display:inline-block; min-width:3.25rem; text-align:right; }
.red { color:#ff7588; }
.blue { color:#75bdff; }
.distribution { height:.4rem; border-radius:1rem; margin-top:.25rem; overflow:hidden; background:#2b313c; }
.distribution.voted { background:#54acfa; }
.distribution div { background:#ff6379; height:100%; }
.controls { justify-content:flex-end; gap:.5rem; min-width:15rem; color:var(--color-muted); }
.controls .icon-btn,.review { background:#1c222d; border-radius:.7rem; }
.total { font-size:.8rem; margin-right:1rem; text-align:center; }
.total strong { color:white; font-size:1.25rem; display:block; }
.remove:hover,.reject { color:#ff9b9b; }
.review { padding:.65rem; gap:.35rem; font-size:.83rem; font-weight:650; }
.accept { color:var(--color-accent); }
.review:hover { background:#2d3645; }
button:disabled { opacity:.45; }
@media(max-width:880px) {
  article { padding:1.15rem; flex-direction:column; align-items:stretch; }
  .controls { min-width:0; }
  .total { margin:0 auto 0 0; }
  .total strong { font-size:1rem; display:inline; }
  .review { flex:1; justify-content:center; }
  .filters,.search,.tabs { width:100%; }
  .tabs button { flex:auto; }
}
@media(max-width:540px) {
  .tabs button { padding:.62rem .4rem; font-size:.81rem; }
  .option { font-size:.86rem; gap:.45rem; }
  .option b { min-width:2.65rem; }
  .option span,.review { font-size:.77rem; }
  .review { padding:.65rem .25rem; }
  .filters { gap:.7rem; }
}
</style>

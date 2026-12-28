<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElAlert, ElButton, ElDialog, ElInput, ElMessage, ElPagination } from 'element-plus'
import { Check, Pencil, Plus, RefreshCw, Search, Trash2, X } from '@lucide/vue'
import type { AdminQuestion } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { percentages } from '@gora/web/choices'
import { api, loadingQuestions, pending, questionError, questions, refreshQuestions } from './session'
import { questionRequest, type QuestionAction } from './model'
import ChoiceGenerator from './ChoiceGenerator.vue'
import { useEnqueue, useGenerationLink } from './aiJobs'
import { generationError } from './generation'

const route = useRoute()
const router = useRouter()
const review = computed(() => route.name === 'review')
const search = ref('')
const page = ref(1)
const limit = 12
const selection = shallowRef<AdminQuestion>()
const action = ref<QuestionAction>()
const highlight = ref('')
const left = ref('')
const right = ref('')
const busy = ref(false)
const aiDraft = ref<string>()
const topic = ref('random')
const { sending: generating, enqueue } = useEnqueue()
const issue = ref('')
const list = ref<HTMLElement>()
const published = computed(() => questions.value.filter(q => q.status === 'published'))
const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return (review.value ? pending.value : published.value).filter(q =>
    [q.left, q.right, q.author].some(text => text?.toLowerCase().includes(term)),
  )
})
const visible = computed(() =>
  filtered.value
    .slice((page.value - 1) * limit, page.value * limit)
    .map(q => ({ ...q, total: q.leftVotes + q.rightVotes, percent: percentages(q.leftVotes, q.rightVotes) })),
)
const votes = computed(() => filtered.value.reduce((sum, q) => sum + q.leftVotes + q.rightVotes, 0))
const date = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const copy = {
  create: ['Новый вопрос', 'Оба варианта сразу появятся в игре.', 'Опубликовать', 'Вопрос опубликован'],
  edit: [
    'Изменить вопрос',
    'Голоса сохранятся за своими сторонами. Для другой пары создай новый вопрос.',
    'Сохранить',
    'Вопрос изменён',
  ],
  delete: [
    'Удалить вопрос?',
    'Вопрос исчезнет из игры. Статистика останется в базе.',
    'Удалить',
    'Вопрос удалён',
  ],
  approve: [
    'Одобрить вопрос',
    'Перед публикацией можно исправить формулировки.',
    'Одобрить и опубликовать',
    'Предложение опубликовано',
  ],
  reject: [
    'Отклонить вопрос?',
    'Вопрос не попадёт в игру. Автор получит уведомление.',
    'Отклонить',
    'Предложение отклонено',
  ],
}
const labels = computed(() => copy[action.value ?? 'create'])
const destructive = computed(() => action.value === 'delete' || action.value === 'reject')
const order = computed(
  () => action.value && questionRequest(action.value, selection.value, left.value, right.value),
)

watch(
  search,
  () => {
    page.value = 1
    highlight.value = ''
  },
  { flush: 'sync' },
)
watch(filtered, value => {
  page.value = Math.min(page.value, Math.max(1, Math.ceil(value.length / limit)))
})
watch(
  [() => route.query.review, loadingQuestions],
  async ([id, loading]) => {
    if (!review.value || typeof id !== 'string' || loading || questionError.value) return
    search.value = ''
    const index = pending.value.findIndex(q => q.id === id)
    await router.replace('/review')
    if (index < 0) return void ElMessage.info('Этот вопрос уже проверен.')
    page.value = Math.floor(index / limit) + 1
    highlight.value = id
    await nextTick()
    const target = list.value?.querySelector<HTMLElement>('.highlight')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'center' })
  },
  { immediate: true },
)

function open(op: QuestionAction, item?: AdminQuestion) {
  if (busy.value || generating.value) return
  aiDraft.value = undefined
  selection.value = item
  left.value = item?.left ?? ''
  right.value = item?.right ?? ''
  issue.value = ''
  action.value = op
}

const opening = useGenerationLink(
  'choice',
  () => !!action.value,
  async (job, signal) => {
    if (job.kind !== 'choice' || !job.result || review.value || action.value) throw new Error()
    if (job.entityId) {
      await refreshQuestions()
      if (signal.aborted) return
      const saved = published.value.find(q => q.id === job.entityId)
      if (!saved) return void ElMessage.info('Вопрос больше недоступен.')
      open('edit', saved)
      return
    }
    open('create')
    aiDraft.value = job.id
    left.value = job.result.left
    right.value = job.result.right
    topic.value = job.input.topic ?? 'random'
  },
)

function close() {
  if (!busy.value) action.value = undefined
}

async function generate(count: number) {
  if (review.value || busy.value || generating.value || (action.value && !aiDraft.value)) return
  try {
    const input = topic.value === 'random' ? {} : { topic: topic.value }
    await enqueue({ kind: 'choice', input: count === 1 ? input : { ...input, count } })
  } catch (e) {
    ElMessage.error(generationError(e))
  }
}

async function submit() {
  const op = action.value,
    request = order.value
  if (!op || busy.value || generating.value || !request) return
  busy.value = true
  issue.value = ''
  try {
    await api(
      request.path,
      op === 'create' && aiDraft.value ? { ...request.body, generationId: aiDraft.value } : request.body,
      request.method,
    )
    action.value = undefined
    if (op === 'create' || op === 'edit') search.value = ''
    if (op === 'create') page.value = 1
    ElMessage.success(copy[op][3])
    await refreshQuestions()
  } catch (e) {
    issue.value = aiDraft.value ? generationError(e) : errorText(e)
    if (e instanceof ApiError && e.code === 'QUESTION_CHANGED') void refreshQuestions()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <div class="titlebar" :class="{ 'question-actions': !review }">
      <h1>
        {{ review ? 'Модерация' : 'Вопросы' }} <span class="count">{{ filtered.length }}</span>
      </h1>
      <ElButton :loading="loadingQuestions" aria-label="Обновить" title="Обновить" @click="refreshQuestions">
        <RefreshCw v-if="!loadingQuestions" :size="17" />
      </ElButton>
      <ChoiceGenerator
        v-if="!review"
        v-model="topic"
        title="Придумать сложный выбор с GigaChat"
        :loading="generating"
        :disabled="!!action || busy || opening"
        @generate="generate"
      />
      <ElButton
        v-if="!review"
        type="primary"
        :disabled="opening"
        aria-label="Добавить вопрос"
        @click="open('create')"
        ><Plus :size="18" /><span class="wide">Добавить вопрос</span></ElButton
      >
    </div>
    <div ref="list" class="panel">
      <div class="tools questions-tools">
        <ElInput
          v-model="search"
          clearable
          placeholder="Текст вопроса или автор"
          aria-label="Текст вопроса или автор"
        >
          <template #prefix><Search :size="17" /></template>
        </ElInput>
        <span>{{ review ? 'Предложения игроков' : 'Всего голосов · ' + votes.toLocaleString('ru-RU') }}</span>
      </div>
      <ElAlert v-if="questionError" :title="questionError" type="error" :closable="false"
        ><ElButton @click="refreshQuestions">Повторить</ElButton></ElAlert
      >
      <p v-else-if="!visible.length" class="empty">
        {{
          loadingQuestions
            ? 'Загружаем…'
            : search
              ? 'Ничего не найдено'
              : review
                ? 'Все предложения проверены'
                : 'Вопросов пока нет'
        }}
      </p>
      <article
        v-for="q in visible"
        v-else
        :key="q.id"
        :class="{ highlight: q.id === highlight }"
        tabindex="-1"
      >
        <div class="pair">
          <div v-for="(answer, i) in [q.left, q.right]" :key="i" class="answer">
            <i></i><span>{{ answer }}</span>
            <template v-if="!review"
              ><small>{{ (i ? q.rightVotes : q.leftVotes).toLocaleString('ru-RU') }}</small
              ><b>{{ q.percent[i] }}%</b></template
            >
          </div>
          <div v-if="!review" class="bar" :class="{ voted: q.total }">
            <div :style="{ width: q.percent[0] + '%' }"></div>
          </div>
          <small v-else>{{ q.author || 'Игрок' }} · {{ date.format(new Date(q.createdAt)) }}</small>
        </div>
        <div v-if="review" class="actions">
          <ElButton type="success" plain @click="open('approve', q)"><Check :size="16" />Одобрить</ElButton>
          <ElButton type="danger" plain @click="open('reject', q)"><X :size="16" />Отклонить</ElButton>
        </div>
        <div v-else class="actions">
          <div class="total">
            Голосов <strong>{{ q.total.toLocaleString('ru-RU') }}</strong>
          </div>
          <ElButton :aria-label="'Изменить вопрос ' + q.left" title="Изменить" @click="open('edit', q)"
            ><Pencil :size="16"
          /></ElButton>
          <ElButton :aria-label="'Удалить вопрос ' + q.left" title="Удалить" @click="open('delete', q)"
            ><Trash2 :size="16"
          /></ElButton>
        </div>
      </article>
      <footer v-if="filtered.length > limit">
        <span>Найдено {{ filtered.length }}</span>
        <ElPagination
          v-model:current-page="page"
          :page-size="limit"
          :total="filtered.length"
          :pager-count="5"
          layout="prev, pager, next"
          @current-change="list?.scrollIntoView()"
        />
      </footer>
    </div>
    <ElDialog
      :model-value="!!action"
      :title="labels[0]"
      width="min(94vw, 510px)"
      align-center
      :show-close="!busy"
      :close-on-press-escape="!busy"
      :close-on-click-modal="false"
      @update:model-value="close"
    >
      <div v-if="aiDraft" class="ai-tools">
        <ChoiceGenerator
          v-model="topic"
          :label="left || right ? 'Другая пара' : 'Повторить'"
          :loading="!!generating"
          :disabled="busy"
          title="Добавить новую пару в очередь"
          @generate="generate"
        />
        <span class="muted" role="status"
          >Новые вопросы появятся в ИИ-запросах. Текущий текст останется в форме.</span
        >
      </div>
      <p v-else class="muted">{{ labels[1] }}</p>
      <div v-if="destructive" class="summary">
        <strong>{{ left }}</strong> или <strong>{{ right }}</strong>
      </div>
      <template v-else>
        <label
          >Левый вариант<ElInput
            v-model="left"
            :disabled="busy || !!generating"
            type="textarea"
            :rows="3"
            maxlength="120"
            show-word-limit
        /></label>
        <label
          >Правый вариант<ElInput
            v-model="right"
            :disabled="busy || !!generating"
            type="textarea"
            :rows="3"
            maxlength="120"
            show-word-limit
        /></label>
        <p v-if="left.trim() && right.trim() && !order" class="invalid">Варианты должны отличаться.</p>
      </template>
      <ElAlert v-if="issue" :title="issue" type="error" :closable="false" />
      <template #footer
        ><div class="actions dialog-actions">
          <ElButton :disabled="busy" @click="close">Отмена</ElButton>
          <ElButton
            :type="destructive ? 'danger' : 'primary'"
            :loading="busy"
            :disabled="!order || !!generating"
            @click="submit"
            >{{ labels[2] }}</ElButton
          >
        </div></template
      >
    </ElDialog>
  </section>
</template>

<style scoped>
.dialog-actions {
  width: 100%;
}
:deep(.el-dialog__footer) {
  padding: 21px 0 0;
}
.ai-tools {
  container-type: inline-size;
  display: grid;
  gap: 8px;
}
.ai-tools .muted {
  font-size: 13px;
  line-height: 1.5;
}
.question-actions {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  gap: 8px;
  container-type: inline-size;
}
@container (max-width: 880px) {
  .question-actions .wide {
    display: none;
  }
}
@media (max-width: 1090px) {
  .question-actions {
    grid-template-columns: 1fr auto auto;
    row-gap: 14px;
  }
  .question-actions .generator {
    grid-area: 2 / 1 / 3 / -1;
  }
}
</style>

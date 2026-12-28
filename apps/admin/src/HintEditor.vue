<script setup lang="ts">
import { nextTick, watch, ref, shallowRef, useId } from 'vue'
import { ApiError } from '@gora/web/client'
import { ElInput } from 'element-plus'
import { ArrowUpLeft, ChevronDown, Undo2 } from '@lucide/vue'
import type { InterfaceHints, GenerationDetail, InterfaceRound } from '@gora/shared'
import GenerateButton from './GenerateButton.vue'
import { generationError } from './generation'
import { aiRevision } from './session'
import { useEnqueue, getJob, markJobsRead } from './aiJobs'

const { gameId, disabled, round, draft } = defineProps<{
  gameId?: number
  disabled: boolean
  round?: InterfaceRound
  draft?: Extract<GenerationDetail, { kind: 'interfaceHints' }>
}>()
const generationId = defineModel<string>('generationId')
const hint = defineModel<string>({ required: true })
const levels = { easy: 'Лёгкая', medium: 'Средняя', hard: 'Сложная' }
const inputId = useId()
const input = ref<InstanceType<typeof ElInput>>()
const panel = ref<HTMLElement>()
const options = shallowRef<Partial<InterfaceHints> | undefined>(draft?.result?.hints)
const sourceId = ref(draft?.id)
const expanded = ref(!!draft)
const previous = ref<{ text: string; id?: string }>()
const { sending: loading, enqueue } = useEnqueue()
const error = ref('')
const pending = ref('')

async function generate() {
  if (disabled || !gameId || loading.value) return
  error.value = ''
  try {
    const input = round ? { gameId, roundId: round.id, revision: round.revision } : { gameId }
    pending.value = (await enqueue({ kind: 'interfaceHints', input })) ?? ''
  } catch (e) {
    error.value = generationError(e)
  }
}

watch([pending, aiRevision], async ([id], _, cleanup) => {
  if (!id) return
  const operation = new AbortController()
  cleanup(() => operation.abort())
  try {
    const job = await getJob(id, AbortSignal.any([operation.signal, AbortSignal.timeout(15000)]))
    if (operation.signal.aborted || job.kind !== 'interfaceHints' || job.input.gameId !== gameId) return
    if (job.status === 'queued' || job.status === 'running') return
    pending.value = ''
    if (job.status === 'failed') {
      error.value = generationError(new ApiError(502, job.errorCode || 'AI_UNAVAILABLE'))
      return
    }
    if (!job.result || job.entityId) return
    options.value = job.result.hints
    sourceId.value = id
    expanded.value = true
    void markJobsRead([id])
    await nextTick()
    panel.value?.scrollIntoView({ block: 'nearest' })
  } catch {
    if (!operation.signal.aborted) error.value = 'Открой ИИ-запросы, чтобы проверить результат.'
  }
})

function typing(text: string) {
  previous.value = undefined
  if (!text.trim()) generationId.value = undefined
}
function apply(text?: string) {
  if (disabled || !text) return
  error.value = ''
  previous.value ??= { text: hint.value, id: generationId.value }
  generationId.value = sourceId.value
  hint.value = text
  expanded.value = false
  nextTick(() => input.value?.focus())
}

function undo() {
  if (previous.value === undefined) return
  hint.value = previous.value.text
  generationId.value = previous.value.id
  previous.value = undefined
  input.value?.focus()
}
</script>

<template>
  <div class="hint-field">
    <div class="hint-header">
      <label :for="inputId">Подсказка<span> до ответа</span></label>
      <GenerateButton
        :disabled="!gameId || disabled"
        :loading="loading"
        :label="options ? 'Ещё варианты' : undefined"
        :title="gameId ? 'Придумать три подсказки с GigaChat' : 'Сначала выбери игру'"
        @click="generate"
      />
    </div>
    <ElInput
      :id="inputId"
      ref="input"
      v-model="hint"
      :disabled="disabled"
      type="textarea"
      :autosize="{ minRows: 2, maxRows: 7 }"
      maxlength="220"
      show-word-limit
      placeholder="Дай зацепку, не называя игру"
      @input="typing"
    />
    <p v-if="error" role="alert" class="invalid">{{ error }}</p>
    <div aria-live="polite">
      <small v-if="pending">Генерация в очереди. Варианты появятся здесь и в ИИ-запросах.</small>
      <small v-if="gameId && !round"
        >При закрытии формы сохранится результат генерации. Несохранённый скриншот нужно будет выбрать
        заново.</small
      >
      <small v-if="!gameId">Выбери игру, чтобы сгенерировать подсказки.</small>
      <small v-else-if="!hint">Если оставить пустым, покажем год выпуска или длину названия.</small>
    </div>
    <div v-if="options" ref="panel" class="suggestions">
      <div class="suggestion-tools">
        <button type="button" class="toggle" :aria-expanded="expanded" @click="expanded = !expanded">
          Варианты GigaChat <ChevronDown :size="15" aria-hidden="true" />
        </button>
        <button v-if="previous !== undefined" type="button" class="undo" :disabled="disabled" @click="undo">
          <Undo2 :size="14" aria-hidden="true" />Отменить замену
        </button>
      </div>
      <div v-show="expanded" class="options">
        <small v-if="Object.keys(options).length < 3" role="status"
          >Показаны только варианты, прошедшие проверку.</small
        >
        <button
          v-for="(text, level) in options"
          :key="level"
          type="button"
          class="option"
          :class="level"
          :disabled="disabled"
          @click="apply(text)"
        >
          <span class="difficulty">{{ levels[level] }}</span>
          <span>{{ text }}</span>
          <ArrowUpLeft :size="17" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hint-header,
.suggestion-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.hint-header {
  margin-bottom: 10px;
}
label {
  font-weight: 630;
}
small {
  display: block;
  margin-top: 6px;
  font-weight: 450;
  line-height: 1.4;
}
.invalid {
  font-size: 13px;
}
.suggestions button:disabled {
  cursor: default;
}
.suggestions {
  margin-top: 6px;
  scroll-margin-block: 12px;
}
.suggestion-tools {
  gap: 2px 12px;
  font-size: 12px;
  font-weight: 620;
}
.toggle,
.undo {
  display: inline-flex;
  align-items: center;
  background: none;
  border: 0;
  padding: 0;
  gap: 4px;
  min-height: 32px;
  color: #c9c4ff;
}
.undo {
  color: var(--muted);
}
.toggle:hover,
.undo:hover {
  color: white;
}
.toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.options {
  display: grid;
  gap: 7px;
  margin-top: 4px;
}
.option {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) 17px;
  gap: 8px;
  padding: 12px;
  text-align: left;
  border: 1px solid #343a50;
  border-radius: 11px;
  background: #191e2a;
  font-size: 13px;
  line-height: 1.5;
  color: #e5e9f4;
  overflow-wrap: anywhere;
}
.option:hover,
.option:focus-visible {
  background: #23273c;
  border-color: #9c92ee;
}
.option svg {
  color: #a7afc6;
}
.difficulty {
  font-weight: 680;
  font-size: 12px;
  color: #88e8cc;
}
.medium .difficulty {
  color: #aabfff;
}
.hard .difficulty {
  color: #e8adff;
}
@media (max-width: 470px) {
  .hint-header label span {
    display: none;
  }
  .option {
    grid-template-columns: minmax(0, 1fr) 17px;
    gap: 4px 8px;
  }
  .difficulty {
    grid-column: 1/-1;
  }
}
</style>

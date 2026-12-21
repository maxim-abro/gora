<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, shallowRef, useId } from 'vue'
import { ElInput } from 'element-plus'
import { ArrowUpLeft, ChevronDown, LoaderCircle, Sparkles, Undo2 } from '@lucide/vue'
import type { InterfaceHints } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'

const { gameId, disabled } = defineProps<{ gameId?: number; disabled: boolean }>()
const hint = defineModel<string>({ required: true })
const levels = { easy: 'Лёгкая', medium: 'Средняя', hard: 'Сложная' }
const inputId = useId()
const input = ref<InstanceType<typeof ElInput>>()
const panel = ref<HTMLElement>()
const options = shallowRef<InterfaceHints>()
const expanded = ref(false)
const previous = ref<string>()
const loading = ref(false)
const error = ref('')
// The parent keys this editor by game. Closing the drawer or switching games discards this request.
const lifetime = new AbortController()
onBeforeUnmount(() => lifetime.abort())

function generationError(e: unknown) {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'UNKNOWN_GAME': return 'Игра скрыта из поиска. Выбери другую или верни её в каталог.'
      case 'AI_NOT_CONFIGURED': return 'Для генерации настрой ключ и модель Cloud.ru на сервере.'
      case 'AI_ACCESS': return 'Нет доступа к модели. Проверь ключ и разрешённые модели в Cloud.ru.'
      case 'AI_BUSY': return 'Подсказки уже создаются. Дождись завершения запроса.'
      case 'AI_LIMIT': return 'Cloud.ru ограничил запросы. Проверь лимиты или попробуй позже.'
      case 'AI_INVALID_RESPONSE': return 'Не получилось собрать три разных подсказки без названия игры. Попробуй ещё раз.'
      case 'AI_UNAVAILABLE': return 'GigaChat временно недоступен. Попробуй позже.'
      case 'AI_TIMEOUT': return 'GigaChat не успел ответить. Попробуй ещё раз.'
    }
    if (e.status === 404) return 'Генерация пока недоступна на сервере.'
  }
  return errorText(e)
}

async function generate() {
  if (disabled || !gameId || loading.value) return
  loading.value = true
  error.value = ''
  try {
    const signal = AbortSignal.any([lifetime.signal, AbortSignal.timeout(28000)])
    const result = await api<InterfaceHints>('/admin/interface/hints', { gameId }, 'POST', signal)
    if (lifetime.signal.aborted) return
    options.value = result
    expanded.value = true
    await nextTick()
    panel.value?.scrollIntoView({ block: 'nearest' })
  } catch (e) {
    if (!lifetime.signal.aborted) error.value = generationError(e)
  } finally { loading.value = false }
}

function apply(text: string) {
  if (disabled) return
  error.value = ''
  previous.value ??= hint.value
  hint.value = text
  expanded.value = false
  nextTick(() => input.value?.focus())
}

function undo() {
  if (previous.value === undefined) return
  hint.value = previous.value
  previous.value = undefined
  input.value?.focus()
}
</script>

<template>
  <div class="hint-field">
    <div class="hint-header">
      <label :for="inputId">Подсказка<span> до ответа</span></label>
      <button type="button" class="magic" :disabled="!gameId || disabled || loading" :aria-busy="loading"
        :title="gameId ? 'Придумать три подсказки с GigaChat' : 'Сначала выбери игру'" @click="generate">
        <LoaderCircle v-if="loading" class="loader" :size="17" aria-hidden="true" />
        <Sparkles v-else class="stars" :size="17" aria-hidden="true" />
        <span>{{ loading ? 'Генерирую…' : options ? 'Ещё варианты' : 'Сгенерировать' }}</span>
      </button>
    </div>
    <ElInput :id="inputId" ref="input" v-model="hint" :disabled="disabled" type="textarea"
      :autosize="{ minRows: 2, maxRows: 7 }" maxlength="220" show-word-limit
      placeholder="Дай зацепку, не называя игру" @input="previous = undefined" />
    <p v-if="error" role="alert" class="invalid">{{ error }}</p>
    <div aria-live="polite">
      <small v-if="loading">GigaChat придумывает три подсказки…</small>
      <small v-else-if="!gameId">Выбери игру, чтобы сгенерировать подсказки.</small>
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
        <button v-for="(label, level) in levels" :key="level" type="button" class="option"
          :class="level" :disabled="disabled" @click="apply(options[level])">
          <span class="difficulty">{{ label }}</span>
          <span>{{ options[level] }}</span>
          <ArrowUpLeft :size="17" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hint-header, .suggestion-tools { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap }
.hint-header { margin-bottom: 10px }
label { font-weight: 630 }
small { display: block; margin-top: 6px; font-weight: 450; line-height: 1.4 }
.invalid { font-size: 13px }
button { display: inline-flex; align-items: center; color: inherit; background: none; border: 0; padding: 0 }
button:disabled { cursor: default }
.magic {
  position: relative; isolation: isolate; overflow: hidden; justify-content: center;
  font-size: 13px; font-weight: 670; line-height: 1.2; color: #fff;
  padding: 0 15px; gap: 8px; min-height: 38px; min-width: 162px; border-radius: 12px;
  border: 1px solid transparent;
  background:
    linear-gradient(110deg, #123f3e, #27336a 35%, #58357b 65%, #23435c 88%, #123f3e) 0% 50% / 200% 100% padding-box,
    linear-gradient(105deg, #9cfaba, #69eaff, #9f92ff, #f8a9ff, #69eaff, #9cfaba) 0% 50% / 220% 100% border-box;
  box-shadow: inset 0 1px 5px #fff2, 0 0 16px #8558f332, -5px 0 16px #56e9d311;
  transition: box-shadow .22s, transform .2s, filter .2s;
  animation: shift 5s ease-in-out infinite alternate;
}
.magic::before {
  content: ''; position: absolute; inset: -60% -30%; z-index: -1;
  background: linear-gradient(110deg, transparent 38%, #fff1 44%, #fff4 50%, #fff1 55%, transparent 62%);
  animation: glint 5.2s ease-in-out infinite;
}
.stars { color: #e5fffa; fill: #b6fff544; filter: drop-shadow(0 0 4px #81fff9aa); transition: transform .3s }
.magic:enabled:hover, .magic:focus-visible {
  filter: brightness(1.2); box-shadow: inset 0 1px 5px #fff2, 2px 3px 22px #8558f35c, -5px 0 20px #56e9d324;
}
.magic:enabled:hover .stars { transform: rotate(12deg) scale(1.12) }
.magic:enabled:active { transform: scale(.97) }
.magic:disabled:not([aria-busy=true]) { opacity: .56; animation: none; box-shadow: none; filter: saturate(.5) }
.magic:disabled:not([aria-busy=true])::before { display: none }
.magic[aria-busy=true] { cursor: progress; animation-duration: 1.5s }
.magic[aria-busy=true]::before { animation-duration: 1.65s }
.loader { animation: spin 1s linear infinite }
@keyframes shift { to { background-position: 100% 50%, 100% 50% } }
@keyframes glint { 0%, 62% { transform: translateX(-65%) } 94%, 100% { transform: translateX(65%) } }
@keyframes spin { to { transform: rotate(1turn) } }

.suggestions { margin-top: 6px; scroll-margin-block: 12px }
.suggestion-tools { gap: 2px 12px; font-size: 12px; font-weight: 620 }
.toggle, .undo { gap: 4px; min-height: 32px; color: #c9c4ff }
.undo { color: var(--muted) }
.toggle:hover, .undo:hover { color: white }
.toggle[aria-expanded=true] svg { transform: rotate(180deg) }
.options { display: grid; gap: 7px; margin-top: 4px }
.option {
  display: grid; grid-template-columns: 76px minmax(0, 1fr) 17px; gap: 8px; padding: 12px; text-align: left;
  border: 1px solid #343a50; border-radius: 11px; background: #191e2a; font-size: 13px;
  line-height: 1.5; color: #e5e9f4; overflow-wrap: anywhere;
}
.option:hover, .option:focus-visible { background: #23273c; border-color: #9c92ee }
.option svg { color: #a7afc6 }
.difficulty { font-weight: 680; font-size: 12px; color: #88e8cc }
.medium .difficulty { color: #aabfff }
.hard .difficulty { color: #e8adff }
@media (max-width: 470px) {
  .hint-header label span { display: none }
  .magic { min-height: 41px; min-width: 152px; padding-inline: 10px }
  .option { grid-template-columns: minmax(0, 1fr) 17px; gap: 4px 8px }
  .difficulty { grid-column: 1/-1 }
}
@media (prefers-reduced-motion: reduce) {
  .magic, .magic::before, .loader, .stars { animation: none; transition: none }
  .magic::before { display: none }
}
</style>

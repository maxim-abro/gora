<script setup lang="ts">
import { ArrowRight, Check, Lightbulb, ChevronDown, RotateCcw, ScanEye, ZoomIn, ZoomOut } from '@lucide/vue'
import type { GameSuggestion, InterfaceQuestion, InterfaceResult } from '@gora/shared'
import GameAutocomplete from '@gora/web/GameAutocomplete.vue'
import { ApiError, errorText, useSession } from '~/account'
import { getBrowserId } from '~/gameBrowser'

const { account, api } = useSession()
const { reward, record, clearReward } = useGameReward()
const launch = useLaunch('interface')
const question = shallowRef<InterfaceQuestion>()
const selected = shallowRef<GameSuggestion>()
const result = shallowRef<InterfaceResult>()
const busy = ref(false)
const zoomed = ref(false)
const error = ref('')
const stale = ref(false)
const frame = ref<HTMLButtonElement>()
const submitButton = ref<HTMLButtonElement>()
const feedback = ref<HTMLElement>()
watch(selected, game => {
  if (game) submitButton.value?.focus()
}, { flush: 'post' })
watch(feedback, element => element?.focus(), { flush: 'post' })
const score = computed(() => result.value ?? question.value)
const outcomes = { correct: 'Верно!', skipped: 'Пропуск', wrong: 'Мимо!' }

async function suggest(text: string, signal: AbortSignal) {
  const data = await api<{ items: GameSuggestion[] }>('/games/search?q=' + encodeURIComponent(text), undefined, 'GET', signal)
  return data.items
}

async function next(restart = false) {
  if (busy.value) return
  const advancing = !!question.value
  busy.value = true
  error.value = ''
  try {
    question.value = await api<InterfaceQuestion>('/interface/next', { browserId: await getBrowserId(), restart })
    if (restart) launch.reset()
    clearReward()
    stale.value = false
    result.value = undefined
    selected.value = undefined
    zoomed.value = false
    await nextTick()
    if (advancing) frame.value?.focus({ preventScroll: true })
    frame.value?.closest('dialog')?.scrollTo(0, 0)
  } catch (e) { error.value = errorText(e) }
  finally { busy.value = false }
}

async function answer(gameId: number | null) {
  if (busy.value || question.value?.state !== 'play' || result.value || stale.value) return
  busy.value = true
  error.value = ''
  zoomed.value = false
  launch.start()
  try {
    result.value = await api<InterfaceResult>('/interface/answer', {
      browserId: await getBrowserId(), attemptId: question.value.attemptId, gameId,
    })
    if (result.value.credited) await record()
  } catch (e) {
    stale.value = e instanceof ApiError && e.code === 'STALE_ROUND'
    error.value = stale.value ? 'Раунд изменился. Загрузи актуальную картинку.'
      : e instanceof ApiError && e.code === 'UNKNOWN_GAME' ? 'Игра скрыта из поиска. Выбери другую.' : errorText(e)
  } finally { busy.value = false }
}
onMounted(() => next())
</script>

<template>
  <div class="space-y-4 p-4 sm:p-6" :aria-busy="busy">
    <template v-if="question?.state === 'play' && !stale">
      <div class="flex items-center justify-between gap-2 text-sm text-muted">
        <span class="flex items-center gap-2"><ScanEye :size="18" class="text-accent" /> {{ result ? 'Разбор' : 'Откуда этот фрагмент?' }}</span>
        <span v-if="score" class="shrink-0">Угадано <b class="text-white">{{ score.correct }}</b></span>
      </div>
      <button ref="frame" class="fragment" :class="{ zoomed }" :aria-pressed="zoomed"
        :aria-label="zoomed ? 'Уменьшить картинку' : 'Увеличить картинку'" @click="zoomed = !zoomed">
        <img :src="question.image" alt="Фрагмент игрового интерфейса" draggable="false">
        <span><ZoomOut v-if="zoomed" :size="18" /><ZoomIn v-else :size="18" /></span>
      </button>
      <section v-if="result" class="space-y-2">
        <h3 ref="feedback" tabindex="-1" class="text-lg font-bold">
          <span :class="result.outcome === 'correct' ? 'text-accent' : 'text-amber-300'">{{ outcomes[result.outcome] }}</span>
          {{ result.correctAnswer.title }} <small v-if="result.correctAnswer.year">({{ result.correctAnswer.year }})</small>
        </h3>
        <p v-if="result.outcome === 'wrong' && selected" class="text-sm text-muted">Твой вариант — {{ selected.title }}</p>
        <p v-if="result.note" class="text-sm leading-relaxed">{{ result.note }}</p>
        <p v-if="result.credit" class="text-xs leading-relaxed text-muted">
          Фрагмент <a :href="result.credit.source" class="underline" target="_blank" rel="noopener noreferrer">скриншота</a>
          · {{ result.credit.author }} ·
          <a :href="result.credit.licenseUrl" class="underline" target="_blank" rel="noopener noreferrer">{{ result.credit.license }}</a>
        </p>
        <GameReward :reward="reward" />
        <button class="btn primary mt-2 w-full" :disabled="busy" @click="next()">Дальше <ArrowRight :size="18" /></button>
      </section>
      <template v-else>
        <details v-if="question.hint" :key="question.attemptId" class="clue">
          <summary><Lightbulb :size="17" />Подсказка<ChevronDown :size="16" /></summary>
          <p>{{ question.hint }}</p>
        </details>
        <fieldset :disabled="busy" class="min-w-0 space-y-3">
          <legend class="mb-2 text-sm font-semibold">Начни вводить название и выбери игру</legend>
          <GameAutocomplete above :search="suggest" @select="selected = $event" @change="selected = undefined" />
          <div class="flex gap-2">
            <button class="btn secondary" @click="answer(null)">Пропустить</button>
            <button ref="submitButton" class="btn primary flex-1" :disabled="!selected" @click="selected && answer(selected.id)">
              <Check :size="18" />Ответить
            </button>
          </div>
        </fieldset>
        <p class="text-xs leading-relaxed text-muted">
          {{ !account ? 'Играешь как гость. Войди до начала игры, чтобы получать XP.'
            : question.replay ? 'Повторный раунд. Ответ повлияет только на счёт этой партии.'
            : 'Первая попытка приносит 10 XP за верный ответ. Пропуск тоже считается попыткой.' }}
        </p>
      </template>
    </template>
    <div v-else-if="question?.state === 'finished'" class="space-y-4 py-5 text-center">
      <h3 ref="feedback" tabindex="-1" aria-describedby="interface-score" class="text-xl font-semibold">Все интерфейсы пройдены!</h3>
      <p id="interface-score" class="text-4xl font-bold text-accent">{{ question.correct }} из {{ question.played }}</p>
      <p class="text-sm text-muted">Можно сыграть ещё раз. За повторные раунды XP не начисляется.</p>
      <button class="btn primary" :disabled="busy" @click="next(true)"><RotateCcw :size="17" />Сыграть ещё</button>
    </div>
    <p v-else-if="question?.state === 'empty'" class="text-muted">Пока нет опубликованных раундов.</p>
    <p v-else-if="busy" class="text-muted" role="status">Загружаем раунд…</p>
    <p v-if="error" class="text-sm text-amber-300" role="alert">{{ error }}</p>
    <button v-if="stale || (!question && !busy) || question?.state === 'empty'" class="btn primary" :disabled="busy" @click="next()">Обновить</button>
  </div>
</template>

<style scoped>
.clue { font-size: .875rem; border: 1px solid #ffcf6e30; border-radius: .75rem; background: #ffcf6e08; }
.clue summary { list-style: none; display: flex; align-items: center; gap: .5rem; cursor: pointer; min-height: 42px; padding: .5rem .85rem; color: #ffda84; font-weight: 600; }
.clue summary::-webkit-details-marker { display: none; }
.clue summary svg:last-child { margin-left: auto; }
.clue[open] summary svg:last-child { transform: rotate(180deg); }
.clue p { padding: 0 .85rem .75rem; overflow-wrap: anywhere; line-height: 1.5; }
.fragment { display: grid; width: 100%; background: #070a10; border: 1px solid var(--color-line); border-radius: .9rem; position: relative; overflow: auto; cursor: zoom-in; }
.fragment img { width: 100%; max-height: min(39dvh, 23rem); object-fit: contain; margin: auto; }
.fragment span { position: absolute; bottom: .45rem; right: .45rem; background: #10131acf; padding: .4rem; border-radius: .5rem; }
.fragment.zoomed { max-height: 53dvh; cursor: zoom-out; }
.fragment.zoomed img { width: max(175%, 700px); max-width: none; max-height: none; }
.fragment.zoomed span { top: .4rem; bottom: auto; left: .4rem; right: auto; }
@media (max-width: 430px) { .btn { padding-inline: .8rem; font-size: .9rem; gap: .3rem; } }
.btn:disabled { opacity: .48; cursor: default; }
</style>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

type Phase = 'ready' | 'waiting' | 'go' | 'early' | 'timeout' | 'result'
type Stats = { best: number | null, results: number[] }

const statsKey = 'roxy-racing.starts.v1'
const limit = 10_000
const phase = ref<Phase>('ready')
const lights = ref(0)
const launch = ref<HTMLButtonElement>()
const stats = ref<Stats>({ best: null, results: [] })
const record = ref(false)
let timer: number
let lightFrame: number
let goTime = 0

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= limit
}

function loadStats() {
  try {
    const saved = JSON.parse(localStorage.getItem(statsKey) ?? 'null')
    if (validTime(saved?.best) && Array.isArray(saved.results)) {
      stats.value = { best: saved.best, results: saved.results.filter(validTime).slice(-5) }
    }
  } catch {
    // The game also works with unavailable storage.
  }
}

const format = (ms?: number | null) => ms ? `${ms} мс` : '—'
const recent = computed(() => stats.value.results.at(-1))
const average = computed(() => {
  const { results } = stats.value
  if (results.length) return Math.round(results.reduce((sum, n) => sum + n, 0) / results.length)
})
const feedback = computed(() => {
  if (record.value) return 'Новый личный рекорд!'
  const gap = (recent.value ?? 0) - (stats.value.best ?? 0)
  return gap ? 'До рекорда не хватило ' + format(gap) : 'Повторил рекорд!'
})
const signal = computed(() => ({
  ready: { title: 'Пять огней', note: 'Нажми, как только погаснут все пять огней.', action: 'Начать' },
  waiting: { title: 'Внимание…', note: 'Жди, пока погаснут огни.', action: 'Ждать…' },
  go: { title: 'Старт!', note: 'Жми сейчас!', action: 'Поехали!' },
  early: { title: 'Фальстарт', note: 'Дождись, пока погаснут все огни.', action: 'Ещё раз' },
  timeout: { title: 'Время вышло', note: 'На старт есть 10 секунд.', action: 'Ещё раз' },
  result: { title: format(recent.value), note: feedback.value, action: 'Ещё раз' },
})[phase.value])

function stop(next: Phase = 'ready') {
  window.clearTimeout(timer)
  cancelAnimationFrame(lightFrame)
  lights.value = 0
  phase.value = next
}

function countdown(count: number) {
  lights.value = count
  if (count < 5) {
    timer = window.setTimeout(() => countdown(count + 1), 760)
    return
  }
  timer = window.setTimeout(() => {
    lightFrame = requestAnimationFrame(() => {
      lights.value = 0
      phase.value = 'go'
      goTime = performance.now()
      timer = window.setTimeout(() => stop('timeout'), limit)
    })
  }, 650 + Math.random() * 2450)
}

function respond(event: Event) {
  if (phase.value === 'waiting') return stop('early')
  if (phase.value !== 'go') {
    phase.value = 'waiting'
    timer = window.setTimeout(() => countdown(1), 450)
    return
  }

  // Measure the press itself even when the main thread handled it a little later.
  const now = performance.now()
  const stamp = Math.abs(now - event.timeStamp) < 1000 ? event.timeStamp : now
  const delta = stamp - goTime
  if (delta < 0) return stop('early')
  if (delta > limit) return stop('timeout')

  const ms = Math.max(1, Math.round(delta))
  loadStats()
  const { best, results } = stats.value
  record.value = best === null || ms < best
  stats.value = {
    best: record.value ? ms : best,
    results: [...results.slice(-4), ms],
  }
  stop('result')
  try {
    localStorage.setItem(statsKey, JSON.stringify(stats.value))
  } catch {
    // Keep the in-memory scores for the current game.
  }
}

function onPress(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  if (event.target !== launch.value && phase.value !== 'waiting' && phase.value !== 'go') return
  event.preventDefault()
  launch.value?.focus({ preventScroll: true })
  respond(event)
}

function onKey(event: KeyboardEvent) {
  if (event.ctrlKey || event.altKey || event.metaKey) return
  if (event.code !== 'Space' && event.key !== 'Enter') return
  event.preventDefault()
  if (!event.repeat) respond(event)
}

function reset() {
  stop()
  loadStats()
}

function onVisibilityChange() {
  if (document.hidden) stop()
  else reset()
}

onMounted(() => {
  loadStats()
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', reset)
})
onUnmounted(() => {
  stop()
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('pagehide', reset)
})
</script>

<template>
  <div class="start-pad" :data-phase="phase" @pointerdown="onPress">
    <div class="starting-lights" aria-hidden="true">
      <i v-for="i in 5" :key="i" :class="{ on: i <= lights }"></i>
    </div>
    <div class="reaction-message" role="status" aria-atomic="true">
      <h3>{{ signal.title }}</h3>
      <p id="race-note">{{ signal.note }}</p>
    </div>
    <button
      ref="launch" autofocus aria-describedby="race-note"
      @keydown="onKey" @click="$event.detail === 0 && respond($event)"
    >{{ signal.action }}</button>
    <div class="race-input-tip">Кнопка или пробел</div>
  </div>
  <div class="race-stats">
    <div><span>Последний старт</span><b>{{ format(recent) }}</b></div>
    <div><span>Личный рекорд</span><b>{{ format(stats.best) }}</b></div>
    <div><span>Среднее за 5</span><b>{{ format(average) }}</b></div>
  </div>
</template>

<style scoped>
.start-pad {
  position: relative;
  text-align: center;
  padding: clamp(1.65rem, 4.7vh, 3rem) clamp(1rem, 4vw, 2rem) 1.4rem;
  isolation: isolate;
  background: radial-gradient(ellipse at 50% 20%, #123b4352, transparent 68%), #080f18;
  user-select: none;
  -webkit-user-select: none;
}
.start-pad::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: repeating-linear-gradient(-60deg, transparent 0 24px, #8cb8c909 24px 25px);
  mask-image: linear-gradient(#000, transparent);
}
.start-pad:is([data-phase="waiting"], [data-phase="go"]) {
  cursor: pointer;
  touch-action: manipulation;
}
.starting-lights {
  position: relative;
  width: min(84%, 437px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 2%;
}
.starting-lights::before {
  content: '';
  position: absolute;
  top: 42%;
  height: 13%;
  inset-inline: -7%;
  background: linear-gradient(#455560, #22303b 40%, #111b24);
  z-index: -1;
}
.starting-lights i {
  padding: 10%;
  display: grid;
  gap: 6%;
  border-radius: 1rem;
  background: linear-gradient(150deg, #32424e, #131d26 38%, #101820);
  box-shadow: inset 0 1px 1px #73839199, 0 6px 12px #0205086b;
}
.starting-lights i::before,
.starting-lights i::after {
  content: '';
  display: block;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(ellipse at 40% 32%, #25313d, #10151a 80%);
  box-shadow: 0 -1px 1px 3px #03060a, 0 2px 0 3px #374450;
}
.starting-lights .on::before,
.starting-lights .on::after {
  background: radial-gradient(#fff5 16%, transparent 26%) 0 0 / 4px 4px,
    radial-gradient(#ff614d, #ff1e24 58%, #ab0915);
  box-shadow: 0 0 0 3px #350d11, 0 0 24px #ff22299c, 0 0 62px #ff243652;
}
.reaction-message { margin: 1.8rem auto 1.25rem; }
h3 { font-size: clamp(2rem, 4.4vw, 2.85rem); letter-spacing: -.05em; line-height: 1.1; }
#race-note { color: #b7c7d6; line-height: 1.45; margin: .65rem auto 0; }
button {
  min-height: 3.5rem;
  padding: .8rem 2rem;
  width: min(100%, 360px);
  border-radius: .75rem;
  color: #031611;
  font-size: 1.15rem;
  line-height: 1.2;
  font-weight: 700;
  background: var(--mint);
  letter-spacing: -.03em;
}
button:hover { background: #85ffd9; }
button:focus-visible { outline-color: var(--mint); }
[data-phase="waiting"] button { background: #273845; color: #e3edf8; }
[data-phase="go"] button { box-shadow: 0 0 38px #1cffbf66; }
:is([data-phase="early"], [data-phase="timeout"]) h3 { color: #ff8583; }
:is([data-phase="result"], [data-phase="go"]) h3 { color: var(--mint); }
.race-input-tip { margin-top: .72rem; color: #90a3b6; font-size: .86rem; }
.race-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid #a9c9de29;
  padding: 1.15rem 0;
}
.race-stats div { display: flex; flex-direction: column; align-items: center; gap: .33rem; }
.race-stats div + div { border-left: 1px solid #a9c9de29; }
.race-stats span { color: #9eafbf; font-size: .92rem; text-align: center; }
.race-stats b { font: 400 1.5rem/1.35 var(--font-mono); letter-spacing: -.035em; }
@media (max-width: 600px) {
  .starting-lights { width: min(95%, 345px); gap: 2.6%; }
  .starting-lights i { border-radius: .7rem; padding: 12%; }
  #race-note { font-size: .92rem; min-height: 2.9em; max-width: 18rem; text-wrap: balance; }
  .race-stats span { font-size: .8rem; line-height: 1.2; text-wrap: balance; }
  .race-stats b { font-size: 1.05rem; }
  .race-stats div { justify-content: space-between; padding-inline: .35rem; }
}
@media (max-height: 540px) {
  .starting-lights { width: min(56svh, 290px); }
  .start-pad, .race-stats { padding-block: .7rem; }
  h3 { font-size: 1.85rem; }
  .reaction-message { margin: .85rem auto; }
  .race-input-tip { display: none; }
}
</style>

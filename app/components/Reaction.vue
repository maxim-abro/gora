<script setup lang="ts">
import { Flag, RefreshCw, Trophy } from '@lucide/vue'
import { useReaction, formatTime as format } from '~/composables/useReaction'

const { phase, lights, board, loading, saving, unavailable, best, recent, average,
  record, practice, warning, refresh, respond } = useReaction()
const launch = ref<HTMLButtonElement>()
const racing = computed(() => phase.value === 'waiting' || phase.value === 'go')
const pilotName = (pilot: string) => 'Пилот ' + pilot.padStart(3, '0')
const feedback = computed(() => {
  if (saving.value) return 'Сохраняем результат…'
  if (warning.value) return warning.value
  if (record.value) return 'Новый личный рекорд!'
  const gap = (recent.value ?? 0) - (best.value ?? 0)
  return gap ? 'До рекорда не хватило ' + format(gap) : 'Повторил рекорд!'
})
const signal = computed(() => ({
  ready: { title: 'Пять огней', note: 'Нажми, как только погаснут все пять огней.', action: 'Начать' },
  waiting: { title: 'Внимание…', note: practice.value ? 'Тренировка без рейтинга' : 'Жди, пока погаснут огни.', action: 'Ждать…' },
  go: { title: 'Старт!', note: 'Жми сейчас!', action: 'Поехали!' },
  early: { title: 'Фальстарт', note: 'Дождись, пока погаснут все огни.', action: 'Ещё раз' },
  timeout: { title: 'Время вышло', note: 'На старт есть 10 секунд.', action: 'Ещё раз' },
  result: { title: format(recent.value), note: feedback.value, action: 'Ещё раз' },
})[phase.value])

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
</script>

<template>
  <div class="race-body">
    <div class="race-main">
      <div class="start-pad" :data-phase="phase" @pointerdown="onPress">
        <div class="starting-lights" aria-hidden="true">
          <i v-for="i in 5" :key="i" :class="{ on: i <= lights }"></i>
        </div>
        <div class="reaction-message" role="status" aria-atomic="true">
          <h3>{{ signal.title }}</h3>
          <p id="race-note">{{ signal.note }}</p>
        </div>
        <button
          ref="launch" autofocus :aria-disabled="saving" aria-describedby="race-note"
          @keydown="onKey" @click="$event.detail === 0 && respond($event)"
        >{{ signal.action }}</button>
        <div class="race-input-tip">Кнопка или пробел</div>
      </div>
      <div class="race-stats">
        <div><span>Последний старт</span><b>{{ format(recent) }}</b></div>
        <div><span>{{ board?.me || !best ? 'Личный рекорд' : 'На устройстве' }}</span><b>{{ format(best) }}</b></div>
        <div><span>Среднее за 5</span><b>{{ format(average) }}</b></div>
      </div>
    </div>
    <aside class="board" aria-labelledby="leaders-title">
      <div class="board-head">
        <Trophy :size="20" aria-hidden="true" />
        <h3 id="leaders-title">Топ-10</h3>
        <button type="button" class="icon-btn" :disabled="loading || saving || racing"
          title="Обновить рейтинг" aria-label="Обновить рейтинг" @click="refresh">
          <RefreshCw :size="17" :class="{ 'animate-spin': loading }"/>
        </button>
      </div>
      <p class="board-note">Лучшее время каждого пилота</p>
      <div v-if="board?.me" class="my-place" role="status">
        <span>Твоё место</span>
        <strong>{{ board.me.rank }} <small>из {{ board.players }}</small></strong>
      </div>
      <p v-if="unavailable" class="board-error" role="status">Рейтинг недоступен. Попробуй обновить позже.</p>
      <ol v-if="board?.top.length" class="leader-list">
        <li v-for="entry in board.top" :key="entry.pilot" :class="{ mine: entry.pilot === board.me?.pilot }">
          <span class="position" :data-rank="entry.rank">{{ entry.rank }}</span>
          <span class="pilot-name">
            <span class="truncate" :title="entry.nickname || undefined">{{ entry.nickname || pilotName(entry.pilot) }}</span>
            <small v-if="entry.pilot === board.me?.pilot">ты</small>
          </span>
          <b>{{ format(entry.ms) }}</b>
        </li>
      </ol>
      <div v-else-if="!unavailable" class="no-scores">
        <Flag :size="32" aria-hidden="true"/>
        <p v-if="loading">Загружаем результаты…</p>
        <template v-else>
          <strong>Пока нет результатов</strong>
          <p>Дождись, пока погаснут огни, и займи первое место.</p>
        </template>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.race-body { display:grid; grid-template-columns: minmax(0, 1fr) 19rem; }
.race-main { min-width:0; display:flex; flex-direction:column; }
.start-pad {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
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
.reaction-message h3 { font-size: clamp(2rem, 4.4vw, 2.85rem); letter-spacing: -.05em; line-height: 1.1; }
#race-note { color: #b7c7d6; line-height: 1.45; margin: .65rem auto 0; }
.start-pad button {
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
.start-pad button:hover { background: #85ffd9; }
.start-pad button:focus-visible { outline-color: var(--mint); }
[data-phase="waiting"] button { background: #273845; color: #e3edf8; }
[data-phase="go"] button { box-shadow: 0 0 38px #1cffbf66; }
:is([data-phase="early"], [data-phase="timeout"]) .reaction-message h3 { color: #ff8583; }
:is([data-phase="result"], [data-phase="go"]) .reaction-message h3 { color: var(--mint); }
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
  .reaction-message h3 { font-size: 1.85rem; }
  .reaction-message { margin: .85rem auto; }
  .race-input-tip { display: none; }
}
.board {
  display:flex; flex-direction:column;
  border-left:1px solid #a9c9de29;
  padding:1.25rem 1.15rem 1rem;
  background:#0e1926;
}
.board-head { display:flex; align-items:center; gap:.6rem; color:var(--mint); }
.board-head h3 { color:#f6f9fc; font-size:1.25rem; font-weight:750; letter-spacing:-.04em; }
.board-head .icon-btn { margin-left:auto; margin-right:-.45rem; width:2rem; height:2rem; color:#a9bed0; }
.board-head .icon-btn:hover { color:var(--mint); }
.board-head button:disabled { opacity:.55; cursor:default; }
.board-note, .board-error, .no-scores p { font-size:.82rem; color:#a5b8cb; line-height:1.5; }
.board-note { margin:.25rem 0 1rem; }
.board-error { color:#ffaaa6; margin-bottom:.5rem; }
.my-place {
  display:flex; justify-content:space-between; align-items:center;
  padding:.7rem .8rem; margin-bottom:.65rem;
  background:#53efbe10; border:1px solid #53efbe40; border-radius:.7rem;
  font-size:.86rem; font-weight:600; color:var(--mint);
}
.my-place strong { font:700 1.15rem var(--font-mono); }
.my-place small { font:500 .8rem var(--font-sans); color:#acccce; }
.leader-list { font-size:.86rem; font-weight:550; }
.leader-list li {
  display:grid; gap:.5rem; align-items:center; grid-template-columns:1.85rem 1fr auto;
  border-bottom:1px solid #a9c9de18; padding:.39rem .1rem;
}
.leader-list li:last-child { border:0; }
.pilot-name { display:flex; min-width:0; align-items:center; gap:.2rem; }
.leader-list .mine { color:var(--mint); }
.leader-list small { font-size:.68rem; font-weight:700; text-transform:uppercase; padding-left:.2rem; }
.leader-list b { font:500 .98rem var(--font-mono); white-space:nowrap; }
.position {
  display:grid; place-items:center; height:1.55rem; width:1.55rem;
  font:600 .86rem var(--font-mono); color:#9bb0c3; border-radius:.4rem;
}
.position[data-rank="1"] { color:#ffda74; background:#ffda7420; }
.position[data-rank="2"] { color:#d7ecff; background:#d7ecff1c; }
.position[data-rank="3"] { color:#ffaf83; background:#ffaf831c; }
.no-scores {
  margin:auto; padding:1.5rem 0 2rem; max-width:14rem;
  display:grid; justify-items:center; gap:.55rem; text-align:center;
}
.no-scores svg { color:var(--mint); margin-bottom:.5rem; }
.no-scores strong { font-size:.97rem; }
@media (max-width: 855px) {
  .race-body { grid-template-columns:minmax(0, 1fr); }
  .board { border-left:0; border-top:1px solid #a9c9de29; padding:1rem 1.3rem; }
  .no-scores { padding:.6rem 0 1rem; max-width:20rem; }
  .no-scores svg { display:none; }
  .board-note { margin-bottom:.7rem; }
  .race-stats { padding-block:1rem; }
}
</style>

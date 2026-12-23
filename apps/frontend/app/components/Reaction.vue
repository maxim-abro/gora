<script setup lang="ts">
import { useSession } from '~/account'
import { useReaction, formatTime as format } from '~/composables/useReaction'

const { reward, phase, lights, board, byAverage, loading, saving, unavailable, best, recent, average,
  record, practice, warning, refresh, respond } = useReaction()
const { progress } = useSession()
const racer = computed(() => progress.value?.achievements.find(item => item.id === 'racer'))
const missed = computed(() => phase.value === 'early' || phase.value === 'timeout')
const launch = ref<HTMLButtonElement>()
const racing = computed(() => phase.value === 'waiting' || phase.value === 'go')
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
  early: { title: 'Фальстарт', note: 'Старт не засчитан. Дождись, пока погаснут все огни.', action: 'Ещё раз' },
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
        <GameReward v-if="phase === 'result' && reward" class="mt-3 justify-center" :reward="reward" />
        <div v-else-if="missed && racer && !racer.unlocked" class="race-input-tip">
          {{ racer.title }} · {{ racer.value }} из {{ racer.target }}
        </div>
        <div v-else class="race-input-tip">Кнопка или пробел</div>
      </div>
      <div class="race-stats">
        <div><span>Последняя попытка</span><b>{{ missed ? '—' : format(recent) }}</b></div>
        <div><span>{{ board?.me || !best ? 'Личный рекорд' : 'На устройстве' }}</span><b>{{ format(best) }}</b></div>
        <div><span>Среднее за 5</span><b>{{ format(average) }}</b></div>
      </div>
    </div>
    <GameLeaderboard v-model:by-average="byAverage" personal :board="board" :loading="loading"
      :busy="saving || racing" :unavailable="unavailable" @refresh="refresh" />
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
@media (max-width: 855px) {
  .race-body { grid-template-columns:minmax(0, 1fr); }
  .race-stats { padding-block:1rem; }
}
</style>

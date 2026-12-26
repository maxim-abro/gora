<script setup lang="ts">
import { ArrowDownLeft, ArrowLeft, ArrowRight, FlagTriangleRight, Mountain, Pause, Play,
  RotateCcw, Trophy, Volume2, VolumeX, Wind, X, Maximize, Minimize } from '@lucide/vue'
import { useSession } from '~/account'
import { useAscent } from './useAscent'

defineEmits<{ close: [] }>()
const { toastHost } = useSession()
const dialog = ref<HTMLDialogElement>()
const expanded = ref(false)
const play = ref<HTMLButtonElement>()
const { field, level, attempts, best, paused, ready, failed, muted, aiming, angle,
  power, notice, wind, target, tutorial, reward, day, down, move, up, key, cancel,
  pause, resume, restart } = useAscent()
const date = computed(() => new Date(day.value * 86400000).toLocaleDateString('ru-RU',
  { day: 'numeric', month: 'long', timeZone: 'UTC' }))

function escape() {
  if (aiming.value) cancel()
  else if (paused.value) resume()
  else if (ready.value) pause()
  else dialog.value?.close()
}
watch(paused, value => { if (value) nextTick(() => play.value?.focus()) })
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="ascent" :class="{ expanded }" aria-labelledby="ascent-title"
    @close="$emit('close')" @cancel.prevent="escape">
    <div class="game-shell">
      <header>
        <Mountain class="logo" :size="24" />
        <h2 id="ascent-title">Восхождение</h2>
        <span class="date">Маршрут дня · {{ date }}</span>
        <div class="actions">
          <button :aria-label="muted ? 'Включить звук' : 'Выключить звук'" @click="muted = !muted">
            <VolumeX v-if="muted" /><Volume2 v-else />
          </button>
          <button class="expand" :aria-label="expanded ? 'Свернуть' : 'На весь экран'" @click="expanded = !expanded">
            <Minimize v-if="expanded" /><Maximize v-else />
          </button>
          <button :disabled="!ready" :aria-label="paused ? 'Продолжить игру' : 'Пауза и правила'"
            @click="paused ? resume() : pause()">
            <Play v-if="paused" /><Pause v-else />
          </button>
          <button aria-label="Закрыть" @click="dialog?.close()"><X /></button>
        </div>
      </header>
      <div class="scene">
        <div ref="field" class="field" :inert="paused" tabindex="0" role="application" aria-label="Восхождение"
          aria-describedby="ascent-help" @pointerdown="down" @pointermove="move" @pointerup="up"
          @pointercancel="cancel" @lostpointercapture="cancel" @contextmenu.prevent @keydown="key" />
        <p id="ascent-help" class="sr-only">Потяни вниз и в сторону, отпусти для прыжка.
          Стрелки влево и вправо меняют направление, вверх и вниз — силу. Пробел — прыжок. Escape — пауза.</p>
        <div class="hud" v-if="ready" aria-live="polite">
          <div class="height"><Mountain :size="22" />{{ level * 10 }}<small>м</small></div>
          <div class="best"><Trophy :size="18" /><span>Рекорд</span>{{ best * 10 }} м</div>
        </div>
        <div class="wind" v-if="wind && reward?.state !== 'failed'">
          <Wind :size="18" />Ветер
          <ArrowRight v-if="wind > 0" :size="18" /><ArrowLeft v-else :size="18" />
        </div>
        <div v-if="!ready" class="overlay">
          <p v-if="failed" role="alert">Не удалось загрузить игру. Попробуй обновить страницу.</p>
          <p v-else role="status">Готовим маршрут…</p>
        </div>
        <div v-else-if="paused" class="overlay">
          <section class="pause-card">
            <h3>Пауза</h3>
            <p>Маршрут дня · {{ date }} · Прыжков {{ attempts }}</p>
            <p>Потяни вниз в любой точке поля и отпусти. Прыжок будет направлен в обратную сторону. Чем дальше тянешь, тем сильнее прыжок.</p>
            <p class="keys">← → Угол &nbsp; ↑ ↓ Сила &nbsp; Пробел — прыжок</p>
            <p>Лагерь каждые 100 м остановит падение. За первые 100 м на маршруте дня — 25 XP, за достижение «Выше облаков» ещё 20 XP. Награды доступны после входа.</p>
            <GameReward v-if="reward" :reward="reward" />
            <button ref="play" class="btn primary" @click="resume"><Play :size="18" />Продолжить</button>
            <button class="btn secondary" @click="restart"><RotateCcw :size="18" />Начать заново</button>
          </section>
        </div>
        <template v-else>
          <div class="hints">
            <div v-if="aiming" class="power">
              <span>{{ angle < 0 ? '←' : angle > 0 ? '→' : '↑' }} {{ Math.abs(angle) }}°</span>
              <div><i :style="{ width: power + '%' }"></i></div>{{ power }}%
            </div>
            <span v-else-if="notice" role="status">{{ notice }}</span>
            <div v-else-if="tutorial" class="tutorial">
              <template v-if="!attempts"><ArrowDownLeft :size="22" /><span>Потяни <strong>вниз и влево</strong>, отпусти</span></template>
              <span v-else>Повтори дугу и отпусти, когда появится кольцо</span>
            </div>
            <div v-else class="goal"><FlagTriangleRight :size="17" />До лагеря {{ target - level * 10 }} м</div>
          </div>
          <div v-if="reward && ((level === 10 && !aiming) || reward.state === 'failed')" class="reward">
            <GameReward :reward="reward" />
          </div>
        </template>
      </div>
    </div>
    <div ref="toastHost" class="contents"></div>
  </dialog>
</template>

<style scoped>
.ascent {
  margin: auto;
  width: min(96vw, 1050px, 145dvh);
  height: min(94dvh, 830px);
  max-width: none;
  max-height: none;
  border: 1px solid #ffffff35;
  border-radius: 20px;
  background: #101523;
  color: #fff;
  overflow: hidden;
  box-shadow: 0 25px 90px #000b;
}
.ascent::backdrop { background: #030710df; backdrop-filter: blur(9px); }
.ascent.expanded { width: 100vw; height: 100dvh; border: 0; border-radius: 0; }
.game-shell { display: flex; height: 100%; flex-direction: column; }
header, .actions, .hud, .hud > div, .hints, .hints > div, .wind { display: flex; align-items: center; }
header { padding: .55rem .85rem .55rem 1.3rem; gap: .7rem; background: #101420; }
h2 { font-size: 1.21rem; font-weight: 780; letter-spacing: -.035em; }
.logo, .goal svg, .height svg { color: var(--color-accent); }
.date { margin-left: .5rem; border-left: 1px solid #ffffff29; padding-left: 1.1rem; font-size: .82rem; color: #bbc3d7; }
.actions { margin-left: auto; gap: 2px; }
.actions button { display: grid; width: 41px; height: 41px; place-items: center; border-radius: 12px; color: #d7dded; }
.actions button:hover { color: #fff; background: #ffffff19; }
.actions svg { width: 20px; }
.scene { flex: 1; position: relative; min-height: 0; overflow: hidden; background: #1b2949 url('/art/ascent.webp') center / cover; }
.field, .overlay { position: absolute; inset: 0; }
.field { cursor: grab; touch-action: none; user-select: none; -webkit-touch-callout: none; overflow: hidden; }
.field:active { cursor: grabbing; }
.field:focus-visible { outline: none; }
.field:focus-visible + #ascent-help + .hud .height { border-color: var(--color-accent); }
.field :deep(canvas) { display: block; pointer-events: none; }
.hud, .hints, .wind { position: absolute; pointer-events: none; user-select: none; }
.hud { inset: 1rem 1.2rem auto; justify-content: space-between; }
.hud > div, .hints > *, .wind, .reward {
  background: #0c152ce8; box-shadow: 0 3px 8px #08153426; border: 1px solid #ffffff40; border-radius: .85rem;
  padding: .65rem .95rem; font-size: .89rem; font-weight: 660; gap: .55rem;
}
.hud .height { font-family: var(--font-pixel); font-size: 1rem; line-height: 1.25; }
.height small { font-family: var(--font-sans); font-size: 1rem; margin-left: -.3rem; }
.best span { color: #c3cee4; font-weight: 550; }
.best svg { color: #ffd663; }
.hints { inset: auto .5rem 5%; justify-content: center; text-align: center; }
.hints .tutorial { gap: .22em; padding: .8rem 1.2rem; }
.tutorial svg { margin-right: .4rem; }
.tutorial strong, .tutorial svg { color: #b1ff77; }
.hints .power { gap: .8rem; font-size: .85rem; font-variant-numeric: tabular-nums; }
.power div { width: min(9rem, 29vw); height: 9px; background: #3e4b66; border-radius: 5px; }
.power i { display: block; height: 100%; background: #94fb53; border-radius: inherit; }
.wind, .reward { position: absolute; top: 5rem; left: 50%; transform: translateX(-50%); }
.reward { width: max-content; max-width: 90%; }
.overlay { z-index: 1; background: #081125bc; backdrop-filter: blur(5px); text-align: center; display:flex; padding: 1rem; overflow: auto; }
.overlay > * { margin: auto; }
.pause-card { background: #101727; padding: 1.5rem; display: grid; gap: .85rem; max-width: 25rem; border: 1px solid #ffffff30; border-radius: 20px; }
.pause-card h3 { font-size: 1.55rem; }
.pause-card p { color: #d1d9ec; font-size: .9rem; line-height: 1.6; }
.pause-card .keys { color: #acfa7c; font-size: .8rem; }
@media (max-width: 700px), (max-height: 520px) {
  .ascent { width: 100vw; height: 100dvh; border-radius: 0; border: none; }
  header { gap: .38rem; padding: .3rem .4rem .3rem .8rem; }
  .date, .actions .expand, .best span { display: none; }
  h2 { font-size: 1rem; }
  .actions { gap: 0; }
  .hud { inset: .7rem .75rem auto; }
  .hud > div, .hints > *, .hints .tutorial, .wind { font-size: .78rem; padding: .55rem .7rem; }
  .hud .height { font-size: .8rem; }
  .pause-card { padding: 1rem; }
}
@media (pointer: coarse) { .keys { display: none; } }
@media (max-height: 520px) {
  .hints { bottom: .4rem; }
  .wind { top: .7rem; }
  .reward { top: 3.6rem; }
}
</style>

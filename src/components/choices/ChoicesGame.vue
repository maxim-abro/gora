<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { Check, RotateCcw, X } from '@lucide/vue'
import SiteVersion from '../SiteVersion.vue'
import { questions } from './questions'
import { useChoices } from './useChoices'

defineEmits<{ close: [] }>()
const { current, index, selected, answers, choose, restart } = useChoices()
const dialog = ref<HTMLDialogElement>()
const heading = ref<HTMLHeadingElement>()
const total = questions.length

function onKey(event: KeyboardEvent) {
  if (!current.value || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.repeat && ['1', '2', 'Enter', ' '].includes(event.key)) {
    event.preventDefault()
    return
  }
  if (event.key === '1' || event.key === '2') {
    event.preventDefault()
    choose(Number(event.key) - 1)
  }
}

onMounted(() => dialog.value?.showModal())
watch(index, async () => {
  await nextTick()
  if (dialog.value) dialog.value.scrollTop = 0
  heading.value?.focus({ preventScroll: true })
})
</script>

<template>
  <dialog
    ref="dialog"
    class="choices"
    aria-labelledby="game-title"
    @close="$emit('close')"
    @keydown="onKey"
  >
    <div class="game">
      <header class="game-bar">
        <h2 id="game-title">
          <svg width="26" height="22" viewBox="0 0 13 11" fill="none" aria-hidden="true">
            <path fill="#ff5068" d="M1 0h4v1h1v9H5V9H4V8H3V7H2V6H1V5H0V1h1Z" />
            <path fill="#4caaff" d="M12 0H8v1H7v9h1V9h1V8h1V7h1V6h1V5h1V1h-1Z" />
            <path fill="#fff" opacity=".8" d="M1 2h2v1H2v1H1zm7 0h2v1H9v1H8z"/>
          </svg>
          Сложные выборы
          <span class="age">18+</span>
        </h2>
        <div class="tracker" aria-hidden="true">
          <i v-for="(q, i) in questions" :key="q.id" :class="{
            red: answers[i]?.side === 0, blue: answers[i]?.side === 1, active: index === i && selected === null,
          }" />
        </div>
        <div class="tools">
          <SiteVersion class="hidden lg:inline" />
          <span class="count">{{ String(Math.min(index + 1, total)).padStart(2, '0') }} <span>/ {{ total }}</span></span>
          <button class="icon-btn" aria-label="Закрыть" @click="dialog?.close()"><X :size="23" /></button>
        </div>
      </header>

      <template v-if="current">
        <h3 ref="heading" class="prompt" tabindex="-1" autofocus>
          <span class="sr-only">Вопрос {{ index + 1 }} из {{ total }}. </span>
          <span :key="current.id">{{ current.prompt }}</span>
        </h3>
        <div class="split" :class="{ locked: selected !== null }">
          <button
            v-for="(option, side) in current.options" :key="side"
            class="option"
            :class="{ picked: selected === side }"
            :aria-keyshortcuts="String(side + 1)"
            :aria-disabled="selected !== null"
            @click="choose(side)"
          >
            <span class="portal" aria-hidden="true"></span>
            <span class="answer" :key="option.id">{{ option.text }}</span>
            <kbd aria-hidden="true">{{ side + 1 }}</kbd>
          </button>
          <span class="or" aria-hidden="true">
            <Check v-if="selected !== null" :size="28" :stroke-width="3" />
            <template v-else>или</template>
          </span>
        </div>
      </template>

      <section v-else class="summary">
        <h3 ref="heading" tabindex="-1" autofocus>Твои ответы</h3>
        <p>Они видны только в этой вкладке.</p>
        <div class="actions">
          <button class="btn primary" @click="restart"><RotateCcw :size="19" /> Сыграть ещё раз</button>
          <button class="btn secondary" @click="dialog?.close()">Выйти</button>
        </div>
        <ol>
          <li v-for="({ question, side, text }, i) in answers" :key="question.id">
            <span class="number" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
            <div>
              <p>{{ question.prompt }}</p>
              <strong :class="side === 0 ? 'red' : 'blue'">{{ text }}</strong>
            </div>
          </li>
        </ol>
      </section>
    </div>
  </dialog>
</template>

<style scoped>
.choices {
  --night: #080a12;
  --red: #ff6d7f;
  --blue: #66bcff;
  inset: 0;
  max-width: none;
  max-height: none;
  width: 100%;
  height: 100dvh;
  background: var(--night);
  color: white;
  overscroll-behavior: contain;
}
.game {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(90deg, #180b1770, transparent 48%, #07183b70);
}
.game-bar, .tools, h2, .tracker, .actions {
  display: flex;
  align-items: center;
}
.game-bar {
  position: relative;
  padding: .9rem clamp(1rem, 3.5vw, 4rem);
  justify-content: space-between;
  background: #090b10;
  border-bottom: 1px solid #ffffff17;
}
h2 { gap: .75rem; font-size: 1.16rem; font-weight: 730; letter-spacing: -.025em; }
.age { font-size: .79rem; border: 1px solid #ffffff38; border-radius: .35rem; padding: .15rem .32rem; color: #c1c5d2; }
.tracker { position: absolute; left: 50%; transform: translateX(-50%); width: min(30vw, 27rem); gap: 5px; }
.tracker i { height: .34rem; flex: 1; background: currentColor; color: #2a2d37; border-radius: 2px; }
.tracker i.active { color: white; }
.red, .tracker i.red { color: var(--red); }
.blue, .tracker i.blue { color: var(--blue); }
.tools { gap: 1.45rem; }
.count { font: 600 1rem/1.3 var(--font-mono); }
.count span { color: #999fad; }
.tools button { background: #ffffff0d; border: 1px solid #ffffff1a; }
h3:focus { outline: none; }
.prompt {
  padding: clamp(1rem, 4vh, 3rem) 5vw 0;
  text-align: center;
  font-size: clamp(1.6rem, min(2.85vw, 4.6vh), 3rem);
  font-weight: 730;
  line-height: 1.23;
  letter-spacing: -.04em;
  text-wrap: balance;
  z-index: 1;
}
.prompt > :last-child { display: block; max-width: 27em; margin: auto; }
.split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  position: relative;
  flex: 1;
  min-height: 21rem;
}
.option {
  position: relative;
  display: grid;
  justify-items: center;
  grid-template-rows: 1fr auto;
  align-content: end;
  overflow: hidden;
  isolation: isolate;
  --tint: #490923;
  --light: var(--red);
  --center: 25%;
  padding: 0 9% clamp(1.5rem, 5dvh, 4rem);
}
.option + .option { --tint: #001c57; --light: var(--blue); --center: 75%; }
.portal {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background: var(--tint);
  mask-image: linear-gradient(transparent, #000 22%, #000 90%, transparent);
  transition: filter .25s, opacity .28s;
}
.portal::before {
  content: '';
  position: absolute;
  width: 200%;
  height: 100%;
  left: 50%;
  transform: translateX(calc(-1 * var(--center)));
  background: url('/art/choices.webp') center / 100% 100% no-repeat;
}
.portal::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 46%, #08091236 55%, #080912df 76%, #08091273);
}
.answer {
  max-width: 17em;
  align-self: end;
  min-height: 2.45em;
  display: grid;
  place-items: center;
  color: #fff;
  text-shadow: 0 2px 12px #000;
  font-size: clamp(1.5rem, min(2.45vw, 4.2dvh), 2.75rem);
  font-weight: 740;
  line-height: 1.22;
  letter-spacing: -.035em;
  text-wrap: balance;
}
kbd {
  color: var(--light);
  background: var(--tint);
  margin-top: 1.2rem;
  font: 700 1.15rem/1 var(--font-mono);
  padding: .48rem .85rem;
  border-radius: .5rem;
  border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
  border-bottom-width: 3px;
}
.or {
  position: absolute;
  top: 44%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: clamp(3.4rem, 5.2vw, 5rem);
  aspect-ratio: 1;
  border-radius: 50%;
  background: #0a0c15;
  border: 2px solid #ffffff50;
  box-shadow: 0 0 0 6px #080a125c, 0 4px 24px #0008;
  font-size: clamp(.85rem, 1.25vw, 1.25rem);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .04em;
  user-select: none;
}
.option:focus-visible { outline: 3px solid var(--light); outline-offset: -5px; }
@media (hover: hover) {
  .split:not(.locked) .option:hover .portal { filter: brightness(1.17); }
  .split:not(.locked) .option:hover kbd { color: var(--night); background: var(--light); }
}
.locked .or { color: var(--color-accent); }
.locked .option { cursor: default; }
.locked .option:not(.picked) .portal { opacity: .24; }
.locked .option:not(.picked) .answer { color: #aab0be; }
.picked .portal { filter: brightness(1.3); }
.picked .answer { color: var(--light); }
@keyframes arrive { from { opacity: .3; transform: translateY(4px); } }
.prompt > :last-child, .answer { animation: arrive .23s ease-out; }
.summary { width: min(90%, 50rem); margin: clamp(2rem, 6vh, 5rem) auto; }
.summary h3 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 760; }
.summary > p { margin-top: .5rem; color: #bdc0cf; }
.actions { gap: .75rem; margin-block: 1.6rem 2rem; flex-wrap: wrap; }
.summary li { display: flex; padding: 1.25rem 0; gap: 1.25rem; border-top: 1px solid var(--color-line); line-height: 1.55; }
.summary strong { display: block; margin-top: .35rem; }
.number { font-family: var(--font-mono); color: var(--color-muted); }
@media (max-width: 850px) {
  .game-bar { flex-wrap: wrap; padding: .65rem 4vw .9rem; row-gap: .55rem; }
  .tracker { position: static; transform: none; width: 100%; order: 1; gap: 4px; }
  .tracker i { height: 4px; }
  h2 { gap: .4rem; font-size: 1rem; }
  h2 svg { width: 21px; }
  .tools { gap: .65rem; }
  .count { font-size: .9rem; }
  .tools button { width: 2.25rem; height: 2.25rem; }
}
@media (orientation: portrait), (max-width: 600px) and (min-height: 550px) {
  .prompt { font-size: clamp(1.2rem, 5vw, 1.75rem); padding: 1.15rem 5% .75rem; }
  .split { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; min-height: 20rem; }
  .option { padding: 0 6% 1.6rem; }
  .option:first-child { padding-bottom: 2.3rem; }
  .portal { mask-image: linear-gradient(transparent, #000 16%); }
  .option + .option .portal { mask-image: none; }
  .portal::before { height: 114%; top: -12%; }
  .portal::after { background: linear-gradient(transparent 35%, #0407158c 56%, #060812f5 86%); }
  .answer { font-size: clamp(1.22rem, 5vw, 1.75rem); }
  .or { top: 50%; width: 2.85rem; font-size: .77rem; }
  kbd { display: none; }
}
@media (max-height: 560px) and (orientation: landscape) {
  .game-bar { padding-block: .3rem; flex-wrap: nowrap; }
  .tracker { position: static; transform: none; order: 0; width: auto; margin: 0 4vw; flex: 1; }
  .prompt { font-size: clamp(1.05rem, 4.5vh, 1.4rem); padding: .5rem 5% 0; }
  .prompt > :last-child { max-width: 40em; }
  .split { min-height: 11rem; }
  .option { padding-bottom: .8rem; }
  .answer { font-size: clamp(1rem, 4.25vh, 1.35rem); }
  kbd { display: none; }
}
@media (max-width: 380px) {
  .game-bar { padding-inline: .65rem; }
  h2 { font-size: .9rem; }
  h2 svg { display: none; }
  .count { font-size: .82rem; word-spacing: -.22em; }
  .tools { gap: .35rem; }
  .actions .btn { flex: 1 0 auto; padding-inline: .75rem; }
}
@media (max-height: 690px) and (orientation: portrait) {
  .game-bar { padding-block: .4rem; row-gap: .3rem; }
  .prompt { font-size: 1.06rem; padding-block: .65rem .45rem; }
  .or { width: 2.4rem; font-size: .72rem; }
  .answer { font-size: 1.06rem; text-shadow: 0 1px 5px #000; }
  .option { padding-bottom: .9rem; }
  .option:first-child { padding-bottom: 1.55rem; }
  .portal::after { background: linear-gradient(transparent 27%, #040715bd 56%, #060812f5 85%); }
}
</style>

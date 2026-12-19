<script setup lang="ts">
import { useSession } from '~/account'
import { onMounted, ref, watch } from 'vue'
import { ArrowRight, Check, LoaderCircle, Plus, RotateCcw, X } from '@lucide/vue'
import QuestionDialog from './QuestionDialog.vue'
import SiteVersion from '../SiteVersion.vue'
import { useChoices } from './useChoices'

defineEmits<{ close: [] }>()
const route = useRoute()
const router = useRouter()
const suggesting = ref(false)
const highlight = ref<string>()
const { reward, current, selected, choose, loadCatalog, loading, catalogError, empty, message, result, pending, submitVote, error, advance } = useChoices()
const dialog = ref<HTMLDialogElement>()
const { toastHost } = useSession()
const stage = ref<HTMLElement>()
const action = ref<HTMLButtonElement>()
watch([result, error], () => action.value?.focus({ preventScroll: true }), { flush: 'post' })

function onKey(event: KeyboardEvent) {
  if (suggesting.value || !current.value || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.repeat && ['1', '2', 'Enter', ' '].includes(event.key)) {
    event.preventDefault()
    return
  }
  if (event.key === '1' || event.key === '2') {
    event.preventDefault()
    choose(Number(event.key) - 1)
  }
}

onMounted(() => {
  dialog.value?.showModal()
  if (route.query.suggest === '1') {
    highlight.value = typeof route.query.question === 'string' ? route.query.question : undefined
    suggesting.value = true
    void router.replace({ path: route.path })
  }
})
watch(current, () => {
  if (dialog.value) dialog.value.scrollTop = 0
  stage.value?.focus({ preventScroll: true })
}, { flush: 'post' })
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
        <div class="tools">
          <SiteVersion class="hidden md:inline" />
          <button class="suggest" aria-label="Предложить вопрос" title="Предложить вопрос" @click="suggesting = true">
            <Plus :size="18"/><span>Предложить вопрос</span>
          </button>
          <button class="icon-btn" aria-label="Закрыть" @click="dialog?.close()"><X :size="23" /></button>
        </div>
      </header>

      <p v-if="message && current" class="py-2 text-center text-sm text-accent" role="status">{{ message }}</p>
      <div
        v-if="current"
        :key="current.id"
        ref="stage"
        class="split"
        :class="{ locked: selected !== null, revealed: result }"
        role="group"
        :aria-label="current.options.map(option => option.text).join(' или ')"
        tabindex="-1"
        autofocus
      >
        <button
          v-for="(option, side) in current.options" :key="option.id"
          class="option"
          :class="{ picked: selected === side }"
          :aria-keyshortcuts="String(side + 1)"
          :disabled="selected !== null"
          :aria-pressed="selected === side"
          @click="choose(side)"
        >
          <span class="portal" aria-hidden="true"></span>
          <span v-if="result" class="fill" aria-hidden="true" :style="{ height: result.percentages[side] + '%' }"></span>
          <span v-if="result" class="score">
            <span class="percent">{{ result.percentages[side] }}<span>%</span></span>
            <span class="answer">{{ option.text }}</span>
            <span class="badge" :class="{ invisible: selected !== side }">
              <Check :size="16" :stroke-width="3" aria-hidden="true"/>Твой выбор
            </span>
          </span>
          <template v-else>
            <span class="answer">{{ option.text }}</span>
            <kbd aria-hidden="true">{{ side + 1 }}</kbd>
          </template>
        </button>
        <span v-if="!result" class="or" aria-hidden="true">
          <LoaderCircle v-if="pending" class="animate-spin" :size="26" />
          <span v-else-if="error">!</span>
          <template v-else>или</template>
        </span>
      </div>
      <div v-if="current && (result || error)" class="result-bar">
        <div v-if="result" class="summary">
          <GameReward :reward="reward" />
          <span v-if="result.repeated">Учтён твой первый ответ</span>
          <span>Всего голосов <strong>{{ result.total.toLocaleString('ru-RU') }}</strong></span>
        </div>
        <span v-else class="failure" role="alert">{{ error }}</span>
        <button v-if="result" ref="action" class="btn primary" @click="advance">Дальше <ArrowRight :size="19" /></button>
        <button v-else ref="action" class="btn secondary" @click="submitVote"><RotateCcw :size="18" /> Повторить</button>
      </div>
      <p class="sr-only" role="status">
        <template v-if="current && result">
          {{ current.options.map((option, side) => option.text + ' — ' + result!.percentages[side] + '%').join('. ') }}.
          {{ result.repeated ? 'Учтён первый ответ.' : '' }} Всего голосов {{ result.total }}.
        </template>
        <template v-else-if="pending">Считаем голоса…</template>
      </p>
      <section v-if="loading" class="finish" role="status">
        <LoaderCircle class="animate-spin text-accent" :size="36"/><span class="sr-only">Загружаем вопросы</span>
      </section>
      <section v-else-if="catalogError || empty" class="finish">
        <h3>{{ catalogError ? 'Не удалось загрузить вопросы' : 'Пока нет вопросов' }}</h3>
        <p v-if="catalogError" role="alert">{{ catalogError }}</p>
        <button class="btn secondary mt-5" @click="loadCatalog()"><RotateCcw :size="18"/> Обновить</button>
      </section>
      <section v-else-if="!current" class="finish">
        <div class="finish-check" aria-hidden="true"><Check :size="42" :stroke-width="3" /></div>
        <h3 ref="stage" tabindex="-1" autofocus>Всё пройдено!</h3>
        <p>Пары перемешаются. В статистике останутся твои первые ответы.</p>
        <div class="mt-7 flex flex-wrap justify-center gap-3">
          <button class="btn primary" @click="loadCatalog(true)"><RotateCcw :size="18" /> Сыграть заново</button>
          <button class="btn secondary" @click="dialog?.close()">Выйти</button>
        </div>
      </section>
    </div>
    <div ref="toastHost" class="contents"></div>
  </dialog>
  <QuestionDialog v-if="suggesting" action="suggest" :highlight="highlight" @close="suggesting = false; highlight = undefined" />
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
.game-bar, .tools, h2 {
  display: flex;
  align-items: center;
}
.game-bar {
  padding: .9rem clamp(1rem, 3.5vw, 4rem);
  justify-content: space-between;
  background: #090b10;
  border-bottom: 1px solid #ffffff17;
}
h2 { gap: .75rem; font-size: 1.16rem; font-weight: 730; letter-spacing: -.025em; }
.age { font-size: .79rem; border: 1px solid #ffffff38; border-radius: .35rem; padding: .15rem .32rem; color: #c1c5d2; }
.tools { gap: 1.45rem; }
.tools .suggest { display:inline-flex; align-items:center; justify-content:center; gap:.4rem; font-size:.86rem; font-weight:650; padding:0 .95rem; height:2.5rem; border-radius:2rem; color:var(--color-accent); }
.tools .suggest:hover { background:#80ed451c; }
.tools button { background: #ffffff0d; border: 1px solid #ffffff1a; }
h3:focus, .split:focus { outline: none; }
.finish {
  display: grid;
  flex: 1;
  place-content: center;
  justify-items: center;
  padding: 2rem 1rem;
  text-align: center;
  background: linear-gradient(#080a124d, #080a12e6 57%, var(--night) 92%),
    url('/art/choices.webp') center / cover;
}
.finish-check {
  display: grid;
  place-items: center;
  width: 5rem;
  aspect-ratio: 1;
  margin-bottom: 1.25rem;
  color: var(--color-accent);
  border: 2px solid;
  border-radius: 50%;
  background: var(--night);
  box-shadow: 0 0 2.5rem #80ed452e;
}
.finish h3 { font-size: clamp(2rem, 5vw, 3.75rem); letter-spacing: -.05em; line-height: 1.15; }
.finish p { max-width: 34em; text-wrap: balance; margin-top: .75rem; font-size: clamp(1rem, 2vw, 1.25rem); color: #d3d6e2; }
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
  transition: filter .25s, opacity .28s;
}
.portal::before {
  content: '';
  position: absolute;
  width: 200%;
  height: 100%;
  left: 50%;
  transform: translateX(calc(-1 * var(--center)));
  background: url('/art/choices.webp') var(--center) center / cover no-repeat;
}
.portal::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 42%, #08091280 62%, #080912ed 83%, var(--night));
}
.answer {
  overflow-wrap:anywhere;
  max-width: 17em;
  align-self: end;
  min-height: 2.45em;
  display: grid;
  place-items: center;
  color: #fff;
  text-shadow: 0 2px 12px #000;
  font-size: clamp(1.5rem, min(2.7vw, 4.5dvh), 3rem);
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
  top: 50%;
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
.locked .option { cursor: default; opacity: 1; }
.locked:not(.revealed) .option:not(.picked) .portal { opacity: .28; }
.locked:not(.revealed) .picked .answer { color: var(--light); }
.revealed .option {
  grid-template-rows: 1fr;
  align-items: center;
  padding: 1.5rem 6%;
}
.revealed .portal { opacity: .42; }
.revealed .portal::after { background: linear-gradient(#08091249, #060812b0); }
.fill {
  position: absolute;
  inset: auto 0 0;
  z-index: -1;
  background: linear-gradient(color-mix(in srgb, var(--light) 48%, transparent), color-mix(in srgb, var(--tint) 87%, transparent));
  box-shadow: inset 0 3px 0 var(--light);
  animation: fill-up .7s cubic-bezier(.21, .8, .32, 1);
  transform-origin: bottom;
}
@keyframes fill-up { from { transform: scaleY(0); } }
.score {
  min-width:0;
  display: grid;
  justify-items: center;
  gap: clamp(.9rem, 2.6dvh, 2rem);
  text-shadow: 0 2px 14px #030513b0;
}
.percent {
  font-size: clamp(4rem, min(9vw, 15vh), 9rem);
  font-weight: 820;
  letter-spacing: -.065em;
  line-height: 1;
}
.percent span { font-size: .55em; margin-left: .08em; vertical-align: .32em; }
.score .answer { align-self: center; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  padding: .42rem .84rem;
  border-radius: 2rem;
  color: #070912;
  background: var(--light);
  font-size: .87rem;
  font-weight: 740;
  text-shadow: none;
}
.result-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 1rem 5%;
  background: #090b10;
  border-top: 1px solid #ffffff20;
}
.result-bar .btn { flex-shrink: 0; }
.summary { display: grid; font-size: .95rem; color: #c4c8d6; gap: .1rem; }
.summary strong { margin-left: .35em; color: white; font-variant-numeric: tabular-nums; }
.failure { color: #ffaaa6; }
@keyframes arrive { from { opacity: .3; transform: translateY(4px); } }
.answer { animation: arrive .23s ease-out; }
@media (prefers-reduced-motion: reduce) {
  .answer, .fill { animation: none; }
  .portal { transition: none; }
}
@media (max-width: 850px) {
  .game-bar { padding: .65rem 4vw; }
  h2 { gap: .4rem; font-size: 1rem; }
  h2 svg { width: 21px; }
  .tools { gap: .65rem; }
  .tools .suggest { height:2.25rem; padding:0; }
  .tools .suggest span { display:none; }
  .tools button { width: 2.25rem; height: 2.25rem; }
}
@media (orientation: portrait), (max-width: 600px) and (min-height: 550px) {
  .split { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; min-height: 20rem; }
  .option { padding: 0 6% 1.6rem; }
  .option:first-child { padding-bottom: 2.3rem; }
  .portal::after { background: linear-gradient(transparent 35%, #0407158c 56%, #060812f5 86%); }
  .answer { font-size: clamp(1.22rem, 5vw, 1.75rem); }
  .or { width: 2.85rem; font-size: .77rem; }
  kbd { display: none; }
}
@media (max-height: 560px) and (orientation: landscape) {
  .game-bar { padding-block: .3rem; }
  .split { min-height: 11rem; }
  .option { padding-bottom: .8rem; }
  .answer { font-size: clamp(1rem, 4.25vh, 1.35rem); }
  kbd { display: none; }
}
@media (max-width: 380px) {
  .game-bar { padding-inline: .65rem; }
  h2 { font-size: .9rem; }
  h2 svg { display: none; }
  .tools { gap: .35rem; }
}
@media (max-height: 690px) and (orientation: portrait) {
  .game-bar { padding-block: .4rem; }
  .or { width: 2.4rem; font-size: .72rem; }
  .answer { font-size: 1.06rem; text-shadow: 0 1px 5px #000; }
  .option { padding-bottom: .9rem; }
  .option:first-child { padding-bottom: 1.55rem; }
  .portal::after { background: linear-gradient(transparent 27%, #040715bd 56%, #060812f5 85%); }
}
@media (orientation: portrait), (max-width: 600px) and (min-height: 550px) {
  .revealed .option { padding: .8rem 5%; }
  .score { gap: clamp(.5rem, 1.6dvh, 1.2rem); }
  .percent { font-size: clamp(3rem, min(15vw, 8dvh), 6rem); }
  .score .answer { min-height: 0; font-size: clamp(1.1rem, min(5.3vw, 3dvh), 2rem); }
  .badge { font-size: .78rem; padding: .32rem .72rem; }
}
@media (max-width: 650px), (max-height: 560px) {
  .result-bar { justify-content: space-between; gap: .7rem; padding: .8rem 4%; }
  .summary, .failure { font-size: .8rem; }
  .result-bar .btn { font-size: .9rem; padding: .65rem 1rem; min-height: 2.7rem; }
}
@media (max-height: 560px) and (orientation: landscape) {
  .result-bar { padding-block: .35rem; justify-content: center; }
  .revealed .option { padding: .5rem 5%; }
  .percent { font-size: clamp(2rem, 12vh, 3.5rem); }
  .score { gap: .4rem; }
  .badge { font-size: .75rem; padding: .22rem .6rem; }
}
</style>

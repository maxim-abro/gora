<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { Check, Image as ImageIcon, Pipette, RotateCcw } from '@lucide/vue'
import type { HeroResult } from '@gora/shared'
import { shuffledHeroes, type Category, type Hero, type RGB } from './heroes'
import { createPainter } from './paint'

const launch = useLaunch('hero-rgb')
const { category } = defineProps<{ category: Category }>()
const { reward, record, summary, clearReward } = useGameReward()
const channels = [
  { letter: 'R', name: 'Красный', color: '#ff626d' },
  { letter: 'G', name: 'Зелёный', color: '#61ec89' },
  { letter: 'B', name: 'Синий', color: '#5da3ff' },
]
interface Answer extends HeroResult {
  hero: Hero
}

const order = shallowRef(shuffledHeroes(category))
const round = ref(0)
const hero = computed(() => order.value[round.value])
const answers = ref<Answer[]>([])
const answer = computed(() => answers.value[round.value])
const finished = computed(() => round.value === order.value.length)
const mix = ref<RGB>([128, 128, 128])
const original = ref(false)
const originalArt = shallowRef<HTMLImageElement>()
const originalFailed = ref(false)
const checking = ref(false)
const checkFailed = ref(false)
const comparisons = [
  { original: false, label: 'Твой цвет', icon: Pipette },
  { original: true, label: 'Оригинал', icon: ImageIcon },
]
const average = computed(() => {
  const sum = answers.value.reduce((total, item) => total + item.accuracy, 0)
  return Math.round((sum * 10) / answers.value.length) / 10
})
const percent = (value: number) => value.toLocaleString('ru') + '%'

const canvas = ref<HTMLCanvasElement>()
const heading = ref<HTMLElement>()
watch(heading, el => el?.focus(), { flush: 'post' })
const ready = ref(false)
const failed = ref(false)
let render: ReturnType<typeof createPainter> | undefined

async function loadArt() {
  const el = canvas.value
  const current = hero.value
  if (!el || !current) return
  failed.value = false
  try {
    const image = new Image()
    image.src = '/art/heroes/' + current.id + '-base.webp'
    await image.decode()
    if (el !== canvas.value || current !== hero.value) return
    render = createPainter(el, image, current)
    render(mix.value)
    ready.value = true
  } catch {
    if (el === canvas.value && current === hero.value) failed.value = true
  }
}

watch([canvas, hero], loadArt, { flush: 'post' })
watch([mix, original], () => render?.(mix.value, original.value ? originalArt.value : undefined), {
  deep: true,
})

async function loadOriginal() {
  const current = answer.value
  originalFailed.value = false
  try {
    const image = new Image()
    image.src = '/art/heroes/' + current.original
    await image.decode()
    if (answer.value !== current || !canvas.value) return
    originalArt.value = image
    original.value = true
  } catch {
    if (answer.value === current) originalFailed.value = true
  }
}

async function submit() {
  if (!ready.value || answer.value || checking.value) return
  launch.start()
  checking.value = true
  checkFailed.value = false
  const current = hero.value
  try {
    const result = await record({ type: 'hero', hero: current.id, mix: [...mix.value] })
    if (!result) {
      checkFailed.value = true
      return
    }
    if (current !== hero.value || !canvas.value) return
    answers.value.push({ hero: current, ...result })
    void loadOriginal()
  } catch {
    checkFailed.value = true
  } finally {
    checking.value = false
  }
}

function advance() {
  render = undefined
  ready.value = false
  original.value = false
  originalArt.value = undefined
  originalFailed.value = false
  mix.value = [128, 128, 128]
  if (finished.value) {
    launch.reset()
    clearReward()
    order.value = shuffledHeroes(category, order.value.at(-1)?.id)
    answers.value = []
    round.value = 0
  } else {
    round.value++
  }
}
</script>

<template>
  <section v-if="finished" class="summary">
    <h3 ref="heading" tabindex="-1">
      Средняя точность <strong>{{ percent(average) }}</strong>
    </h3>
    <ol>
      <li v-for="item in answers" :key="item.hero.id">
        <img :src="'/art/heroes/' + item.original" alt="" width="40" height="40" />
        {{ item.hero.name }}
        <b>{{ percent(item.accuracy) }}</b>
      </li>
    </ol>
    <GameReward class="mb-4 justify-center" :reward="summary" />
    <button class="btn primary" @click="advance"><RotateCcw :size="18" /> Сыграть ещё</button>
  </section>
  <div v-else class="workshop">
    <div class="portrait">
      <canvas
        ref="canvas"
        width="900"
        height="900"
        role="img"
        :class="{ invisible: !ready }"
        :aria-label="hero.name + (original ? ' — оригинал' : ' — твой цвет')"
      ></canvas>
      <div
        v-if="!ready"
        class="absolute inset-0 grid place-content-center text-center text-muted"
        role="status"
      >
        <template v-if="failed">
          <p>Не удалось загрузить героя</p>
          <button class="btn secondary mt-3" @click="loadArt">Повторить</button>
        </template>
        <template v-else>Загружаю героя…</template>
      </div>
    </div>
    <div class="controls">
      <template v-if="!answer">
        <div>
          <div class="game-title">{{ hero.source }} · {{ round + 1 }} / {{ order.length }}</div>
          <h3 ref="heading" tabindex="-1" aria-describedby="hero-task">{{ hero.name }}</h3>
          <p id="hero-task">Вспомни цвет {{ hero.detail }}. Одна попытка.</p>
        </div>
        <div class="sliders">
          <label
            v-for="(channel, index) in channels"
            :key="channel.letter"
            :style="{ '--channel': channel.color }"
          >
            <span aria-hidden="true">{{ channel.letter }}</span>
            <input
              type="range"
              min="0"
              max="255"
              step="1"
              v-model.number="mix[index]"
              @input="launch.start"
              :aria-label="channel.name"
              :disabled="!ready || checking || checkFailed"
            />
            <output aria-hidden="true">{{ mix[index] }}</output>
          </label>
        </div>
        <p v-if="checkFailed" role="alert">Не удалось проверить ответ. Отправь тот же цвет ещё раз.</p>
        <button class="btn primary" :disabled="!ready || checking" @click="submit">
          <Check :size="20" /> {{ checking ? 'Проверяю…' : checkFailed ? 'Повторить' : 'Проверить' }}
        </button>
      </template>

      <template v-else>
        <div>
          <div class="game-title">{{ hero.name }} · {{ round + 1 }} / {{ order.length }}</div>
          <h3 ref="heading" tabindex="-1">
            Точность <strong>{{ percent(answer.accuracy) }}</strong>
          </h3>
          <GameReward class="mt-3" :reward="reward" />
          <p v-if="originalFailed" role="alert">
            Оригинал не загрузился.
            <button type="button" class="text-accent underline" @click="loadOriginal">
              Загрузить ещё раз
            </button>
          </p>
          <p v-else-if="!originalArt" role="status">Загружаю оригинал…</p>
          <p v-else>Переключай цвета, чтобы сравнить их на герое.</p>
        </div>
        <div class="compare" role="group" aria-label="Сравнить цвета на герое">
          <button
            v-for="choice in comparisons"
            :key="choice.label"
            :disabled="choice.original && !originalArt"
            :aria-pressed="original === choice.original"
            @click="original = choice.original"
          >
            <component :is="choice.icon" :size="22" aria-hidden="true" />
            <span>{{ choice.label }}</span>
          </button>
        </div>
        <button class="btn primary" @click="advance">
          {{ round + 1 === order.length ? 'Итоги' : 'Следующий герой' }}
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.workshop {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.portrait {
  position: relative;
  display: grid;
  place-items: center;
  background: radial-gradient(ellipse at center, #3a455a 0%, #161e2c 55%, #0a0d14 95%);
}
canvas {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
}
.controls {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.25rem;
  padding: clamp(1.4rem, 3vw, 2.5rem);
}
.game-title {
  margin-bottom: 0.45rem;
  color: var(--color-accent);
  font-size: 0.9rem;
  font-weight: 600;
}
h3 {
  font-size: clamp(1.3rem, 2.4vw, 2.1rem);
  line-height: 1.18;
  letter-spacing: -0.045em;
  font-weight: 740;
}
p {
  margin-top: 0.5rem;
  color: #b1b5c0;
  line-height: 1.45;
  text-wrap: pretty;
}
strong {
  margin-left: 0.15em;
  color: var(--color-accent);
  white-space: nowrap;
}
.sliders {
  display: grid;
  gap: 0.6rem;
}
label {
  display: grid;
  grid-template-columns: 1.1rem 1fr 2.1rem;
  align-items: center;
  gap: 0.9rem;
  color: var(--channel);
  font-weight: 750;
}
output {
  font: 500 1.04rem var(--font-mono);
  color: white;
  text-align: right;
}
input[type='range'] {
  appearance: none;
  width: 100%;
  height: 2.35rem;
  min-width: 0;
  cursor: pointer;
  background: transparent;
  touch-action: pan-y;
}
input::-webkit-slider-runnable-track {
  height: 0.52rem;
  border-radius: 1rem;
  background: linear-gradient(90deg, color-mix(in srgb, var(--channel) 22%, #06090d), var(--channel));
}
input::-moz-range-track {
  height: 0.52rem;
  border-radius: 1rem;
  background: linear-gradient(90deg, color-mix(in srgb, var(--channel) 22%, #06090d), var(--channel));
}
input::-webkit-slider-thumb {
  appearance: none;
  width: 1.24rem;
  height: 1.24rem;
  margin-top: -0.36rem;
  border: 0.2rem solid white;
  background: var(--channel);
  box-shadow: 0 1px 6px #0009;
  border-radius: 50%;
}
input::-moz-range-thumb {
  width: 0.84rem;
  height: 0.84rem;
  background: var(--channel);
  border: 0.2rem solid white;
  box-shadow: 0 1px 6px #0009;
  border-radius: 50%;
}
.btn {
  width: 100%;
  font-weight: 700;
}
.btn:disabled {
  opacity: 0.5;
}

.compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.compare button {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 0.91rem;
  font-weight: 650;
  background: #1b1f29;
  border: 1px solid #313540;
  border-radius: 0.75rem;
  color: #c5c9d4;
  padding: 0.55rem;
  gap: 0.18rem;
}
.compare button:hover {
  border-color: #78838e;
}
.compare button[aria-pressed='true'] {
  background: #21351f;
  border-color: #72d83c;
  color: var(--color-accent);
}
.compare button:disabled {
  opacity: 0.5;
}
.summary {
  padding: 2rem;
  text-align: center;
}
.summary ol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.7rem;
  margin: 1.5rem 0;
}
.summary li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem;
  background: #1a1e28;
  border-radius: 0.7rem;
  font-weight: 550;
}
.summary b {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}
.summary img {
  width: 2.5rem;
  height: 2.5rem;
  object-fit: cover;
  background: #303846;
  border-radius: 0.65rem;
}
@media (min-width: 761px) {
  .summary li:last-child:nth-child(odd) {
    grid-column: 1 / -1;
    justify-self: center;
    width: calc(50% - 0.35rem);
  }
}
@media (max-width: 760px) {
  .workshop {
    grid-template-columns: 1fr;
  }
  canvas {
    width: min(100%, 96dvh - 26.5rem);
    min-width: min(12rem, 100%);
  }
  .controls {
    gap: 0.95rem;
    padding: 1rem 1.2rem 1.2rem;
  }
  .game-title {
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
  }
  .sliders {
    gap: 0.1rem;
  }
  .btn {
    padding-inline: 0.5rem;
  }
  h3 {
    font-size: 1.3rem;
  }
  p {
    margin-top: 0.35rem;
    line-height: 1.35;
  }
  .summary {
    padding: 1rem;
  }
  .summary ol {
    grid-template-columns: 1fr;
    gap: 0.38rem;
    margin: 0.85rem 0;
  }
  .summary li {
    padding: 0.48rem 0.55rem;
    font-size: 0.91rem;
    gap: 0.48rem;
  }
  .summary img {
    width: 1.7rem;
    height: 1.7rem;
  }
}
@media (max-width: 760px) and (max-height: 760px) {
  canvas {
    width: min(100%, 96dvh - 23rem);
    min-width: 10rem;
  }
  .controls {
    padding: 0.65rem 0.92rem 0.75rem;
    gap: 0.55rem;
  }
  input[type='range'] {
    height: 2rem;
  }
  h3 {
    font-size: 1.16rem;
  }
  p {
    font-size: 0.91rem;
  }
  .compare button {
    padding: 0.32rem;
  }
}
@media (max-width: 360px) {
  .btn {
    min-height: 2.75rem;
    padding-block: 0.5rem;
    font-size: 0.91rem;
  }
  .summary li {
    font-size: 0.81rem;
    padding: 0.25rem 0.5rem;
  }
}
@media (max-height: 560px) and (orientation: landscape) {
  .workshop {
    grid-template-columns: minmax(0, 1fr) minmax(18rem, 1.08fr);
  }
  canvas {
    width: 100%;
    min-width: 0;
    max-width: calc(96dvh - 3.8rem);
  }
  .controls {
    padding: 0.7rem 1rem;
    gap: 0.45rem;
  }
  .game-title {
    margin-bottom: 0.15rem;
    font-size: 0.875rem;
  }
  input[type='range'] {
    height: 1.75rem;
  }
  .sliders {
    gap: 0;
  }
  h3 {
    font-size: 1.13rem;
  }
  p {
    margin-top: 0.2rem;
    font-size: 0.875rem;
    line-height: 1.27;
  }
  .btn {
    min-height: 2.5rem;
    padding: 0.45rem;
    font-size: 0.9rem;
  }
  .compare button {
    padding: 0.3rem;
  }
}
</style>

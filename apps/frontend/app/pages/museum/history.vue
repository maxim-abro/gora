<script setup lang="ts">
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight } from '@lucide/vue'
import { history as chapters } from '~/components/museum/history'

const timeline = ref<HTMLElement>()
const current = ref<number>(chapters[0].year)
const sectionId = (year: number) => 'year-' + year

function selectYear(year: number) {
  const section = document.getElementById(sectionId(year))
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ block: 'start' })
}

function trackYear() {
  if (!timeline.value) return
  const edge = timeline.value.getBoundingClientRect().bottom + 70
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  let year: number = chapters[0].year
  for (const chapter of chapters) {
    const section = document.getElementById(sectionId(chapter.year))
    if (!atEnd && section && section.getBoundingClientRect().top > edge) break
    year = chapter.year
  }
  current.value = year
}
onMounted(() => {
  trackYear()
  window.addEventListener('scroll', trackYear, { passive: true })
  window.addEventListener('resize', trackYear)
})
onUnmounted(() => {
  window.removeEventListener('scroll', trackYear)
  window.removeEventListener('resize', trackYear)
})
</script>

<template>
  <div class="shell chronicle">
    <NuxtLink to="/museum" class="museum-back"><ArrowLeft :size="17" />Музей интернета</NuxtLink>
    <header class="intro">
      <img src="/art/museum-1990.webp" width="1182" height="663" alt="" fetchpriority="high">
      <div>
        <span>1990–2000</span>
        <h1>История Рунета</h1>
        <p>Как за десять лет мы прошли путь от писем по модему до собственных сайтов. Выбери год и попробуй, как работала сеть.</p>
      </div>
    </header>
    <nav ref="timeline" class="timeline" aria-label="Перейти к году">
      <button v-for="chapter in chapters" :key="chapter.year"
        :aria-current="chapter.year === current ? 'location' : undefined"
        :aria-controls="sectionId(chapter.year)" @click="selectYear(chapter.year)">
        {{ chapter.year }}
      </button>
    </nav>
    <article v-for="chapter in chapters" :id="sectionId(chapter.year)" :key="chapter.year"
      tabindex="-1" class="chapter" :aria-labelledby="'heading-' + chapter.year">
      <div>
        <h2 :id="'heading-' + chapter.year"><time :datetime="String(chapter.year)">{{ chapter.year }}</time> {{ chapter.title }}</h2>
        <div v-for="event in chapter.events" :key="event.date" class="event">
          <div class="byline">
            <h3>{{ event.date }}</h3>
            <a :href="event.url" target="_blank" rel="noopener noreferrer">
              <span class="sr-only">Источник — </span>{{ event.source }} <ArrowUpRight :size="15" />
            </a>
          </div>
          <p>{{ event.text }}</p>
        </div>
      </div>
      <figure>
        <MuseumTerminal v-if="chapter.year <= 1993" :year="chapter.year" />
        <MuseumDesktop v-else :year="chapter.year" :title="chapter.exhibit" />
        <figcaption>{{ chapter.exhibit }} · Интерактивная реконструкция</figcaption>
      </figure>
    </article>
    <div class="outro">
      <button class="btn secondary" @click="selectYear(chapters[0].year)"><ArrowUp :size="18" />К началу</button>
      <NuxtLink to="/museum" class="btn primary">Экспонаты нулевых <ArrowRight :size="18" /></NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.chronicle { --rail: 5rem; max-width: 74rem; padding-block: 2rem 4rem; }
.museum-back { display: inline-flex; gap: .5rem; align-items: center; color: var(--color-accent); margin-bottom: 1.25rem; font-weight: 650; font-size: .88rem; }
.museum-back:hover { color: white; }
.intro {
  position: relative; isolation: isolate; overflow: hidden; background: #12151e;
  border-radius: 1.3rem; border: 1px solid #ffffff1f; padding: clamp(2rem,4vw,3.6rem);
}
.intro img {
  position: absolute; z-index: -1; top: 0; right: 0; width: 60%; height: 100%;
  object-fit: cover; object-position: 50% 48%; mask-image: linear-gradient(90deg, transparent, #000 48%);
}
.intro span { color: var(--color-accent); font: clamp(.8rem, 1.25vw, 1.1rem) var(--font-pixel); }
h1 { font-weight: 800; letter-spacing: -.055em; font-size: clamp(2rem,4.3vw,3.8rem); margin: .65rem 0 .9rem; line-height: 1.12; }
.intro p { width: 48%; font-size: clamp(.94rem,1.25vw,1.07rem); line-height: 1.65; color: #d4d9e0; text-wrap: pretty; }
.timeline {
  display: grid; grid-template-columns: repeat(11, 1fr); height: var(--rail); gap: .2rem; align-items: center;
  position: sticky; top: var(--header); z-index: 10; padding: .5rem 0;
  background: var(--color-base); border-bottom: 1px solid #ffffff1c;
}
.timeline button {
  height: 100%; position: relative; font-weight: 680; font-size: clamp(.78rem, 1.4vw, 1rem);
  font-variant-numeric: tabular-nums; color: #b6bac6; padding-bottom: .55rem; border-radius: .5rem;
}
.timeline button::after {
  content: ''; width: .43rem; height: .43rem; position: absolute; bottom: .38rem; left: calc(50% - .215rem);
  background: #3b414f;
}
.timeline button:hover { background: #191e27; color: white; }
.timeline button[aria-current] { background: #80ed4514; color: var(--color-accent); }
.timeline button[aria-current]::after { background: currentColor; box-shadow: 0 0 10px #80ed4580; }
.chapter {
  display: grid; grid-template-columns: minmax(0,1.14fr) minmax(0,1fr); align-items: center;
  gap: clamp(2rem,5.5vw,6rem); padding-block: clamp(2.75rem,5vw,4.8rem);
  border-bottom: 1px solid var(--color-line); scroll-margin-top: var(--rail); outline: 0;
}
.chapter :deep(:is(a, button, input, select, textarea)) { scroll-margin-top: calc(var(--rail) + .5rem); }
h2 { text-wrap: balance; }
time { display: block; margin-bottom: 1rem; font: clamp(1.1rem,1.7vw,1.5rem) var(--font-pixel); color: var(--color-accent); }
.event { margin-top: 1.55rem; }
.byline { display: flex; align-items: center; flex-wrap: wrap; gap: .25rem .9rem; margin-bottom: .42rem; }
h3 { font-size: 1rem; letter-spacing: -.02em; }
.byline a { display: inline-flex; align-items: center; gap: .15rem; font-size: .8rem; font-weight: 560; color: #9dc8f7; }
.byline a:hover { color: #cce6ff; text-decoration: underline; }
.event p { line-height: 1.72; color: #c7cbd6; text-wrap: pretty; }
figure { min-width: 0; }
figcaption { text-align: center; font-size: .77rem; margin-top: 1.1rem; color: var(--color-muted); text-wrap: balance; }
.outro { display: flex; justify-content: space-between; margin-top: 2rem; gap: .8rem; }
@media (max-width: 960px) {
  .chapter { gap: 1.8rem; grid-template-columns: minmax(0,1fr) minmax(0,1fr); }
  .event p { font-size: .94rem; }
}
@media (max-width: 800px) {
  .chronicle { max-width: 40rem; --rail: 6.5rem; padding-top: 1.4rem; }
  .timeline { grid-template-columns: repeat(6, 1fr); }
  .timeline button { font-size: .85rem; padding: 0; }
  .timeline button::after { display: none; }
  .chapter { grid-template-columns: minmax(0, 1fr); padding-block: 2.2rem; }
  .intro { padding: 1.7rem 1.5rem 46%; }
  .intro p { width: 100%; }
  .intro img { top: auto; bottom: 0; width: 100%; height: auto; aspect-ratio: 2.15; object-position: center 43%; mask-image: linear-gradient(transparent, #000 34%); }
  figure { width: 100%; max-width: 32rem; margin-inline: auto; }
}
@media (max-width: 480px) {
  .timeline button { font-size: .75rem; }
  .intro { padding: 1.45rem 1.2rem 48%; }
  h1 { font-size: clamp(1.65rem, 8vw, 2rem); }
  .intro p { font-size: .88rem; }
  .outro { flex-direction: column-reverse; }
}
</style>

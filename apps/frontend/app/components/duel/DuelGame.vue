<script setup lang="ts">
import { ArrowRight, Check, ChevronLeft, ExternalLink, ListTree, Play, Undo2 } from '@lucide/vue'
import { categories, labels, pools } from './tournament'
import { useDuel } from './useDuel'
import DuelBracket from './DuelBracket.vue'
import DuelPoster from './DuelPoster.vue'
import DuelResult from './DuelResult.vue'

const { category, size, options, game, saved, shared, failure, table, picked, root, path, showGrid,
  configure, setup, start, choose, undo, reward } = useDuel()

function duels(n: number) {
  if (n % 100 >= 11 && n % 100 <= 14) return 'дуэлей'
  if (n % 10 === 1) return 'дуэль'
  return n % 10 >= 2 && n % 10 <= 4 ? 'дуэли' : 'дуэлей'
}
</script>

<template>
  <div ref="root" class="duel" tabindex="-1">
    <p v-if="failure" role="alert" class="mb-3 text-sm text-amber-200">{{ failure }}</p>
    <template v-if="!game || !table">
      <div class="intro">
        <img src="/art/duel.webp" alt="" width="320" height="176">
        <div>
          <a class="source" href="https://www.kinopoisk.ru/lists/movies/top250/" target="_blank" rel="noopener noreferrer">
            Топ-250 Кинопоиска <ExternalLink :size="14" />
          </a>
          <h3>Какое кино победит?</h3>
          <p>Выбирай любимое из каждой пары. Победитель идёт дальше, проигравший выбывает.</p>
        </div>
      </div>
      <button v-if="saved" class="resume" @click="game = saved">
        <Play :size="18" />
        <span>{{ saved.picks.length === saved.size - 1 ? 'Посмотреть итоги' : 'Продолжить турнир' }}
          <small>{{ labels[saved.category] }} · {{ saved.picks.length }} из {{ saved.size - 1 }} {{ duels(saved.size - 1) }}</small>
        </span>
        <ArrowRight class="ml-auto" :size="19" />
      </button>
      <fieldset>
        <legend>Подборка</legend>
        <div class="categories">
          <button v-for="key in categories" :key="key" :aria-pressed="category === key" @click="configure(key)">
            {{ labels[key] }} <span>{{ pools[key].length }}</span>
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>Сколько участников?</legend>
        <div class="sizes">
          <button v-for="count in options" :key="count" :aria-pressed="count === size" @click="size = count">
            {{ count === pools[category].length ? 'Все ' + count : count }}
          </button>
        </div>
      </fieldset>
      <p v-if="size === pools[category].length" class="mt-3 text-sm text-muted">
        Часть участников по жребию пропустит отборочный раунд.
      </p>
      <button class="btn primary mt-6 w-full" @click="start()">
        Начать турнир · {{ size - 1 }} {{ duels(size - 1) }} <ArrowRight :size="19" />
      </button>
      <p class="mt-3 text-center text-sm text-muted">
        <strong class="text-accent">+25 XP</strong> за первый новый турнир дня в каждой подборке.
        Доиграй до финала и выбери победителя.
      </p>
      <p class="mt-3 text-center text-xs text-muted">Постеры предоставлены через <a href="https://www.stremio.com/" target="_blank" rel="noopener noreferrer" class="underline">MetaHub · Stremio</a></p>
    </template>
    <DuelBracket v-else-if="showGrid" :rounds="table.rounds" :current="game.picks.length" @close="showGrid = false" />
    <DuelResult v-else-if="table.champion" :game="game" :winner="table.champion" :shared="shared" :path="path" :reward="reward"
      @setup="setup" @undo="undo" @grid="showGrid = true" @replay="start(game)" />
    <section v-else class="match">
      <div class="status" aria-live="polite" aria-atomic="true">
        <strong>{{ table.round }}</strong>
        <span>Дуэль <b>{{ game.picks.length + 1 }}</b> из {{ game.size - 1 }}</span>
        <span class="sr-only">{{ table.pair[0].title }} или {{ table.pair[1].title }}</span>
      </div>
      <ol class="stages" aria-label="Этапы турнира">
        <li v-for="stage in table.rounds" :key="stage.label" :title="stage.name"
          :aria-current="stage.name === table.round ? 'step' : undefined"
          :class="{ complete: stage.matches.at(-1)?.winner }">
          {{ stage.label }}
        </li>
      </ol>
      <h3>{{ table.round === 'Финал' ? 'Кто победит?' : 'Кто пройдёт дальше?' }}</h3>
      <div class="pair" :key="game.picks.length">
        <div v-for="(film, index) in table.pair" :key="film.id" class="candidate">
          <button class="film" :class="{ won: picked === index, lost: picked !== undefined && picked !== index }"
            :aria-label="'Выбрать «' + film.title + '», ' + film.year" :aria-disabled="picked !== undefined"
            @click="choose(index === 0 ? 0 : 1)">
            <DuelPoster :id="film.id" />
            <kbd aria-hidden="true"><Check v-if="picked === index" :size="17" /><template v-else>{{ index + 1 }}</template></kbd>
            <span class="copy">
              <strong>{{ film.title }}</strong>
              <small>{{ film.year }} · {{ film.country }} · {{ film.genre }}</small>
            </span>
          </button>
          <a :href="'https://www.kinopoisk.ru/film/' + film.id + '/'" :aria-label="film.title + ' на Кинопоиске'"
            target="_blank" rel="noopener noreferrer">Кинопоиск <ExternalLink :size="13" /></a>
        </div>
        <span class="versus" aria-hidden="true">VS</span>
      </div>
      <footer>
        <button class="tool" @click="setup"><ChevronLeft :size="16" />К настройкам</button>
        <button class="tool" :disabled="picked !== undefined" @click="showGrid = true"><ListTree :size="16" />Сетка</button>
        <button class="tool" :disabled="!game.picks || picked !== undefined" @click="undo"><Undo2 :size="16" />Отменить выбор</button>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.duel { padding: clamp(.9rem, 3.5vw, 1.8rem); outline: none; }
.intro { display: grid; grid-template-columns: 39% 1fr; gap: 1.5rem; align-items: center; }
.intro img { border-radius: .9rem; image-rendering: pixelated; width: 100%; }
.source, .candidate a { display: inline-flex; align-items: center; gap: .4rem; font-size: .83rem; color: var(--color-muted); }
.source { font-weight: 650; color: var(--color-accent); }
.source:hover, .candidate a:hover { text-decoration: underline; }
h3 { font-size: clamp(1.35rem, 3.5vw, 1.85rem); font-weight: 770; line-height: 1.2; letter-spacing: -.035em; }
.intro h3 { margin: .44rem 0; }
.intro p { color: var(--color-muted); font-size: .92rem; line-height: 1.5; }
fieldset, .resume { margin-top: 1.35rem; }
legend { margin-bottom: .65rem; font-weight: 670; }
.categories, .sizes { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: .55rem; }
.categories button, .sizes button, .resume {
  display: flex; align-items: center; justify-content: center; gap: .6rem; min-height: 3rem;
  border-radius: .75rem; font-size: .95rem; font-weight: 640; border: 1px solid #ffffff26; background: #1a1e27;
}
.categories span { color: var(--color-muted); font-size: .8rem; font-weight: 530; }
.sizes button:last-child { min-width: 5.2rem; }
fieldset button:hover { border-color: #ffffff70; }
fieldset button[aria-pressed=true], .resume { color: var(--color-accent); background: #80ed4510; border-color: var(--color-accent); }
[aria-pressed=true] span { color: inherit; }
.resume { width: 100%; text-align: left; padding: .75rem 1rem; border-color: #80ed4560; gap: .8rem; }
.resume small { display: block; margin-top: .2rem; color: #ccd5cc; font-weight: 510; }
.resume:hover { border-color: var(--color-accent); }
.status, footer { display: flex; justify-content: space-between; gap: .5rem; align-items: center; font-size: .88rem; color: var(--color-muted); }
.status strong { color: var(--color-accent); font-weight: 720; }
.status > span { white-space: nowrap; }
.status b { color: white; }
.stages {
  display: flex; gap: clamp(.18rem, .8vw, .45rem); margin-top: .6rem;
  font-size: clamp(.65rem, 3vw, .82rem); font-variant-numeric: tabular-nums; font-weight: 650;
}
.stages li {
  flex: 1 0 auto; padding: .38rem 0; border-radius: .45rem; text-align: center;
  line-height: 1.25; background: #ffffff0a; color: var(--color-muted);
}
.stages .complete { color: var(--color-accent); background: #80ed4514; }
.stages [aria-current] { color: #102107; background: var(--color-accent); font-weight: 800; }
.match h3 { text-align: center; margin-block: clamp(.7rem, 1.6dvh, 1.2rem); }
.pair { position: relative; display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1.8rem; }
.candidate { display: grid; grid-template-rows: 1fr auto; min-width: 0; --side: #ff9276; }
.candidate + .candidate { --side: #6dbfff; }
.film {
  display: flex; flex-direction: column; position: relative; align-items: stretch; border-radius: 1rem;
  background: linear-gradient(180deg,color-mix(in srgb, var(--side) 22%, #141823),#191d27);
  overflow: hidden; border: 1px solid color-mix(in srgb, var(--side) 45%, #191d27);
  transition: transform .18s, opacity .2s, border-color .15s, box-shadow .15s;
}
.film .poster { width: 100%; height: clamp(10rem, min(47dvh, 95dvh - 25.5rem), 28rem); }
.film kbd { position: absolute; display: grid; place-items: center; left: .72rem; top: .72rem; width: 1.9rem; height: 1.9rem; background: #090b10e6; border: 1px solid #ffffff70; border-radius: .5rem; font-weight: 750; }
.copy { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: .85rem 1.1rem; min-height: 6.35rem; gap: .62rem; }
.copy strong { font-size: clamp(1.1rem, 2.75vw, 1.42rem); line-height: 1.2; font-weight: 760; letter-spacing: -.028em; overflow-wrap: anywhere; text-wrap: balance; }
.copy small { color: #c6cbd6; font-size: .8rem; }
.candidate a { justify-self: center; height: 2.7rem; }
.versus { display: grid; place-items: center; position: absolute; top: calc(50% - 1.35rem); left: 50%; transform: translate(-50%,-50%) rotate(-8deg); border-radius: 50%; width: 3.4rem; height: 3.4rem; font: 1rem var(--font-pixel); color: #ffe576; text-shadow: 0 3px #b54520; background: #10121b; box-shadow: 0 0 0 2px #ffffff30, 0 4px 14px #08091090; pointer-events: none; }
@media (hover: hover) {
  .film:not(.lost):hover { transform: translateY(-3px); border-color: var(--side); box-shadow: 0 4px 20px color-mix(in srgb, var(--side) 17%, transparent); }
}
.film.won { border-color: var(--color-accent); box-shadow: inset 0 0 0 2px var(--color-accent); }
.won kbd { color: var(--color-accent); }
.film.lost { opacity: .35; transform: scale(.96); }
footer { border-top: 1px solid var(--color-line); padding-top: .7rem; margin-top: .6rem; }
.duel :deep(.tool) { display: inline-flex; align-items: center; gap: .35rem; color: #e3e7ee; min-height: 2.5rem; font-weight: 600; font-size: .87rem; }
.duel :deep(.tool:disabled) { opacity: .45; }
.duel :deep(.tool:enabled:hover) { color: var(--color-accent); }
@media (max-width: 640px), (pointer: coarse) {
  .film:not(.won) kbd { display: none; }
}
@media (max-width: 640px) {
  .intro { grid-template-columns: 1fr; gap: .85rem; }
  .intro img { height: clamp(5rem, 18dvh, 9rem); object-fit: cover; }
  .intro h3 { margin-block: .2rem .35rem; }
  .intro p { font-size: .83rem; }
  .categories, .sizes { gap: .35rem; }
  .categories { grid-template-columns: .72fr 1fr 1.45fr; }
  .categories button { flex-direction: column; gap: .05rem; font-size: clamp(.68rem, 3.3vw, .9rem); }
  .sizes { display: flex; flex-wrap: wrap; }
  .sizes button { flex: 1 1 2.6rem; font-size: .85rem; min-height: 2.65rem; }
  .sizes button:last-child { min-width: 4.6rem; }
  .sizes:has(button:nth-child(7)) button { flex-basis: 22%; }
  fieldset, .resume { margin-top: 1rem; }
  .btn { padding-inline: .35rem; font-size: .92rem; }
  .status { font-size: .77rem; }
  .pair { gap: .75rem; }
  .film { border-radius: .8rem; }
  .film .poster { height: auto; aspect-ratio: 2 / 3; max-height: 42dvh; }
  .copy { padding: 1.1rem .6rem .9rem; gap: .55rem; min-height: 7rem; }
  .copy strong { font-size: clamp(.95rem, 4vw, 1.2rem); }
  .copy small { font-size: .72rem; text-wrap: balance; }
  .versus { top: min(calc((95vw - 2.55rem) * .75), 42dvh); width: 2.4rem; height: 2.4rem; font-size: .72rem; }
  .duel :deep(.tool) { font-size: .78rem; }
}
@media (max-width: 410px) {
  footer :deep(svg) { display: none; }
  .duel footer .tool { font-size: clamp(.67rem, 3.2vw, .78rem); }
}
@media (max-height: 950px) and (min-width: 641px) {
  .duel:has(.match) { padding-block: .8rem; }
  .match h3 { font-size: 1.35rem; margin-block: .6rem; }
  .copy { min-height: 5.1rem; padding-block: .55rem; gap: .3rem; }
  .copy strong { font-size: 1.18rem; }
  footer { padding-top: .25rem; margin-top: .2rem; }
}
@media (max-height: 720px) and (max-width: 640px) {
  .duel:has(.match) { padding-block: .65rem; }
  .match h3 { margin-block: .55rem; font-size: 1.15rem; }
  .copy { min-height: 5.8rem; padding-block: .85rem .55rem; gap: .3rem; }
  footer { padding-top: .25rem; margin-top: .2rem; }
}
@media (prefers-reduced-motion: reduce) {
  .film { transition: none; }
}
</style>

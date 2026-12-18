<script setup lang="ts">
import { BookOpen, Folder, FolderOpen, Globe, ShoppingCart } from '@lucide/vue'
import type { HistoryYear } from './history'

defineProps<{ year: HistoryYear; title: string }>()
const domain = ref('')
const jokes = [
  'Мама просила позвонить, как только я выйду в интернет. Теперь сижу и думаю, как ей дозвониться.',
  '— Ты чего не спишь?\n— Качаю картинку.\n— А что на ней?\n— Пока небо.',
  'Поставил модем на беззвучный режим. Теперь о том, что я в интернете, узнаю по крику из соседней комнаты.',
]
const joke = ref(0)
const directory = [
  { name: 'Книги', label: 'Библиотека Мошкова', text: 'Книги, песни и рассказы о путешествиях' },
  { name: 'Юмор', label: 'Анекдоты из России', text: 'Свежая подборка шуток на каждый день' },
  { name: 'Обзоры', label: 'Вечерний Интернет', text: 'Дневник сетевых находок Антона Носика' },
]
const folder = shallowRef(directory[0])
const exact = ref(true)
const results = [
  ['Как работает ', 'модем', '?'],
  ['Инструкция к ', 'модему', ''],
  ['Клуб владельцев ', 'модемов', ''],
]
const cart = ref<string[]>([])
const books = ['Путешествие к центру Земли', 'Человек-невидимка', 'Машина времени']
const teasers = [
  { year: 1994, label: 'Книги', symbol: '✎', text: 'Коллекция текстов Максима Мошкова пополняется письмами читателей.' },
  { year: 1995, label: 'Связь', symbol: '↔', text: 'Узел на станции М9 соединил сети московских провайдеров.' },
  { year: 1997, label: 'Поиск', symbol: '⌕', text: 'Яндекс научился искать слова в разных падежах.' },
]
const news = shallowRef(teasers[0])
const themes = ['Звёзды', 'Тетрадь', 'Закат']
const theme = ref(0)
const name = ref('')
</script>

<template>
  <div class="desktop" :data-year="year">
    <div class="window">
      <div class="bar"><Globe :size="16" />{{ title }}<span aria-hidden="true">▣</span></div>
      <div v-if="year === 1994" class="inside domains">
        <b>Домен для России</b>
        <p>Какая зона появилась 7 апреля 1994 года?</p>
        <div class="choices">
          <button v-for="zone in ['.su', '.ru', '.рф']" :key="zone"
            :aria-pressed="domain === zone" @click="domain = zone">{{ zone }}</button>
        </div>
        <p role="status">{{ domain === '.ru' ? 'Верно! Теперь у России есть домен .ru.'
          : domain === '.su' ? 'Домен СССР зарегистрировали ещё в 1990-м.'
          : domain === '.рф' ? 'Слишком рано. Кириллический домен появится позже.' : 'Выбери один из трёх адресов.' }}</p>
      </div>
      <div v-else-if="year === 1995" class="inside humor">
        <b>Выпуск № 00{{ joke + 1 }}</b>
        <p role="status">{{ jokes[joke] }}</p>
        <button @click="joke = (joke + 1) % jokes.length">{{ joke === jokes.length - 1 ? 'К первому выпуску' : 'Ещё анекдот →' }}</button>
      </div>
      <div v-else-if="year === 1996" class="inside directory">
        <b>Каталог русского интернета</b>
        <div class="choices">
          <button v-for="item in directory" :key="item.name" :aria-pressed="folder === item"
            @click="folder = item">
            <component :is="folder === item ? FolderOpen : Folder" fill="#ffde6d" stroke-width="1.4" />
            {{ item.name }}
          </button>
        </div>
        <p role="status"><strong>{{ folder.label }}</strong>{{ folder.text }}</p>
      </div>
      <div v-else-if="year === 1997" class="inside search">
        <b>Поиск по запросу «модем»</b>
        <div class="choices">
          <button :aria-pressed="exact" @click="exact = true">Точное слово</button>
          <button :aria-pressed="!exact" @click="exact = false">Все формы</button>
        </div>
        <div role="status">
          <p>Найдено страниц — {{ exact ? 1 : results.length }}</p>
          <ul>
            <li v-for="row in results.slice(0, exact ? 1 : results.length)" :key="row[1]">
              {{ row[0] }}<mark>{{ row[1] }}</mark>{{ row[2] }}
            </li>
          </ul>
        </div>
      </div>
      <div v-else-if="year === 1998" class="inside store">
        <b><BookOpen :size="23" /> Фантастика</b>
        <label v-for="book in books" :key="book">
          <input v-model="cart" :value="book" type="checkbox" /> {{ book }}
        </label>
        <div class="basket">
          <span role="status"><ShoppingCart :size="18" />В корзине — {{ cart.length }}</span>
          <button :disabled="!cart.length" @click="cart = []">Очистить</button>
        </div>
      </div>
      <div v-else-if="year === 1999" class="inside press">
        <b>Сетевые вести</b>
        <div class="ears">
          <button v-for="teaser in teasers" :key="teaser.year" :aria-pressed="news === teaser"
            @click="news = teaser"><span aria-hidden="true">{{ teaser.symbol }}</span>{{ teaser.label }}</button>
        </div>
        <p role="status"><strong>{{ news.year }} год</strong> {{ news.text }}</p>
      </div>
      <div v-else class="inside workshop">
        <label>Заголовок <input v-model="name" type="text" maxlength="32" placeholder="Моя страничка" autocomplete="off" /></label>
        <div class="choices" role="group" aria-label="Фон страницы">
          <button v-for="(item, i) in themes" :key="item" :aria-pressed="i === theme" @click="theme = i">{{ item }}</button>
        </div>
        <div class="homepage" :data-theme="theme">
          <b>{{ name.trim() || 'Моя страничка' }}</b>
          <p>Добро пожаловать!</p>
          <span>Вы посетитель <samp>000007</samp></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.desktop {
  --desk: #006765;
  background: repeating-linear-gradient(135deg,#fff0 0 3px,#ffffff08 3px 4px), var(--desk);
  border: 1px solid #ffffff21; border-radius: 1.1rem; padding: 8% 6%;
  color: #16161e; font: 1rem/1.35 Arial, sans-serif; color-scheme: light;
}
[data-year="1994"] { --desk: #1e3855; }
[data-year="1996"] { --desk: #493774; }
[data-year="1998"] { --desk: #38456b; }
[data-year="1999"] { --desk: #295359; }
[data-year="2000"] { --desk: #504372; }
.window, button {
  background: #c4c5c7; border: 2px solid; border-color: #fff #313338 #313338 #fff;
  box-shadow: inset -1px -1px #86898c, inset 1px 1px #e7e7e7;
}
.window { padding: .22rem; box-shadow: .45rem .55rem #0004; }
.bar {
  display: flex; gap: .4rem; align-items: center; color: white; min-height: 1.75rem; padding: .23rem .45rem;
  background: linear-gradient(90deg,#070978,#1958a5); font-size: .87rem; font-weight: bold;
}
.bar svg { flex-shrink: 0; }
.bar span { margin-left: auto; }
.inside {
  display: flex; flex-direction: column; gap: 1rem; padding: 6%; margin-top: .22rem;
  min-height: 16rem; background: #fffffe; border: 2px inset #fff;
  font: 1.08rem/1.4 'Times New Roman', serif;
}
.inside b { font-size: 1.4rem; line-height: 1.2; color: #19176b; }
.choices { display: flex; flex-wrap: wrap; gap: .35rem; }
button {
  color: #16161e; padding: .43rem .66rem; font: 500 .92rem/1.25 Arial,sans-serif; min-height: 2.5rem;
}
button:hover:enabled { background: #e0e2e4; }
button[aria-pressed="true"], button:active:enabled { border-color: #444 #fff #fff #444; box-shadow: none; background: #e1e4f4; }
button:disabled { opacity: .58; }
:focus-visible { outline: 2px dashed #162cb9; outline-offset: 1px; }
.domains { background: #e5e5de; font-family: var(--font-mono); font-size: 1rem; }
.domains button { min-width: 27%; font: bold 1.06rem var(--font-mono); }
.domains p:last-child { font-size: .88rem; color: #19176b; }
.humor { background: #fffbdb; text-align: center; justify-content: space-between; }
.humor b { border-bottom: 2px dotted #ab8787; color: #8f0c17; padding-bottom: .65rem; }
.humor p { white-space: pre-line; text-align: left; }
.humor button { align-self: center; }
.directory { background: #f3f4fa; }
.directory b { text-align: center; }
.directory button { flex: 1 0 auto; display: grid; justify-items: center; gap: .28rem; font-size: .82rem; padding-inline: .35rem; }
.directory p { padding: .65rem; background: white; border: 2px inset #eee; font-size: 1rem; }
.directory strong { display: block; color: #172992; }
.search { min-height: 17rem; gap: .82rem; }
.search b { font-size: 1.2rem; font-family: Arial,sans-serif; }
.search p { font: .92rem Arial,sans-serif; margin-bottom: .55rem; }
.search ul { padding-left: 1.1rem; list-style: square; line-height: 1.6; }
mark { color: black; background: #fff282; }
.store { gap: .65rem; background: #fff9eb; }
.store b, .basket, .basket span, .store label { display: flex; align-items: center; gap: .55rem; }
.store b { color: #84512c; }
.store label { cursor: pointer; min-height: 2rem; }
.store input { accent-color: #212595; width: 1.14rem; height: 1.14rem; flex-shrink: 0; }
.basket { margin-top: auto; justify-content: space-between; border-top: 1px dotted; padding-top: .7rem; font: .88rem Arial,sans-serif; }
.press b { text-align: center; font-size: 1.8rem; color: #202033; letter-spacing: -.045em; border-bottom: 3px double; }
.ears { display: grid; grid-template-columns: repeat(3,1fr); gap: .4rem; }
.ears button { background: #ffe6bb; border: 2px solid #808080; box-shadow: none; color: #10134e; font-weight: bold; padding: .25rem; }
.ears button:nth-child(2) { background: #cef0dc; }
.ears button:nth-child(3) { background: #e2e0ff; }
.ears button[aria-pressed=true] { border-color: #151058; box-shadow: 0 3px #151058; }
.ears span { font-size: 1.1rem; margin-right: .25rem; }
.press strong { color: #97161f; }
.workshop { background: #d5d6db; font: .87rem Arial,sans-serif; gap: .68rem; padding: 4%; }
.workshop label { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: .55rem; }
.workshop input { background: white; color: black; border: 2px inset; padding: .43rem; width: 100%; min-width: 0; font-size: 1rem; }
.homepage { background: #0f1448; padding: 1.5rem .6rem; text-align: center; color: white; border: 2px inset; font-family: 'Times New Roman',serif; }
.homepage b { color: #ffee60; font-style: italic; font-size: 1.68rem; overflow-wrap: anywhere; }
.homepage[data-theme="0"] {
  background-image: radial-gradient(circle at 24% 19%,#fccb76 1px,transparent 1.7px),
    radial-gradient(circle at 63% 78%,white 1px,transparent 1.5px);
  background-size: 67px 51px, 47px 39px;
}
.homepage[data-theme="1"] {
  color: #121458; background: linear-gradient(#6d80e626 1px,transparent 1px),
    linear-gradient(90deg,#6d80e626 1px,transparent 1px),white; background-size: 16px 16px;
}
.homepage[data-theme="1"] b { color: #c13838; }
.homepage[data-theme="2"] { background: linear-gradient(#471777,#ac2348 75%,#ff9f5c); }
.homepage p { font-size: 1.1rem; margin: .45rem 0 1.25rem; }
.homepage span { background: #0d0c1a; padding: .34rem .5rem; color: white; }
.homepage samp { color: #87ff7c; letter-spacing: 2px; }
@media (max-width: 480px) {
  .desktop { padding: 6% 3.5%; }
  .inside { font-size: 1rem; padding: 5%; }
  .workshop, .domains, .bar { font-size: .84rem; }
  button { font-size: .84rem; padding: .4rem; }
  .basket { font-size: .8rem; }
  .ears span { display: block; margin: 0; }
}
</style>

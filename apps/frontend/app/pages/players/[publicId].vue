<script setup lang="ts">
import { nickAttrs } from '~/cosmetics'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Film,
  Flag,
  FlaskConical,
  Layers,
  ScanEye,
  MessagesSquare,
  Palette,
  Timer,
} from '@lucide/vue'
import { playerName, playerPath, type PlayerProfile } from '~/players'
import { origin } from '#shared/site'
import { memoryTime, moveUnit } from '~/composables/useMemory'
import { formatTime } from '~/composables/useReaction'

const id = String(useRoute().params.publicId)
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) {
  throw createError({ statusCode: 404 })
}
const { data, error } = await useFetch<PlayerProfile>('/progress/players/' + id, {
  baseURL: useRuntimeConfig().public.apiOrigin,
  credentials: 'omit',
  retry: 0,
  timeout: 6000,
})
if (error.value?.statusCode === 404) throw createError({ statusCode: 404 })
if (!data.value) throw createError({ statusCode: 503 })
const player = data.value
const name = playerName(player)
const { progress, stats } = player
const title = name + ' — профиль игрока — GORA Labs'
const description =
  'Уровень ' + progress.level + ' · ' + progress.xp + ' XP. Профиль игрока ' + name + ' в GORA Labs.'
const image = origin + '/art/mountain.webp'
useSeoMeta({
  title,
  description,
  robots: 'noindex, follow',
  ogType: 'profile',
  ogTitle: title,
  ogDescription: description,
  ogUrl: origin + playerPath(id),
  ogImage: image,
  ogImageAlt: 'GORA Labs',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image,
  twitterImageAlt: 'GORA Labs',
})

const accuracy = (v: number | null) => (v === null ? '—' : v.toLocaleString('ru-RU') + '%')
const results = !stats
  ? []
  : [
      {
        label: 'Старт Формулы-1',
        icon: Flag,
        value: formatTime(stats.bestStart),
        note: 'Успешных стартов — ' + stats.starts,
      },
      {
        label: 'Формула-1 · среднее за 5',
        icon: Timer,
        value: formatTime(stats.bestStartAverage),
        note: stats.starts < 5 ? `Успешных стартов — ${stats.starts} из 5` : 'Лучшая серия за всё время',
      },
      {
        label: 'Пиксельная память',
        icon: Layers,
        value:
          stats.bestMoves && stats.bestTime
            ? stats.bestMoves + ' ' + moveUnit(stats.bestMoves) + ' · ' + memoryTime(stats.bestTime)
            : '—',
        note: 'Побед — ' + stats.wins,
      },
      {
        label: 'Угадай игру по интерфейсу',
        icon: ScanEye,
        value: 'Угадано — ' + (stats.interfaceWins ?? 0),
        note: 'Первых попыток — ' + (stats.interfacePlayed ?? 0),
      },
      {
        label: 'Сложные выборы',
        icon: MessagesSquare,
        value: 'Ответов — ' + stats.votes,
        note: 'Одобренных вопросов — ' + stats.published,
      },
      {
        label: 'Угадай цвет',
        icon: Palette,
        value: accuracy(stats.heroAccuracy),
        note: 'Разных персонажей — ' + stats.heroes,
      },
      {
        label: 'Колба RGB',
        icon: FlaskConical,
        value: accuracy(stats.colorAccuracy),
        note: 'Зачтённых оттенков — ' + stats.colors,
      },
      {
        label: 'Кинодуэль',
        icon: Film,
        value: 'Турниров — ' + (stats.duels ?? 0),
        note: 'Участников в крупнейшем турнире — ' + (stats.largestDuel || '—'),
      },
      {
        label: 'Тесты',
        icon: BookOpen,
        value: 'Пройдено — ' + stats.tests,
        note: 'Прохождений с XP — ' + stats.quizzes,
      },
    ]
const copied = ref(false)
const copyFailed = ref(false)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    copyFailed.value = false
  } catch {
    copyFailed.value = true
  }
}
</script>

<template>
  <article class="shell catalog public-profile">
    <NuxtLink class="back" to="/leaderboard"><ArrowLeft :size="17" />Рейтинг игроков</NuxtLink>
    <div class="profile-banner">
      <ShopScene v-if="player.outfit?.background" class="outfit-cover" :art="player.outfit.background" />
      <div class="min-w-0">
        <div class="identity-row">
          <StyledAvatar
            :frame="player.outfit?.frame"
            :level-frame="player.outfit?.levelFrame"
            class="player-icon"
            :id="player.avatarSeed ?? player.publicId"
          />
          <div class="min-w-0">
            <p>Профиль игрока</p>
            <h1 v-bind="nickAttrs(player.outfit?.nickname)">{{ name }}</h1>
          </div>
        </div>
        <button class="share" @click="copyLink">
          <Check v-if="copied" :size="16" /><Copy v-else :size="16" />
          {{ copied ? 'Ссылка скопирована' : 'Скопировать ссылку' }}
        </button>
        <p v-if="copyFailed" class="mt-2 break-all text-sm text-muted" role="status">
          {{ origin + playerPath(id) }}
        </p>
      </div>
      <AccountLevel :progress="progress" public-view />
    </div>
    <section v-if="stats" aria-labelledby="player-stats" class="stats">
      <h2 id="player-stats">Статистика и рекорды</h2>
      <ul>
        <li v-for="item in results" :key="item.label">
          <h3><component :is="item.icon" :size="18" />{{ item.label }}</h3>
          <b>{{ item.value }}</b>
          <p>{{ item.note }}</p>
        </li>
      </ul>
    </section>
    <Achievements
      v-if="progress.achievements.length"
      :progress="progress"
      :seed="player.avatarSeed ?? player.publicId"
    />
    <p class="mt-6 text-sm text-muted">
      Только для просмотра на GORA. Дальнейшее распространение, сбор в сторонние базы и реклама запрещены.
      <NuxtLink class="text-accent" to="/legal/publication">Условия</NuxtLink>
    </p>
  </article>
</template>

<style scoped>
.public-profile {
  --gap: clamp(2.2rem, 4vw, 3.6rem);
}
.back,
.share,
.identity-row,
.stats h3 {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}
.back,
.share {
  font-size: 0.86rem;
  font-weight: 620;
}
.back {
  color: var(--color-accent);
}
.back:hover {
  text-decoration: underline;
}
.share {
  margin-top: 1.4rem;
  padding: 0.6rem 1rem;
  background: #111821cc;
  border: 1px solid #ffffff35;
  border-radius: 0.65rem;
}
.share:hover {
  color: var(--color-accent);
}
.outfit-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
}
.profile-banner:has(.outfit-cover)::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #070b16ef, #090d1944);
  z-index: -1;
}
.profile-banner {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: center;
  gap: 2rem;
  padding: clamp(1.6rem, 3vw, 3rem);
  margin-top: 1.3rem;
  border-radius: 1.35rem;
  border: 1px solid #ffffff20;
  background:
    linear-gradient(90deg, #0d111bea, #0a102269),
    url('/art/mountain.webp') center 42% / cover;
}
.identity-row {
  gap: 1.1rem;
  display: flex;
}
.identity-row:has([data-shape]) {
  gap: clamp(1.2rem, 2vw, 1.65rem);
}
.player-icon {
  width: clamp(4.5rem, 7vw, 6rem);
}
.identity-row p {
  color: #ccd5e4;
  font-size: 0.88rem;
  margin-bottom: 0.25rem;
}
h1 {
  font-size: clamp(1.5rem, 2.8vw, 2.5rem);
  line-height: 1.2;
  font-weight: 780;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}
.stats {
  margin-block: var(--gap);
  font-variant-numeric: tabular-nums;
}
.stats h2 {
  font-weight: 750;
  font-size: clamp(1.45rem, 2vw, 1.85rem);
  letter-spacing: -0.04em;
  margin-bottom: 1.25rem;
}
.stats ul {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}
.stats li {
  background: #11151d;
  border: 1px solid #ffffff14;
  border-radius: 1rem;
  padding: 1.35rem;
}
.stats h3 {
  font-size: 0.93rem;
  font-weight: 640;
}
.stats h3 svg {
  color: var(--color-accent);
  flex: none;
}
.stats b {
  display: block;
  margin-block: 0.8rem 0.3rem;
  font-size: clamp(1.07rem, 1.6vw, 1.4rem);
  letter-spacing: -0.025em;
}
.stats p {
  font-size: 0.85rem;
  color: #b2b9c8;
}
@media (max-width: 920px) {
  .stats ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .profile-banner {
    grid-template-columns: 100%;
    gap: 1.2rem;
    padding: 1.2rem;
    background-position: 70% 40%;
  }
  .share {
    margin-top: 1rem;
    font-size: 0.82rem;
  }
  .stats ul {
    gap: 0.65rem;
  }
  .stats li {
    padding: 0.95rem;
  }
}
@media (max-width: 550px) {
  .stats ul {
    grid-template-columns: 100%;
  }
  .stats li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    justify-content: space-between;
  }
  .stats b {
    margin: 0;
    font-size: 0.92rem;
  }
  .stats p {
    width: 100%;
    font-size: 0.8rem;
  }
}
</style>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { nickAttrs } from '~/cosmetics'
import { ArrowUpRight, Award, Crown, RefreshCw, Trophy, Zap } from '@lucide/vue'
import { useSession } from '~/account'
import { playerName, playerPath, type XpBoard } from '~/players'

const { account } = useSession()
const route = useRoute()
const categories = [
  { id: 'xp', title: 'Опыт', path: '/leaderboard' },
  { id: 'start', title: 'Формула-1', path: '/leaderboard?game=start' },
  { id: 'memory', title: 'Память', path: '/leaderboard?game=memory' },
] as const
const { allowed, admin, controls } = useAvailability()
const boards = computed(() => categories.filter(c => c.id === 'xp' || allowed(c.id)))
const game = computed(() => boards.value.find(item => item.id === route.query.game)?.id ?? 'xp')
const { data, error, status, refresh } = await useFetch<XpBoard>('/progress/leaderboard', {
  baseURL: useRuntimeConfig().public.apiOrigin,
  credentials: admin.value && controls.value.maintenance ? 'include' : 'omit',
  headers: admin.value && controls.value.maintenance ? { 'X-Gora-Client': 'web' } : undefined,
  retry: 0,
  timeout: 6000,
  immediate: game.value === 'xp',
})
watch(game, tab => {
  if (tab === 'xp') void refresh()
})
const { state: legal } = useLegal()
const mine = computed(() => (legal.value?.visibility.profile ? account.value?.publicId : undefined))
</script>

<template>
  <section class="shell catalog ranking" aria-labelledby="ranking-title">
    <div class="ranking-header">
      <div>
        <h1 id="ranking-title" class="page-title"><Trophy />Рейтинг игроков</h1>
        <p>Лучшие результаты за всё время. Смотреть можно без регистрации.</p>
      </div>
      <button
        v-if="game === 'xp'"
        class="icon-btn"
        title="Обновить рейтинг"
        aria-label="Обновить рейтинг"
        :disabled="status === 'pending'"
        @click="refresh()"
      >
        <RefreshCw :size="19" :class="{ 'animate-spin': status === 'pending' }" />
      </button>
    </div>
    <nav class="boards" aria-label="Выбери рейтинг">
      <NuxtLink
        v-for="item in boards"
        :key="item.id"
        :to="item.path"
        :aria-current-value="game === item.id ? 'page' : 'false'"
        >{{ item.title }}</NuxtLink
      >
    </nav>
    <PublicGameBoard v-if="game !== 'xp'" :key="game" :game="game" />
    <div v-else-if="error" class="placeholder" role="alert">
      Рейтинг временно недоступен.
      <button class="btn secondary" @click="refresh()">Повторить</button>
    </div>
    <div v-else-if="!data" class="placeholder" role="status">Загружаем рейтинг…</div>
    <div v-else-if="!data.top.length" class="placeholder">
      <Trophy :size="36" class="text-accent" />
      <h2>Первое место пока свободно</h2>
      <p>Здесь появятся игроки, которые заработали XP и открыли свой результат.</p>
      <NuxtLink class="btn primary" to="/games">Выбрать игру</NuxtLink>
    </div>
    <div v-else class="table-wrap">
      <div class="row headings" aria-hidden="true">
        <span>Место</span><span>Игрок</span><span>Уровень</span><span>Достижения</span><span>Опыт</span>
      </div>
      <ol>
        <li v-for="(entry, i) in data.top" :key="entry.publicId ?? i">
          <component
            :is="entry.publicId ? NuxtLink : 'div'"
            class="row player"
            :class="{ mine: entry.publicId === mine }"
            :data-rank="entry.rank"
            :to="entry.publicId ? playerPath(entry.publicId) : undefined"
          >
            <span class="rank">
              <Crown v-if="entry.rank === 1" :size="16" aria-hidden="true" />
              <span class="sr-only">Место </span>{{ entry.rank }}
            </span>
            <span class="person">
              <StyledAvatar
                v-if="entry.publicId"
                :frame="entry.outfit?.frame"
                :level-frame="entry.outfit?.levelFrame"
                class="portrait"
                :id="entry.avatarSeed ?? entry.publicId"
              />
              <span class="truncate" v-bind="nickAttrs(entry.outfit?.nickname)" :title="playerName(entry)">{{
                playerName(entry)
              }}</span>
              <small v-if="entry.publicId === mine">ты</small>
            </span>
            <span class="metric"
              ><span class="sr-only">Уровень </span><span class="abbr" aria-hidden="true">Ур. </span
              >{{ entry.level }}</span
            >
            <span class="metric"
              ><Award :size="18" /><span class="sr-only">Достижений </span>{{ entry.unlocked ?? '—' }}</span
            >
            <strong><Zap :size="15" fill="currentColor" />{{ entry.xp.toLocaleString('ru-RU') }} XP</strong>
            <ArrowUpRight v-if="entry.publicId" class="arrow" :size="18" />
          </component>
        </li>
      </ol>
    </div>
    <p v-if="game === 'xp' && data?.top.length" class="mt-4 text-muted text-sm">
      В топе XP участвуют игроки, у которых включён показ в рейтингах. При равном XP игроки делят место.
      <NuxtLink to="/legal/publication" class="text-accent">Как работает рейтинг</NuxtLink>
    </p>
    <div class="links">
      <NuxtLink v-if="mine" :to="playerPath(mine)"
        >Мой публичный профиль <ArrowUpRight :size="17"
      /></NuxtLink>
      <NuxtLink v-else-if="account" to="/privacy-settings">Настроить видимость</NuxtLink>
      <NuxtLink v-else to="/login">Войти и получать XP <ArrowUpRight :size="17" /></NuxtLink>
      <NuxtLink to="/games">Мини-игры <ArrowUpRight :size="17" /></NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.ranking {
  max-width: 65rem;
  font-variant-numeric: tabular-nums;
}
.boards {
  display: flex;
  gap: 0.3rem;
  padding: 0.3rem;
  width: fit-content;
  max-width: 100%;
  margin-bottom: 1.25rem;
  border-radius: 1rem;
  background: #151a22;
}
.boards a {
  font-size: clamp(0.8rem, 3vw, 0.93rem);
  padding: 0.65rem clamp(0.58rem, 2.5vw, 1.3rem);
  color: #b7c1ce;
  border-radius: 0.72rem;
  font-weight: 650;
}
.boards a[aria-current='page'] {
  color: #101706;
  background: var(--color-accent);
}
.ranking-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 2rem;
}
.ranking-header p,
.placeholder p {
  color: #acb4c1;
  margin-top: 0.6rem;
  font-size: 0.94rem;
  line-height: 1.6;
}
.ranking-header button {
  border: 1px solid #ffffff25;
  background: var(--color-panel);
}
.table-wrap,
.placeholder {
  overflow: hidden;
  border: 1px solid #ffffff17;
  background: #11151d;
  border-radius: 1.2rem;
}
.placeholder {
  display: grid;
  justify-items: center;
  padding: 3rem 1.5rem;
  text-align: center;
  gap: 1rem;
}
.placeholder h2 {
  font-size: 1.4rem;
  font-weight: 720;
}
.row {
  display: grid;
  grid-template-columns: 4rem minmax(0, 1fr) 6rem 8rem 9rem 1.25rem;
  gap: clamp(0.6rem, 1.5vw, 1.5rem);
  align-items: center;
  padding: 0.95rem 1.6rem;
}
.headings {
  color: #b0b7c5;
  font-size: 0.8rem;
  background: #161b25;
}
.headings span:is(:first-child, :nth-child(3), :nth-child(4)) {
  text-align: center;
}
.headings span:last-child {
  text-align: right;
}
.player {
  border-top: 1px solid #ffffff0f;
  transition: background-color 0.16s;
  font-weight: 620;
}
.player:focus-visible {
  outline-offset: -3px;
}
.player[data-rank='1'] {
  --prize: #ffda74;
  background: linear-gradient(90deg, #ffce4610, transparent 70%);
}
.player[data-rank='2'] {
  --prize: #d7ecff;
}
.player[data-rank='3'] {
  --prize: #ffaf83;
}
.rank,
.metric,
.person,
.row strong,
.links a {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.rank {
  justify-self: center;
  gap: 0.24rem;
  padding: 0.35rem 0.55rem;
  min-width: 2.15rem;
  border-radius: 0.6rem;
  font-weight: 750;
  font-size: 0.95rem;
}
.rank,
.metric {
  justify-content: center;
  color: #b8c1cf;
}
.player:is([data-rank='1'], [data-rank='2'], [data-rank='3']) .rank {
  color: var(--prize);
  background: color-mix(in srgb, var(--prize) 12%, transparent);
}
.metric svg {
  color: #98a4b8;
}
.person {
  min-width: 0;
  font-weight: 700;
  gap: 0.8rem;
}
.portrait {
  width: 3rem;
}
small {
  color: var(--color-accent);
  font-size: 0.71rem;
  text-transform: uppercase;
}
strong {
  color: var(--color-accent);
  justify-content: end;
  white-space: nowrap;
}
.arrow {
  color: #939fb4;
}
.mine {
  box-shadow: inset 3px 0 var(--color-accent);
}
.player:hover {
  background-color: #1a222e;
}
.player:hover :is(.person, .arrow),
.links a:hover {
  color: var(--color-accent);
}
.links {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.35rem;
  color: #bac3d0;
  font-size: 0.9rem;
  font-weight: 600;
}
.abbr {
  display: none;
}
@media (max-width: 860px) {
  .row {
    grid-template-columns: 3rem minmax(0, 1fr) 5rem 6rem 7rem 1rem;
    padding: 0.8rem 1rem;
  }
  .person {
    gap: 0.6rem;
  }
}
@media (max-width: 690px) {
  .headings {
    display: none;
  }
  .row {
    grid-template-columns: 2rem 3.5rem minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    gap: 0.25rem 0.55rem;
    padding: 0.95rem 0.8rem;
  }
  .ranking-header {
    align-items: start;
    margin-bottom: 1.35rem;
  }
  .ranking-header p {
    font-size: 0.84rem;
  }
  .rank {
    grid-row: 1 / 3;
    padding: 0.28rem;
    min-width: 1.8rem;
  }
  .person {
    grid-column: 2 / 4;
    font-size: 0.91rem;
  }
  .portrait {
    width: 1.75rem;
  }
  .abbr {
    display: inline;
  }
  .metric {
    grid-row: 2;
    justify-content: start;
    font-size: 0.78rem;
    gap: 0.24rem;
  }
  .metric svg {
    width: 15px;
  }
  strong {
    grid-column: 4;
    grid-row: 1 / 3;
    font-size: 0.88rem;
  }
  .arrow,
  strong svg,
  .rank svg {
    display: none;
  }
  .links {
    font-size: 0.82rem;
  }
}
</style>

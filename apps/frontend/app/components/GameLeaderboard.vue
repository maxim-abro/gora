<script setup lang="ts">
import { nickAttrs } from '~/cosmetics'
import { ArrowUpRight, Flag, RefreshCw, Trophy } from '@lucide/vue'
import { playerPath } from '~/players'
import { formatTime as format, type Standings } from '~/composables/useReaction'
import { memoryTime, moveUnit, type MemoryBoard } from '~/composables/useMemory'

const props = defineProps<{
  board?: Standings | MemoryBoard
  memory?: boolean
  personal?: boolean
  loading: boolean
  busy: boolean
  unavailable: boolean
}>()
defineEmits<{ refresh: [] }>()
const byAverage = defineModel<boolean>('byAverage', { default: false })
const ranking = computed(() => {
  if (!byAverage.value) return props.board
  return props.board && 'average' in props.board ? props.board.average : undefined
})
const starts = computed(() => {
  const me = props.board?.me
  return me && 'recent' in me ? me.recent.length : 0
})
const failed = computed(() => props.unavailable || (byAverage.value && !props.loading && !ranking.value))
type Player = { pilot: string } | { player: string }
const id = (player: Player) => ('pilot' in player ? player.pilot : player.player)
const isMine = (player: Player) => !!ranking.value?.me && id(player) === id(ranking.value.me)
const guestName = (player: Player) => (props.memory ? 'Игрок ' : 'Пилот ') + id(player).padStart(3, '0')
</script>

<template>
  <aside class="board" :class="{ memory }" aria-labelledby="leaders-title">
    <div class="board-head">
      <Trophy :size="20" aria-hidden="true" />
      <h3 id="leaders-title">Топ-10</h3>
      <button
        type="button"
        class="icon-btn"
        :disabled="loading || busy"
        title="Обновить рейтинг"
        aria-label="Обновить рейтинг"
        @click="$emit('refresh')"
      >
        <RefreshCw :size="17" :class="{ 'animate-spin': loading }" />
      </button>
    </div>
    <div v-if="!memory" class="race-modes" role="group" aria-label="Рейтинг Формулы-1">
      <button type="button" :aria-pressed="!byAverage" :disabled="busy || loading" @click="byAverage = false">
        Лучший старт
      </button>
      <button type="button" :aria-pressed="byAverage" :disabled="busy || loading" @click="byAverage = true">
        Среднее за 5
      </button>
    </div>
    <p v-if="memory" class="board-note">При равенстве ходов решает время</p>
    <p v-else class="board-note" aria-live="polite">
      {{ byAverage ? 'Лучшее среднее за 5 успешных стартов подряд' : 'Лучшее время каждого пилота' }}
    </p>
    <div v-if="ranking?.me" class="my-place" role="status">
      <span>Твоё место</span>
      <strong
        >{{ ranking.me.rank }} <small>из {{ ranking.players }}</small></strong
      >
    </div>
    <div v-else-if="byAverage && personal && !failed && !loading" class="my-place" role="status">
      <span>Стартов для зачёта</span>
      <strong>{{ starts }} <small>из 5</small></strong>
    </div>
    <div v-if="ranking?.me && typeof ranking.me.best !== 'number'" class="best">
      <span>Личный рекорд</span>
      <b
        >{{ ranking.me.best.moves }} {{ moveUnit(ranking.me.best.moves) }} ·
        {{ memoryTime(ranking.me.best.ms) }}</b
      >
    </div>
    <div v-else-if="byAverage && typeof ranking?.me?.best === 'number'" class="best">
      <span>Твоё лучшее среднее</span>
      <b>{{ format(ranking.me.best) }}</b>
    </div>
    <p v-if="failed" class="board-error" role="status">Рейтинг недоступен. Попробуй обновить позже.</p>
    <div v-if="memory && ranking?.top.length" class="columns" aria-hidden="true">
      <span>№</span><span>Игрок</span><span>Ходы</span><span>Время</span>
    </div>
    <ol v-if="ranking?.top.length" class="leader-list">
      <li v-for="entry in ranking.top" :key="id(entry)" :class="{ mine: isMine(entry) }">
        <span class="position" :data-rank="entry.rank">{{ entry.rank }}</span>
        <span class="pilot-name">
          <NuxtLink
            v-if="entry.publicId"
            class="profile-link"
            :to="playerPath(entry.publicId)"
            :title="'Профиль игрока · ' + (entry.nickname || guestName(entry))"
          >
            <StyledAvatar
              :frame="entry.outfit?.frame"
              :level-frame="entry.outfit?.levelFrame"
              class="ranking-avatar"
              :id="entry.avatarSeed ?? entry.publicId"
            />
            <span class="truncate" v-bind="nickAttrs(entry.outfit?.nickname)">{{
              entry.nickname || guestName(entry)
            }}</span>
          </NuxtLink>
          <span v-else class="truncate">{{ entry.nickname || guestName(entry) }}</span>
          <small v-if="isMine(entry)">ты</small>
        </span>
        <template v-if="'moves' in entry">
          <b
            >{{ entry.moves }}<span class="sr-only"> {{ moveUnit(entry.moves) }}</span></b
          >
          <b>{{ memoryTime(entry.ms) }}</b>
        </template>
        <b v-else>{{ format(entry.ms) }}</b>
      </li>
    </ol>
    <div v-else-if="!failed" class="no-scores">
      <Flag :size="32" aria-hidden="true" />
      <p v-if="loading">Загружаем результаты…</p>
      <template v-else>
        <strong>Пока нет результатов</strong>
        <p v-if="byAverage">Сделай 5 успешных стартов, чтобы попасть в рейтинг.</p>
        <p v-else>
          {{
            memory
              ? 'Собери все пары, чтобы попасть в рейтинг.'
              : 'Дождись, пока погаснут огни, и займи первое место.'
          }}
        </p>
      </template>
    </div>
    <NuxtLink
      v-if="ranking?.top.some(p => p.nickname || p.publicId)"
      class="mt-2 inline-flex items-center gap-1 text-xs text-muted"
      to="/legal/publication"
      target="_blank"
    >
      Данные игроков только для просмотра <ArrowUpRight :size="14" aria-hidden="true" />
    </NuxtLink>
  </aside>
</template>

<style scoped>
.board {
  display: flex;
  flex-direction: column;
  border-left: 1px solid #a9c9de29;
  padding: 1.25rem 1.15rem 1rem;
  background: #0e1926;
}
.board-head {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--mint);
}
.board-head h3 {
  color: #f6f9fc;
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: -0.04em;
}
.board-head .icon-btn {
  margin-left: auto;
  margin-right: -0.45rem;
  width: 2rem;
  height: 2rem;
  color: #a9bed0;
}
.board-head .icon-btn:hover {
  color: var(--mint);
}
.board-head button:disabled {
  opacity: 0.55;
  cursor: default;
}
.race-modes {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.2rem;
  width: min(100%, 22rem);
  margin: 0.7rem 0 0.25rem;
  padding: 0.2rem;
  border: 1px solid #a9c9de29;
  border-radius: 0.8rem;
  background: #080f18;
}
.race-modes button {
  min-height: 2.2rem;
  padding: 0.3rem 0.2rem;
  border-radius: 0.6rem;
  color: #b9c9da;
  font-size: 0.8rem;
  font-weight: 650;
  line-height: 1.2;
}
.race-modes button:enabled:hover {
  background: #a9c9de19;
  color: white;
}
.race-modes button[aria-pressed='true'],
.race-modes button[aria-pressed='true']:hover {
  background: var(--mint);
  color: #081c19;
}
.race-modes button:disabled {
  cursor: default;
}
.board-note,
.board-error,
.no-scores p {
  font-size: 0.82rem;
  color: #a5b8cb;
  line-height: 1.5;
}
.board-note {
  margin: 0.25rem 0 1rem;
}
.board-error {
  color: #ffaaa6;
  margin-bottom: 0.5rem;
}
.my-place {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.7rem 0.8rem;
  margin-bottom: 0.65rem;
  background: #53efbe10;
  border: 1px solid #53efbe40;
  border-radius: 0.7rem;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--mint);
}
.my-place strong {
  font: 700 1.15rem var(--font-mono);
}
.my-place small {
  font: 500 0.8rem var(--font-sans);
  color: #acccce;
}
.leader-list {
  font-size: 0.86rem;
  font-weight: 550;
}
.leader-list li {
  display: grid;
  gap: 0.5rem;
  align-items: center;
  grid-template-columns: 1.85rem 1fr auto;
  border-bottom: 1px solid #a9c9de18;
  padding: 0.39rem 0.1rem;
}
.leader-list li:last-child {
  border: 0;
}
.pilot-name {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.2rem;
}
.ranking-avatar {
  width: 1.5rem;
}
.profile-link {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 0.4rem;
  text-decoration: underline;
  text-decoration-color: #ffffff52;
  text-underline-offset: 0.22rem;
}
.profile-link:hover {
  color: var(--mint);
  text-decoration-color: currentColor;
}
.leader-list .mine {
  color: var(--mint);
}
.leader-list small {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  padding-left: 0.2rem;
}
.leader-list b {
  font: 500 0.98rem var(--font-mono);
  white-space: nowrap;
}
.position {
  display: grid;
  place-items: center;
  height: 1.55rem;
  width: 1.55rem;
  font: 600 0.86rem var(--font-mono);
  color: #9bb0c3;
  border-radius: 0.4rem;
}
.position[data-rank='1'] {
  color: #ffda74;
  background: #ffda7420;
}
.position[data-rank='2'] {
  color: #d7ecff;
  background: #d7ecff1c;
}
.position[data-rank='3'] {
  color: #ffaf83;
  background: #ffaf831c;
}
.no-scores {
  margin: auto;
  padding: 1.5rem 0 2rem;
  max-width: 14rem;
  display: grid;
  justify-items: center;
  gap: 0.55rem;
  text-align: center;
}
.no-scores svg {
  color: var(--mint);
  margin-bottom: 0.5rem;
}
.no-scores strong {
  font-size: 0.97rem;
}
@media (max-width: 855px) {
  .board {
    border-left: 0;
    border-top: 1px solid #a9c9de29;
    padding: 1rem 1.3rem;
  }
  .no-scores {
    padding: 0.6rem 0 1rem;
    max-width: 20rem;
  }
  .no-scores svg {
    display: none;
  }
  .board-note {
    margin-bottom: 0.7rem;
  }
}
.memory {
  --mint: var(--color-accent);
  background: #101319;
  border-color: var(--color-line);
}
.memory .my-place {
  background: #80ed450b;
  border-color: #80ed4538;
}
.best {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0.15rem 0.9rem;
  font-size: 0.78rem;
  color: var(--color-muted);
}
.best b {
  color: white;
  font-variant-numeric: tabular-nums;
}
.memory .leader-list li,
.columns {
  display: grid;
  grid-template-columns: 1.8rem minmax(0, 1fr) 2.4rem 5.25rem;
  gap: 0.4rem;
  padding-inline: 0.1rem;
}
.memory .leader-list b {
  text-align: right;
  font-size: 0.91rem;
}
.columns {
  color: var(--color-muted);
  font-size: 0.74rem;
  margin-bottom: 0.25rem;
}
.columns span:first-child {
  text-align: center;
}
.columns span:nth-last-child(-n + 2) {
  text-align: right;
}
@media (max-width: 400px) {
  .memory {
    padding-inline: 0.9rem;
  }
  .memory .leader-list li,
  .columns {
    grid-template-columns: 1.6rem minmax(0, 1fr) 2.1rem 4.8rem;
    gap: 0.25rem;
  }
  .memory .leader-list,
  .memory .leader-list b {
    font-size: 0.8rem;
  }
  .best {
    flex-wrap: wrap;
  }
}
</style>

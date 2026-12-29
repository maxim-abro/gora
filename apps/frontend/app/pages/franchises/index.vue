<script setup lang="ts">
import type { FranchiseCard } from '@gora/shared'
import { ArrowUpRight, Clapperboard, Gamepad2, LibraryBig } from '@lucide/vue'
import { useLibrary, categories, years, countLabel } from '~/modules/franchises/library'

import Cover from '~/modules/franchises/Cover.vue'

const { load } = useLibrary()
const filters = { all: 'Все', games: 'Игры', films: 'Кино' } as const
const filter = ref<keyof typeof filters>('all')
const { data, error, refresh, status } = await useAsyncData('franchises', () => load<FranchiseCard[]>(''))
const rows = computed(() =>
  (data.value ?? []).filter(
    f => filter.value === 'all' || f.category === 'mixed' || f.category === filter.value,
  ),
)
</script>
<template>
  <section class="shell catalog">
    <header class="catalog-header">
      <h1 class="page-title"><LibraryBig aria-hidden="true" />Истории франшиз</h1>
      <div class="filters" role="group" aria-label="Категории">
        <button v-for="(label, id) in filters" :key="id" :aria-pressed="filter === id" @click="filter = id">
          {{ label }}
        </button>
      </div>
    </header>
    <div v-if="error" class="empty" role="status">
      Не удалось загрузить истории. <button class="text-accent" @click="refresh()">Повторить</button>
    </div>
    <div v-else-if="!rows.length" class="empty">
      {{ status === 'pending' ? 'Загружаем…' : 'Здесь пока нет опубликованных франшиз.' }}
    </div>
    <div v-else class="shelf">
      <NuxtLink v-for="item in rows" :key="item.slug" class="book" :to="'/franchises/' + item.slug">
        <div class="artwork">
          <Cover :source="item.cover" width="420" height="540" class="wash" alt="" />
          <div class="posters" aria-hidden="true">
            <Cover
              v-for="(src, i) in [item.cover, ...item.posters]"
              :key="i"
              :source="src"
              alt=""
              width="280"
              height="356"
              :class="'p' + i"
            />
          </div>
          <span class="kind"
            ><component
              :is="item.category === 'films' ? Clapperboard : Gamepad2"
              :size="16"
              aria-hidden="true"
            />{{ categories[item.category] }}</span
          >
        </div>
        <div class="description">
          <div class="meta">
            <span v-if="item.total">{{ years(item.first, item.last) }}</span>{{ countLabel(item.total) }}
          </div>
          <h2>{{ item.title }} <ArrowUpRight :size="24" aria-hidden="true" /></h2>
          <p>{{ item.summary }}</p>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
<style scoped>
.shelf {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}
.book {
  display: flex;
  flex-direction: column;
  isolation: isolate;
  border: 1px solid var(--color-line);
  border-radius: 20px;
  overflow: hidden;
  background: var(--color-panel);
  transition: border-color 0.25s;
}
.book:hover,
.book:focus-visible {
  border-color: var(--color-accent);
}
.artwork {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: #151728;
}
.wash {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(24px) saturate(1.7);
  transform: scale(1.2);
  opacity: 0.56;
  z-index: -1;
}
.artwork:after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 22%;
  background: linear-gradient(transparent, var(--color-panel));
}
.posters {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  aspect-ratio: 2.3;
  min-height: 180px;
  padding-top: 5%;
  background:
    linear-gradient(120deg, #0b0c1a55, transparent),
    repeating-linear-gradient(130deg, #ffffff06 0 1px, transparent 1px 22px);
}
.posters img {
  position: absolute;
  top: 10%;
  height: 86%;
  width: auto;
  max-width: 48%;
  object-fit: cover;
  border: 1px solid #fff3;
  box-shadow: 0 12px 30px #030510a6;
  border-radius: 6px;
  transition: transform 0.28s;
}
.posters .p0 {
  z-index: 1;
}
.p1,
.p2 {
  scale: 0.86;
  translate: -79% 9%;
  rotate: -11deg;
}
.p2 {
  translate: 79% 9%;
  rotate: 11deg;
}
.book:hover .p0 {
  transform: translateY(-5%);
}
.kind {
  position: absolute;
  top: 14px;
  left: 15px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #0a0c12e6;
  border: 1px solid #ffffff24;
  font-weight: 650;
  font-size: 12px;
  padding: 6px 11px;
  border-radius: 25px;
  z-index: 2;
}
.description {
  padding: 18px clamp(18px, 2vw, 28px) 25px;
  overflow-wrap: anywhere;
}
.meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  font-weight: 650;
  color: var(--color-muted);
}
.meta span {
  color: var(--color-accent);
  padding-right: 12px;
  border-right: 1px solid #ffffff40;
}
h2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 9px 0;
  font-size: clamp(23px, 2vw, 30px);
}
h2 svg {
  color: var(--color-accent);
  flex-shrink: 0;
}
.description p {
  color: #babfcb;
  line-height: 1.55;
  font-size: 14px;
}
.filters button {
  font-size: 14px;
  font-weight: 650;
  padding: 9px 18px;
  border: 1px solid var(--color-line);
  border-radius: 11px;
  background: var(--color-panel);
  flex-grow: 1;
}
.filters button:hover {
  border-color: var(--color-accent);
}
.filters button[aria-pressed='true'] {
  background: var(--color-accent);
  color: #101509;
}
@media (max-width: 800px) {
  .shelf {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .posters img {
    transition: none;
  }
}
</style>

<script setup lang="ts">
import { ArrowRight, Clapperboard, Gamepad2, Layers, Smile } from '@lucide/vue'
import { categories, heroesIn, type Category } from './heroes'

defineEmits<{ select: [id: Category] }>()
const art = {
  all: { icon: Layers, color: '#80ed45' },
  games: { icon: Gamepad2, color: '#65c9ff' },
  movies: { icon: Clapperboard, color: '#ffac74' },
  cartoons: { icon: Smile, color: '#c79bff' },
}
const options = categories.map(category => ({
  ...category, ...art[category.id], count: heroesIn(category.id).length,
}))
function unit(count: number) {
  if (count % 100 >= 11 && count % 100 <= 14) return 'персонажей'
  return count % 10 === 1 ? 'персонаж' : [2, 3, 4].includes(count % 10) ? 'персонажа' : 'персонажей'
}
</script>

<template>
  <section class="picker" aria-labelledby="category-heading">
    <h3 id="category-heading">Выбери категорию</h3>
    <p>Вспомни цвет детали на персонаже и подбери его с помощью трёх ползунков.</p>
    <div class="options">
      <button v-for="item in options" :key="item.id" :disabled="!item.count"
        :style="{ '--tint': item.color }" @click="$emit('select', item.id)">
        <span class="icon"><component :is="item.icon" :size="26" /></span>
        <ArrowRight v-if="item.count" class="arrow" :size="20" />
        <strong>{{ item.name }}</strong>
        <span>{{ item.count ? item.count + ' ' + unit(item.count) : 'Пока нет персонажей' }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.picker { padding: clamp(1.2rem, 4vw, 2.25rem); }
h3 { font-size: clamp(1.35rem, 4vw, 1.9rem); font-weight: 750; line-height: 1.2; letter-spacing: -.035em; }
p { color: #bbc2cd; margin: .7rem 0 1.45rem; font-size: .93rem; line-height: 1.55; text-wrap: pretty; }
.options { display: grid; grid-template-columns: 1fr 1fr; gap: .9rem; }
button {
  position: relative; display: flex; flex-direction: column; gap: .25rem; text-align: left;
  border-radius: 1rem; padding: 1.25rem; color: #c2c9d4; font-size: .84rem;
  background: radial-gradient(ellipse at top left, color-mix(in srgb, var(--tint) 11%, transparent), transparent 92%), #171c26;
  border: 1px solid color-mix(in srgb, var(--tint) 35%, #1b2330);
  transition: border-color .15s, background-color .15s;
}
button:enabled:hover { border-color: var(--tint); background-color: #242b36; }
.icon { display: grid; place-items: center; width: 2.9rem; height: 2.9rem; border-radius: .85rem; color: var(--tint); background: color-mix(in srgb, var(--tint) 12%, transparent); }
strong { margin-top: .8rem; color: white; font-size: 1.18rem; letter-spacing: -.03em; }
.arrow { position: absolute; top: 1.2rem; right: 1.2rem; color: var(--tint); }
button:disabled { background: #151921; border-color: #ffffff12; color: #949dae; }
button:disabled .icon { opacity: .62; }
button:disabled strong { color: #b2b8c5; }
@media (max-width: 530px) {
  .options { grid-template-columns: 100%; gap: .65rem; }
  button { display: grid; grid-template-columns: auto minmax(0,1fr) auto; gap: .1rem .9rem; align-items: center; padding: .88rem; font-size: .79rem; }
  .icon { grid-row: 1 / 3; }
  strong { margin: 0; font-size: 1.05rem; }
  button span:last-child { grid-column: 2; }
  .arrow { position: static; grid-column: 3; grid-row: 1 / 3; }
  p { font-size: .86rem; margin-bottom: 1.1rem; }
}
</style>

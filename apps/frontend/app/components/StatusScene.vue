<script setup lang="ts">
import { ArrowLeft, Gamepad2, LogIn, RefreshCw } from '@lucide/vue'

const props = defineProps<{ mode: 'missing' | 'hidden' | 'maintenance' }>()
const maintenance = computed(() => props.mode === 'maintenance')
const scenes = {
  missing: {
    title: 'Страница не найдена',
    lines: ['Попросили его удалить куки.', 'Он съел всю страницу.'],
    jokes: [
      'А что такое куки?',
      'Я только краешек…',
      'А можно ещё вкладку?',
      'Ме-е-ня тут не было.',
      'Ctrl + Z пробовали?',
    ],
  },
  hidden: {
    title: 'Раздел временно недоступен',
    lines: ['На этой тропе пока обеденный перерыв.', 'Загляни позже или выбери другую игру.'],
    jokes: ['У меня обед!', 'Тут очередь за мной.', 'Ещё один кусочек…'],
  },
  maintenance: {
    title: 'Технические работы',
    lines: ['Нашли причину обрыва связи.', 'Она в каске и всё отрицает.'],
    jokes: [
      'Само перегрызлось!',
      'А у меня всё работает.',
      'Синий был вкуснее.',
      'Ме-е-стами работает.',
      'Теперь только Wi-Fi.',
    ],
  },
}
const scene = computed(() => scenes[props.mode])
const line = ref(0)
function talk() {
  line.value = (line.value + 1) % scene.value.jokes.length
}
function reload() {
  window.location.reload()
}
useSeoMeta({
  title: () => scene.value.title + ' — GORA Labs',
  description: () =>
    maintenance.value
      ? 'Обновляем GORA. Страница откроется автоматически.'
      : 'Вернись на главную страницу GORA Labs и выбери игру или тест.',
  robots: () => (maintenance.value ? undefined : 'noindex'),
})
</script>

<template>
  <div class="scene">
    <div class="mast">
      <a href="/" aria-label="Gora digital — главная"
        ><img src="/gora.svg" alt="Gora digital" width="184" height="29"
      /></a>
      <SiteVersion />
    </div>
    <main id="main" class="stage">
      <div class="landscape">
        <img
          class="art"
          :src="maintenance ? '/art/goat-503.webp' : '/art/goat-404.webp'"
          :alt="
            maintenance
              ? 'Горный козёл в каске жуёт сетевой кабель.'
              : 'Горный козёл в зелёном шарфе жуёт страницу сайта.'
          "
          width="1774"
          height="887"
          fetchpriority="high"
        />
        <button type="button" class="goat" @click="talk" title="Поговорить с козлом">
          <span class="sr-only">Поговорить с козлом. </span>
          <span class="balloon" aria-live="polite" aria-atomic="true">
            <span :key="line" class="joke">{{ scene.jokes[line] }}</span>
          </span>
        </button>
      </div>
      <div class="copy">
        <p class="code">{{ maintenance ? '503' : '404' }}</p>
        <h1>{{ scene.title }}</h1>
        <p class="quip">
          <span v-for="part in scene.lines" :key="part">{{ part }} </span>
        </p>
        <div v-if="maintenance" class="actions">
          <button type="button" class="btn primary" @click="reload">
            <RefreshCw :size="19" aria-hidden="true" />Обновить
          </button>
          <a class="btn secondary" href="/login"><LogIn :size="20" aria-hidden="true" />Войти</a>
        </div>
        <div v-else class="actions">
          <a class="btn primary" href="/"><ArrowLeft :size="20" aria-hidden="true" />На главную</a>
          <a class="btn secondary" href="/games"><Gamepad2 :size="22" aria-hidden="true" />Мини-игры</a>
        </div>
        <p v-if="maintenance" class="auto">Когда закончим, страница откроется сама.</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.scene {
  --inset: clamp(2rem, 7.5vw, 9rem);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  max-width: 120rem;
  margin-inline: auto;
  background: radial-gradient(ellipse at 30% 42%, #151635, transparent 70%);
}
.mast {
  position: absolute;
  top: clamp(1.6rem, 5svh, 3.75rem);
  left: var(--inset);
  display: flex;
  gap: 1.15rem;
  align-items: center;
  z-index: 1;
}
.mast img {
  width: clamp(8.5rem, 12vw, 11.5rem);
}
.mast span {
  border-left: 1px solid #ffffff36;
  padding-left: 1.15rem;
  line-height: 1.25;
}
.stage {
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding-block: 7rem 5rem;
}
.landscape {
  width: 92%;
  aspect-ratio: 2;
  position: absolute;
  inset: 0 0 0 auto;
  margin-block: auto;
  height: fit-content;
}
.art {
  position: absolute;
  width: 100%;
  height: 100%;
  mask-image:
    linear-gradient(90deg, transparent, #0004 27%, #000 47%),
    linear-gradient(transparent, black 7%, black 87%, transparent);
  mask-composite: intersect;
}
.goat {
  position: absolute;
  inset: 7% 9% 12% 61%;
  z-index: 1;
  border-radius: 45%;
}
.balloon {
  position: absolute;
  right: 104%;
  top: 17%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #fffdf1;
  color: #14142a;
  padding: 0.8em 1em;
  font-size: clamp(0.85rem, 1.25vw, 1.25rem);
  font-weight: 750;
  letter-spacing: -0.025em;
  line-height: 1.3;
  width: max-content;
  max-width: 81%;
  text-wrap: balance;
  box-shadow:
    0 -4px #11112a,
    0 4px #11112a,
    4px 0 #11112a,
    -4px 0 #11112a,
    0 8px #11112a80;
  transition: transform 0.18s ease;
}
.balloon::before {
  content: '';
  position: absolute;
  top: 100%;
  right: 10%;
  width: 0.55em;
  height: 0.55em;
  background: inherit;
  box-shadow:
    0.5em 0 #fffdf1,
    0.5em 0.5em #fffdf1,
    1em 0.5em #11112a,
    0.5em 1em #11112a,
    0 0.5em #11112a;
}
.balloon::after {
  content: '';
  width: 0.55em;
  height: 0.75em;
  flex: none;
  background: #468914;
  clip-path: polygon(
    0 0,
    33% 0,
    33% 20%,
    67% 20%,
    67% 40%,
    100% 40%,
    100% 60%,
    67% 60%,
    67% 80%,
    33% 80%,
    33% 100%,
    0 100%
  );
}
.goat:focus-visible {
  outline: none;
}
.goat:focus-visible .balloon {
  outline: 0.2rem solid var(--color-accent);
  outline-offset: 0.4rem;
}
.goat:hover .balloon {
  transform: translateY(-0.22rem);
}
.goat:active .balloon {
  transform: translateY(0.15rem);
}
.joke {
  animation: speak 0.18s ease-out;
}
@keyframes speak {
  from {
    opacity: 0.4;
    transform: translateY(0.2em);
  }
}
.copy {
  position: relative;
  margin-left: var(--inset);
  width: 38%;
}
.code {
  font: normal clamp(5rem, 9.5vw, 11rem)/1 var(--font-pixel);
  color: var(--color-accent);
  letter-spacing: -0.065em;
  text-shadow:
    0 0.068em #34941a,
    0 0.12em #183c21;
  margin-left: -0.04em;
}
h1 {
  margin-top: clamp(1.65rem, 2.4vw, 2.8rem);
  font-size: clamp(1.75rem, 2.95vw, 3.55rem);
  line-height: 1.1;
  letter-spacing: -0.048em;
  font-weight: 800;
  text-wrap: balance;
}
.quip {
  color: #d7d9e8;
  font-size: clamp(1rem, 1.42vw, 1.45rem);
  line-height: 1.55;
  margin-top: 1rem;
  letter-spacing: -0.014em;
  text-wrap: balance;
}
.quip span {
  display: block;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
  margin-top: clamp(1.5rem, 2.3vw, 2.8rem);
}
.btn {
  min-height: 3.3rem;
  font-weight: 680;
}
.secondary {
  background: #141729d9;
}
.secondary:hover {
  background: #272b42;
}
.auto {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #c0c6d9;
  font-size: 0.875rem;
  margin-top: 1.35rem;
}
.auto::before {
  content: '';
  width: 0.5rem;
  height: 0.5rem;
  flex: none;
  background: var(--color-accent);
  box-shadow: 0 0 0.65rem #80ed4577;
}
@media (min-width: 120rem) {
  .scene {
    mask-image: linear-gradient(90deg, transparent, black 7%, black 98%, transparent);
  }
}
@media (max-width: 68rem) {
  .scene {
    --inset: 5vw;
  }
  .copy {
    width: 42%;
  }
  .btn {
    padding-inline: 1rem;
    font-size: 0.92rem;
  }
  .auto {
    font-size: 0.8rem;
  }
}
@media (max-width: 53rem) {
  .mast {
    position: relative;
    top: auto;
    left: auto;
    padding: 1.4rem 6%;
    justify-content: space-between;
  }
  .mast img {
    width: 8rem;
  }
  .mast span {
    border: 0;
    padding: 0;
    font-size: 0.8rem;
  }
  .stage {
    flex-direction: column;
    justify-content: center;
    padding-block: 0 2rem;
    min-height: calc(100svh - 4.1rem);
  }
  .landscape {
    position: relative;
    inset: auto;
    width: 148%;
    transform: translateX(-16%);
    flex: none;
    margin-block: -1rem 0;
  }
  .art {
    mask-image: linear-gradient(transparent, black 9%, black 86%, transparent);
  }
  .balloon {
    right: 101%;
    max-width: 83%;
    top: 15%;
    padding: 0.7em;
    font-size: clamp(0.75rem, 3.5vw, 1rem);
    gap: 0.4rem;
  }
  .copy {
    margin: 0.75rem auto 0;
    width: 92%;
    text-align: center;
  }
  .code {
    font-size: clamp(3.75rem, 18vw, 5.5rem);
  }
  h1 {
    margin-top: 1.25rem;
    font-size: clamp(1.5rem, 6.4vw, 2.1rem);
  }
  .quip {
    font-size: 1rem;
    margin-top: 0.8rem;
  }
  .actions,
  .auto {
    justify-content: center;
  }
  .actions {
    gap: 0.6rem;
    margin-top: 1.35rem;
  }
  .auto {
    margin-inline: auto;
    max-width: 21rem;
    text-align: left;
    font-size: 0.8rem;
    width: fit-content;
  }
}
@media (max-width: 24rem) {
  .balloon {
    padding-inline: 0.5em;
    gap: 0.3rem;
  }
  .auto {
    max-width: 15rem;
    text-wrap: balance;
  }
  .btn {
    font-size: 0.84rem;
    padding: 0.7rem;
    gap: 0.4rem;
    min-height: 2.9rem;
  }
}
</style>

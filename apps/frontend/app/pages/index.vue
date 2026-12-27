<script setup lang="ts">
import { Dices, Gamepad2, Monitor, Zap } from '@lucide/vue'
import { isAdult, projects, projectTarget } from '#shared/projects'

const route = useRoute()
const router = useRouter()
const sections = [
  {
    to: '/tests',
    title: 'Тесты',
    icon: Zap,
    cover: 'cinema',
    description: 'Узнай свою роль в рейде или угадай фильм по странному пересказу.',
  },
  {
    to: '/games',
    title: 'Мини-игры',
    icon: Gamepad2,
    cover: 'memory',
    description: 'Решись на сложный выбор, проверь реакцию на старте Формулы-1 и потренируй память.',
  },
  {
    to: '/museum',
    title: 'Музей интернета',
    icon: Monitor,
    cover: 'museum',
    description: 'Изучи историю Рунета по годам и попробуй выйти в сеть через модем.',
  },
]

const { allowed } = useAvailability()
const randomPool = computed(() => projects.filter(project => !isAdult(project) && allowed(project.id)))
function openRandom() {
  const project = randomPool.value[Math.floor(Math.random() * randomPool.value.length)]
  if (!project) return
  router.push(projectTarget(project, route))
}
</script>

<template>
  <div>
    <section class="hero relative isolate" aria-labelledby="title">
      <div class="hero-art" aria-hidden="true">
        <span class="beacon"></span>
      </div>
      <div class="shell hero-copy">
        <h1 class="wordmark" id="title">GORA <span>LABS</span></h1>
        <p>Моя коллекция мини-игр, тестов и&nbsp;странных экспериментов в&nbsp;браузере.</p>
        <div class="hero-actions flex items-center gap-3 sm:gap-4">
          <NuxtLink to="/games" class="btn primary"><Gamepad2 :size="22" />Мини-игры</NuxtLink>
          <button v-if="randomPool.length" id="random-project" class="btn secondary" @click="openRandom">
            <Dices :size="21" />Мне повезёт
          </button>
        </div>
      </div>
    </section>

    <section class="shell catalog" aria-labelledby="catalog-title">
      <h2 class="mb-7 flex items-center gap-3.5" id="catalog-title">
        <span class="alien" aria-hidden="true"></span>Разделы
      </h2>
      <div class="grid gap-5 md:grid-cols-3 xl:gap-6">
        <NuxtLink
          v-for="item in sections.filter(s => s.to !== '/museum' || allowed('museum'))"
          :key="item.to"
          :to="item.to"
          class="project-card group"
        >
          <div class="cover">
            <img loading="lazy" :src="'/art/' + item.cover + '.webp'" alt="" width="685" height="378" />
          </div>
          <div class="card-copy">
            <h3 class="flex items-center gap-2.5">
              <component :is="item.icon" class="shrink-0 text-accent" :size="22" />{{ item.title }}
            </h3>
            <p>{{ item.description }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

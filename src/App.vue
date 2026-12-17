<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Dices, FlaskConical, Gamepad2, Grid2x2, Heart, Menu, Monitor,
  SquareTerminal, Terminal, X, Zap,
} from '@lucide/vue'
import { categories, projects, type Category, type Project } from './projects'
import LabDialog from './components/LabDialog.vue'
import LabDesktop from './components/LabDesktop.vue'
import SiteVersion from './components/SiteVersion.vue'

const filter = ref<Category | 'Избранное'>('Все')
const activeProject = ref<Project | 'about' | null>(null)
const desktop = ref(false)
const menuOpen = ref(false)
const atProjects = ref(false)
const categoryIcons = { Все: Grid2x2, Игры: Gamepad2, Тесты: Zap, Ретро: Monitor, Эксперименты: FlaskConical }

function loadFavorites(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('gora-favorites') ?? '[]')
    return projects.filter(p => Array.isArray(saved) && saved.includes(p.id)).map(p => p.id)
  } catch {
    return []
  }
}

const favorites = ref(loadFavorites())
function toggleFavorite(id: string) {
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter(item => item !== id)
    : [...favorites.value, id]
  try {
    localStorage.setItem('gora-favorites', JSON.stringify(favorites.value))
  } catch {
    // When storage is disabled the selection is still available in this tab.
  }
}

const shownProjects = computed(() => projects.filter(project => {
  if (filter.value === 'Избранное') return favorites.value.includes(project.id)
  return filter.value === 'Все' || filter.value === project.category
}))

function showFavorites() {
  filter.value = 'Избранное'
  menuOpen.value = false
  document.getElementById('projects')?.scrollIntoView()
}

function showCatalog() {
  filter.value = 'Все'
  menuOpen.value = false
}

function openRandom() {
  activeProject.value = projects[Math.floor(Math.random() * projects.length)]
}

function openAbout() {
  menuOpen.value = false
  activeProject.value = 'about'
}

function updateNavigation() {
  const section = document.getElementById('projects')
  atProjects.value = !!section && section.getBoundingClientRect().top < window.innerHeight * 0.4
}

watch(desktop, () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
  menuOpen.value = false
  atProjects.value = false
})
onMounted(() => {
  updateNavigation()
  window.addEventListener('scroll', updateNavigation, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', updateNavigation))
</script>

<template>
  <LabDesktop v-if="desktop" @open="activeProject = $event" @exit="desktop = false" />

  <div v-else id="home" @keydown.esc="menuOpen = false">
    <header class="site-header sticky top-0 z-30">
      <div class="shell flex h-full items-center justify-between">
        <a href="#home" aria-label="Gora digital — главная" @click="menuOpen = false">
          <img class="brand" src="/gora.svg" alt="Gora digital" width="184" height="29" />
        </a>
        <nav class="main-nav" :class="{ 'menu-open': menuOpen }" aria-label="Навигация" id="nav">
          <a href="#home" :aria-current="!atProjects ? 'location' : undefined" @click="menuOpen = false">Главная</a>
          <a href="#projects" :aria-current="atProjects ? 'location' : undefined" @click="showCatalog">Проекты</a>
          <button @click="openAbout">О лаборатории</button>
        </nav>
        <div class="flex items-center gap-2 sm:gap-4">
          <button
            class="icon-btn favorites-btn"
            :class="{ 'text-accent': filter === 'Избранное' }"
            :aria-label="'Избранное, проектов ' + favorites.length"
            title="Избранное"
            @click="showFavorites"
          >
            <Heart :size="21" />
            <span v-if="favorites.length" class="favorite-count">{{ favorites.length }}</span>
          </button>
          <button class="os-switch" @click="desktop = true">
            <Terminal :size="19" class="text-accent" :stroke-width="2.6" />
            GORA OS
          </button>
          <button
            aria-controls="nav"
            :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'"
            :aria-expanded="menuOpen"
            class="icon-btn nav-toggle"
            @click="menuOpen = !menuOpen"
          >
            <X v-if="menuOpen" /><Menu v-else />
          </button>
        </div>
      </div>
    </header>

    <main @click="menuOpen = false">
      <section class="hero relative isolate" aria-labelledby="title">
        <div class="hero-art" aria-hidden="true">
          <span class="beacon"></span>
        </div>
        <div class="shell hero-copy">
          <h1 class="wordmark" id="title">GORA <span>LABS</span></h1>
          <p>Моя коллекция мини-игр, тестов и&nbsp;странных экспериментов в&nbsp;браузере.</p>
          <div class="hero-actions flex items-center gap-3 sm:gap-4">
            <a href="#projects" class="btn primary" @click="showCatalog">
              <Gamepad2 :size="22" />Все проекты
            </a>
            <button class="btn secondary" @click="openRandom">
              <Dices :size="21" />Мне повезёт
            </button>
          </div>
        </div>
      </section>

      <section class="shell catalog" id="projects" aria-labelledby="catalog-title">
        <div class="catalog-header">
          <h2 class="flex items-center gap-3.5" id="catalog-title">
            <span class="alien" aria-hidden="true"></span>
            {{ filter === 'Избранное' ? 'Избранное' : 'Проекты' }}
          </h2>
          <div class="filters" role="group" aria-label="Фильтр проектов">
            <button
              v-for="item in categories" :key="item"
              :aria-pressed="filter === item"
              @click="filter = item"
            >
              <component :is="categoryIcons[item]" :size="16" />{{ item }}
            </button>
          </div>
        </div>
        <div v-if="shownProjects.length" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
          <article v-for="project in shownProjects" :key="project.id" class="project-card group">
            <button class="block h-full w-full text-left" @click="activeProject = project">
              <div class="cover">
                <img
                  :src="'./art/' + project.id + '.webp'" alt="" width="685" height="378"
                  class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div class="card-copy">
                <h3>{{ project.title }}</h3>
                <p>{{ project.description }}</p>
              </div>
            </button>
            <button
              class="save-btn icon-btn"
              :aria-label="(favorites.includes(project.id) ? 'Убрать из избранного — ' : 'В избранное — ') + project.title"
              :aria-pressed="favorites.includes(project.id)"
              @click="toggleFavorite(project.id)"
            >
              <Heart :size="18" />
            </button>
          </article>
        </div>
        <div v-else class="empty flex flex-col items-center gap-4 py-16 text-center">
          <Heart class="text-accent" :size="32" />
          <h3>Здесь появятся любимые проекты</h3>
          <p>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>
          <button class="btn secondary" @click="filter = 'Все'">Все проекты</button>
        </div>
      </section>
    </main>
    <footer>
      <div class="shell flex flex-wrap items-center justify-between gap-5 py-8">
        <div class="flex items-center gap-3">
          <span>© Gora digital</span>
          <SiteVersion />
        </div>
        <div class="flex flex-wrap gap-6">
          <button @click="openAbout">О лаборатории</button>
          <a class="flex items-center gap-2" href="https://github.com/maxim-abro/gora/tree/master" target="_blank" rel="noopener">
            <SquareTerminal :size="16" /> GitHub
          </a>
        </div>
      </div>
    </footer>
  </div>

  <LabDialog v-if="activeProject" :project="activeProject" @close="activeProject = null" />
</template>

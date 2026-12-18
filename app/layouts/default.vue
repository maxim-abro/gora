<script setup lang="ts">
import { Heart, Menu, SquareTerminal, X, UserRound, ShieldCheck } from '@lucide/vue'
import { useSession } from '~/account'
import { useFavorites } from '~/favorites'

const { account, progress } = useSession()
const { favorites } = useFavorites()
const route = useRoute()
const menuOpen = ref(false)
const aboutOpen = ref(false)
const navigation = [
  { path: '/', title: 'Главная' },
  { path: '/tests', title: 'Тесты' },
  { path: '/games', title: 'Мини-игры' },
  { path: '/leaderboard', title: 'Рейтинг' },
  { path: '/museum', title: 'Музей интернета' },
]

watch(() => route.fullPath, () => {
  menuOpen.value = false
  aboutOpen.value = false
})
</script>

<template>
  <div class="flex min-h-dvh flex-col" @keydown.esc="menuOpen = false">
    <header class="site-header sticky top-0 z-30">
      <div class="shell grid h-full grid-cols-[1fr_auto_1fr] items-center">
        <NuxtLink to="/" class="justify-self-start" aria-label="Gora digital — главная" @click="menuOpen = false">
          <img class="brand" src="/gora.svg" alt="Gora digital" width="184" height="29" />
        </NuxtLink>
        <nav class="main-nav" :class="{ 'menu-open': menuOpen }" aria-label="Навигация" id="nav">
          <NuxtLink v-for="item in navigation" :key="item.path" :to="item.path"
            :class="{ 'in-section': item.path === '/museum' && route.path.startsWith('/museum/') }"
            @click="menuOpen = false">
            {{ item.title }}
          </NuxtLink>
        </nav>
        <div class="col-start-3 flex items-center justify-self-end gap-2 sm:gap-4">
          <NuxtLink
            to="/favorites"
            class="icon-btn"
            active-class="text-accent"
            :aria-label="'Избранное, проектов ' + favorites.length"
            title="Избранное"
            @click="menuOpen = false"
          >
            <Heart :size="21" />
            <span v-if="favorites.length" class="favorite-count">{{ favorites.length }}</span>
          </NuxtLink>
          <NuxtLink :to="account ? '/account' : '/login'" class="account-link"
            :aria-label="progress ? 'Мой аккаунт, уровень ' + progress.level : account ? 'Мой аккаунт' : 'Войти'" @click="menuOpen = false">
            <b v-if="progress" class="level" :title="progress.xp + ' XP'">{{ progress.level }}</b>
            <component v-else :is="account?.role === 'admin' ? ShieldCheck : UserRound" :size="19" />
            <span>{{ account ? 'Профиль' : 'Войти' }}</span>
          </NuxtLink>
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

    <main class="flex-1" :class="{ 'account-main': route.meta.layout === 'auth' }" @click="menuOpen = false">
      <slot />
    </main>

    <footer>
      <div class="shell flex flex-wrap items-center justify-between gap-5 py-8">
        <div class="flex items-center gap-3">
          <span>© Gora digital</span>
          <SiteVersion />
        </div>
        <div class="flex flex-wrap gap-6">
          <button @click="aboutOpen = true">О лаборатории</button>
          <a class="flex items-center gap-2" href="https://github.com/maxim-abro/gora/tree/master" target="_blank" rel="noopener">
            <SquareTerminal :size="16" /> GitHub
          </a>
        </div>
      </div>
    </footer>

    <ClientOnly>
      <LazyLabDialog v-if="aboutOpen" project="about" @close="aboutOpen = false" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.level {
  display: grid; place-items: center; min-width: 1.55rem; height: 1.55rem; padding-inline: .26rem;
  border-radius: .5rem; background: var(--color-accent); color: #102107;
  font-size: .85rem; font-weight: 820; font-variant-numeric: tabular-nums;
}
</style>

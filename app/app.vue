<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Heart, Menu, SquareTerminal, X, UserRound, ShieldCheck } from '@lucide/vue'
import { projects } from '#shared/projects'
import { useSession } from '~/account'
import { useFavorites } from '~/favorites'
const LabDialog = defineAsyncComponent(() => import('./components/LabDialog.vue'))
const ChoicesGame = defineAsyncComponent(() => import('./components/choices/ChoicesGame.vue'))
import SiteVersion from './components/SiteVersion.vue'

const { account } = useSession()
const { favorites, restoreFavorites } = useFavorites()

const router = useRouter()
onMounted(restoreFavorites)
useSiteSeo()
const route = useRoute()
const menuOpen = ref(false)
const aboutOpen = ref(false)
const activeProject = computed(() => projects.find(project => project.id === route.params.project))
const navigation = [
  { path: '/', title: 'Главная' },
  { path: '/tests', title: 'Тесты' },
  { path: '/games', title: 'Мини-игры' },
  { path: '/museum', title: 'Музей интернета' },
]

watch(() => route.fullPath, () => {
  menuOpen.value = false
  aboutOpen.value = false
})

function closeDialog() {
  if (aboutOpen.value) {
    aboutOpen.value = false
  } else if (router.options.history.state.openedFromList) {
    router.back()
  } else {
    // A direct link has no catalog entry to return to in this tab.
    router.replace({ name: route.name, params: { project: '' }, query: route.query })
  }
}
</script>

<template>
  <div class="flex min-h-dvh flex-col" @keydown.esc="menuOpen = false">
    <header class="site-header sticky top-0 z-30">
      <div class="shell grid h-full grid-cols-[1fr_auto_1fr] items-center">
        <NuxtLink to="/" class="justify-self-start" aria-label="Gora digital — главная" @click="menuOpen = false">
          <img class="brand" src="/gora.svg" alt="Gora digital" width="184" height="29" />
        </NuxtLink>
        <nav class="main-nav" :class="{ 'menu-open': menuOpen }" aria-label="Навигация" id="nav">
          <NuxtLink v-for="item in navigation" :key="item.path" :to="item.path" @click="menuOpen = false">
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
            :aria-label="account ? 'Мой аккаунт' : 'Войти'" @click="menuOpen = false">
            <component :is="account?.role === 'admin' ? ShieldCheck : UserRound" :size="19" />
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

    <main class="flex-1" :class="{ 'account-main': route.meta.auth }" @click="menuOpen = false">
      <NuxtPage :page-key="r => r.path" />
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
  </div>

  <ClientOnly>
    <ChoicesGame v-if="activeProject?.id === 'choices'" @close="closeDialog" />
    <LabDialog v-else-if="activeProject || aboutOpen" :key="activeProject?.id" :project="activeProject ?? 'about'" @close="closeDialog" />
  </ClientOnly>
</template>

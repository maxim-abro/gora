<script setup lang="ts">
import { Heart, Menu, SquareTerminal, X, UserRound } from '@lucide/vue'
import { useSession } from '~/account'
import { useFavorites } from '~/favorites'

const { account, progress, notificationsOpen } = useSession()
const wallet = computed(() => progress.value?.wallet)
const accountLabel = computed(() => {
  if (!account.value) return 'Войти'
  const level = progress.value ? ', уровень ' + progress.value.level : ''
  return 'Мой аккаунт' + level + (wallet.value ? ', кристаллов ' + wallet.value.balance : '')
})
const { favorites } = useFavorites()
const route = useRoute()
const { state: legal, customize } = useLegal()
const menuOpen = ref(false)
const menuButton = ref<HTMLButtonElement>()
const navigationPanel = ref<HTMLElement>()
const aboutOpen = ref(false)
onBeforeUnmount(() => {
  notificationsOpen.value = false
})
const { allowed } = useAvailability()
const navigation = [
  { path: '/', title: 'Главная' },
  { path: '/tests', title: 'Тесты' },
  { path: '/games', title: 'Мини-игры' },
  { path: '/leaderboard', title: 'Рейтинг' },
  { path: '/shop', title: 'Магазин' },
  { path: '/franchises', title: 'Франшизы' },
]

async function toggleMenu() {
  notificationsOpen.value = false
  menuOpen.value = !menuOpen.value
  if (!menuOpen.value) return
  await nextTick()
  navigationPanel.value?.querySelector('a')?.focus({ preventScroll: true })
}

function closeMenu() {
  if (!menuOpen.value) return
  menuOpen.value = false
  menuButton.value?.focus({ preventScroll: true })
}

function leaveMenu(event: FocusEvent) {
  const next = event.relatedTarget
  if (next instanceof Node && next !== menuButton.value && !navigationPanel.value?.contains(next)) {
    menuOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
    aboutOpen.value = false
    notificationsOpen.value = false
  },
)
</script>

<template>
  <div class="flex min-h-dvh flex-col" @keydown.esc="closeMenu">
    <a class="skip-link" href="#main">Перейти к содержимому</a>
    <header class="site-header sticky top-0 z-30">
      <div class="shell grid h-full grid-cols-[1fr_auto_1fr] items-center">
        <NuxtLink
          to="/"
          class="justify-self-start"
          aria-label="Gora digital — главная"
          @click="menuOpen = false"
        >
          <img class="brand" src="/gora.svg" alt="Gora digital" width="184" height="29" />
        </NuxtLink>
        <nav
          ref="navigationPanel"
          class="main-nav"
          :class="{ 'menu-open': menuOpen }"
          aria-label="Навигация"
          id="nav"
          @focusout="leaveMenu"
        >
          <NuxtLink
            v-for="item in navigation.filter(item =>
              item.path === '/franchises' ? allowed('franchises') : item.path !== '/shop' || allowed('shop'),
            )"
            :key="item.path"
            :to="item.path"
            :class="{ 'in-section': item.path === '/franchises' && route.path.startsWith('/franchises/') }"
            @click="menuOpen = false"
          >
            {{ item.title }}
          </NuxtLink>
        </nav>
        <div class="tools col-start-3 flex items-center justify-self-end gap-2 sm:gap-4">
          <NotificationCenter
            v-if="account && !account.mustChangePassword"
            :key="account.id"
            v-model="notificationsOpen"
            @open="menuOpen = false"
          />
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
          <NuxtLink
            :to="account ? '/account' : '/login'"
            class="account-link"
            :aria-label="accountLabel"
            @click="menuOpen = false"
          >
            <span v-if="account" class="account-portrait">
              <StyledAvatar
                :frame="wallet?.outfit?.frame"
                :level-frame="wallet?.outfit?.levelFrame"
                :id="wallet?.avatarSeed ?? account.avatarSeed ?? account.publicId"
                class="size-full"
              />
              <b v-if="progress" class="level" :title="progress.xp + ' XP'">{{ progress.level }}</b>
            </span>
            <UserRound v-else :size="19" />
            <span
              v-if="wallet"
              class="account-label balance-label"
              :title="wallet.balance.toLocaleString('ru-RU') + ' кристаллов'"
            >
              <span class="header-crystals"
                ><CrystalIcon class="size-[1.15rem]" />{{
                  wallet.balance > 9999 ? '9999+' : wallet.balance
                }}</span
              >
            </span>
            <span v-else class="account-label">{{ account ? 'Профиль' : 'Войти' }}</span>
          </NuxtLink>
          <button
            ref="menuButton"
            aria-controls="nav"
            :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'"
            :aria-expanded="menuOpen"
            class="icon-btn nav-toggle"
            @click="toggleMenu"
            @focusout="leaveMenu"
          >
            <X v-if="menuOpen" /><Menu v-else />
          </button>
        </div>
      </div>
    </header>

    <main
      id="main"
      tabindex="-1"
      class="flex-1"
      :class="{ 'account-main': route.meta.layout === 'auth' }"
      @click="menuOpen = false"
    >
      <div
        v-if="
          account &&
          legal &&
          !legal.terms &&
          !account.mustChangePassword &&
          route.path !== '/privacy-settings'
        "
        class="bg-panel border-b border-line"
      >
        <p class="shell py-4 text-sm">
          Чтобы сохранять прогресс и пользоваться аккаунтом,
          <NuxtLink class="text-accent underline" to="/privacy-settings">ознакомься с условиями GORA</NuxtLink
          >. Играть без входа можно как гость.
        </p>
      </div>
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
          <a
            class="flex items-center gap-2"
            href="https://github.com/maxim-abro/gora/tree/master"
            target="_blank"
            rel="noopener"
          >
            <SquareTerminal :size="16" /> GitHub
          </a>
        </div>
      </div>
      <nav class="shell flex flex-wrap gap-x-6 gap-y-3 pb-8 text-sm" aria-label="Правовая информация">
        <NuxtLink to="/legal/terms">Соглашение</NuxtLink>
        <NuxtLink to="/legal/privacy">Персональные данные</NuxtLink>
        <NuxtLink to="/legal/cookies">Cookies</NuxtLink>
        <button @click="customize = true">Настройки cookies</button>
        <NuxtLink to="/legal/rights">Правообладателям</NuxtLink>
        <NuxtLink to="/legal/contacts">Контакты</NuxtLink>
      </nav>
    </footer>

    <ClientOnly>
      <LazyLabDialog v-if="aboutOpen" project="about" @close="aboutOpen = false" />
    </ClientOnly>
  </div>
</template>

<style scoped>
@media (min-width: 901px) {
  .site-header .main-nav {
    gap: clamp(0.65rem, 1.9vw, 1.85rem);
    white-space: nowrap;
  }
}
@media (min-width: 901px) and (max-width: 1120px) {
  .site-header .main-nav {
    font-size: 0.8rem;
    gap: 0.8rem;
  }
  .site-header .brand {
    width: 8rem;
  }
  .site-header .shell {
    width: 96%;
  }
}
.header-crystals {
  display: flex;
  align-items: center;
  gap: 0.28rem;
  margin-left: 0.35rem;
  color: #97ecff;
  font-variant-numeric: tabular-nums;
}
.account-portrait {
  position: relative;
  width: 2rem;
  height: 2rem;
  flex: none;
}
.level {
  position: absolute;
  right: -0.32rem;
  bottom: -0.24rem;
  display: grid;
  place-items: center;
  min-width: 1.12rem;
  height: 1.12rem;
  padding-inline: 0.2rem;
  border-radius: 0.43rem;
  background: var(--color-accent);
  color: #102107;
  border: 2px solid #101319;
  font-size: 0.66rem;
  line-height: 1;
  font-weight: 820;
  font-variant-numeric: tabular-nums;
}
@media (min-width: 1241px) and (max-width: 1350px) {
  .main-nav {
    gap: 1.55rem;
  }
  .tools {
    gap: 0.6rem;
  }
}
@media (min-width: 901px) and (max-width: 1240px) {
  .main-nav {
    gap: clamp(0.75rem, 1.6vw, 1.25rem);
  }
  .tools {
    gap: 0.38rem;
  }
  .tools .account-link {
    width: 2.5rem;
    padding: 0;
  }
  .tools .account-link .account-label {
    display: none;
  }
}
@media (max-width: 530px) {
  .tools {
    gap: 0.25rem;
  }
}
@media (max-width: 380px) {
  .tools {
    gap: 0;
  }
  .tools .icon-btn,
  .tools .account-link {
    width: 2.2rem;
  }
  .brand {
    width: 6.6rem;
  }
}
@media (min-width: 360px) and (max-width: 474px) {
  .site-header .brand {
    width: clamp(6.6rem, 29vw, 8.5rem);
  }
  .tools {
    gap: 0.1rem;
  }
  .tools .account-link:has(.balance-label) {
    width: auto;
    gap: 0.35rem;
    padding: 0 0.1rem;
  }
  .tools .balance-label {
    display: inline-flex;
  }
  .header-crystals {
    margin-left: 0.2rem;
    font-size: 0.79rem;
    gap: 0.15rem;
  }
  .header-crystals svg {
    width: 1rem;
  }
}
</style>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElButton, ElConfigProvider, ElDrawer, ElMessage } from 'element-plus'
import ru from 'element-plus/es/locale/lang/ru'
import {
  SlidersHorizontal,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Crown,
  Gamepad2,
  ListChecks,
  ScanEye,
  History,
  Inbox,
  LogOut,
  Scale,
  Menu,
  ShieldCheck,
  Split,
  Users,
} from '@lucide/vue'
import { errorText } from '@gora/web/client'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { authorized, user, pending, ready, restore, signOut, site, unavailable } from './session'

const route = useRoute()
const mobile = ref(false)
const leaving = ref(false)
const version = import.meta.env.ADMIN_VERSION
const links = [
  { path: '/', name: 'dashboard', label: 'Дашборд', icon: ChartNoAxesCombined },
  { path: '/operations', name: 'operations', label: 'Управление сайтом', icon: SlidersHorizontal },
  { path: '/tasks', name: 'tasks', label: 'Мои задачи', icon: ListChecks },
  { path: '/interface', name: 'interface', label: 'Угадай игру', icon: ScanEye },
  { path: '/games', name: 'games', label: 'База игр', icon: Gamepad2 },
  { path: '/users', name: 'users', label: 'Пользователи', icon: Users },
  { path: '/editions', name: 'editions', label: 'Тиражи легендарок', icon: Crown },
  { path: '/history', name: 'history', label: 'Журнал изменений', icon: History },
  { path: '/legal', name: 'legal', label: 'Документы и обращения', icon: Scale },
  { path: '/choices', name: 'choices', label: 'Вопросы', icon: Split },
  { path: '/review', name: 'review', label: 'Модерация', icon: Inbox },
]
const login = computed(() => {
  const url = new URL('/login', site)
  const next =
    route.name === 'operations'
      ? 'admin-operations'
      : route.name === 'review'
        ? 'admin-review'
        : route.name === 'choices'
          ? 'admin-choices'
          : route.name === 'tasks'
            ? 'admin-tasks'
            : route.name === 'interface'
              ? 'admin-interface'
              : route.name === 'editions'
                ? 'admin-editions'
                : route.name === 'legal'
                  ? 'admin-legal'
                  : route.name === 'history'
                    ? 'admin-history'
                    : route.name === 'users'
                      ? 'admin-users'
                      : route.name === 'games'
                        ? 'admin-games'
                        : 'admin'
  url.searchParams.set('next', next)
  if (
    route.name === 'history' &&
    typeof route.query.player === 'string' &&
    /^[a-f0-9-]{36}$/i.test(route.query.player)
  ) {
    url.searchParams.set('player', route.query.player)
  }
  if (
    route.name === 'review' &&
    typeof route.query.review === 'string' &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(route.query.review)
  )
    url.searchParams.set('review', route.query.review)
  return url.href
})
async function logout() {
  leaving.value = true
  try {
    await signOut()
  } catch (e) {
    ElMessage.error(errorText(e))
  } finally {
    leaving.value = false
  }
}
watch(
  () => route.fullPath,
  () => {
    mobile.value = false
  },
)
</script>

<template>
  <ElConfigProvider :locale="ru">
    <main v-if="!authorized || !user" class="gate">
      <section>
        <div class="cover">
          <img :src="site + '/art/mountain.webp'" alt="" />
          <img class="logo" src="/gora.svg" alt="Gora digital" />
        </div>
        <div class="gate-body">
          <span class="overline"><ShieldCheck :size="16" /> Управление сайтом</span>
          <h1>Панель администратора</h1>
          <p v-if="!ready || !route.name" role="status">Проверяем доступ…</p>
          <template v-else-if="unavailable">
            <p>Не удалось проверить сеанс. Проверь подключение.</p>
            <ElButton type="primary" @click="restore">Попробовать снова</ElButton>
          </template>
          <template v-else-if="!user">
            <p>Войди с аккаунтом GORA, у которого есть права администратора.</p>
            <a class="sign-in" :href="login">Войти через GORA <ArrowRight :size="19" /></a>
          </template>
          <template v-else-if="user.mustChangePassword">
            <p>Для продолжения смени временный пароль.</p>
            <a class="sign-in" :href="site + '/change-password'">Сменить пароль</a>
          </template>
          <template v-else>
            <p>У этого аккаунта нет прав администратора.</p>
            <ElButton :loading="leaving" @click="logout">Выйти из аккаунта</ElButton>
          </template>
          <a :href="site" class="back">На сайт <ArrowUpRight :size="15" /></a>
        </div>
      </section>
    </main>
    <div v-else :key="user.id" class="workspace">
      <header class="top">
        <ElButton class="hamburger" aria-label="Открыть меню" @click="mobile = true"
          ><Menu :size="19"
        /></ElButton>
        <span class="crumb">Панель администратора</span>
        <a :href="site" class="external">На сайт <ArrowUpRight :size="16" /></a>
        <a :href="site + '/account'" class="profile" title="Мой аккаунт">
          <PlayerAvatar :id="user.avatarSeed ?? user.publicId" class="portrait" />
          <span>{{ user.nickname || user.email }}</span>
        </a>
        <ElButton
          text
          :loading="leaving"
          aria-label="Выйти из аккаунта"
          title="Выйти из аккаунта"
          @click="logout"
          ><LogOut :size="18"
        /></ElButton>
      </header>
      <component
        :is="mobile ? ElDrawer : 'aside'"
        :class="mobile ? 'mobile-nav' : 'rail'"
        v-bind="
          mobile ? { modelValue: true, direction: 'ltr', size: 'min(84vw, 280px)', title: 'Навигация' } : {}
        "
        @close="mobile = false"
      >
        <nav aria-label="Разделы">
          <a :href="site" class="brand"><img class="logo" src="/gora.svg" alt="Gora digital" /></a>
          <template v-for="entry in links" :key="entry.name">
            <small v-if="entry.name === 'users' || entry.name === 'choices'">{{
              entry.name === 'users' ? 'Сообщество' : 'Сложные выборы'
            }}</small>
            <RouterLink
              :to="entry.path"
              :class="{ active: route.name === entry.name }"
              @click="mobile = false"
            >
              <component :is="entry.icon" :size="18" />{{ entry.label }}
              <b v-if="entry.name === 'review' && pending.length">{{ pending.length }}</b>
            </RouterLink>
          </template>
          <span class="version">GORA Admin · v{{ version }}</span>
        </nav>
      </component>
      <main class="content">
        <RouterView :key="String(route.name)" />
      </main>
    </div>
  </ElConfigProvider>
</template>

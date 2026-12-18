import { createRouter, createWebHashHistory } from 'vue-router'
import HomePage from './pages/HomePage.vue'
import CatalogPage from './pages/CatalogPage.vue'
import MuseumPage from './pages/MuseumPage.vue'
import { ref, watch } from 'vue'
import { account, initialized } from './account'
import { projects } from './projects'

const authPage = () => import('./pages/AuthPage.vue')
const authRoutes = [
  ['login', 'Вход'], ['register', 'Регистрация'], ['forgot-password', 'Восстановление пароля'],
  ['verify-email', 'Подтверждение почты'], ['reset-password', 'Новый пароль'],
  ['change-password', 'Смена пароля'], ['account', 'Мой аккаунт'],
].map(([name, title]) => ({ name, path: '/' + name, component: authPage, meta: { title, auth: true } }))

export const linkToken = ref('')
export const router = createRouter({
  // Hash routes keep shared links and hard refreshes working under /gora/ on Pages.
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/tests/:project?', name: 'tests', component: CatalogPage, meta: { title: 'Тесты' } },
    { path: '/games/:project?', name: 'games', component: CatalogPage, meta: { title: 'Мини-игры' } },
    { path: '/museum', name: 'museum', component: MuseumPage, meta: { title: 'Музей интернета' } },
    { path: '/favorites/:project?', name: 'favorites', component: CatalogPage, meta: { title: 'Избранное' } },
    ...authRoutes,
    { path: '/admin', name: 'admin', component: () => import('./pages/AdminPage.vue'), meta: { title: 'Пользователи' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.name === from.name && to.fullPath !== from.fullPath) return false
    return { top: 0, behavior: 'instant' }
  },
})

router.beforeEach(async to => {
  // Read one-time credentials from the URL fragment and replace the history entry.
  if (to.name === 'verify-email' || to.name === 'reset-password') {
    if ('token' in to.query) {
      const token = to.query.token
      linkToken.value = typeof token === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(token) ? token : ''
      return { name: to.name, replace: true }
    }
  } else linkToken.value = ''

  if (to.meta.auth || to.name === 'admin') {
    await initialized
    const user = account.value
    if (!user && ['account', 'change-password', 'admin'].includes(String(to.name))) {
      return { name: 'login', query: to.name === 'admin' ? { next: 'admin' } : {} }
    }
    if (user && (to.name === 'login' || to.name === 'register')) return { name: 'account' }
    if (user?.mustChangePassword && (to.name === 'admin' || to.name === 'account')) return { name: 'change-password' }
    if (to.name === 'admin' && user?.role !== 'admin') return { name: 'account' }
  }
  if (!to.params.project) return
  const project = projects.find(item => item.id === to.params.project)
  if (!project || project.id === 'museum') return { name: to.name, params: { project: '' } }
  if (to.name !== 'favorites' && to.name !== project.section) {
    return { name: project.section, params: { project: project.id } }
  }
})

router.afterEach(to => {
  const title = projects.find(item => item.id === to.params.project)?.title ?? to.meta.title
  document.title = title ? `${title} — GORA Labs` : 'GORA Labs — игры, тесты и эксперименты'
})

watch(account, (user, previous) => {
  const page = router.currentRoute.value.name
  if (previous && !user && ['admin', 'account', 'change-password'].includes(String(page))) {
    void router.replace({ name: 'login' })
  } else if (page === 'admin' && user && (user.role !== 'admin' || user.mustChangePassword)) {
    void router.replace({ name: 'account' })
  } else if (user && !previous && page === 'login') {
    // Handles sign-in in another tab. Local navigation may already be in progress.
    const admin = router.currentRoute.value.query.next === 'admin' && user.role === 'admin'
    void router.replace({ name: admin ? 'admin' : 'account' })
  }
})

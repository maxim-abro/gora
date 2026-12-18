import { createRouter, createWebHistory, parseQuery } from 'vue-router'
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
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/tests/:project?', name: 'tests', component: CatalogPage, meta: { title: 'Тесты' } },
    { path: '/games/:project?', name: 'games', component: CatalogPage, meta: { title: 'Мини-игры' } },
    { path: '/museum', name: 'museum', component: MuseumPage, meta: { title: 'Музей интернета' } },
    { path: '/favorites/:project?', name: 'favorites', component: CatalogPage, meta: { title: 'Избранное' } },
    ...authRoutes,
    {
      path: '/admin', component: () => import('./pages/AdminLayout.vue'), meta: { admin: true },
      children: [
        { path: '', name: 'admin', component: () => import('./pages/AdminPage.vue'), meta: { title: 'Пользователи' } },
        { path: 'choices', name: 'admin-choices', component: () => import('./pages/AdminChoices.vue'), meta: { title: 'Сложные выборы · Админка' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.name === from.name && to.fullPath !== from.fullPath) return false
    return { top: 0, behavior: 'instant' }
  },
})

router.beforeEach(async to => {
  // Resolve legacy links in memory. Never send an email token to the HTTP server.
  if (to.path === '/' && /^#\/[a-z0-9/-]*(\?|$)/i.test(to.hash) && !to.hash.startsWith('#//')) {
    const [path, query = ''] = to.hash.slice(1).split('?')
    return { path, query: parseQuery(query), replace: true }
  }
  if (to.name === 'verify-email' || to.name === 'reset-password') {
    if (to.hash.startsWith('#token=') || 'token' in to.query) {
      const token = to.hash.startsWith('#token=') ? to.hash.slice(7) : to.query.token
      linkToken.value = typeof token === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(token) ? token : ''
      return { name: to.name, replace: true }
    }
  } else linkToken.value = ''

  if (to.meta.auth || to.meta.admin) {
    await initialized
    const user = account.value
    if (!user && (to.meta.admin || to.name === 'account' || to.name === 'change-password')) {
      return { name: 'login', query: to.meta.admin ? { next: String(to.name) } : {} }
    }
    if (user && (to.name === 'login' || to.name === 'register')) return { name: 'account' }
    if (user?.mustChangePassword && (to.meta.admin || to.name === 'account')) return { name: 'change-password' }
    if (to.meta.admin && user?.role !== 'admin') return { name: 'account' }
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
  const { name: page, meta, query } = router.currentRoute.value
  if (previous && !user && (meta.admin || page === 'account' || page === 'change-password')) {
    void router.replace({ name: 'login' })
  } else if (meta.admin && user && (user.role !== 'admin' || user.mustChangePassword)) {
    void router.replace({ name: 'account' })
  } else if (user && !previous && page === 'login') {
    // Handles sign-in in another tab. Local navigation may already be in progress.
    if (query.next === 'choices') {
      void router.replace({ path: '/games/choices', query: { suggest: '1' } })
      return
    }
    const admin = user.role === 'admin' && (query.next === 'admin' || query.next === 'admin-choices')
    void router.replace({ name: admin ? String(query.next) : 'account' })
  }
})

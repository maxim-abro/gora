import { parseQuery } from 'vue-router'
import { createSession } from '../account'

// Session and email tokens belong to one app instance and are never serialized in SSR payloads.
export default defineNuxtPlugin(nuxt => {
  const session = createSession(useRuntimeConfig().public.apiOrigin)
  const router = useRouter()
  const { account, linkToken, ready } = session

  if (import.meta.client) {
    function guard() {
      if (!ready.value) return
      const { name, meta, query } = router.currentRoute.value
      const isAdminPage = meta.layout === 'admin'
      const user = account.value
      if (!user && (isAdminPage || name === 'account' || name === 'change-password')) {
        void router.replace({ name: 'login', query: isAdminPage ? { next: String(name) } : {} })
      } else if (user?.mustChangePassword && (isAdminPage || name === 'account')) {
        void router.replace('/change-password')
      } else if (user && isAdminPage && user.role !== 'admin') {
        void router.replace('/account')
      } else if (user && (name === 'login' || name === 'register')) {
        if (query.next === 'choices') {
          void router.replace({ path: '/games/choices', query: { suggest: '1' } })
          return
        }
        const admin = user.role === 'admin' && (query.next === 'admin' || query.next === 'admin-choices')
        void router.replace({ name: admin ? String(query.next) : 'account' })
      }
    }

    function resolveLink() {
      const route = router.currentRoute.value
      const legacy = route.path === '/' && /^#\/[a-z0-9/-]*(\?|$)/i.test(route.hash) && !route.hash.startsWith('#//')
      const [path, search = ''] = legacy ? route.hash.slice(1).split('?') : [route.path]
      const query = legacy ? parseQuery(search) : { ...route.query }
      const emailPage = path === '/verify-email' || path === '/reset-password'
      const token = route.hash.startsWith('#token=') ? route.hash.slice(7) : query.token
      if (emailPage && token) {
        linkToken.value = typeof token === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(token) ? token : ''
      } else if (!emailPage) linkToken.value = ''
      if (legacy || (emailPage && token)) {
        delete query.token
        void router.replace({ path, query })
      } else guard()
    }
    // A fragment can switch an email form. Wait for the async layout and page to hydrate first.
    nuxt.hooks.hookOnce('app:suspense:resolve', () => {
      resolveLink()
      watch(router.currentRoute, resolveLink)
      watch([account, ready], guard)
      void session.init()
    })
  }
  return { provide: { session } }
})

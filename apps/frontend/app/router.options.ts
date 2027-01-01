import type { RouterConfig } from '@nuxt/schema'

export default {
  scrollBehavior(to, from, saved) {
    const scrollToTop = to.meta.scrollToTop
    if ((typeof scrollToTop === 'function' ? scrollToTop(to, from) : scrollToTop) === false) return false
    if (saved) return saved
    if (to.path === '/versions' && /^#v\d+\.\d+\.\d+$/.test(to.hash)) {
      const entry = document.getElementById(to.hash.slice(1))
      if (entry) {
        entry.scrollIntoView({ behavior: 'instant' })
        return false
      }
    }
    if (to.name === from.name && to.fullPath !== from.fullPath) return false
    return { top: 0, behavior: 'instant' }
  },
} satisfies RouterConfig

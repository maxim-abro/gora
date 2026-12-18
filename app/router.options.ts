import type { RouterConfig } from '@nuxt/schema'

export default {
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.name === from.name && to.fullPath !== from.fullPath) return false
    return { top: 0, behavior: 'instant' }
  },
} satisfies RouterConfig

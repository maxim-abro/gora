import { version } from '../../package.json'
import type { ClientFault } from '@gora/shared'
import { useSession } from '~/account'

export default defineNuxtPlugin({
  name: 'client-faults',
  setup(app) {
    const { state } = useLegal()
    const { account, api } = useSession()
    const build = useRuntimeConfig().public.buildNumber
    const release = build ? version + '+' + build : version
    const sent = new Set<string>()
    function report(kind: ClientFault['kind']) {
      if (!state.value?.analytics || (account.value && !state.value.terms)) return
      const area = location.pathname.startsWith('/games/')
        ? 'games'
        : ['/inventory', '/shop'].includes(location.pathname)
          ? 'inventory'
          : 'site'
      const key = area + kind
      if (sent.has(key)) return
      sent.add(key)
      // No messages, stack traces, links, input or user identifiers.
      void api('/analytics/fault', { kind, area, version: release } satisfies ClientFault).catch(() => {})
    }
    app.hook('vue:error', () => report('vue'))
    window.addEventListener('error', () => report('runtime'))
    window.addEventListener('unhandledrejection', () => report('promise'))
  },
})

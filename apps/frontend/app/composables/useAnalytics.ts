import type { AnalyticsProject, SiteEvent } from '@gora/shared'
import { ApiError, useSession } from '~/account'
import { getBrowserId } from '~/gameBrowser'

function useEventSender() {
  const { api } = useSession()
  const { state, refresh } = useLegal()
  const { account } = useSession()
  const { offline, hidden } = useAvailability()
  const enabled = () =>
    !offline.value &&
    !hidden.value &&
    state.value?.analytics === true &&
    (!account.value || state.value.terms)
  return async (project?: AnalyticsProject) => {
    if (!enabled()) return
    try {
      const body: SiteEvent = { browserId: await getBrowserId() }
      if (project) body.launch = { id: crypto.randomUUID(), project }
      const send = () => enabled() && api('/analytics/events', body, 'POST', AbortSignal.timeout(6000))
      try {
        await send()
      } catch (error) {
        // A dropped response may still represent a committed launch. Reuse its ID.
        if (project && navigator.onLine && (error instanceof TypeError || error instanceof DOMException))
          await send()
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) await refresh()
    }
  }
}

export function useSitePresence() {
  const send = useEventSender()
  const { ready, account } = useSession()
  const { state } = useLegal()
  let timer: number | undefined
  function stop() {
    window.clearTimeout(timer)
  }
  function report() {
    stop()
    if (
      document.hidden ||
      !navigator.onLine ||
      !ready.value ||
      !state.value?.analytics ||
      (account.value && !state.value.terms)
    )
      return
    void send()
    timer = window.setTimeout(report, 25000)
  }
  onMounted(() => {
    watch([ready, () => account.value?.id, () => state.value?.analytics, () => state.value?.terms], report, {
      immediate: true,
    })
    document.addEventListener('visibilitychange', report)
    window.addEventListener('online', report)
    window.addEventListener('pageshow', report)
    window.addEventListener('pagehide', stop)
  })
  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', report)
    window.removeEventListener('online', report)
    window.removeEventListener('pageshow', report)
    window.removeEventListener('pagehide', stop)
  })
}

// Count the first interaction of a run, not the route, modal or every answer.
export function useLaunch(project: AnalyticsProject) {
  const send = useEventSender()
  let started = false
  function start() {
    if (started) return
    started = true
    void send(project)
  }
  return {
    start,
    reset: () => {
      started = false
    },
  }
}

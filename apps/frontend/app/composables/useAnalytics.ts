import type { AnalyticsProject, SiteEvent } from '@gora/shared'
import { useSession } from '~/account'
import { getBrowserId } from '~/gameBrowser'

function useEventSender() {
  const { api } = useSession()
  return async (project?: AnalyticsProject) => {
    try {
      const body: SiteEvent = { browserId: await getBrowserId() }
      if (project) body.launch = { id: crypto.randomUUID(), project }
      const send = () => api('/analytics/events', body, 'POST', AbortSignal.timeout(6000))
      try { await send() } catch (error) {
        // A dropped response may still represent a committed launch. Reuse its ID.
        if (project && navigator.onLine && (error instanceof TypeError || error instanceof DOMException)) await send()
      }
    } catch { /* Analytics must never interrupt a game or the session. */ }
  }
}

export function useSitePresence() {
  const send = useEventSender()
  const { ready, account } = useSession()
  let timer: number | undefined
  function stop() {
    window.clearTimeout(timer)
  }
  function report() {
    stop()
    if (document.hidden || !navigator.onLine || !ready.value) return
    void send()
    timer = window.setTimeout(report, 25000)
  }
  onMounted(() => {
    watch([ready, () => account.value?.id], report, { immediate: true })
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
  return { start, reset: () => { started = false } }
}

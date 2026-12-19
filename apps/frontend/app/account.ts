import type { Profile } from '@gora/shared'
import { ref } from 'vue'
import { createApi } from '@gora/web/client'
import { openNotificationStream } from '@gora/web/notificationStream'
import { createProgress } from './progress'

export type { Profile, Role } from '@gora/shared'
export { ApiError, errorText } from '@gora/web/client'

export function createSession(base: string) {
  const linkToken = ref('')
  const ready = ref(false)
  const account = ref<Profile | null>(null)
  const unavailable = ref(false)
  const emailHint = ref('')
  const notice = ref('')
  const channel = import.meta.client && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('gora-session') : null
  let epoch = 0

  // A push can arrive before the HTTP response to our own finish or vote.
  // Let the game's reward calculation see its original XP baseline first.
  const scoreRequests = new Set<Promise<unknown>>()
  function api<T = void>(path: string, data?: object, method?: string, signal?: AbortSignal): Promise<T> {
    const task = request<T>(path, data, method, signal)
    if (path !== '/reaction/finish' && path !== '/memory/reveal' && path !== '/choices/vote') return task
    scoreRequests.add(task)
    return task.finally(() => scoreRequests.delete(task))
  }

  const request = createApi(base, () => {
    if (account.value) {
      notice.value = 'Сеанс завершён. Войди снова.'
      setAccount(null)
    }
  })

  function setAccount(value: Profile | null) {
    epoch++
    account.value = value
    unavailable.value = false
    channel?.postMessage('refresh')
  }

  async function restore() {
    const id = ++epoch
    try {
      const result = await api<{ user: Profile | null }>('/auth/session')
      if (epoch === id) {
        account.value = result.user
        unavailable.value = false
      }
    } catch {
      if (epoch === id) unavailable.value = true
    }
  }

  const progress = createProgress(account, api)
  async function init() {
    watch(() => account.value?.mustChangePassword ? undefined : account.value?.id, (id, _, cleanup) => {
      if (!id) return
      let active = true
      let scheduled = false
      function refresh() {
        if (scheduled) return
        scheduled = true
        void Promise.allSettled(scoreRequests).then(() => window.setTimeout(() => {
          scheduled = false
          if (active) void progress.syncProgress()
        }, 0))
      }
      const close = openNotificationStream(base, refresh, restore)
      cleanup(() => { active = false; close() })
    }, { flush: 'sync' })
    if (channel) channel.onmessage = () => void restore()
    window.addEventListener('pageshow', e => { if (e.persisted) void restore() })
    document.addEventListener('visibilitychange', () => { if (!document.hidden && account.value) void restore() })
    await restore()
    ready.value = true
  }
  return { account, linkToken, ready, unavailable, notice, emailHint, api, setAccount, restore, init,
    ...progress }
}

export function useSession() {
  return useNuxtApp().$session
}

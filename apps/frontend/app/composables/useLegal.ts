import type { LegalState } from '@gora/shared'
import { useSession, errorText } from '~/account'

const signalKey = 'gora.privacy.changed'
export function useLegal() {
  const { api, account } = useSession()
  const state = useState<LegalState | null>('privacy', () => null)
  const error = useState('privacyError', () => '')
  const sequence = useState('privacyRequest', () => 0)
  const customize = useState('customCookies', () => false)
  async function refresh() {
    const current = ++sequence.value
    const user = account.value?.id
    try {
      const result = await api<LegalState>('/legal/state')
      if (sequence.value !== current || user !== account.value?.id) return
      state.value = result.configured ? result : null
      error.value = result.configured ? '' : 'Документы готовятся к публикации.'
    } catch (e) {
      if (sequence.value !== current) return
      state.value = null
      error.value = errorText(e)
    }
  }
  async function save(path: string, body: object) {
    await api('/legal/' + path, body)
    try {
      localStorage.setItem(signalKey, String(Date.now()))
    } catch {
      /* isolated tab */
    }
    await refresh()
  }
  return { state, error, customize, refresh, save }
}

export function useLegalSync() {
  const { state, refresh } = useLegal()
  const { account, ready } = useSession()
  const sync = () => {
    if (ready.value && !document.hidden) void refresh()
  }
  const receive = (e: StorageEvent) => {
    if (e.key === signalKey) {
      state.value = null
      void refresh()
    }
  }
  onMounted(() => {
    watch(
      [ready, () => account.value?.id],
      () => {
        state.value = null
        if (ready.value) void refresh()
      },
      { immediate: true, flush: 'sync' },
    )
    window.addEventListener('storage', receive)
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', sync)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('storage', receive)
    window.removeEventListener('online', sync)
    document.removeEventListener('visibilitychange', sync)
  })
}

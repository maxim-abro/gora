import { computed, shallowRef, ref, watch } from 'vue'
import type { AdminQuestion, AdminQuestions, ChoiceTopic, Profile } from '@gora/shared'
import { ApiError, createApi, errorText } from '@gora/web/client'
import { openNotificationStream } from '@gora/web/notificationStream'
import { canEnter } from './model'

export const site =
  import.meta.env.VITE_SITE_ORIGIN || (import.meta.env.DEV ? 'http://127.0.0.1:3000' : 'https://gora.digital')
const base =
  import.meta.env.VITE_API_ORIGIN ||
  (import.meta.env.DEV ? 'http://127.0.0.1:3100' : 'https://api.gora.digital')
export const user = shallowRef<Profile | null>(null)
export const ready = ref(false)
export const unavailable = ref(false)
export const authorized = computed(() => canEnter(user.value))
export const questions = shallowRef<AdminQuestion[]>([])
export const choiceTopics = shallowRef<ChoiceTopic[]>([])
export const pending = computed(() => questions.value.filter(q => q.status === 'pending'))
export const questionError = ref('')
export const loadingQuestions = ref(false)
export const dashboardRevision = ref(0)
export const aiRevision = ref(0)
let generation = 0

function expire() {
  generation++
  user.value = null
  ready.value = true
}
const request = createApi(base, expire)
export async function api<T = void>(path: string, body?: object, method?: string, signal?: AbortSignal) {
  try {
    return await request<T>(path, body, method, signal)
  } catch (e) {
    if (e instanceof ApiError && e.status === 403) void restore()
    throw e
  }
}

export async function restore() {
  const current = ++generation
  try {
    const data = await request<{ user: Profile | null }>('/auth/session')
    if (current !== generation) return
    user.value = data.user
    unavailable.value = false
  } catch {
    if (current !== generation) return
    user.value = null
    unavailable.value = true
  } finally {
    if (current === generation) ready.value = true
  }
}

export async function signOut() {
  await request('/auth/logout', {})
  expire()
}

let controller: AbortController | undefined
export async function refreshQuestions() {
  if (!authorized.value) return
  controller?.abort()
  const operation = (controller = new AbortController())
  loadingQuestions.value = true
  questionError.value = ''
  try {
    const response = await api<AdminQuestions>(
      '/admin/choices',
      undefined,
      'GET',
      AbortSignal.any([operation.signal, AbortSignal.timeout(15000)]),
    )
    if (!operation.signal.aborted) {
      questions.value = response.items
      choiceTopics.value = response.topics ?? []
    }
  } catch (e) {
    if (!operation.signal.aborted) questionError.value = errorText(e)
  } finally {
    if (controller === operation) loadingQuestions.value = false
  }
}

watch(
  () => authorized.value && user.value?.id,
  (id, _, cleanup) => {
    questions.value = []
    choiceTopics.value = []
    questionError.value = ''
    if (!id) return
    void refreshQuestions()
    const close = openNotificationStream(
      base,
      refreshQuestions,
      restore,
      () => dashboardRevision.value++,
      () => aiRevision.value++,
    )
    cleanup(() => {
      close()
      controller?.abort()
    })
  },
  { flush: 'sync' },
)
window.addEventListener('pageshow', event => {
  if (event.persisted) void restore()
})
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void restore()
})
void restore()

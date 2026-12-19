import { ref } from 'vue'
import { openNotificationStream } from './notificationStream'
import { createProgress } from './progress'

export type Role = 'admin' | 'user'
export type Profile = {
  id: string
  publicId: string
  email: string
  nickname: string | null
  nicknameChangeAvailableAt: string | null
  role: Role
  emailVerified: boolean
  mustChangePassword: boolean
}
export type Member = Profile & { blocked: boolean; sessions: number; createdAt: string }
export type Members = { items: Member[]; total: number }

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) { super(code) }
}

export function errorText(e: unknown) {
  if (!(e instanceof ApiError)) return 'Не удалось связаться с сервером. Проверь соединение и попробуй ещё раз.'
  if (e.status === 429) return 'Слишком много попыток. Попробуй через минуту.'
  if (e.status >= 500) return 'Сервер временно недоступен. Попробуй ещё раз чуть позже.'
  switch (e.code) {
    case 'NICKNAME_COOLDOWN': return 'Менять никнейм можно раз в месяц.'
    case 'NICKNAME_TAKEN': return 'Этот никнейм уже занят. Выбери другой.'
    case 'INVALID_NICKNAME': return 'Проверь длину никнейма и допустимые символы.'
    case 'INVALID_PAIR': return 'Введи два разных варианта ответа.'
    case 'DUPLICATE_PAIR': return 'Такая пара уже есть. Измени хотя бы один вариант.'
    case 'QUESTION_CHANGED': return 'Вопрос уже изменён. Обнови список и попробуй снова.'
    case 'INVALID_CREDENTIALS': return 'Неверная почта или пароль.'
    case 'ACCOUNT_BLOCKED': return 'Доступ к аккаунту заблокирован.'
    case 'PASSWORD_REQUIREMENTS': return 'Проверь длину пароля, регистр букв, цифры и спецсимволы.'
    case 'PASSWORD_UNCHANGED': return 'Новый пароль должен отличаться от текущего.'
    case 'INVALID_OR_EXPIRED_LINK': return 'Ссылка устарела или уже использована. Запроси новую.'
    case 'PASSWORD_CHANGE_REQUIRED': return 'Для продолжения смени временный пароль.'
    case 'UNVERIFIED_USER': return 'Сначала пользователь должен подтвердить почту.'
    case 'CANNOT_CHANGE_SELF': return 'Нельзя изменить доступ к своему аккаунту.'
  }
  if (e.status === 403) return 'У тебя нет прав для этого действия.'
  if (e.status === 401) return 'Войди в аккаунт заново.'
  if (e.status === 400) return 'Проверь правильность введённых данных.'
  return 'Не удалось выполнить запрос. Попробуй снова.'
}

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

  async function request<T>(path: string, data?: object, method = data ? 'POST' : 'GET', signal?: AbortSignal): Promise<T> {
    const response = await fetch(base + path, {
      method, credentials: 'include', cache: 'no-store', redirect: 'error',
      headers: { 'X-Gora-Client': 'web', ...(data ? { 'Content-Type': 'application/json' } : {}) },
      body: data ? JSON.stringify(data) : undefined,
      signal: signal ?? AbortSignal.timeout(15000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || !result) {
      const code = typeof result?.message === 'string' ? result.message : ''
      if (response.status === 401 && code !== 'INVALID_CREDENTIALS' && account.value) {
        notice.value = 'Сеанс завершён. Войди снова.'
        setAccount(null)
      }
      throw new ApiError(response.status, code)
    }
    return result
  }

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

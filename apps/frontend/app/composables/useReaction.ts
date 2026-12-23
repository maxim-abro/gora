import { useSession, ApiError } from '~/account'
import { getBrowserId } from '~/gameBrowser'

type Pilot = { pilot: string; publicId?: string; avatarSeed?: string; outfit?: import('@gora/shared').Outfit; nickname: string | null; rank: number }
type Entry = Pilot & { ms: number }
type Ranking = {
  players: number
  top: Entry[]
  me: (Pilot & { best: number }) | null
}
export type Standings = Ranking & {
  me: (Pilot & { best: number; recent: number[] }) | null
  average?: Ranking
}
type Signal = { attemptId: string; browserId: string }
type Phase = 'ready' | 'waiting' | 'go' | 'early' | 'timeout' | 'result'
type Stats = { best: number | null; results: number[] }

const statsKey = 'roxy-racing.starts.guest.v2'
const limit = 10_000
export const formatTime = (ms?: number | null) => ms ? `${String(ms).replace('.', ',')} мс` : '—'

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= limit
}

function readGuest(): Stats {
  try {
    const saved = JSON.parse(localStorage.getItem(statsKey) ?? 'null')
    if (validTime(saved?.best) && Array.isArray(saved.results)) {
      return { best: saved.best, results: saved.results.filter(validTime).slice(-5) }
    }
  } catch { /* Storage is optional. */ }
  return { best: null, results: [] }
}

export function useReaction() {
  const launch = useLaunch('start')
  const { api, account, ready } = useSession()
  const { reward, record: award, clearReward } = useGameReward()
  const browserId = getBrowserId()
  const phase = ref<Phase>('ready')
  const lights = ref(0)
  const board = shallowRef<Standings>()
  const byAverage = ref(false)
  const boardQuery = computed(() => byAverage.value ? '?include=average' : '')
  const loading = ref(false)
  const saving = ref(false)
  const unavailable = ref(false)
  const local = shallowRef<Stats>({ best: null, results: [] })
  watch([ready, () => account.value?.id], ([loaded, id]) => {
    local.value = loaded && !id ? readGuest() : { best: null, results: [] }
  }, { immediate: true, flush: 'sync' })
  const result = ref<number>()
  const record = ref(false)
  const warning = ref('')
  const practice = ref(false)
  const personal = computed(() => board.value?.me)
  const best = computed(() => personal.value?.best ?? local.value.best)
  const recent = computed(() => result.value ?? personal.value?.recent.at(-1) ?? local.value.results.at(-1))
  const average = computed(() => {
    const results = personal.value?.recent ?? (account.value ? [] : local.value.results)
    if (results.length === 5) return results.reduce((sum, n) => sum + n, 0) / 5
  })

  let timer: number
  let lightFrame: number
  let goTime = 0
  let request: AbortController | undefined
  let signal: Signal | undefined
  let revision = 0

  async function refresh() {
    if (saving.value || loading.value) return
    const current = ++revision
    loading.value = true
    try {
      const data = await api<Standings>('/reaction/stats' + boardQuery.value, { browserId: await browserId })
      if (current !== revision) return
      board.value = data
      unavailable.value = false
    } catch {
      if (current === revision) unavailable.value = true
    } finally {
      if (current === revision) loading.value = false
    }
  }

  watch(byAverage, enabled => {
    if (enabled && !board.value?.average) void refresh()
  })

  function stop(next: Phase = 'ready') {
    window.clearTimeout(timer)
    cancelAnimationFrame(lightFrame)
    request?.abort()
    request = undefined
    signal = undefined
    lights.value = 0
    phase.value = next
  }

  function turnOff() {
    lightFrame = requestAnimationFrame(() => {
      if (phase.value !== 'waiting') return
      lights.value = 0
      phase.value = 'go'
      goTime = performance.now()
      timer = window.setTimeout(() => stop('timeout'), limit)
    })
  }

  async function waitForSignal() {
    const controller = new AbortController()
    request = controller
    const timeout = window.setTimeout(() => controller.abort(), 5500)
    try {
      const id = await browserId
      const start = await api<{ attemptId: string }>('/reaction/start', { browserId: id }, 'POST', controller.signal)
      if (request !== controller) return
      signal = { browserId: id, attemptId: start.attemptId }
      turnOff()
    } catch {
      if (request !== controller) return
      // Practice remains available during an outage. Local times never enter the leaderboard.
      practice.value = true
      timer = window.setTimeout(turnOff, 650 + Math.random() * 2450)
    } finally {
      window.clearTimeout(timeout)
      if (request === controller) request = undefined
    }
  }

  function countdown(count: number) {
    lights.value = count
    if (count === 5) void waitForSignal()
    else timer = window.setTimeout(() => countdown(count + 1), 760)
  }

  async function submit(attempt: Signal, ms: number) {
    const current = ++revision
    loading.value = false
    saving.value = true
    const send = () => api<Standings>('/reaction/finish' + boardQuery.value, { ...attempt, ms }, 'POST', AbortSignal.timeout(4000))
    try {
      const data = await send().catch(e => {
        if (e instanceof ApiError) throw e
        return send() // Same attemptId, including when only the response was lost.
      })
      if (current !== revision) return
      void award()
      board.value = data
      unavailable.value = false
    } catch (e) {
      if (current !== revision) return
      warning.value = e instanceof ApiError && e.code === 'INVALID_START'
        ? 'Старт устарел. Попробуй ещё раз.'
        : 'Не удалось подтвердить результат. Обнови рейтинг.'
    } finally {
      if (current === revision) saving.value = false
    }
  }

  function falseStart() {
    stop('early')
    result.value = undefined
    record.value = false
    clearReward()
  }

  function respond(event: Event) {
    if (saving.value) return
    if (phase.value === 'waiting') return falseStart()
    if (phase.value !== 'go') {
      clearReward()
      practice.value = false
      warning.value = ''
      launch.reset()
      launch.start()
      phase.value = 'waiting'
      timer = window.setTimeout(() => countdown(1), 450)
      return
    }
    // Use when the press occurred, even when the main thread delivered it late.
    const stamp = event.timeStamp >= performance.timeOrigin
      ? event.timeStamp - performance.timeOrigin : event.timeStamp
    const delta = stamp - goTime
    if (!Number.isFinite(delta) || delta <= 0) return falseStart()
    if (delta > limit) return stop('timeout')

    const ms = Math.max(1, Math.round(delta))
    const attempt = signal
    const previous = personal.value?.best
    record.value = previous == null || ms < previous
    result.value = ms
    stop('result')
    local.value = {
      best: Math.min(local.value.best ?? ms, ms),
      results: [...local.value.results.slice(-4), ms],
    }
    if (ready.value && !account.value) {
      try { localStorage.setItem(statsKey, JSON.stringify(local.value)) } catch { /* In-memory only. */ }
    }
    if (attempt) void submit(attempt, ms)
    else warning.value = 'Тренировка без рейтинга. Результат не отправлен на сервер.'
  }

  function reset() {
    stop()
    clearReward()
    warning.value = ''
    practice.value = false
    result.value = undefined
  }
  function onVisibilityChange() {
    reset()
    if (!document.hidden) void refresh()
  }
  watch(() => account.value?.id, () => {
    // The API reads the same session cookie during initial account restoration.
    if (!ready.value) return
    revision++
    board.value = undefined
    loading.value = saving.value = false
    reset()
    void refresh()
  }, { flush: 'sync' })
  onMounted(() => {
    void refresh()
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', reset)
  })
  onUnmounted(() => {
    revision++
    stop()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', reset)
  })
  return { reward, phase, lights, board, byAverage, loading, saving, unavailable, best, recent, average,
    record, practice, warning, refresh, respond }
}

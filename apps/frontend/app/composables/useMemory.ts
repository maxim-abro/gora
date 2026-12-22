import { ApiError, useSession } from '~/account'
import { getBrowserId } from '~/gameBrowser'
import { projects } from '#shared/projects'

type Score = { moves: number; ms: number }
type Player = { player: string; publicId?: string; avatarSeed?: string; outfit?: import('@gora/shared').Outfit; nickname: string | null; rank: number }
export type MemoryBoard = {
  players: number
  top: (Player & Score)[]
  me: (Player & { best: Score }) | null
}
type Reveal = { face: number; attemptId?: string; score?: Score; board?: MemoryBoard }

export function memoryTime(ms: number, precise = true) {
  const minutes = Math.floor(ms / 60000)
  const seconds = String(Math.floor(ms / 1000) % 60).padStart(2, '0')
  const fraction = String(ms % 1000).padStart(3, '0')
  return minutes + ':' + seconds + ',' + (precise ? fraction : fraction[0])
}

export function moveUnit(count: number) {
  if (count % 100 >= 11 && count % 100 <= 14) return 'ходов'
  if (count % 10 === 1) return 'ход'
  return count % 10 >= 2 && count % 10 <= 4 ? 'хода' : 'ходов'
}

// Keep the ranked board at eight pairs when the project catalog grows.
const pairs = 8
const size = pairs * 2
function trainingDeck() {
  const deck = Array.from({ length: size }, (_, i) => i % pairs)
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function useMemory() {
  const launch = useLaunch('memory')
  const { account, ready, api } = useSession()
  const { reward, record: award, clearReward } = useGameReward()
  const browserId = getBrowserId()
  const board = shallowRef<MemoryBoard>()
  const loading = ref(false)
  const unavailable = ref(false)
  const pending = ref<number | null>(null)
  const queued = ref<number | null>(null)
  const opened = ref<number[]>([])
  const matched = ref<number[]>([])
  const elapsed = ref(0)
  const moves = ref(0)
  const practice = ref(false)
  const notice = ref('')
  const announcement = ref('')
  const retry = ref<number | null>(null)
  const expired = ref(false)
  const cards = ref<(number | null)[]>(Array(size).fill(null))
  const won = computed(() => matched.value.length === size)
  let attemptId: string | undefined
  let offline: number[] = []
  let started = 0
  let clock: number
  let hide: number
  let generation = 0
  let revision = 0
  let flips = 0

  async function refresh() {
    if (loading.value) return
    const current = ++revision
    loading.value = true
    try {
      const data = await api<MemoryBoard>('/memory/stats', { browserId: await browserId })
      if (current !== revision) return
      board.value = data
      unavailable.value = false
    } catch {
      if (current === revision) unavailable.value = true
    } finally {
      if (current === revision) loading.value = false
    }
  }

  function restart() {
    launch.reset()
    clearReward()
    generation++
    window.clearTimeout(hide)
    window.clearInterval(clock)
    opened.value = []
    matched.value = []
    cards.value = Array(size).fill(null)
    flips = moves.value = elapsed.value = 0
    pending.value = queued.value = retry.value = null
    attemptId = undefined
    practice.value = expired.value = false
    notice.value = ''
    announcement.value = ''
  }

  function visible(i: number) {
    return opened.value.includes(i) || matched.value.includes(i)
  }

  function show(i: number, response: Reveal) {
    flips++
    cards.value[i] = response.face
    opened.value.push(i)
    announcement.value = `Плитка ${i + 1}, ${projects[response.face].title}.`
    if (opened.value.length !== 2) return
    moves.value++
    const [a, b] = opened.value
    if (cards.value[a] !== cards.value[b]) {
      announcement.value += ' Плитки разные.'
      hide = window.setTimeout(() => { opened.value = [] }, 850)
      return
    }
    matched.value.push(a, b)
    announcement.value += ` Найдено пар: ${matched.value.length / 2} из ${pairs}.`
    opened.value = []
    if (!won.value) return
    window.clearInterval(clock)
    elapsed.value = response.score?.ms ?? Date.now() - started
    if (response.board && response.score) {
      void award()
      const best = board.value?.me?.best
      const { moves, ms } = response.score
      const record = board.value && (!best || moves < best.moves || (moves === best.moves && ms < best.ms))
      notice.value = record ? 'Новый личный рекорд!' : 'Результат сохранён.'
      revision++
      loading.value = unavailable.value = false
      board.value = response.board
    }
  }

  async function reveal(i: number) {
    if (expired.value || visible(i) || opened.value.length === 2 || (retry.value !== null && retry.value !== i)) return
    if (pending.value !== null) {
      // A quick second tap can arrive before the first response.
      if (!opened.value.length && pending.value !== i && queued.value === null) queued.value = i
      return
    }
    const current = generation
    const first = flips === 0
    retry.value = null
    pending.value = i
    notice.value = ''
    if (first) {
      launch.start()
      started = Date.now()
      clock = window.setInterval(() => { elapsed.value = Date.now() - started }, 100)
    }
    try {
      let response: Reveal
      if (practice.value) {
        response = { face: offline[i] }
      } else {
        const body = { browserId: await browserId, index: i }
        if (current !== generation) return
        if (first) {
          response = await api<Reveal>('/memory/start', body, 'POST', AbortSignal.timeout(3500))
        } else {
          const next = { ...body, attemptId, flip: flips + 1 }
          response = await api<Reveal>('/memory/reveal', next, 'POST', AbortSignal.timeout(5000))
        }
      }
      if (current !== generation) return
      if (first) attemptId = response.attemptId
      show(i, response)
    } catch (error) {
      if (current !== generation) return
      if (first) {
        offline = trainingDeck()
        started = Date.now()
        elapsed.value = 0
        practice.value = true
        unavailable.value = true
        show(i, { face: offline[i] })
      } else if (error instanceof ApiError && error.status === 409) {
        expired.value = true
        window.clearInterval(clock)
        notice.value = 'Партия уже недоступна. Перемешай карточки, чтобы начать заново.'
      } else {
        retry.value = i
        notice.value = 'Не удалось открыть карточку.'
      }
    } finally {
      if (current === generation) {
        pending.value = null
        const second = queued.value
        queued.value = null
        if (second !== null && retry.value === null) void reveal(second)
      }
    }
  }

  function onVisible() {
    if (!document.hidden) void refresh()
  }
  watch(() => account.value?.id, () => {
    if (!ready.value) return
    restart()
    board.value = undefined
    loading.value = false
    void refresh()
  }, { flush: 'sync' })
  onMounted(() => {
    void refresh()
    document.addEventListener('visibilitychange', onVisible)
  })
  onUnmounted(() => {
    revision++
    restart()
    document.removeEventListener('visibilitychange', onVisible)
  })

  return { reward, board, loading, unavailable, pending, queued, matched, elapsed, moves, practice, notice,
    retry, won, cards, visible, reveal, restart, refresh, pairs, projects, announcement }
}

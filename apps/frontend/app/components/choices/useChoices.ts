import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useSession, ApiError, errorText } from '~/account'
import { getBrowserId } from '~/gameBrowser'
import { percentages, type Dilemma } from './questions'

const sessionKey = 'gora.choices.v2'
const progressKey = 'gora.choices.completed.v1'

type Vote = { optionId: string; repeated: boolean; votes: Record<string, number> }
type Result = {
  percentages: number[]
  total: number
  repeated: boolean
}
type Session = {
  order: string[]
  votes: Record<string, string>
}

function nextOrder(byId: Map<string, Dilemma>): string[] {
  const shuffled = [...byId.keys()]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

function openSession(byId: Map<string, Dilemma>): Session {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null')
    if (Array.isArray(saved?.order) && saved.order.length === byId.size
      && new Set(saved.order).size === byId.size && saved.order.every((id: string) => byId.has(id))
      && saved.votes && typeof saved.votes === 'object' && !Array.isArray(saved.votes)) {
      return {order:saved.order as string[],votes:Object.fromEntries(Object.keys(saved.votes).filter(id=>byId.has(id)).map(id=>[id,'answered']))}
    }
  } catch {
    // Invalid or unavailable session storage.
  }
  return { order: nextOrder(byId), votes: {} }
}

function readCompleted(session: Session, byId: Map<string, Dilemma>) {
  try {
    const ids = JSON.parse(localStorage.getItem(progressKey) ?? 'null')
    if (Array.isArray(ids)) return new Set<string>(ids.filter(id => byId.has(id)))
  } catch {
    // Fall back to the votes in this tab.
  }
  return new Set(session.order.filter(id => session.votes[id]==='answered'))
}

export function useChoices() {
  const launch = useLaunch('choices')
  const { api } = useSession()
  const { reward, record } = useGameReward()
  let byId = new Map<string, Dilemma>()
  let session: Session = { order: [], votes: {} }
  let completed = new Set<string>()
  const loading = ref(true)
  const catalogError = ref('')
  const empty = ref(false)
  const message = ref('')
  const nextQuestion = () => {
    const id = session.order.find(id => !completed.has(id))
    return id ? byId.get(id) : undefined
  }
  const current = shallowRef<Dilemma>()
  const selected = ref<number | null>(null)
  const result = shallowRef<Result>()
  const error = ref('')
  const pending = ref(false)

  async function loadCatalog(reset = false) {
    if (reset) launch.reset()
    loading.value = true
    current.value = undefined
    selected.value = null
    catalogError.value = error.value = ''
    try {
      const data = await api<{ items: Dilemma[] }>('/choices/questions')
      byId = new Map(data.items.map(q => [q.id, q]))
      empty.value = !byId.size
      session = reset ? { order: nextOrder(byId), votes: {} } : openSession(byId)
      completed = reset ? new Set() : readCompleted(session, byId)
      current.value = nextQuestion()
      persist()
    } catch (e) {
      catalogError.value = errorText(e)
    } finally {
      loading.value = false
    }
  }

  function persist() {
    // Local progress is independent of the server's permanent first votes.
    try { sessionStorage.setItem(sessionKey, JSON.stringify(session)) } catch { /* in memory */ }
    try { localStorage.setItem(progressKey, JSON.stringify([...completed])) } catch { /* tab only */ }
  }

  async function choose(side: number) {
    const question = current.value
    if (selected.value !== null || !question?.options[side]) return
    message.value = ''
    launch.start()
    selected.value = side
    await submitVote()
  }

  async function submitVote() {
    const question = current.value
    const side = selected.value
    if (!question || side === null || pending.value || result.value) return
    pending.value = true
    error.value = ''
    try {
      const data = await api<Vote>('/choices/vote', {
        questionId: question.id, version: question.version, optionId: question.options[side].id, browserId: await getBrowserId(),
      })
      const picked = question.options.findIndex(o => o.id === data.optionId)
      const [left, right] = question.options.map(o => data.votes[o.id])
      const total = left + right
      if (picked < 0 || !Number.isSafeInteger(total) || total < 1) throw new Error('Invalid vote')
      void record()
      selected.value = picked
      result.value = { percentages: percentages(left, right), total, repeated: data.repeated }
      session.votes[question.id] = 'answered'
      completed.add(question.id)
      persist()
    } catch (e) {
      if (e instanceof ApiError && ['INVALID_CHOICE', 'QUESTION_CHANGED'].includes(e.code)) {
        message.value = 'Вопрос изменился. Выбери ответ ещё раз.'
        await loadCatalog()
      } else error.value = errorText(e)
    } finally {
      pending.value = false
    }
  }

  function advance() {
    if (!result.value) return
    result.value = undefined
    selected.value = null
    current.value = nextQuestion()
  }

  function syncProgress(event: StorageEvent) {
    if (loading.value || event.key !== progressKey) return
    completed = readCompleted(session, byId)
    if (selected.value === null) current.value = nextQuestion()
  }

  void loadCatalog()
  onMounted(() => window.addEventListener('storage', syncProgress))
  onUnmounted(() => {
    window.removeEventListener('storage', syncProgress)
  })
  return { reward, current, selected, choose, loadCatalog, loading, catalogError, empty, message, pending, submitVote, result, error, advance }
}

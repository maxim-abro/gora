import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { api, errorText } from '../../account'
import { questions } from './questions'

const byId = new Map(questions.map(q => [q.id, q]))
const sessionKey = 'gora.choices.v2'
const progressKey = 'gora.choices.completed.v1'

const browserKey = 'gora.choices.browser.v1'
let fallbackId: string | undefined

function getBrowserId() {
  const readOrCreate = () => {
    try {
      const id = localStorage.getItem(browserKey)
      if (id && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return id
      fallbackId ??= crypto.randomUUID()
      localStorage.setItem(browserKey, fallbackId)
    } catch { /* The API cookie can still identify this browser. */ }
    return fallbackId ??= crypto.randomUUID()
  }
  return navigator.locks ? navigator.locks.request(browserKey, readOrCreate) : readOrCreate()
}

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

export function nextOrder(): string[] {
  const shuffled = questions.map(q => q.id)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

function openSession(): Session {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null')
    if (Array.isArray(saved?.order) && saved.order.length === byId.size
      && new Set(saved.order).size === byId.size && saved.order.every((id: string) => byId.has(id))
      && saved.votes && typeof saved.votes === 'object' && !Array.isArray(saved.votes)) {
      return saved
    }
  } catch {
    // Invalid or unavailable session storage.
  }
  return { order: nextOrder(), votes: {} }
}

function readCompleted(session: Session) {
  try {
    const ids = JSON.parse(localStorage.getItem(progressKey) ?? 'null')
    if (Array.isArray(ids)) return new Set<string>(ids.filter(id => byId.has(id)))
  } catch {
    // Fall back to the votes in this tab.
  }
  return new Set(session.order.filter(id => byId.get(id)?.options.some(o => o.id === session.votes[id])))
}

export function useChoices() {
  let session = openSession()
  let completed = readCompleted(session)
  const nextQuestion = () => {
    const id = session.order.find(id => !completed.has(id))
    return id ? byId.get(id) : undefined
  }
  const current = shallowRef(nextQuestion())
  const selected = ref<number | null>(null)
  const result = shallowRef<Result>()
  const error = ref('')
  const pending = ref(false)

  function persist() {
    // Local progress is independent of the server's permanent first votes.
    try { sessionStorage.setItem(sessionKey, JSON.stringify(session)) } catch { /* in memory */ }
    try { localStorage.setItem(progressKey, JSON.stringify([...completed])) } catch { /* tab only */ }
  }

  async function choose(side: number) {
    const question = current.value
    if (selected.value !== null || !question?.options[side]) return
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
        questionId: question.id, optionId: question.options[side].id, browserId: await getBrowserId(),
      })
      const picked = question.options.findIndex(o => o.id === data.optionId)
      const [left, right] = question.options.map(o => data.votes[o.id])
      const total = left + right
      if (picked < 0 || !Number.isSafeInteger(total) || total < 1) throw new Error('Invalid vote')
      const percent = Math.round(100 * left / total)
      selected.value = picked
      result.value = { percentages: [percent, 100 - percent], total, repeated: data.repeated }
      session.votes[question.id] = data.optionId
      completed.add(question.id)
      persist()
    } catch (e) {
      error.value = errorText(e)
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

  function restart() {
    if (current.value) return
    session = { order: nextOrder(), votes: {} }
    completed.clear()
    persist()
    current.value = nextQuestion()
  }

  function syncProgress(event: StorageEvent) {
    if (event.key !== progressKey) return
    completed = readCompleted(session)
    if (selected.value === null) current.value = nextQuestion()
  }

  persist()
  onMounted(() => window.addEventListener('storage', syncProgress))
  onUnmounted(() => {
    window.removeEventListener('storage', syncProgress)
  })
  return { current, selected, choose, restart, pending, submitVote, result, error, advance }
}

import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { openingQuestions, questions } from './questions'

const byId = new Map(questions.map(q => [q.id, q]))
const sessionKey = 'gora.choices.v2'
const progressKey = 'gora.choices.completed.v1'

type Session = {
  order: string[]
  votes: Record<string, string>
}

export function nextOrder(): string[] {
  const shuffled = [...questions]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const regular = shuffled.filter(q => !q.intimate)
  const first = regular.filter(q => openingQuestions.includes(q)).slice(0, 5)
  const deck = [...first, ...regular.filter(q => !first.includes(q))]

  // Space out intimate questions, with some variation in their positions.
  const intimate = shuffled.filter(q => q.intimate)
  intimate.forEach((q, i) => {
    const end = Math.floor((i + 1) * questions.length / intimate.length)
    deck.splice(end - 1 - Math.floor(Math.random() * 2), 0, q)
  })
  return deck.map(q => q.id)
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
  // The previous endless version reshuffled after the last vote and reset its cursor.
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
  let timer: number

  function persist() {
    // Only question IDs persist across visits. Answers stay in this tab.
    try { sessionStorage.setItem(sessionKey, JSON.stringify(session)) } catch { /* in memory */ }
    try { localStorage.setItem(progressKey, JSON.stringify([...completed])) } catch { /* tab only */ }
  }

  function choose(side: number) {
    const question = current.value
    if (selected.value !== null || !question?.options[side]) return
    selected.value = side
    session.votes[question.id] = question.options[side].id
    completed.add(question.id)
    persist()
    timer = window.setTimeout(() => {
      current.value = nextQuestion()
      selected.value = null
    }, 600)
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
    window.clearTimeout(timer)
    window.removeEventListener('storage', syncProgress)
  })
  return { current, selected, choose, restart }
}

import { onUnmounted, ref, shallowRef } from 'vue'
import { openingQuestions, questions } from './questions'

const byId = new Map(questions.map(q => [q.id, q]))
const storageKey = 'gora.choices.v2'

type Session = {
  order: string[]
  cursor: number
  votes: Record<string, string>
}

export function nextOrder(previous: string[] = []): string[] {
  const shuffled = [...questions]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  // Open with fresh topics and keep the last few prompts away from the next start.
  const recent = new Set(previous.slice(-5))
  const regular = shuffled.filter(q => !q.intimate)
  const first = regular.filter(q => previous.length ? !recent.has(q.id) : openingQuestions.includes(q)).slice(0, 5)
  const deck = [...first, ...regular.filter(q => !first.includes(q))]

  // Space out intimate questions, with some variation in their positions.
  const intimate = shuffled.filter(q => q.intimate)
    .sort((a, b) => Number(recent.has(a.id)) - Number(recent.has(b.id)))
  intimate.forEach((q, i) => {
    const end = Math.floor((i + 1) * questions.length / intimate.length)
    deck.splice(end - 1 - Math.floor(Math.random() * 2), 0, q)
  })
  return deck.map(q => q.id)
}

function openSession(): Session {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(saved?.order) && saved.order.length === byId.size
      && new Set(saved.order).size === byId.size && saved.order.every((id: string) => byId.has(id))
      && Number.isInteger(saved.cursor) && saved.cursor >= 0 && saved.cursor < byId.size
      && saved.votes && typeof saved.votes === 'object' && !Array.isArray(saved.votes)) {
      return saved
    }
  } catch {
    // Invalid or unavailable session storage.
  }
  return { order: nextOrder(), cursor: 0, votes: {} }
}

function persist(session: Session) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(session))
  } catch {
    // Keep playing in memory.
  }
}

export function useChoices() {
  const session = openSession()
  const atCursor = () => byId.get(session.order[session.cursor])!
  const current = shallowRef(atCursor())
  const selected = ref<number | null>(null)
  let timer: number
  persist(session)

  function choose(side: number) {
    const question = current.value
    if (selected.value !== null || !question.options[side]) return
    selected.value = side

    // Keep one vote per dilemma, even after many passes through the deck.
    session.votes[question.id] = question.options[side].id
    session.cursor++
    if (session.cursor === session.order.length) {
      session.order = nextOrder(session.order)
      session.cursor = 0
    }
    persist(session)
    timer = window.setTimeout(() => {
      current.value = atCursor()
      selected.value = null
    }, 600)
  }

  onUnmounted(() => window.clearTimeout(timer))
  return { current, selected, choose }
}

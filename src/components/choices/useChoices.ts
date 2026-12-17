import { computed, onUnmounted, ref } from 'vue'
import { questions } from './questions'

type Vote = { questionId: string, optionId: string }
const storageKey = 'gora.choices.v1'

function readVotes(): Vote[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved) && saved.every((vote, i) => {
      const question = questions[i]
      return question && vote?.questionId === question.id
        && question.options.some(option => option.id === vote.optionId)
    })) return saved
  } catch {
    // Private browsing may disable storage.
  }
  return []
}

function saveVotes(votes: Vote[]) {
  try {
    if (votes.length) sessionStorage.setItem(storageKey, JSON.stringify(votes))
    else sessionStorage.removeItem(storageKey)
  } catch {
    // Keep playing in memory.
  }
}

export function useChoices() {
  const votes = ref(readVotes())
  const selected = ref<number | null>(null)
  const index = ref(votes.value.length)
  const current = computed(() => questions[index.value])
  const answers = computed(() => votes.value.map(({ optionId }, i) => {
    const question = questions[i]
    const side = question.options.findIndex(option => option.id === optionId)
    return { question, side, text: question.options[side].text }
  }))
  let timer: number

  function choose(side: number) {
    const question = current.value
    if (selected.value !== null || !question?.options[side]) return
    selected.value = side
    votes.value.push({ questionId: question.id, optionId: question.options[side].id })
    saveVotes(votes.value)
    timer = window.setTimeout(() => {
      index.value = votes.value.length
      selected.value = null
    }, 600)
  }

  function restart() {
    window.clearTimeout(timer)
    votes.value = []
    index.value = 0
    selected.value = null
    saveVotes([])
  }

  onUnmounted(() => window.clearTimeout(timer))
  return { current, index, selected, answers, choose, restart }
}

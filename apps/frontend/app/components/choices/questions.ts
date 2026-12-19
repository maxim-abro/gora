export type Dilemma = {
  id: string
  version: number
  options: [{id: string; text: string}, {id: string; text: string}]
}

export type Suggestion = {
  id: string
  left: string
  right: string
  createdAt: string
  status: 'pending' | 'published' | 'rejected' | 'deleted'
}

export type AdminQuestion = Suggestion & {
  version: number
  author: string | null
  leftVotes: number
  rightVotes: number
}

export type Action = 'create' | 'edit' | 'delete' | 'suggest' | 'approve' | 'reject'

export function percentages(left: number, right: number) {
  if (!left && !right) return [0, 0]
  const percent = Math.round(100 * left / (left + right))
  return [percent, 100 - percent]
}

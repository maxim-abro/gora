import { ChevronsUp, CircleCheck, CircleX, MessageSquarePlus } from '@lucide/vue'
import { achievementIcon } from './achievementIcons'
import type { Achievement } from './progress'
import type { Suggestion } from './components/choices/questions'

type Base = { id: string; read: boolean; createdAt: string | null }
type Question = {
  kind: 'suggested' | 'approved' | 'rejected'
  questionId: string
  nickname: string | null
} & Pick<Suggestion, 'left' | 'right' | 'status'>

// Badge IDs are shared with the original achievement-only API.
export type Notice = Base & ({ kind?: undefined } | { kind: 'level'; level: number } | Question)
export type InboxItem = Base & {
  icon: typeof CircleCheck
  label: string
  title: string
  bonus?: number
  target?: { path: string; query: Record<string, string> }
  tone: 'award' | 'level' | 'approved' | 'rejected' | 'suggested'
}

export function describeNotice(
  item: Notice,
  badges: Map<string, Achievement>,
  admin: boolean,
): InboxItem | undefined {
  const { id, read, createdAt } = item
  const base = { id, read, createdAt }
  if (!item.kind) {
    const badge = badges.get(id)
    if (!badge?.unlocked) return
    return {
      ...base,
      tone: 'award',
      icon: achievementIcon(id),
      label: read ? 'Достижение' : 'Новое достижение',
      title: badge.frameLevel ? 'Рамка «' + badge.title + '» · уровень ' + badge.frameLevel : badge.title,
      bonus: badge.bonus,
      target: { path: '/account', query: { achievement: id } },
    }
  }
  if (item.kind === 'level') {
    return {
      ...base,
      tone: 'level',
      icon: ChevronsUp,
      label: read ? 'Повышение уровня' : 'Новый уровень',
      title: 'Уровень ' + item.level + (item.level % 5 === 0 ? ' · 3 бесплатных пака' : ' · бесплатный пак'),
      target: { path: '/account', query: { level: String(item.level) } },
    }
  }
  const title = item.left + ' или ' + item.right
  if (item.kind === 'suggested') {
    if (!admin) return
    const pending = item.status === 'pending'
    const outcome = item.status === 'rejected' ? 'отклонён' : 'одобрен'
    const author = item.nickname ? ' · ' + item.nickname : ''
    return {
      ...base,
      tone: 'suggested',
      icon: MessageSquarePlus,
      title,
      label: (pending ? 'Новый вопрос на проверку' : 'Вопрос уже ' + outcome) + author,
      target: pending ? { path: '/admin/choices', query: { review: item.questionId } } : undefined,
    }
  }
  const approved = item.kind === 'approved'
  return {
    ...base,
    tone: item.kind,
    icon: approved ? CircleCheck : CircleX,
    title,
    label: approved ? 'Твой вопрос одобрен' : 'Твой вопрос отклонён',
    target: { path: '/games/choices', query: { suggest: '1', question: item.questionId } },
  }
}

import type { AdminQuestion, Member, Profile } from '@gora/shared'

export type UserAction = 'role' | 'block' | 'revoke'
export type QuestionAction = 'create' | 'edit' | 'delete' | 'approve' | 'reject'

export const canEnter = (user: Profile | null) => user?.role === 'admin' && !user.mustChangePassword
export const canManage = (user: Profile | null, member: Member) =>
  canEnter(user) && member.emailVerified && member.id !== user?.id

export function memberRequest(user: Profile | null, member: Member, op: UserAction) {
  if (!canManage(user, member) || (op !== 'block' && member.blocked) || (op === 'revoke' && !member.sessions)) return
  const body = op === 'role' ? { role: member.role === 'admin' ? 'user' : 'admin' }
    : op === 'block' ? { blocked: !member.blocked } : {}
  return { path: '/admin/users/' + member.id + '/' + op, body, method: op === 'revoke' ? 'POST' : 'PATCH' }
}

const normalize = (text: string) => text.normalize('NFC').trim().replace(/\s+/gu, ' ')
export function questionRequest(action: QuestionAction, item: AdminQuestion | undefined, a: string, b: string) {
  const base = '/admin/choices'
  if (action !== 'create' && !item) return
  const path = base + '/' + item?.id
  const version = item?.version
  if (action === 'delete') return { path, method: 'DELETE', body: { version } }
  if (action === 'reject') return { path: path + '/reject', method: 'POST', body: { version } }
  const left = normalize(a), right = normalize(b)
  if (!left || !right || left.length > 120 || right.length > 120 || left.toLowerCase() === right.toLowerCase()) return
  if (action === 'create') return { path: base, method: 'POST', body: { left, right } }
  if (action === 'edit') return { path, method: 'PATCH', body: { left, right, version } }
  return { path: path + '/approve', method: 'POST', body: { left, right, version } }
}

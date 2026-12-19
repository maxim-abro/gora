import type { AdminProgress, AdminProgressEdit } from '@gora/shared'

export function suggestedXp(current: AdminProgress, selected: Set<string>) {
  const change = current.achievements.reduce((sum, badge) =>
    sum + badge.bonus * (Number(selected.has(badge.id)) - Number(badge.unlocked)), 0)
  return Math.max(0, current.xp + change)
}

export function validAmount(value: string) {
  return /^\d{1,10}$/.test(value) && Number(value) <= 1_000_000_000
}

export function progressEdit(current: AdminProgress, xp: string, balance: string, selected: Set<string>): AdminProgressEdit | undefined {
  if (!validAmount(xp) || !validAmount(balance)) return
  const unlocked = current.achievements.filter(a => selected.has(a.id)).map(a => a.id)
  if (unlocked.length !== selected.size) return
  return { revision: current.revision, xp: Number(xp), balance: Number(balance), unlocked }
}

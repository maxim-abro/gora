import { computed, shallowRef, ref, watch, type Ref } from 'vue'
import type { Profile } from './account'
import { describeNotice, type InboxItem, type Notice } from './notifications'

export interface Achievement {
  id: string
  title: string
  description: string
  project: string
  value: number
  target: number
  bonus: number
  unlocked: boolean
}

export interface Progress {
  level: number
  xp: number
  floor: number
  next: number
  bonus: number
  colorLimit: number
  sources: { label: string; count: number; xp: number }[]
  achievements: Achievement[]
}

type PrivateProgress = Progress & { notifications: Notice[] }

export type Completion =
  | { type: 'hero'; hero: string; mix: number[] }
  | { type: 'color'; goal: number[]; mix: number[] }
  | { type: 'quiz'; mode: 'raid' | 'cinema'; answers: number[] }

export type Reward =
  | { state: 'saving' | 'guest' }
  | { state: 'failed'; retry: () => void }
  | { state: 'saved'; xp?: number; level?: number; badges: string[]; daily: boolean }

export function createProgress(
  account: Ref<Profile | null>,
  api: <T>(path: string, data?: object) => Promise<T>,
  notifyTabs: () => void,
) {
  const progress = shallowRef<PrivateProgress>()
  const inbox = computed<InboxItem[]>(() => {
    const snapshot = progress.value
    if (!snapshot) return []
    const badges = new Map(snapshot.achievements.map(badge => [badge.id, badge]))
    const admin = account.value?.role === 'admin'
    return snapshot.notifications
      .map(item => describeNotice(item, badges, admin))
      .filter((item): item is InboxItem => !!item)
  })
  const notificationsOpen = ref(false)
  const toastHost = shallowRef<HTMLElement>()
  const progressFailed = ref(false)
  let queue = Promise.resolve()
  let generation = 0

  // Serialize snapshots so a slower refresh cannot overwrite a more recent award.
  function syncProgress(input?: Completion) {
    const current = generation
    const task = queue.then(async () => {
      if (current !== generation || !account.value) return
      const before = progress.value
      const { type, ...data } = input ?? { type: '' }
      try {
        // For votes, starts and boards the game itself has already saved the result.
        const after = await api<PrivateProgress>(type ? '/progress/' + type : '/progress', type ? data : undefined)
        if (current !== generation) return
        // An acknowledgement can finish while a game result is still in flight.
        const read = new Set(progress.value?.notifications.filter(n => n.read).map(n => n.id))
        after.notifications = (after.notifications ?? []).map(n => read.has(n.id) ? { ...n, read: true } : n)
        progress.value = after
        progressFailed.value = false
        const collected = new Set(before?.achievements.filter(a => a.unlocked).map(a => a.id))
        return {
          state: 'saved' as const,
          xp: before ? after.xp - before.xp : undefined,
          level: before && after.level > before.level ? after.level : undefined,
          badges: before ? after.achievements.filter(a => a.unlocked && !collected.has(a.id)).map(a => a.title) : [],
          daily: !!type,
        }
      } catch {
        if (current === generation) progressFailed.value = true
      }
    })
    queue = task.then(() => {})
    return task
  }

  async function markRead(ids: string[]) {
    if (!account.value || !ids.length) return
    const current = generation
    for (let i = 0; i < ids.length; i += 100) {
      if (current !== generation) return
      await api('/progress/notifications/read', { ids: ids.slice(i, i + 100) })
    }
    if (current !== generation || !progress.value) return
    const selected = new Set(ids)
    progress.value = {
      ...progress.value,
      notifications: progress.value.notifications.map(n => selected.has(n.id) ? { ...n, read: true } : n),
    }
    notifyTabs()
  }

  // Other people can submit or moderate a question while this tab is open.
  // Only reload game stats when the unread IDs actually changed.
  if (import.meta.client) {
    watch(() => account.value?.id, (id, _, cleanup) => {
      if (!id) return
      const timer = window.setInterval(async () => {
        if (document.hidden || !navigator.onLine || account.value?.mustChangePassword) return
        const snapshot = progress.value
        if (!snapshot) return
        try {
          const { ids } = await api<{ ids: string[] }>('/progress/notifications/unread')
          if (snapshot !== progress.value) return
          const known = new Set(snapshot.notifications.filter(n => !n.read).map(n => n.id))
          if (ids.length !== known.size || ids.some(key => !known.has(key))) await syncProgress()
        } catch {
          // A transient poll failure should not replace a working inbox with an error.
        }
      }, 30000)
      cleanup(() => window.clearInterval(timer))
    })
  }

  watch(account, (user, previous) => {
    if (user?.id !== previous?.id) {
      generation++
      queue = Promise.resolve()
      notificationsOpen.value = false
      progress.value = undefined
      progressFailed.value = false
    }
    if (user) void syncProgress()
  }, { flush: 'sync' })
  return { progress, progressFailed, syncProgress, inbox, markRead, toastHost, notificationsOpen }
}

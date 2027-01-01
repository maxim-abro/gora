import type {
  HeroResult,
  TrailCheckpoint,
  AscentCompletion,
  DuelCompletion,
  ExpeditionCompletion,
  Progress,
  Wallet,
} from '@gora/shared'
import { computed, shallowRef, ref, watch, type Ref } from 'vue'
import type { Profile } from './account'
import { describeNotice, type InboxItem, type Notice } from './notifications'

export type { Achievement, Progress } from '@gora/shared'

type PrivateProgress = Progress & { trail?: TrailCheckpoint; notifications: Notice[]; wallet?: Wallet }

export type Completion =
  | { type: 'first-release'; version: '0.1.1' }
  | ({ type: 'expedition' } & ExpeditionCompletion)
  | ({ type: 'ascent' } & AscentCompletion)
  | ({ type: 'duel' } & DuelCompletion)
  | { type: 'hero'; hero: string; mix: number[] }
  | { type: 'color'; goal: number[]; mix: number[] }
  | { type: 'quiz'; mode: 'raid' | 'cinema'; answers: number[] }

export type Reward =
  | { state: 'saving' | 'guest' }
  | { state: 'failed'; retry: () => void }
  | { state: 'saved'; xp?: number; crystals?: number; level?: number; badges: string[]; daily: boolean }

// Local game saves are scoped to this account. Each tab also has a separate
// choices session, so clear the two stores independently once per full reset.
function applyReset(id: string, version: string) {
  const marker = 'gora.reset.' + id
  try {
    if (localStorage.getItem(marker) !== version) {
      localStorage.removeItem('gora.choices.completed.v2.' + id)
      localStorage.removeItem('gora.duel.v1.' + id)
      localStorage.setItem(marker, version)
    }
    if (sessionStorage.getItem(marker) !== version) {
      sessionStorage.removeItem('gora.choices.v3.' + id)
      sessionStorage.setItem(marker, version)
    }
  } catch {
    /* Storage is optional. Server progress remains authoritative. */
  }
}

export function createProgress(
  account: Ref<Profile | null>,
  api: <T>(path: string, data?: object) => Promise<T>,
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
  const questionHost = shallowRef<HTMLElement>()
  const progressFailed = ref(false)
  let queue = Promise.resolve()
  let generation = 0
  let refreshTimer: number | undefined
  let firstRead: number | undefined

  function cancelFirstRead() {
    if (firstRead === undefined) return
    window.clearTimeout(firstRead)
    firstRead = undefined
  }

  // A shop response and its WebSocket update usually arrive together.
  // Keep these reads separate from the synchronous reward calculations in games.
  function scheduleProgressRefresh(streamReady = false) {
    // Subscribe before the first read. Still refresh on reconnect or a late
    // handshake, since a notification could have fallen in the gap.
    if (firstRead !== undefined) {
      if (streamReady) void syncProgress()
      return
    }
    if (refreshTimer !== undefined || !account.value) return
    refreshTimer = window.setTimeout(() => {
      refreshTimer = undefined
      void syncProgress()
    }, 120)
  }

  // Serialize snapshots so a slower refresh cannot overwrite a more recent award.
  function syncProgress(input?: Completion | { type: 'avatar/regenerate'; seed: string }) {
    cancelFirstRead()
    const current = generation
    const task = queue.then(async () => {
      if (current !== generation || !account.value) return
      let before = progress.value
      const { type, ...data } = input ?? { type: '' }
      try {
        // For votes, starts and boards the game itself has already saved the result.
        const { heroResult, ...after } = await api<PrivateProgress & { heroResult?: HeroResult }>(
          type ? '/progress/' + type : '/progress',
          type ? data : undefined,
        )
        if (current !== generation) return
        if (after.wallet?.resetVersion && after.wallet.resetVersion !== before?.wallet?.resetVersion) {
          if (import.meta.client) applyReset(account.value.publicId, after.wallet.resetVersion)
          before = undefined
        }
        // An acknowledgement can finish while a game result is still in flight.
        const read = new Set(before && progress.value?.notifications.filter(n => n.read).map(n => n.id))
        after.notifications = (after.notifications ?? []).map(n =>
          read.has(n.id) ? { ...n, read: true } : n,
        )
        progress.value = after
        progressFailed.value = false
        const collected = new Set(before?.achievements.filter(a => a.unlocked).map(a => a.id))
        return {
          state: 'saved' as const,
          heroResult,
          trail: after.trail,
          crystals: before?.wallet && after.wallet ? after.wallet.earned - before.wallet.earned : undefined,
          xp: before ? after.xp - before.xp : undefined,
          level: before && after.level > before.level ? after.level : undefined,
          badges: before
            ? after.achievements.filter(a => a.unlocked && !collected.has(a.id)).map(a => a.title)
            : [],
          daily:
            type === 'expedition' ||
            type === 'ascent' ||
            type === 'hero' ||
            type === 'color' ||
            type === 'quiz',
        }
      } catch (error) {
        if (input?.type === 'avatar/regenerate' || input?.type === 'expedition') throw error
        if (current === generation) progressFailed.value = true
      }
    })
    queue = task.then(
      () => {},
      () => {},
    )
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
      notifications: progress.value.notifications.map(n => (selected.has(n.id) ? { ...n, read: true } : n)),
    }
  }

  watch(
    account,
    (user, previous) => {
      if (user?.id !== previous?.id) {
        generation++
        cancelFirstRead()
        if (refreshTimer !== undefined) window.clearTimeout(refreshTimer)
        refreshTimer = undefined
        queue = Promise.resolve()
        notificationsOpen.value = false
        progress.value = undefined
        progressFailed.value = false
      }
      if (!user || user.mustChangePassword) return
      if (user.id === previous?.id && !previous?.mustChangePassword) {
        scheduleProgressRefresh()
      } else {
        // A blocked WebSocket must never prevent loading the account.
        firstRead = window.setTimeout(() => void syncProgress(), 350)
      }
    },
    { flush: 'sync' },
  )
  return {
    progress,
    progressFailed,
    syncProgress,
    scheduleProgressRefresh,
    inbox,
    markRead,
    toastHost,
    questionHost,
    notificationsOpen,
  }
}

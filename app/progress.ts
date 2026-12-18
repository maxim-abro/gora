import { shallowRef, ref, watch, type Ref } from 'vue'
import type { Profile } from './account'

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

export type Completion =
  | { type: 'hero'; hero: string; mix: number[] }
  | { type: 'color'; goal: number[]; mix: number[] }
  | { type: 'quiz'; mode: 'raid' | 'cinema'; answers: number[] }

export type Reward =
  | { state: 'saving' | 'guest' }
  | { state: 'failed'; retry: () => void }
  | { state: 'saved'; xp?: number; level?: number; badges: string[]; daily: boolean }

export function createProgress(account: Ref<Profile | null>, api: <T>(path: string, data?: object) => Promise<T>) {
  const progress = shallowRef<Progress>()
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
        const after = await api<Progress>(type ? '/progress/' + type : '/progress', type ? data : undefined)
        if (current !== generation) return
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

  watch(account, (user, previous) => {
    if (user?.id !== previous?.id) {
      generation++
      queue = Promise.resolve()
      progress.value = undefined
      progressFailed.value = false
    }
    if (user) void syncProgress()
  }, { flush: 'sync' })
  return { progress, progressFailed, syncProgress }
}

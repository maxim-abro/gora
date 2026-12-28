import type { HeroResult } from '@gora/shared'
import { useSession } from '~/account'
import type { Completion, Reward } from '~/progress'

export function useGameReward() {
  const { account, api, syncProgress } = useSession()
  const reward = shallowRef<Reward>()
  const total = shallowRef<Extract<Reward, { state: 'saved' }>>()
  let round = 0
  let game = 0

  function clearReward() {
    game++
    round++
    total.value = undefined
    reward.value = undefined
  }

  watch(() => account.value?.id, clearReward, { flush: 'sync' })

  async function record(input?: Completion) {
    if (!account.value) {
      if (input) reward.value = { state: 'guest' }
      if (input?.type === 'hero') {
        return api<HeroResult>('/progress/hero/guest', { hero: input.hero, mix: input.mix })
      }
      return
    }
    const session = game
    const current = ++round
    reward.value = { state: 'saving' }
    const result = await syncProgress(input)
    if (session !== game) return
    if (result && input?.type === 'hero') {
      total.value = {
        ...result,
        crystals: (total.value?.crystals ?? 0) + (result.crystals ?? 0),
        xp: (total.value?.xp ?? 0) + (result.xp ?? 0),
        level: result.level ?? total.value?.level,
        badges: [...(total.value?.badges ?? []), ...result.badges],
      }
    }
    if (current !== round) return
    reward.value = result ?? { state: 'failed', retry: () => void record(input) }
    return result?.heroResult
  }

  const summary = computed(() =>
    reward.value?.state === 'saved' ? (total.value ?? reward.value) : reward.value,
  )
  return { reward, record, clearReward, summary }
}

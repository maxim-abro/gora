import type { Controls } from '@gora/shared'

// Only public switches are shared between SSR requests. Never forward a user cookie.
let snapshot: Controls | undefined
let expires = 0
let reading: Promise<Controls> | undefined
export function publicControls(origin: string): Promise<Controls> {
  if (snapshot && expires > Date.now()) return Promise.resolve(snapshot)
  if (reading) return reading
  reading = $fetch<Controls>(origin + '/availability', { retry: 0, timeout: 1600 })
    .then(data => {
      if (!Number.isInteger(data.revision) || !data.flags) throw new Error('Controls unavailable')
      snapshot = data
      expires = Date.now() + 4000
      return data
    })
    .catch(() => {
      // Support the independent rollout of the frontend ahead of the API.
      snapshot ??= { revision: 0, maintenance: false, flags: {} }
      expires = Date.now() + 4000
      return snapshot
    })
    .finally(() => {
      reading = undefined
    })
  return reading
}

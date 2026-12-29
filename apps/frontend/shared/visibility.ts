import type { Feature } from '@gora/shared'
export function featureFor(path: string, tab?: unknown): Feature | undefined {
  if (path === '/shop') return 'shop'
  if (path === '/inventory' && tab === 'craft') return 'craft'
  if (/^\/franchises(\/|$)/.test(path)) return 'franchises'
  return /^\/(?:games|tests|favorites)\/([a-z-]+)$/.exec(path)?.[1] as Feature | undefined
}

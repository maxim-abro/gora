import { resolve } from 'node:path'
import { createPosterCache } from '../../duel/cache'
import { posterIds } from '../../duel/catalog'

// PM2 runs in /var/lib/gora-web, outside the rotating Nuxt releases.
const posterFor = createPosterCache(resolve('.data/duel-posters/v1'))

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id') ?? ''
  if (!Object.hasOwn(posterIds, id)) throw createError({ statusCode: 404 })
  const poster = await posterFor(id).catch(() => undefined)
  if (!poster) {
    setResponseHeader(event, 'Cache-Control', 'no-store')
    throw createError({ statusCode: 503, statusMessage: 'Poster unavailable' })
  }
  setResponseHeaders(event, {
    'Content-Type': poster.type,
    'Cache-Control': 'public, max-age=604800, stale-if-error=2592000',
    'Content-Length': String(poster.bytes.length),
  })
  return poster.bytes
})

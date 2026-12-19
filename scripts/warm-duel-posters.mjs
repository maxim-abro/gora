// Run after the first deployment or a catalog change to fill the VPS disk cache.
import { posterIds } from '../server/duel/catalog.ts'

const base = new URL(process.argv[2] || 'http://127.0.0.1:3200')
const pending = Object.keys(posterIds)
const total = pending.length
const failed = []
let bytes = 0

async function worker() {
  while (pending.length) {
    const id = pending.shift()
    try {
      const response = await fetch(new URL('/posters/' + id, base), {
        signal: AbortSignal.timeout(20000), redirect: 'error',
      })
      if (!response.ok || !['image/jpeg', 'image/webp'].includes(response.headers.get('content-type'))) {
        await response.body?.cancel()
        throw new Error('HTTP ' + response.status)
      }
      const content = await response.arrayBuffer()
      bytes += content.byteLength
    } catch (error) {
      console.error(id, error.message)
      failed.push(id)
    }
  }
}

await Promise.all([worker(), worker(), worker()])
console.log('Posters', { cached: total - failed.length, total, bytes })
if (failed.length) process.exitCode = 1

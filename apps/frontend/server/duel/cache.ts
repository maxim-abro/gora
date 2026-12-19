import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { posterIds } from './catalog.ts'

const maxBytes = 1_500_000
const refreshAfter = 60 * 24 * 60 * 60 * 1000
type Poster = { bytes: Buffer; type: string }

function image(bytes: Buffer): Poster | undefined {
  if (bytes.length >= 4000 && bytes.length <= maxBytes) {
    if (bytes.toString('hex', 0, 3) === 'ffd8ff' && bytes.readUInt16BE(bytes.length - 2) === 0xffd9) {
      return { bytes, type: 'image/jpeg' }
    }
    if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' &&
        bytes.readUInt32LE(4) === bytes.length - 8) {
      return { bytes, type: 'image/webp' }
    }
  }
}

async function download(imdb: string) {
  const path = '/poster/medium/' + imdb + '/img'
  const options = {
    headers: { Accept: 'image/webp,image/jpeg' },
    signal: AbortSignal.timeout(10_000),
    redirect: 'manual' as const,
  }
  let response = await fetch('https://images.metahub.space' + path, options)
  // MetaHub redirects uncached images to its live origin.
  const live = 'https://live.metahub.space' + path
  if (response.status === 307 && response.headers.get('location') === live) {
    await response.body?.cancel()
    response = await fetch(live, options)
  }
  if (response.status !== 200 || !response.body || Number(response.headers.get('content-length')) > maxBytes) {
    await response.body?.cancel()
    throw new Error('Poster unavailable')
  }
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    length += value.length
    if (length > maxBytes) {
      await reader.cancel()
      throw new Error('Poster size limit exceeded')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

export function createPosterCache(directory: string, retrieve = download) {
  const pending = new Map<string, Promise<Poster>>()
  const retryAfter = new Map<string, number>()

  async function update(imdb: string, file: string) {
    const poster = image(await retrieve(imdb))
    if (!poster) throw new Error('Invalid poster')
    await mkdir(directory, { recursive: true })
    const temp = file + '.' + randomUUID()
    try {
      await writeFile(temp, poster.bytes)
      await rename(temp, file)
    } finally {
      await rm(temp, { force: true })
    }
    return poster
  }

  return async function posterFor(id: string) {
    if (!Object.hasOwn(posterIds, id)) return
    const imdb = posterIds[id]
    const file = join(directory, imdb)
    let cached: Poster | undefined
    try {
      const { mtimeMs } = await stat(file)
      cached = image(await readFile(file))
      if (cached && Date.now() - mtimeMs < refreshAfter) return cached
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
    if ((retryAfter.get(imdb) ?? 0) > Date.now()) return cached

    let task = pending.get(imdb)
    if (!task) {
      if (pending.size >= 8) return cached
      task = update(imdb, file).catch(error => {
        retryAfter.set(imdb, Date.now() + 60_000)
        throw error
      }).finally(() => pending.delete(imdb))
      pending.set(imdb, task)
    }
    // Keep serving the last good image during refresh, even if the origin goes offline.
    if (cached) {
      void task.catch(() => {})
      return cached
    }
    return task
  }
}

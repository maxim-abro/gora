import { ApiError, errorText } from '@gora/web/client'
import { api, site } from '../session'
import type { Article, ArticleNode, EditorialAction, Franchise, FranchiseEntry } from '@gora/shared'

export const path = '/admin/franchises/'
export const labels = { games: 'Игры', films: 'Кино', mixed: 'Игры и кино' }
export const status = (e: FranchiseEntry) =>
  !e.published
    ? 'Черновик'
    : !e.visible
      ? 'Скрыто'
      : e.changed
        ? 'Опубликовано · есть правки'
        : 'Опубликовано'
export function fail(e: unknown) {
  const messages: Record<string, string> = {
    STALE_ARTICLE: 'Запись уже изменили или удалили. Обнови список перед сохранением.',
    COVER_REQUIRED: 'Для публикации нужна обложка.',
    TITLE_REQUIRED: 'Укажи название.',
    SLUG_TAKEN: 'Этот адрес уже используется другой франшизой.',
    INVALID_SLUG: 'В адресе допустимы латинские буквы в нижнем регистре, цифры и дефис.',
    INVALID_IMAGE: 'Не удалось прочитать изображение. Выбери статичную картинку JPEG, PNG или WebP.',
    TOO_MANY_IMAGES: 'Используй до 24 изображений вместе с обложкой.',
    INVALID_LINK: 'Укажи ссылку с http:// или https://.',
    ARTICLE_REQUIRED: 'Для публикации напиши текст статьи.',
    ARTICLE_TOO_LONG: 'Статья слишком большая. Раздели её на несколько этапов.',
    INVALID_ARTICLE: 'Проверь поля и форматирование статьи.',
    INCOMPLETE_UPLOAD: 'Файл загрузился не полностью. Попробуй ещё раз.',
  }
  if (e instanceof ApiError) return messages[e.code] || errorText(e)
  return e instanceof RangeError ? e.message : errorText(e)
}
export async function preview(id: string) {
  if (!id) return ''
  if (id.startsWith('/art/')) return site + id
  return (await api<{ src: string }>(path + 'images/' + id)).src
}
export function pictureIds(body: ArticleNode): string[] {
  return body.type === 'image' && body.attrs?.src
    ? [body.attrs.src]
    : (body.content ?? []).flatMap(pictureIds)
}
// The current VPS accepts only 16 KiB, and Nest accepts 12 KiB JSON.
// Keep each base64 envelope below both limits until the Nginx update.
async function chunks(blob: Blob) {
  const uploadId = crypto.randomUUID()
  const chunk = 8192,
    parts = Math.ceil(blob.size / chunk)
  for (let part = 0; part < parts; part++) {
    const bytes = new Uint8Array(await blob.slice(part * chunk, (part + 1) * chunk).arrayBuffer())
    await api(path + 'chunks', { uploadId, part, data: btoa(String.fromCharCode(...bytes)) })
  }
  return { uploadId, parts }
}
export function save(entry: FranchiseEntry, action: EditorialAction) {
  const { id, parentId, revision, draft } = entry
  const command = { id, parentId, revision, action }
  const submit = (data: object) =>
    api<{ id: string; revision: number }>(path + 'entries', { ...command, ...data })
  if (action !== 'publish' && action !== 'draft') return submit({})
  const json = new Blob([JSON.stringify(draft)])
  if (json.size > 196608) throw new ApiError(400, 'ARTICLE_TOO_LONG')
  return json.size > 11000 ? chunks(json).then(upload => submit({ upload })) : submit({ draft })
}
async function reduce(file: File) {
  const image = await createImageBitmap(file).catch(() => {
    throw new ApiError(400, 'INVALID_IMAGE')
  })
  try {
    const canvas = document.createElement('canvas')
    // Some browsers fall back to PNG for canvas.toBlob('image/webp').
    // Reduce dimensions too so detailed or transparent images still fit.
    for (const edge of [1600, 1200, 900, 640, 480, 320]) {
      const scale = Math.min(1, edge / Math.max(image.width, image.height))
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
      for (const quality of [0.87, 0.75, 0.6]) {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality))
        if (blob && blob.size <= 524288) return blob
        if (blob?.type !== 'image/webp') break
      }
    }
    throw new RangeError('Не удалось сжать картинку. Выбери изображение поменьше.')
  } finally {
    image.close()
  }
}
export async function upload(file: File, direct: boolean) {
  if (file.size > 5 * 1024 * 1024) throw new RangeError('Максимальный размер файла — 5 МБ.')
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(file.type)) throw new ApiError(400, 'INVALID_IMAGE')
  type Result = { id: string; src: string }
  if (direct) return api<Result>(path + 'images', file)
  const blob = file.size <= 196608 ? file : await reduce(file)
  return api<Result>(path + 'assemble', await chunks(blob))
}
export function createEntry(parentId: string | null): FranchiseEntry {
  const common = { title: '', cover: '', summary: '' }
  const draft: Franchise | Article = parentId
    ? {
        ...common,
        year: new Date().getFullYear(),
        position: 0,
        body: { type: 'doc', content: [{ type: 'paragraph' }] },
      }
    : { ...common, slug: '', category: 'games' }
  return {
    id: crypto.randomUUID(),
    parentId,
    revision: 0,
    visible: false,
    changed: false,
    published: false,
    draft,
  }
}

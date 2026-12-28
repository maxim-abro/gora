import { h, ref, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElNotification, ElMessage } from 'element-plus'
import type {
  GenerationRow,
  GenerationKind,
  GenerationEvents,
  GenerationRequest,
  GenerationDetail,
  GenerationState,
} from '@gora/shared'
import { ApiError } from '@gora/web/client'
import { aiRevision, api, authorized, user } from './session'
import { generationError } from './generation'

export const types = {
  choice: { name: 'Сложный выбор', page: '/choices', link: 'К вопросу' },
  interfaceHints: { name: 'Подсказки', page: '/interface', link: 'К раунду' },
} satisfies Record<GenerationKind, { name: string; page: string; link: string }>
export const states = {
  queued: 'В очереди',
  running: 'Генерируется',
  succeeded: 'Готово',
  failed: 'Ошибка',
  cancelled: 'Отменено',
  applied: 'Использовано',
} satisfies Record<GenerationState, string>

export const unread = ref(0)
export const active = ref(0)
export const jobsPath = '/admin/ai/jobs'
export const jobLink = (job: Pick<GenerationRow, 'kind' | 'id'>) => ({
  path: types[job.kind].page,
  query: { generation: job.id },
})
export function getJob(id: string, signal?: AbortSignal) {
  return api<GenerationDetail>(jobsPath + '/' + id, undefined, 'GET', signal)
}
export async function markJobsRead(ids: string[]) {
  if (!ids.length) return
  try {
    await api('/admin/ai/events/read', { ids })
    aiRevision.value++
  } catch {
    ElMessage.warning('Не удалось отметить результаты просмотренными.')
  }
}

export function useEnqueue() {
  const sending = ref(false)
  // Reuse the key if the browser did not receive an acknowledgement.
  let pending: { requestId: string; key: string } | undefined
  async function enqueue(command: GenerationRequest | { retry: string }) {
    if (sending.value) return
    const owner = user.value?.id
    const key = JSON.stringify(command)
    if (pending?.key !== key) pending = { key, requestId: crypto.randomUUID() }
    const { requestId } = pending
    sending.value = true
    try {
      const data =
        'retry' in command
          ? await api<{ id: string }>(jobsPath + '/' + command.retry + '/retry', { requestId })
          : await api<{ id: string }>(jobsPath, { ...command, requestId })
      pending = undefined
      if (owner !== user.value?.id) return
      aiRevision.value++
      const count = 'kind' in command && command.kind === 'choice' ? (command.input.count ?? 1) : 1
      ElMessage.success({
        message: h('span', [
          count === 1
            ? 'Запрос в очереди · '
            : `В очереди ${count} ${count === 5 ? 'вопросов' : 'вопроса'} · `,
          h(
            'a',
            {
              href: '/ai',
              target: document.querySelector('[aria-modal=true]') ? '_blank' : '_self',
              rel: 'noopener',
              style: 'color:inherit;text-decoration:underline',
            },
            'ИИ-запросы',
          ),
        ]),
      })
      return data.id
    } catch (e) {
      if (e instanceof ApiError && e.code === 'AI_QUEUE_FULL') aiRevision.value++
      if (e instanceof ApiError && e.status < 500) pending = undefined
      throw e
    } finally {
      sending.value = false
    }
  }
  return { sending, enqueue }
}

// A job may finish between page loads or while the socket reconnects.
export function useAiFeed() {
  const router = useRouter()
  watch(
    () => authorized.value && user.value?.id,
    (id, _, cleanup) => {
      unread.value = active.value = 0
      if (!id) return
      const seen = new Map<string, GenerationState>()
      const notices = new Map<string, ReturnType<typeof ElNotification>>()
      let initialized = false
      let timer: number | undefined
      const stop = watch(
        aiRevision,
        async (_, __, cancel) => {
          const abort = new AbortController()
          cancel(() => abort.abort())
          window.clearTimeout(timer)
          try {
            const data = await api<GenerationEvents>(
              '/admin/ai/events',
              undefined,
              'GET',
              AbortSignal.any([abort.signal, AbortSignal.timeout(10000)]),
            )
            if (abort.signal.aborted) return
            unread.value = data.unread
            active.value = data.active
            for (const row of data.items) {
              const previous = seen.get(row.id)
              seen.set(row.id, row.status)
              if (!initialized || previous === row.status || row.status === 'queued') continue
              const finished = row.status === 'succeeded'
              const failed = row.status === 'failed'
              notices.get(row.id)?.close()
              const target = finished ? jobLink(row) : { path: '/ai', query: { job: row.id } }
              const notice = ElNotification({
                title: types[row.kind].name + ' · ' + states[row.status].toLowerCase(),
                type: finished ? 'success' : failed ? 'error' : 'info',
                duration: finished || failed ? 7000 : 3000,
                position: 'bottom-right',
                message: h('div', [
                  row.label,
                  ' · ',
                  h(
                    'a',
                    {
                      href: router.resolve(target).href,
                      style: 'color:#bbaaff;text-decoration:underline',
                      onClick: (evt: MouseEvent) => {
                        if (evt.ctrlKey || evt.metaKey || evt.shiftKey) return
                        evt.preventDefault()
                        notice.close()
                        if (document.querySelector('[role=dialog][aria-modal=true]'))
                          window.open(router.resolve(target).href, '_blank', 'noopener')
                        else void router.push(target)
                      },
                    },
                    finished ? 'Открыть' : 'К запросу',
                  ),
                ]),
                onClose: () => {
                  if (notices.get(row.id) === notice) notices.delete(row.id)
                },
              })
              notices.set(row.id, notice)
            }
            initialized = true
            if (seen.size > 200)
              for (const jobId of seen.keys()) if (!data.items.some(x => x.id === jobId)) seen.delete(jobId)
            if (data.active) timer = window.setTimeout(() => aiRevision.value++, 15000)
          } catch (e) {
            if (!abort.signal.aborted && !(e instanceof ApiError && e.status < 500))
              timer = window.setTimeout(() => aiRevision.value++, 20000)
          }
        },
        { immediate: true },
      )
      cleanup(() => {
        stop()
        window.clearTimeout(timer)
        for (const notice of notices.values()) notice.close()
      })
    },
    { immediate: true, flush: 'sync' },
  )
}

export function useGenerationLink(
  kind: GenerationKind,
  visible: () => boolean,
  show: (job: GenerationDetail, signal: AbortSignal) => Promise<void>,
) {
  const router = useRouter()
  const opening = ref(false)
  function clearLink() {
    const { path, query } = router.currentRoute.value
    if (query.generation && path === types[kind].page)
      void router.replace({ path, query: { ...query, generation: undefined } })
  }
  watch(visible, open => {
    if (!open) clearLink()
  })
  let current: AbortController | undefined
  onBeforeUnmount(() => current?.abort())
  watch(
    () => router.currentRoute.value.query.generation,
    async id => {
      current?.abort()
      if (typeof id !== 'string') {
        opening.value = false
        return
      }
      const operation = (current = new AbortController())
      opening.value = true
      try {
        if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error()
        const job = await getJob(id, AbortSignal.any([operation.signal, AbortSignal.timeout(15000)]))
        if (operation.signal.aborted) return
        if (job.kind !== kind || !job.result) throw new Error()
        await show(job, operation.signal)
        if (!operation.signal.aborted && visible() && job.unread) void markJobsRead([job.id])
      } catch (e) {
        if (!operation.signal.aborted)
          ElMessage.warning(
            e instanceof ApiError && e.status !== 404
              ? generationError(e)
              : 'Результат недоступен. Проверь статус в ИИ-запросах.',
          )
      } finally {
        if (!operation.signal.aborted) {
          opening.value = false
          if (!visible() && router.currentRoute.value.query.generation === id) clearLink()
        }
      }
    },
    { immediate: true },
  )
  return opening
}

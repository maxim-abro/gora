import { ref, shallowRef, watch } from 'vue'
import { errorText } from '@gora/web/client'
import { api } from './session'

export function useAdminList<T extends { items: unknown[] }>(path: string, initial: string) {
  const state = ref(initial)
  const page = ref(1)
  const refresh = ref(0)
  const data = shallowRef<T>()
  const error = ref('')
  const loading = ref(false)

  function reload() { refresh.value++ }
  watch(state, () => { page.value = 1 })
  watch([state, page, refresh], async ([filter, number], _, cleanup) => {
    const controller = new AbortController()
    cleanup(() => controller.abort())
    loading.value = true
    error.value = ''
    try {
      const result = await api<T>(path + '?state=' + filter + '&page=' + number, undefined, 'GET',
        AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
      if (controller.signal.aborted) return
      if (number > 1 && !result.items.length) page.value--
      else data.value = result
    } catch (e) {
      if (!controller.signal.aborted) error.value = errorText(e)
    } finally { if (!controller.signal.aborted) loading.value = false }
  }, { immediate: true })
  return { state, page, data, error, loading, reload }
}

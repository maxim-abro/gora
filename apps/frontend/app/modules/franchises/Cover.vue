<script setup lang="ts">
import { useSession } from '~/account'

const props = defineProps<{ source: string }>()
const { api } = useSession()
const { controls, admin } = useAvailability()
const base = useRuntimeConfig().public.apiOrigin
const src = ref<string>()
// An img request cannot send the browser API header required for cookie auth.
// During maintenance and admin-only previews use the authenticated image endpoint.
watchEffect(async onCleanup => {
  const id = props.source
  if (id.startsWith('/art/franchises/')) {
    src.value = id
    return
  }
  if (!controls.value.maintenance && controls.value.flags.franchises !== 'admin') {
    src.value = base + '/franchises/images/' + id
    return
  }
  src.value = undefined
  if (import.meta.server || !admin.value) return
  const task = new AbortController()
  onCleanup(() => task.abort())
  const image = await api<{ src: string }>(
    '/admin/franchises/images/' + id,
    undefined,
    'GET',
    task.signal,
  ).catch(() => null)
  if (!task.signal.aborted) src.value = image?.src
})
</script>
<template>
  <img :src="src" />
</template>

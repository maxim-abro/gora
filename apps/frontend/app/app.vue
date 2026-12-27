<script setup lang="ts">
import { useFavorites } from '~/favorites'

const { restoreFavorites } = useFavorites()
onNuxtReady(restoreFavorites)
useSiteSeo()
useLegalSync()
useSitePresence()
const { controls, offline, hidden, admin } = useAvailability()
const scene = computed(() => (offline.value ? 'maintenance' : hidden.value ? 'hidden' : null))
if (import.meta.server) {
  controls.value = await $fetch('/api/availability')
  if (scene.value) {
    const event = useRequestEvent()!
    setResponseStatus(event, offline.value ? 503 : 404)
    if (!offline.value) event.node.res.setHeader('X-Robots-Tag', 'noindex')
    if (offline.value) event.node.res.setHeader('Retry-After', 120)
    event.node.res.setHeader('Cache-Control', 'private, no-store')
  }
}
let timer: ReturnType<typeof setInterval>
async function refresh() {
  if (document.hidden) return
  try {
    const value = await $fetch('/api/availability')
    if (value.revision >= controls.value.revision) controls.value = value
  } catch {
    /* Keep last confirmed settings while offline. */
  }
}
onMounted(() => {
  timer = setInterval(refresh, 30000)
  document.addEventListener('visibilitychange', refresh)
})
onUnmounted(() => {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', refresh)
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <LazyStatusScene v-if="scene" :key="scene" :mode="scene" />
  <NuxtLayout v-else>
    <p v-if="admin && controls.maintenance" class="shell py-3 text-accent">
      Идут технические работы. Сайт виден только администраторам.
    </p>
    <NuxtPage :page-key="route => route.path" />
  </NuxtLayout>
  <ClientOnly><NotificationToast /><CookieNotice /></ClientOnly>
</template>

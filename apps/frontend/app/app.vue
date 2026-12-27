<script setup lang="ts">
import { useFavorites } from '~/favorites'

const { restoreFavorites } = useFavorites()
onNuxtReady(restoreFavorites)
useSiteSeo()
useLegalSync()
useSitePresence()
const { controls, offline, hidden, admin } = useAvailability()
if (import.meta.server) {
  controls.value = await $fetch('/api/availability')
  if (offline.value || hidden.value) {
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
  <NuxtLayout>
    <section v-if="offline || hidden" class="shell py-24 text-center">
      <h1 class="page-title justify-center">
        {{ offline ? 'Технические работы' : 'Раздел временно недоступен' }}
      </h1>
      <p class="my-6 text-muted">
        {{
          offline
            ? 'Обновляем GORA. Страница откроется автоматически, когда закончим.'
            : 'Загляни позже или выбери другую игру.'
        }}
      </p>
      <NuxtLink class="btn secondary" :to="offline ? '/login' : '/'">{{
        offline ? 'Войти' : 'На главную'
      }}</NuxtLink>
    </section>
    <p v-if="admin && controls.maintenance" class="shell py-3 text-accent">
      Идут технические работы. Сайт виден только администраторам.
    </p>
    <NuxtPage v-if="!offline && !hidden" :page-key="route => route.path" />
  </NuxtLayout>
  <ClientOnly><NotificationToast /><CookieNotice /></ClientOnly>
</template>

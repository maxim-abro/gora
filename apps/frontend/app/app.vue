<script setup lang="ts">
import { useFavorites } from '~/favorites'

const { restoreFavorites } = useFavorites()
onNuxtReady(restoreFavorites)
useSiteSeo()
useLegalSync()
useSitePresence()
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage :page-key="route => route.path" />
  </NuxtLayout>
  <ClientOnly><NotificationToast /><CookieNotice /></ClientOnly>
</template>

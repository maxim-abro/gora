<script setup lang="ts">
import { useFavorites } from '~/favorites'

const { restoreFavorites } = useFavorites()
onNuxtReady(restoreFavorites)
useSiteSeo()
</script>

<template>
  <NuxtLayout>
    <NuxtPage :page-key="route => route.path" />
  </NuxtLayout>
  <ClientOnly><NotificationToast /></ClientOnly>
</template>

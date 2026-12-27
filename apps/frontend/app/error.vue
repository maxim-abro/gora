<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
useSeoMeta({ title: 'Страница временно недоступна — GORA Labs', robots: 'noindex' })
</script>

<template>
  <LazyStatusScene v-if="error.statusCode === 404" mode="missing" />
  <main v-else class="shell flex min-h-screen flex-col items-start justify-center gap-6">
    <p class="font-mono text-accent">{{ error.statusCode }}</p>
    <h1 class="page-title">Страница временно недоступна</h1>
    <a class="btn primary" href="/">На главную</a>
  </main>
</template>

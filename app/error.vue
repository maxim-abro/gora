<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const missing = props.error.statusCode === 404
const title = missing ? 'Страница не найдена' : 'Страница временно недоступна'
useSeoMeta({ title: title + ' — GORA Labs', description: 'Вернись на главную страницу GORA Labs и выбери игру или тест.', robots: 'noindex' })
</script>
<template>
  <main class="shell flex min-h-screen flex-col items-start justify-center gap-6">
    <p class="font-mono text-accent">{{ error.statusCode }}</p>
    <h1 class="page-title">{{ title }}</h1>
    <a class="btn primary" href="/">На главную</a>
  </main>
</template>

<script setup lang="ts">
import { History } from '@lucide/vue'
import { version } from '../../package.json'

const build = useRuntimeConfig().public.buildNumber
const label = build ? `v${version}+${build}` : `v${version}`
</script>

<template>
  <NuxtLink
    to="/versions"
    no-prefetch
    class="inline-flex min-h-10 items-center gap-1.5 font-mono text-sm text-muted underline decoration-dotted underline-offset-4"
    :aria-label="label + ' — история версий'"
    title="История версий"
  >
    <History :size="15" aria-hidden="true" />{{ label }}
  </NuxtLink>
</template>

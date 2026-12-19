<script setup lang="ts">
import { version } from '../../package.json'

const build = useRuntimeConfig().public.buildNumber
const label = build ? `v${version}+${build}` : `v${version}`
</script>

<template>
  <span class="font-mono text-sm text-muted" title="Версия сайта">{{ label }}</span>
</template>

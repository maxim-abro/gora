<script setup lang="ts">
import { version } from '../../package.json'

const build = import.meta.env.VITE_BUILD_NUMBER
const label = build ? `v${version}+${build}` : `v${version}`
</script>

<template>
  <span class="font-mono text-sm text-muted" title="Версия сайта">{{ label }}</span>
</template>

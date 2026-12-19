<script setup lang="ts">
definePageMeta({
  middleware: () => navigateTo(useRuntimeConfig().public.adminOrigin + '/', { external: true }),
})
</script>

<template><div /></template>

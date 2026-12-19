<script setup lang="ts">
import { adminLink } from '#shared/admin'

definePageMeta({
  middleware: to => navigateTo(adminLink(useRuntimeConfig().public.adminOrigin, 'admin-choices', to.query.review), { external: true }),
})
</script>

<template><div /></template>

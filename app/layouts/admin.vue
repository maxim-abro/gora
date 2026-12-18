<script setup lang="ts">
import { ArrowLeft, Split, Users } from '@lucide/vue'
import { useSession } from '~/account'

const { account } = useSession()
</script>

<template>
  <NuxtLayout name="default">
    <div v-if="account?.role === 'admin' && !account.mustChangePassword" :key="account.id" class="shell catalog">
      <NuxtLink to="/account" class="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-white">
        <ArrowLeft :size="16"/>Мой аккаунт
      </NuxtLink>
      <nav class="admin-nav" aria-label="Панель администратора">
        <NuxtLink to="/admin"><Users :size="18"/>Пользователи</NuxtLink>
        <NuxtLink to="/admin/choices"><Split :size="18"/>Сложные выборы</NuxtLink>
      </nav>
      <slot />
    </div>
    <section v-else class="shell catalog"><h1 class="page-title">Панель администратора</h1><p class="mt-4 text-muted">Проверяем доступ…</p></section>
  </NuxtLayout>
</template>

<style scoped>
.admin-nav { display:flex; gap:1.6rem; border-bottom:1px solid var(--color-line); margin-bottom:2rem; }
.admin-nav a { display:flex; align-items:center; gap:.55rem; font-weight:650; font-size:.94rem; padding:.75rem 0; color:var(--color-muted); border-bottom:3px solid transparent; }
.admin-nav a:hover { color:white; }
.admin-nav a[aria-current] { color:var(--color-accent); border-color:currentColor; }
@media (max-width:500px) {
  .admin-nav { gap:1rem; margin-bottom:1.5rem; }
  .admin-nav a { font-size:.82rem; gap:.35rem; }
  .admin-nav svg { display:none; }
}
</style>

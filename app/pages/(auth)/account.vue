<script setup lang="ts">
import { BadgeCheck, KeyRound, ShieldCheck } from '@lucide/vue'
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { account } = useSession()
</script>

<template>
  <AuthPanel :title="authPages.account" logout>
    <template v-if="account">
      <div class="identity">
        <span class="initial" aria-hidden="true">{{ account.email[0].toUpperCase() }}</span>
        <div class="min-w-0">
          <strong class="break-anywhere">{{ account.email }}</strong>
          <div class="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <BadgeCheck class="text-accent" :size="17"/>
            {{ account.role === 'admin' ? 'Администратор' : 'Пользователь' }}
          </div>
        </div>
      </div>
      <div class="grid gap-3">
        <NuxtLink v-if="account.role === 'admin'" class="btn primary" to="/admin">
          <ShieldCheck :size="20"/>Панель администратора
        </NuxtLink>
        <NuxtLink class="btn secondary" to="/change-password"><KeyRound :size="18"/>Сменить пароль</NuxtLink>
      </div>
    </template>
  </AuthPanel>
</template>

<script setup lang="ts">
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { api, emailHint } = useSession()

async function register({ email, password }: { email: string; password: string }) {
  await api('/auth/register', { email, password })
  return 'verify' as const
}
</script>

<template>
  <AuthForm :title="authPages.register" submit-title="Создать аккаунт" :action="register" email-field new-label="Придумай пароль">
    <template #after="{ email }">
      <div class="auth-switch">
        Уже есть аккаунт?
        <NuxtLink class="auth-link" to="/login" @click="emailHint = email">Войти</NuxtLink>
      </div>
    </template>
  </AuthForm>
</template>

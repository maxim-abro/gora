<script setup lang="ts">
import { useSession, type Profile } from '~/account'

definePageMeta({ layout: 'auth' })
const { api, setAccount, emailHint } = useSession()

async function login({ email, current }: { email: string; current: string }) {
  const { user } = await api<{ user: Profile }>('/auth/login', { email, password: current })
  if (!user) throw new Error('Login failed')
  setAccount(user)
}
</script>

<template>
  <AuthForm title="Вход в GORA Labs" submit-title="Войти" :action="login" email-field current-label="Пароль" recover>
    <template #after="{ email }">
      <div class="auth-switch">
        Ещё нет аккаунта?
        <NuxtLink class="auth-link" to="/register" @click="emailHint = email">Зарегистрироваться</NuxtLink>
      </div>
    </template>
  </AuthForm>
</template>

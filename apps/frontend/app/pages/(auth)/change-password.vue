<script setup lang="ts">
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { account, api, emailHint, notice, setAccount } = useSession()

async function changePassword({ current, password }: { current: string; password: string }) {
  await api('/auth/change-password', { currentPassword: current, newPassword: password })
  emailHint.value = account.value?.email ?? ''
  notice.value = 'Пароль изменён. Войди заново с новым паролем.'
  setAccount(null)
}
</script>

<template>
  <AuthForm :title="authPages['change-password']" submit-title="Сохранить пароль" :action="changePassword"
    current-label="Текущий пароль" new-label="Новый пароль" recover back :logout="account?.mustChangePassword">
    <p class="auth-desc">
      {{ account?.mustChangePassword ? 'Замени временный пароль, чтобы получить полный доступ.' : 'После смены пароля нужно будет войти заново на всех устройствах.' }}
    </p>
  </AuthForm>
</template>

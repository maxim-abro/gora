<script setup lang="ts">
import { useSession } from '~/account'
import { authPages } from '#shared/site'

const props = defineProps<{ type: 'verify' | 'reset' }>()
const verify = props.type === 'verify'
const { api } = useSession()

async function requestLink({ email }: { email: string }) {
  await api(verify ? '/auth/resend-verification' : '/auth/forgot-password', { email })
  return props.type
}
</script>

<template>
  <AuthForm :title="verify ? authPages['verify-email'] : authPages['forgot-password']"
    submit-title="Отправить ссылку" :action="requestLink" email-field back>
    <p class="auth-desc">
      {{ verify ? 'Укажи почту, которую использовал при регистрации.' : 'Введи почту от аккаунта. На неё придёт ссылка для смены пароля.' }}
    </p>
  </AuthForm>
</template>

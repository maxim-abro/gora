<script setup lang="ts">
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { api, linkToken, restore, notice, account } = useSession()
const router = useRouter()

async function resetPassword({ password }: { password: string }) {
  const token = linkToken.value
  await api('/auth/reset-password', { token, newPassword: password })
  await restore()
  if (linkToken.value !== token) return
  notice.value = 'Пароль изменён. Теперь можно войти с новым паролем.'
  await router.replace(account.value ? '/account' : '/login')
}
</script>

<template>
  <AuthForm v-if="linkToken" :title="authPages['reset-password']" submit-title="Сохранить пароль"
    :action="resetPassword" new-label="Новый пароль" back>
    <template #after>
      <button class="auth-link mt-5" type="button" @click="linkToken = ''">Запросить новую ссылку</button>
    </template>
  </AuthForm>
  <AuthRequestLink v-else type="reset" />
</template>

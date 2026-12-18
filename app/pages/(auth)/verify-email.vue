<script setup lang="ts">
import { ApiError, errorText, useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { api, linkToken, notice, account } = useSession()
const router = useRouter()

function verificationError(error: unknown) {
  if (error instanceof ApiError && error.code === 'INVALID_OR_EXPIRED_LINK') {
    return 'Проверь пароль. Если он верный, запроси новую ссылку.'
  }
  return errorText(error)
}

async function verifyEmail({ current }: { current: string }) {
  const token = linkToken.value
  await api('/auth/verify-email', { token, password: current })
  if (linkToken.value !== token) return
  notice.value = 'Почта подтверждена. Можно войти в аккаунт.'
  await router.replace(account.value ? '/account' : '/login')
}
</script>

<template>
  <AuthForm v-if="linkToken" :title="authPages['verify-email']" submit-title="Подтвердить почту"
    :action="verifyEmail" :format-error="verificationError" current-label="Пароль" back>
    <p class="auth-desc">Введи пароль, который указал при регистрации.</p>
    <template #after>
      <button class="auth-link mt-5" type="button" @click="linkToken = ''">Запросить новую ссылку</button>
    </template>
  </AuthForm>
  <AuthRequestLink v-else type="verify" />
</template>

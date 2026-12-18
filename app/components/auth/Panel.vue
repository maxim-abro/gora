<script setup lang="ts">
import { ArrowLeft, LogOut, MailCheck } from '@lucide/vue'
import { useSession, errorText } from '~/account'

defineProps<{ title: string; sent?: boolean; back?: boolean; logout?: boolean }>()
const { account, api, emailHint, notice, restore, setAccount, unavailable } = useSession()
const info = notice.value
notice.value = ''
const pending = ref(false)
const error = ref('')

async function signOut() {
  pending.value = true
  error.value = ''
  try {
    await api('/auth/logout', {})
    emailHint.value = ''
    setAccount(null)
  } catch (e) { error.value = errorText(e) }
  finally { pending.value = false }
}
</script>

<template>
  <div>
    <NuxtLink v-if="back && !account?.mustChangePassword" class="back-link" :to="account ? '/account' : '/login'">
      <ArrowLeft :size="17"/> {{ account ? 'К профилю' : 'Ко входу' }}
    </NuxtLink>
    <h1 class="page-title" id="account-head">
      <MailCheck v-if="sent" />
      <span v-else class="alien" aria-hidden="true"></span>
      {{ sent ? 'Проверь почту' : title }}
    </h1>
    <p v-if="info" role="status" class="auth-info">{{ info }}</p>
    <p v-if="unavailable" class="auth-desc" role="status">
      Не удалось проверить сеанс.
      <button class="auth-link" @click="restore()">Повторить</button>
    </p>
    <slot />
    <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
    <button v-if="account && logout" class="back-link mt-6" :disabled="pending" @click="signOut">
      <LogOut :size="17"/>Выйти из аккаунта
    </button>
  </div>
</template>

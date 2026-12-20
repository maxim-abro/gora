<script setup lang="ts">
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { api, emailHint } = useSession()

const { state, error, refresh } = useLegal()
const accepted = ref(false),
  transfer = ref(false)
watch([() => state.value?.versions.terms, () => state.value?.versions.consent], () => {
  accepted.value = transfer.value = false
})
async function register({
  email,
  nickname,
  password,
}: {
  email: string
  nickname: string
  password: string
}) {
  if (!accepted.value || !state.value) throw new Error()
  await api('/auth/register', {
    email,
    nickname: nickname || undefined,
    password,
    termsVersion: state.value.versions.terms,
    transferVersion: transfer.value ? state.value.versions.consent : undefined,
  })
  return 'verify' as const
}
</script>

<template>
  <AuthForm
    :title="authPages.register"
    submit-title="Создать аккаунт"
    :action="register"
    email-field
    nickname-field
    :disabled="!state"
    new-label="Придумай пароль"
  >
    <template #legal>
      <div class="grid gap-3 text-sm leading-relaxed">
        <p>
          Профиль закрыт по умолчанию.
          <NuxtLink class="auth-link" target="_blank" to="/legal/privacy">Как обрабатываются данные</NuxtLink>
        </p>
        <label class="flex items-start gap-3"
          ><input
            type="checkbox"
            required
            class="mt-1 accent-accent size-4 shrink-0"
            v-model="accepted"
            :disabled="!state"
          />
          <span
            >Принимаю
            <NuxtLink class="auth-link" target="_blank" to="/legal/terms"
              >пользовательское соглашение</NuxtLink
            ><template v-if="state"> № {{ state.versions.terms }}</template></span
          ></label
        >
        <label class="flex items-start gap-3"
          ><input
            type="checkbox"
            class="mt-1 accent-accent size-4 shrink-0"
            v-model="transfer"
            :disabled="!state"
          />
          <span
            >Даю
            <NuxtLink class="auth-link" target="_blank" to="/legal/consent"
              >согласие на обработку данных</NuxtLink
            >
            для переноса гостевого прогресса. Необязательно.</span
          ></label
        >
        <p v-if="error" role="alert">
          {{ error }} <button type="button" class="auth-link" @click="refresh()">Обновить</button>
        </p>
      </div>
    </template>
    <template #after="{ email }">
      <div class="auth-switch">
        Уже есть аккаунт?
        <NuxtLink class="auth-link" to="/login" @click="emailHint = email">Войти</NuxtLink>
      </div>
    </template>
  </AuthForm>
</template>

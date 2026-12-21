<script setup lang="ts">
import { Globe, LockKeyhole } from '@lucide/vue'
import { useSession } from '~/account'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { api, emailHint } = useSession()

const { state, error, refresh } = useLegal()
const accepted = ref(false)
const selection = ref<boolean>()
const publicProfile = computed(() =>
  state.value ? selection.value ?? state.value.defaultPublicProfile : true,
)
const modes = [
  { open: true, label: 'Открытый', icon: Globe },
  { open: false, label: 'Закрытый', icon: LockKeyhole },
]
const submitTitle = computed(() => {
  if (publicProfile.value === undefined) return 'Создать аккаунт'
  return publicProfile.value ? 'Создать открытый профиль' : 'Создать закрытый профиль'
})
watch(() => state.value?.versions.terms, () => {
  accepted.value = false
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
    publicProfile: publicProfile.value,
  })
  return 'verify' as const
}
</script>

<template>
  <AuthForm
    :title="authPages.register"
    :submit-title="submitTitle"
    :action="register"
    email-field
    nickname-field
    :disabled="!state"
    new-label="Придумай пароль"
  >
    <template #legal="{ pending }">
      <div class="grid gap-3 text-sm leading-relaxed">
        <fieldset v-if="publicProfile !== undefined" :disabled="!state || pending" aria-describedby="profile-note">
          <legend class="mb-2 font-semibold">Профиль</legend>
          <div class="modes">
            <label v-for="mode in modes" :key="mode.label">
              <input type="radio" name="profile" class="sr-only" :value="mode.open"
                :checked="publicProfile === mode.open" @change="selection = mode.open" />
              <span><component :is="mode.icon" aria-hidden="true" :size="16" />{{ mode.label }}</span>
            </label>
          </div>
          <p id="profile-note" class="mt-2 text-muted text-[.82rem]" aria-live="polite">
            <template v-if="publicProfile">После подтверждения почты все увидят твой ник, аватар, уровень, XP, достижения, статистику и рекорды. Ты участвуешь в рейтингах. Профиль можно закрыть в настройках.</template>
            <template v-else>Профиль виден только тебе. В Ф1 и памяти останутся номер игрока, место и результат без ника. В топе XP тебя не будет.</template>
          </p>
        </fieldset>
        <label class="flex items-start gap-3">
          <input v-model="accepted" type="checkbox" required :disabled="!state || pending"
            class="mt-1 accent-accent size-4 shrink-0" />
          <span>Принимаю <NuxtLink class="auth-link" target="_blank" to="/legal/terms">пользовательское соглашение</NuxtLink></span>
        </label>
        <NuxtLink class="auth-link justify-self-start" target="_blank" to="/legal/privacy">Политика обработки персональных данных</NuxtLink>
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

<style scoped>
.modes {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border: 1px solid #383e49;
  border-radius: .85rem;
  padding: .25rem;
  background: #101520;
}
.modes span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  min-height: 2.6rem;
  font-weight: 650;
  color: #c4cad6;
  cursor: pointer;
  border-radius: .62rem;
}
.modes input:checked + span { background: var(--color-accent); color: #101910; }
.modes input:focus-visible + span { outline: 2px solid white; outline-offset: 2px; }
</style>

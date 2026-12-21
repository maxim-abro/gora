<script setup lang="ts">
import { ArrowRight, LoaderCircle, Mail } from '@lucide/vue'
import { useSession, ApiError, errorText } from '~/account'
import AuthNickname from './Nickname.vue'
import { passwordProblem } from '~/password'

type Letter = 'verify' | 'reset'
type Fields = { email: string; nickname: string; current: string; password: string }
const props = defineProps<{
  disabled?: boolean
  title: string
  submitTitle: string
  emailField?: boolean
  nicknameField?: boolean
  currentLabel?: string
  newLabel?: string
  recover?: boolean
  back?: boolean
  logout?: boolean
  formatError?: (error: unknown) => string
  action: (fields: Fields) => Promise<void | Letter>
}>()
const { account, api, emailHint } = useSession()
const email = ref(emailHint.value)
const nickname = ref('')
const nicknameInput = ref<InstanceType<typeof AuthNickname>>()
const current = ref('')
const password = ref('')
const repeat = ref('')
const pending = ref(false)
const error = ref('')
const info = ref('')
const waiting = ref<Letter | null>(null)
const remaining = ref(0)
let timer: number | undefined
let active = true
onUnmounted(() => {
  active = false
  window.clearInterval(timer)
})

function showSent(type: Letter, cooldown = true) {
  waiting.value = type
  current.value = password.value = repeat.value = ''
  if (!cooldown) return
  const until = Date.now() + 60000
  remaining.value = 60
  window.clearInterval(timer)
  timer = window.setInterval(() => {
    remaining.value = Math.max(0, Math.ceil((until - Date.now()) / 1000))
    if (!remaining.value) window.clearInterval(timer)
  }, 1000)
}

async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = info.value = ''
  const address = email.value.trim()
  if (address) emailHint.value = address
  try {
    if (waiting.value) {
      const path = waiting.value === 'reset' ? 'forgot-password' : 'resend-verification'
      await api('/auth/' + path, { email: address })
      if (active) {
        showSent(waiting.value)
        info.value = 'Запрос отправлен. Используй ссылку из последнего письма.'
      }
      return
    }
    if (nicknameInput.value && !nicknameInput.value.validate()) return
    if (props.newLabel) {
      const problem = passwordProblem(password.value)
      if (problem || password.value !== repeat.value) {
        document.getElementById(problem ? 'new' : 'repeat')?.focus()
        return
      }
    }
    const sent = await props.action({ email: address, nickname: nickname.value.trim(), current: current.value, password: password.value })
    if (active && sent) showSent(sent)
  } catch (e) {
    if (!active || nicknameInput.value?.showConflict(e)) return
    if (e instanceof ApiError && e.code === 'EMAIL_NOT_VERIFIED') {
      showSent('verify', false)
      info.value = 'Чтобы войти, сначала подтверди адрес электронной почты.'
    } else error.value = (props.formatError ?? errorText)(e)
  } finally { pending.value = false }
}
</script>

<template>
  <AuthPanel :title="title" :back="back || !!waiting" :sent="!!waiting" :logout="logout">
    <p v-if="info" role="status" class="auth-info">{{ info }}</p>
    <div v-if="waiting" aria-live="polite">
      <p class="auth-desc">
        <template v-if="waiting === 'verify'">Если адрес <b>{{ email }}</b> ещё не подтверждён, письмо со ссылкой придёт на него. Ссылка действует 24 часа.</template>
        <template v-else>Если у <b>{{ email }}</b> есть подтверждённый аккаунт, на эту почту придёт ссылка для сброса пароля. Она действует 30 минут.</template>
      </p>
      <p class="auth-desc">Письма нет? Проверь папку «Спам» или запроси его ещё раз.</p>
      <button type="button" class="btn secondary mt-6 w-full" :disabled="pending || remaining > 0" @click="submit">
        {{ remaining ? 'Повторить через ' + remaining + ' с' : 'Отправить ещё раз' }}
      </button>
      <button class="auth-link mt-5" @click="waiting = null; info = error = ''" :disabled="pending">{{ recover && emailField ? 'Вернуться ко входу' : 'Изменить почту' }}</button>
    </div>
    <template v-else>
      <slot />
      <form class="auth-form" @submit.prevent="submit" method="post" :aria-busy="pending">
        <div v-if="emailField" class="auth-field">
          <label for="email">Электронная почта</label>
          <div class="input-box">
            <Mail :size="19" aria-hidden="true" />
            <input v-model="email" id="email" name="email" type="email" autocomplete="username"
              maxlength="254" placeholder="name@example.com" required autocapitalize="none" :spellcheck="false" />
          </div>
        </div>
        <input v-else-if="currentLabel && account" hidden readonly type="text" autocomplete="username" :value="account?.email"/>
        <AuthNickname v-if="nicknameField" v-model="nickname" ref="nicknameInput" />
        <div v-if="currentLabel" class="relative">
          <PasswordInput id="current" v-model="current" :label="currentLabel"/>
          <NuxtLink v-if="recover" to="/forgot-password" class="forgot-link auth-link"
            @click="emailHint = email || account?.email || ''">Забыл пароль?</NuxtLink>
        </div>
        <template v-if="newLabel">
          <PasswordInput id="new" v-model="password" :label="newLabel" fresh />
          <PasswordInput id="repeat" v-model="repeat" label="Повтори пароль" fresh :match="password" />
        </template>
        <slot name="legal" :pending="pending" />
        <button class="btn primary mt-1 w-full" :disabled="pending || disabled" type="submit">
          {{ submitTitle }}<LoaderCircle v-if="pending" class="animate-spin" :size="19"/><ArrowRight v-else :size="19"/>
        </button>
      </form>
    </template>
    <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
    <slot v-if="!waiting" name="after" :email="email" />
  </AuthPanel>
</template>

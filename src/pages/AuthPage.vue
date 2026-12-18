<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, BadgeCheck, KeyRound, LoaderCircle, LogOut, Mail, MailCheck, ShieldCheck } from '@lucide/vue'
import { account, api, ApiError, emailHint, errorText, notice, restore, setAccount, unavailable, type Profile } from '../account'
import { linkToken } from '../router'
import PasswordInput from '../components/PasswordInput.vue'

const route = useRoute()
const router = useRouter()
const page = String(route.name)
const login = page === 'login'
const register = page === 'register'
const change = page === 'change-password'
const verify = page === 'verify-email'
const reset = page === 'reset-password'
const forgot = page === 'forgot-password'
const requestLink = computed(() => forgot || ((reset || verify) && !linkToken.value))
const email = ref(emailHint.value)
const current = ref('')
const password = ref('')
const repeat = ref('')
const pending = ref(false)
const error = ref('')
const info = ref(notice.value)
notice.value = ''
const waiting = ref<'verify' | 'reset' | null>(null)
const remaining = ref(0)
let timer: number | undefined
let active = true
onUnmounted(() => {
  active = false
  window.clearInterval(timer)
})

const heading = computed(() => {
  if (waiting.value) return 'Проверь почту'
  if (login) return 'Вход в GORA Labs'
  if (requestLink.value) return verify ? 'Подтверждение почты' : 'Восстановление пароля'
  return String(route.meta.title)
})
const submitTitle = computed(() => {
  if (login) return 'Войти'
  if (register) return 'Создать аккаунт'
  if (requestLink.value) return 'Отправить ссылку'
  if (verify) return 'Подтвердить почту'
  return 'Сохранить пароль'
})

function showSent(type: 'verify' | 'reset', cooldown = true) {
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

async function sendLink(type: 'verify' | 'reset') {
  const path = type === 'reset' ? 'forgot-password' : 'resend-verification'
  await api('/auth/' + path, { email: email.value.trim() })
  if (active) showSent(type)
}

async function logout() {
  pending.value = true
  error.value = ''
  try {
    await api('/auth/logout', {})
    emailHint.value = ''
    setAccount(null)
  } catch (e) { error.value = errorText(e) }
  finally { pending.value = false }
}

async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = info.value = ''
  const address = email.value.trim()
  if (address) emailHint.value = address
  try {
    if (waiting.value) {
      await sendLink(waiting.value)
      info.value = 'Запрос отправлен. Используй ссылку из последнего письма.'
    } else if (requestLink.value) {
      await sendLink(verify ? 'verify' : 'reset')
    } else if (login) {
      const response = await api<{user: Profile}>('/auth/login', {email: address, password: current.value})
      if (!response.user) throw new Error('Login failed')
      setAccount(response.user)
    } else if (verify) {
      await api('/auth/verify-email', {token: linkToken.value, password: current.value})
      if (active) {
        notice.value = 'Почта подтверждена. Можно войти в аккаунт.'
        await router.replace(account.value ? '/account' : '/login')
      }
    } else {
      if (password.value.trim().length < 12 || [...password.value].length < 12) {
        error.value = 'В пароле должно быть не меньше 12 символов.'
        return
      }
      if (password.value !== repeat.value) {
        error.value = 'Пароли не совпадают.'
        return
      }
      if (register) {
        await api('/auth/register', {email: address, password: password.value})
        if (active) showSent('verify')
      } else if (change || reset) {
        const proof = change ? {currentPassword: current.value} : {token: linkToken.value}
        await api('/auth/' + page, {...proof, newPassword: password.value})
        if (change) {
          emailHint.value = account.value?.email ?? ''
          notice.value = 'Пароль изменён. Войди заново с новым паролем.'
          setAccount(null)
        } else {
          await restore()
          if (active) {
            notice.value = 'Пароль изменён. Теперь можно войти с новым паролем.'
            await router.replace(account.value ? '/account' : '/login')
          }
        }
      }
    }
  } catch (e) {
    if (!active) return
    if (e instanceof ApiError && e.code === 'EMAIL_NOT_VERIFIED') {
      showSent('verify', false)
      info.value = 'Чтобы войти, сначала подтверди адрес электронной почты.'
    } else if (verify && e instanceof ApiError && e.code === 'INVALID_OR_EXPIRED_LINK') {
      error.value = 'Проверь пароль. Если он верный, запроси новую ссылку.'
    } else if (change && e instanceof ApiError && e.code === 'INVALID_CREDENTIALS') {
      error.value = 'Текущий пароль введён неверно.'
    } else error.value = errorText(e)
  } finally { pending.value = false }
}
</script>

<template>
  <section class="account-scene" aria-labelledby="account-head">
    <div class="shell">
      <div class="auth-content">
        <RouterLink v-if="!login && page !== 'account' && !account?.mustChangePassword && !(register && !waiting)" class="back-link"
          :to="account ? '/account' : '/login'">
          <ArrowLeft :size="17"/> {{ account ? 'К профилю' : 'Ко входу' }}
        </RouterLink>
        <h1 class="page-title" id="account-head">
          <MailCheck v-if="waiting" />
          <span v-else class="alien" aria-hidden="true"></span>
          {{ heading }}
        </h1>
        <p v-if="info" role="status" class="auth-info">{{ info }}</p>
        <p v-if="unavailable" class="auth-desc" role="status">
          Не удалось проверить сеанс.
          <button class="auth-link" @click="restore()">Повторить</button>
        </p>

        <template v-if="page === 'account' && account">
          <div class="identity">
            <span class="initial" aria-hidden="true">{{ account.email[0].toUpperCase() }}</span>
            <div class="min-w-0">
              <strong class="break-anywhere">{{ account.email }}</strong>
              <div class="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <BadgeCheck class="text-accent" :size="17"/>
                {{ account.role === 'admin' ? 'Администратор' : 'Пользователь' }}
              </div>
            </div>
          </div>
          <div class="grid gap-3">
            <RouterLink v-if="account.role === 'admin'" class="btn primary" to="/admin">
              <ShieldCheck :size="20"/>Управление пользователями
            </RouterLink>
            <RouterLink class="btn secondary" to="/change-password"><KeyRound :size="18"/>Сменить пароль</RouterLink>
          </div>
        </template>

        <div v-else-if="waiting" aria-live="polite">
          <p class="auth-desc">
            <template v-if="waiting === 'verify'">Если адрес <b>{{ email }}</b> ещё не подтверждён, письмо со ссылкой придёт на него. Ссылка действует 24 часа.</template>
            <template v-else>Если у <b>{{ email }}</b> есть подтверждённый аккаунт, на эту почту придёт ссылка для сброса пароля. Она действует 30 минут.</template>
          </p>
          <p class="auth-desc">Письма нет? Проверь папку «Спам» или запроси его ещё раз.</p>
          <button type="button" class="btn secondary mt-6 w-full" :disabled="pending || remaining > 0" @click="submit">
            {{ remaining ? 'Повторить через ' + remaining + ' с' : 'Отправить ещё раз' }}
          </button>
          <button class="auth-link mt-5" @click="waiting = null; info = error = ''" :disabled="pending">{{ login ? 'Вернуться ко входу' : 'Изменить почту' }}</button>
        </div>

        <template v-else-if="page !== 'account'">
          <p v-if="requestLink" class="auth-desc">
            {{ verify ? 'Укажи почту, которую использовал при регистрации.' : 'Введи почту от аккаунта. На неё придёт ссылка для смены пароля.' }}
          </p>
          <p v-else-if="verify" class="auth-desc">Введи пароль, который указал при регистрации.</p>
          <p v-else-if="change" class="auth-desc">
            {{ account?.mustChangePassword ? 'Замени временный пароль, чтобы получить полный доступ.' : 'После смены пароля нужно будет войти заново на всех устройствах.' }}
          </p>
          <form class="auth-form" @submit.prevent="submit" method="post" :aria-busy="pending">
            <div v-if="login || register || requestLink" class="auth-field">
              <label for="email">Электронная почта</label>
              <div class="input-box">
                <Mail :size="19" aria-hidden="true" />
                <input v-model="email" id="email" name="email" type="email" autocomplete="username"
                  maxlength="254" placeholder="name@example.com" required autocapitalize="none" :spellcheck="false" />
              </div>
            </div>
            <input v-else-if="change" hidden readonly type="text" autocomplete="username" :value="account?.email"/>
            <div v-if="login || (verify && !requestLink) || change" class="relative">
              <PasswordInput id="current" v-model="current" :label="change ? 'Текущий пароль' : 'Пароль'"/>
              <RouterLink v-if="login || change" to="/forgot-password" class="forgot-link auth-link"
                @click="emailHint = email || account?.email || ''">Забыл пароль?</RouterLink>
            </div>
            <template v-if="register || change || (reset && !requestLink)">
              <PasswordInput id="new" v-model="password" :label="register ? 'Придумай пароль' : 'Новый пароль'"
                fresh hint="От 12 до 128 символов" />
              <PasswordInput id="repeat" v-model="repeat" label="Повтори пароль" fresh />
            </template>
            <button class="btn primary mt-1 w-full" :disabled="pending" type="submit">
              {{ submitTitle }}<LoaderCircle v-if="pending" class="animate-spin" :size="19"/><ArrowRight v-else :size="19"/>
            </button>
          </form>
        </template>
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
        <div v-if="!waiting && (login || register)" class="auth-switch">
          {{ login ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?' }}
          <RouterLink class="auth-link" :to="login ? '/register' : '/login'" @click="emailHint = email">
            {{ login ? 'Зарегистрироваться' : 'Войти' }}
          </RouterLink>
        </div>
        <button v-if="!waiting && (verify || reset) && !requestLink" class="auth-link mt-5" type="button"
          @click="linkToken = ''; current = password = repeat = error = ''">Запросить новую ссылку</button>
        <button v-if="page === 'account' || (change && account?.mustChangePassword)" class="back-link mt-6" :disabled="pending" @click="logout">
          <LogOut :size="17"/>Выйти из аккаунта
        </button>
      </div>
    </div>
  </section>
</template>

<style>
.account-scene {
  flex: 1; position: relative; isolation: isolate; display: flex; align-items: center;
  min-height: 36rem; background: #070c15; overflow: hidden;
}
.account-scene::before, .account-scene::after { content: ''; position:absolute; inset:0; z-index:-1; }
.account-scene::before { background: url('/art/mountain.webp') 82% 50%/cover no-repeat; }
.account-scene::after {
  background: linear-gradient(90deg, #080c14 3%, #080c14ef 25%, #080c14c2 38%, transparent 65%),
    linear-gradient(0deg, #090b10 0%, transparent 23%);
}
.auth-content { width: min(100%, 27rem); padding-block:clamp(2.6rem, 5vw, 5.5rem); }
.auth-content .page-title { font-size:clamp(1.65rem, 2.55vw, 2.15rem); line-height:1.18; }
.auth-content .alien { flex:none; font-size:.86em; }
.auth-desc, .auth-info, .auth-error { font-size:.95rem; line-height:1.65; margin-top:1.15rem; overflow-wrap:anywhere; }
.auth-desc { color:#c4cad6; }
.auth-desc b { color:white; }
.auth-info { color:var(--color-accent); }
.auth-error { color:#ffaaa6; }
.auth-form { display:grid; gap:1.25rem; margin-top:1.9rem; }
.auth-field { display:grid; gap:.5rem; font-size:.91rem; font-weight:600; }
.auth-field small { color:var(--color-muted); font-size:.8rem; font-weight:500; }
.input-box {
  display:flex; align-items:center; gap:.8rem; background:#111620f7; border:1px solid #383e49; border-radius:.8rem;
  min-height:3.25rem; padding-inline:1rem .45rem; color:#a4aeba;
}
.input-box:focus-within { border-color:var(--color-accent); box-shadow:0 0 0 3px #80ed4517; }
.input-box input { flex:1; width:100%; min-width:0; color:white; font-weight:500; font-size:1rem; padding-block:.75rem; outline:none; }
.input-box input::placeholder { color:#81899b; }
.auth-link { font-size:.9rem; color:var(--color-accent); font-weight:600; }
.auth-link:hover { text-decoration:underline; text-underline-offset:4px; }
.forgot-link { position:absolute; right:0; top:0; font-size:.84rem; }
.auth-switch { display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; justify-content:center; color:#b5bdcb; margin-top:1.5rem; font-size:.9rem; }
.back-link { display:inline-flex; align-items:center; gap:.45rem; font-size:.9rem; color:#b8bfcb; margin-bottom:1.4rem; }
.back-link:hover { color:white; }
.auth-content button:disabled { opacity:.65; }
.identity { display:flex; gap:1rem; align-items:center; margin-block:1.8rem; }
.initial { display:grid; place-items:center; flex:none; width:3.25rem; height:3.25rem; border:1px solid #80ed4540; color:var(--color-accent); background:#80ed4519; border-radius:50%; font-size:1.35rem; font-weight:bold; }
.break-anywhere { overflow-wrap:anywhere; }
@media (max-width:1100px) {
  .account-scene::after { background:linear-gradient(90deg, #070b14fa 0%, #070b14dc 42%, transparent 90%),linear-gradient(0deg,#090b10,transparent 25%); }
  .account-scene::before { background-position:75% 50%; }
}
@media (max-width:760px) {
  .account-scene { align-items:flex-start; min-height:auto; background:var(--color-base); }
  .account-scene::before { height:clamp(10rem,42vw,14rem); background-position:90% 35%; mask-image:linear-gradient(black 45%,transparent); }
  .account-scene::after { display:none; }
  .auth-content { margin-inline:auto; padding-block:clamp(8.3rem,33vw,11rem) 2.7rem; }
  .auth-form { margin-top:1.35rem; gap:1rem; }
  .auth-content .back-link { margin-bottom:1rem; }
}
</style>

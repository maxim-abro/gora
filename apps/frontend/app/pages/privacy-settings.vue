<script setup lang="ts">
import type { Visibility } from '@gora/shared'
import { ShieldCheck, Eye, ArrowLeft, ArrowUpRight, Trash2, Cookie, Check } from '@lucide/vue'
import { useSession, errorText } from '~/account'
import { playerPath } from '~/players'

const { api, ready, account, setAccount } = useSession()
const { state, error, customize, save, refresh } = useLegal()
const hidden = (): Visibility => ({ profile: false, ranking: false, badges: false, stats: false })
const fields = ref(hidden())
const signed = ref(false),
  signer = ref(''),
  terms = ref(false)
const busy = ref(false),
  result = ref(''),
  failure = ref(''),
  section = ref('')
const password = ref(''),
  confirm = ref(''),
  removing = ref(false)
const controls = [
  { id: 'profile', title: 'Публичный профиль', note: 'Никнейм, аватар, оформление, уровень и XP' },
  { id: 'badges', title: 'Показывать достижения' },
  { id: 'stats', title: 'Показывать статистику и рекорды' },
  { id: 'ranking', title: 'Никнейм в рейтингах', note: 'Участие в топе XP и подпись к результатам Ф1 и памяти' },
] as const
const changed = computed(() => controls.some(({ id }) => fields.value[id] !== state.value?.visibility[id]))
const needsSignature = computed(() => controls.some(({ id }) => fields.value[id] && !state.value?.visibility[id]))
const publishing = computed(() => fields.value.profile || fields.value.ranking)
const visible = computed(() => state.value?.visibility.profile || state.value?.visibility.ranking)
watch(
  () =>
    [
      account.value?.id,
      state.value?.versions.terms,
      state.value?.versions.publication,
      state.value?.terms,
      JSON.stringify(state.value?.visibility),
    ].join('|'),
  () => {
    fields.value = { ...(state.value?.visibility ?? hidden()) }
    signed.value = terms.value = false
    signer.value = ''
  },
  { immediate: true },
)
watch(
  () => account.value?.id,
  () => {
    password.value = confirm.value = ''
    removing.value = false
  },
)
function toggle(id: keyof Visibility) {
  fields.value[id] = !fields.value[id]
  if (!fields.value.profile) fields.value.badges = fields.value.stats = false
  signed.value = false
  if (!needsSignature.value) signer.value = ''
  result.value = failure.value = ''
}
function cancelChanges() {
  fields.value = { ...(state.value?.visibility ?? hidden()) }
  signer.value = result.value = failure.value = ''
  signed.value = false
}
async function run(id: string, fn: () => Promise<unknown>, message: string) {
  if (busy.value) return
  busy.value = true
  result.value = failure.value = ''
  section.value = id
  try {
    await fn()
    result.value = message
  } catch (e) {
    failure.value = errorText(e)
  } finally {
    busy.value = false
  }
}
function accept() {
  if (!terms.value || !state.value) return
  const version = state.value.versions.terms
  void run('terms', () => save('terms', { version }), 'Соглашение принято.')
}
function share(hideAll = false) {
  if (!state.value || (!hideAll && (!changed.value || (needsSignature.value && !signed.value)))) return
  const granted = !hideAll && publishing.value
  const body = {
    version: state.value.versions.publication,
    granted,
    ...(granted ? fields.value : hidden()),
    signer: granted && needsSignature.value ? signer.value.trim() : undefined,
  }
  void run(
    'sharing',
    async () => {
      await save('sharing', body)
      signer.value = ''
      signed.value = false
    },
    granted ? 'Настройки сохранены.' : 'Публикация отключена.',
  )
}
function cancelRemoval() {
  removing.value = false
  password.value = confirm.value = ''
}
function remove() {
  if (confirm.value !== 'УДАЛИТЬ' || !password.value) return
  void run(
    'delete',
    async () => {
      await api('/legal/delete', { password: password.value, confirm: confirm.value })
      const id = account.value?.publicId
      setAccount(null)
      try {
        for (const key of ['gora.choices.browser.v1', 'gora.choices.completed.v1', 'gora.choices.completed.v2.' + id, 'gora.duel.v1.' + id])
          localStorage.removeItem(key)
        sessionStorage.removeItem('gora.choices.v2')
        sessionStorage.removeItem('gora.choices.v3.' + id)
      } catch {
        /* storage blocked */
      }
      window.location.replace('/')
    },
    'Аккаунт удалён.',
  )
}
</script>

<template>
  <article class="shell catalog privacy">
    <NuxtLink class="inline-flex items-center gap-2 text-sm" to="/account"
      ><ArrowLeft :size="16" />Мой аккаунт</NuxtLink
    >
    <h1 class="page-title mt-5">Приватность и данные</h1>
    <p v-if="error" role="alert">
      {{ error }} <button class="text-accent" @click="refresh()">Повторить запрос</button>
    </p>
    <p v-else-if="!ready || !state">Загружаем настройки…</p>
    <p v-else-if="!account">
      <NuxtLink to="/login?next=privacy-settings">Войди</NuxtLink>, чтобы управлять данными аккаунта.
    </p>
    <p v-else-if="account.mustChangePassword">
      <NuxtLink to="/change-password">Смени временный пароль</NuxtLink> для доступа к настройкам.
    </p>
    <template v-else>
      <section v-if="!state.terms">
        <h2><ShieldCheck />Условия использования</h2>
        <p>Чтобы сохранять новые результаты, прими условия GORA. Ранее выбранные настройки публикации снова вступят в силу.</p>
        <form @submit.prevent="accept">
          <label>
            <input type="checkbox" required v-model="terms" />
            <span>Принимаю <NuxtLink to="/legal/terms" target="_blank">пользовательское соглашение</NuxtLink></span>
          </label>
          <button class="btn primary" :disabled="busy || !terms">Принять условия</button>
        </form>
        <button class="btn secondary" :disabled="busy" @click="share(true)">Отозвать разрешение на публикацию</button>
        <p v-if="section === 'terms' || section === 'sharing'" role="status">{{ failure || result }}</p>
      </section>
      <section v-else>
        <div class="visibility-head">
          <h2><Eye />Видимость</h2>
          <NuxtLink v-if="state.visibility.profile" class="inline-flex items-center gap-1" :to="playerPath(account.publicId)">Мой профиль <ArrowUpRight :size="16" /></NuxtLink>
        </div>
        <p v-if="state.expired.includes('publication')">
          Условия публикации обновились. Чтобы открыть данные, подтверди выбор заново.
        </p>
        <form @submit.prevent="share()">
          <div class="switches">
            <button v-for="item in controls" :key="item.id"
              type="button" class="setting" role="switch" :aria-checked="fields[item.id]"
              :aria-label="item.title"
              :disabled="busy || ((item.id === 'badges' || item.id === 'stats') && !fields.profile)"
              @click="toggle(item.id)">
              <span>{{ item.title }}
                <small v-if="'note' in item">{{ item.note }}</small>
              </span>
              <span class="switch" aria-hidden="true"><span><Check v-if="fields[item.id]" :size="13" /></span></span>
            </button>
          </div>
          <div v-if="needsSignature" class="permission">
            <label class="stack">Фамилия, имя и отчество при наличии
              <input v-model="signer" autocomplete="name" maxlength="150" required :disabled="busy" @input="signed = false" />
            </label>
            <p>ФИО и почта останутся скрытыми.</p>
            <label>
              <input type="checkbox" required v-model="signed" :disabled="busy" />
              <span>Даю <NuxtLink to="/legal/publication" target="_blank">согласие на распространение</NuxtLink> выбранных данных на GORA.</span>
            </label>
          </div>
          <div v-if="changed" class="actions">
            <button class="btn primary" :disabled="busy || (needsSignature && !signed)">
              {{ needsSignature ? 'Опубликовать' : 'Сохранить' }}
            </button>
            <button class="btn secondary" type="button" :disabled="busy" @click="cancelChanges">Отмена</button>
          </div>
          <p v-else-if="!fields.ranking">В Ф1 и памяти видны только игровой номер и результат. В топе XP тебя нет.</p>
        </form>
        <button v-if="visible || state.expired.includes('publication')" class="text-link"
          :disabled="busy" @click="share(true)">Скрыть всё и отозвать согласие</button>
        <p v-if="section === 'sharing'" role="status">{{ failure || result }}</p>
      </section>
      <section>
        <h2><Trash2 />Удаление аккаунта</h2>
        <p v-if="removing">
          Все сеансы завершатся. Профиль, результаты аккаунта, гемы и инвентарь будут удалены без возможности
          восстановления. Опубликованные вопросы без авторства и общие итоги голосований останутся. Для
          обращений и резервных копий действуют отдельные сроки.
        </p>
        <button v-if="!removing" class="btn secondary" @click="removing = true">Удалить аккаунт</button>
        <form v-else method="post" @submit.prevent="remove">
          <label class="stack"
            >Текущий пароль<input v-model="password" type="password" required autocomplete="current-password"
          /></label>
          <label class="stack"
            >Введи УДАЛИТЬ для подтверждения<input v-model="confirm" required autocomplete="off"
          /></label>
          <div class="flex flex-wrap gap-3">
            <button class="btn bg-red-800" :disabled="busy || confirm !== 'УДАЛИТЬ' || !password">
              Удалить навсегда
            </button>
            <button type="button" class="btn secondary" :disabled="busy" @click="cancelRemoval">
              Отмена
            </button>
          </div>
        </form>
        <p v-if="section === 'delete'" role="alert">{{ failure || result }}</p>
      </section>
    </template>
    <section>
      <h2><Cookie />Cookies и аналитика</h2>
      <p>
        Аналитика в этом браузере {{ state?.analytics ? 'включена' : 'выключена' }}. Изменить выбор можно без
        входа.
      </p>
      <button class="btn secondary" @click="customize = true">Настройки cookies</button>
    </section>
    <div class="actions links">
      <NuxtLink to="/legal/privacy">Политика обработки данных</NuxtLink>
      <NuxtLink to="/legal/terms">Соглашение</NuxtLink>
      <NuxtLink to="/legal/contacts">Связаться с владельцем</NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.privacy {
  max-width: 49rem;
  overflow-wrap: anywhere;
}
h1 {
  font-size: clamp(1.7rem, 5vw, 3rem);
}
section {
  border: 1px solid #ffffff19;
  border-radius: 1.2rem;
  background: #12161e;
  padding: clamp(1rem, 4vw, 2rem);
  margin-top: 1.35rem;
}
section,
form {
  display: grid;
  gap: 1.05rem;
}
section > * {
  min-width: 0;
}
h2 {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 1.23rem;
  letter-spacing: -0.03em;
  font-weight: 720;
}
h2 svg,
a,
[role='status'] {
  color: var(--color-accent);
}
p {
  font-size: 0.925rem;
  color: #c0c8d6;
  line-height: 1.6;
}
label {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  line-height: 1.5;
  font-size: 0.95rem;
}
input[type='checkbox'] {
  accent-color: var(--color-accent);
  margin-top: 0.18rem;
  width: 1.12rem;
  height: 1.12rem;
  flex-shrink: 0;
}
.stack {
  display: grid;
}
.stack input {
  min-width: 0;
  width: 100%;
  border: 1px solid #ffffff28;
  background: #0b0f16;
  border-radius: 0.65rem;
  padding: 0.75rem;
}
.btn {
  justify-self: start;
  white-space: normal;
  max-width: 100%;
}
[role='alert'] {
  color: #ffb1a9;
}
.visibility-head, .actions, .setting {
  display: flex;
  align-items: center;
  gap: .85rem;
}
.visibility-head, .setting { justify-content: space-between; }
.actions, .visibility-head { flex-wrap: wrap; }
.links { margin-top: 1.5rem; font-size: .88rem; }
.setting {
  width: 100%;
  text-align: left;
  border-top: 1px solid var(--color-line);
  padding-block: .95rem;
  font-weight: 600;
}
.setting:disabled { color: #929cad; cursor: default; }
.setting small {
  display: block;
  color: var(--color-muted);
  font-weight: 500;
  margin-top: .25rem;
  line-height: 1.45;
}
.switch {
  flex: none;
  width: 2.85rem;
  padding: .2rem;
  border-radius: 2rem;
  background: #414958;
}
.switch span {
  display: grid;
  place-items: center;
  color: white;
  background: #e8ebf2;
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 50%;
}
.setting:disabled .switch { opacity: .48; }
.setting[aria-checked='true'] .switch { background: var(--color-accent); }
.setting[aria-checked='true'] .switch span { transform: translateX(1.25rem); background: #172211; }
.permission {
  display: grid;
  gap: .8rem;
  padding: 1rem;
  background: #0c1119;
  border-radius: .8rem;
}
.text-link { justify-self: start; color: var(--color-muted); font-size: .9rem; text-decoration: underline; }
</style>

<script setup lang="ts">
import type { Visibility } from '@gora/shared'
import { ShieldCheck, Eye, ArrowLeft, Trash2, Cookie, Gamepad2 } from '@lucide/vue'
import { useSession, errorText } from '~/account'
import { playerPath } from '~/players'

const { api, ready, account, setAccount, syncProgress } = useSession()
const { state, error, customize, save, refresh } = useLegal()
const hidden = (): Visibility => ({ profile: false, ranking: false, badges: false, stats: false })
const fields = ref(hidden())
const signed = ref(false),
  signer = ref(''),
  terms = ref(false),
  transfer = ref(false)
const busy = ref(false),
  result = ref(''),
  failure = ref(''),
  section = ref('')
const password = ref(''),
  confirm = ref(''),
  removing = ref(false)
const emailAnswer = ref(''),
  cookieAnswer = ref('')
const publishing = computed(() => fields.value.profile || fields.value.ranking)
const visible = computed(() => state.value?.visibility.profile || state.value?.visibility.ranking)
watch(
  () =>
    [
      account.value?.id,
      state.value?.versions.terms,
      state.value?.versions.consent,
      state.value?.versions.publication,
      state.value?.terms,
      state.value?.transfer,
      JSON.stringify(state.value?.visibility),
    ].join('|'),
  () => {
    fields.value = { ...(state.value?.visibility ?? hidden()) }
    signed.value = terms.value = transfer.value = false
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
watch(
  fields,
  () => {
    if (!fields.value.profile) fields.value.badges = fields.value.stats = false
    signed.value = false
  },
  { deep: true },
)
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
function move(granted: boolean) {
  if (!state.value || (granted && !transfer.value)) return
  const version = state.value.versions.consent
  void run(
    'transfer',
    () => save('transfer', { version, granted }),
    granted ? 'Перенос разрешён.' : 'Перенос отключён.',
  )
}
function share(revoke = false) {
  if (!state.value || (!revoke && (!publishing.value || !signed.value))) return
  const body = {
    version: state.value.versions.publication,
    granted: !revoke,
    ...(revoke ? hidden() : fields.value),
    signer: revoke ? undefined : signer.value.trim(),
  }
  void run(
    'sharing',
    async () => {
      await save('sharing', body)
      signer.value = ''
      signed.value = false
    },
    revoke ? 'Публикация отключена.' : 'Выбранные данные опубликованы.',
  )
}
function check() {
  if (emailAnswer.value !== 'private' || cookieAnswer.value !== 'settings') {
    section.value = 'check'
    failure.value = 'Проверь ответы. Подсказки есть в разделах о видимости и cookies.'
    return
  }
  void run(
    'check',
    async () => {
      await save('check', { email: emailAnswer.value, cookies: cookieAnswer.value })
      await syncProgress()
    },
    'Оба ответа верны!',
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
        for (const key of ['gora.choices.browser.v1', 'gora.choices.completed.v1', 'gora.duel.v1.' + id])
          localStorage.removeItem(key)
        sessionStorage.removeItem('gora.choices.v2')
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
      <section>
        <h2><ShieldCheck />Условия использования</h2>
        <p>
          <NuxtLink to="/legal/terms" target="_blank"
            >Пользовательское соглашение № {{ state.versions.terms }}</NuxtLink
          >
          · <NuxtLink target="_blank" to="/legal/privacy">Политика обработки данных</NuxtLink>
        </p>
        <p v-if="state.terms">
          Условия приняты. Аккаунт можно использовать с закрытым профилем и без аналитики.
        </p>
        <form v-else @submit.prevent="accept">
          <p>
            Для сохранения прогресса требуется принять условия. Действующие разрешения на перенос и публикацию
            возобновятся после принятия. Их можно отозвать ниже в любой момент.
          </p>
          <label
            ><input type="checkbox" required v-model="terms" />Принимаю пользовательское соглашение</label
          >
          <button class="btn primary" :disabled="busy || !terms">Принять условия</button>
        </form>
        <p v-if="section === 'terms'" role="status">{{ failure || result }}</p>
      </section>
      <section>
        <h2><Eye />Видимость профиля</h2>
        <p>
          {{ visible ? 'Открыто для других игроков' : 'Данные закрыты'
          }}<template v-if="state.visibility.profile">
            · <NuxtLink :to="playerPath(account.publicId)">Посмотреть профиль ↗</NuxtLink></template
          >
        </p>
        <p v-if="state.expired.includes('publication')">
          Условия публикации обновились. Чтобы снова открыть данные, выбери их и дай новое согласие.
        </p>
        <form v-if="state.terms" @submit.prevent="share()">
          <label
            ><input v-model="fields.profile" type="checkbox" />Публичный профиль с никнеймом, идентификатором,
            оформлением, аватаркой, XP и уровнем</label
          >
          <div class="pl-7 grid gap-3" v-if="fields.profile">
            <label><input type="checkbox" v-model="fields.badges" />Достижения</label>
            <label><input type="checkbox" v-model="fields.stats" />Игровая статистика и рекорды</label>
          </div>
          <label
            ><input type="checkbox" v-model="fields.ranking" />Никнейм и результат в рейтингах XP, Ф1 и
            памяти</label
          >
          <p>
            Без разрешения в рейтингах Ф1 и памяти виден только игровой номер и результат. В общем топе XP
            закрытые участники не отображаются.
          </p>
          <template v-if="publishing">
            <label class="stack"
              >Фамилия, имя и отчество при наличии<input
                v-model="signer"
                autocomplete="name"
                maxlength="150"
                required
            /></label>
            <p>ФИО и почта {{ account.email }} нужны только для оформления согласия и останутся скрытыми.</p>
            <label
              ><input type="checkbox" required v-model="signed" /><span
                >Даю
                <NuxtLink to="/legal/publication" target="_blank"
                  >согласие на распространение № {{ state.versions.publication }}</NuxtLink
                >
                выбранных выше данных на GORA с запретом дальнейшего распространения.</span
              ></label
            >
            <button class="btn primary" :disabled="busy || !signed">Опубликовать выбранное</button>
          </template>
        </form>
        <button
          v-if="visible || !state.terms || state.expired.includes('publication')"
          class="btn secondary"
          :disabled="busy"
          @click="share(true)"
        >
          Отозвать согласие и скрыть всё
        </button>
        <p v-if="section === 'sharing'" role="status">{{ failure || result }}</p>
      </section>
      <section>
        <h2><Gamepad2 />Гостевой прогресс</h2>
        <p>
          При входе и игре можно переносить в аккаунт гостевые результаты Ф1, памяти и участие в голосованиях.
          На общем устройстве сюда могут попасть и чужие игры. Отзыв остановит будущий перенос.
        </p>
        <p v-if="state.expired.includes('consent')">Для возобновления переноса требуется новое согласие.</p>
        <button
          v-if="state.transfer || !state.terms"
          class="btn secondary"
          :disabled="busy"
          @click="move(false)"
        >
          Отозвать согласие на перенос
        </button>
        <template v-else>
          <label
            ><input type="checkbox" v-model="transfer" /><span
              >Даю
              <NuxtLink target="_blank" to="/legal/consent"
                >согласие на обработку данных № {{ state.versions.consent }}</NuxtLink
              >
              для переноса прогресса</span
            ></label
          >
          <button class="btn secondary" :disabled="busy || !transfer" @click="move(true)">
            Разрешить перенос
          </button>
        </template>
        <p v-if="section === 'transfer'" role="status">{{ failure || result }}</p>
      </section>
      <section v-if="state.terms">
        <h2>Проверка знаний о приватности</h2>
        <p v-if="state.checked">
          Пройдено · 5 XP за тест и достижение «Цифровая гигиена» за оба верных ответа.
        </p>
        <form v-else @submit.prevent="check">
          <p>
            Первое прохождение даёт 5 XP и 1 гем, достижение «Цифровая гигиена» добавляет 15 XP. Настройки на
            награды не влияют.
          </p>
          <label class="stack"
            >Увидят ли игроки почту в открытом профиле?<select v-model="emailAnswer" required>
              <option disabled value="">Выбери ответ</option>
              <option value="yes">Да</option>
              <option value="private">Нет</option>
            </select></label
          >
          <label class="stack"
            >Где отключается аналитика?<select v-model="cookieAnswer" required>
              <option disabled value="">Выбери ответ</option>
              <option value="settings">В настройках cookies</option>
              <option value="logout">Только при выходе</option>
            </select></label
          >
          <button class="btn secondary" :disabled="busy">Проверить ответы</button>
        </form>
        <p v-if="section === 'check'" role="status">{{ failure || result }}</p>
      </section>
      <section>
        <h2><Trash2 />Удаление аккаунта</h2>
        <p>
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
      <NuxtLink to="/legal/contacts">Запросить копию данных или написать оператору →</NuxtLink>
    </section>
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
.stack input,
select {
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
</style>

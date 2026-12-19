<script setup lang="ts">
import { playerPath } from '~/players'
import { BadgeCheck, Download, KeyRound, Pencil, ShieldCheck, UserRound } from '@lucide/vue'
import { downloadAvatar } from '~/avatar'
import { useSession, ApiError, errorText, type Profile } from '~/account'
import AuthNickname from '~/components/auth/Nickname.vue'
import { authPages } from '#shared/site'

definePageMeta({
  layout: 'auth',
  // A notification focuses its card after mount. Keep Nuxt from scrolling back over it.
  scrollToTop: to => !to.query.achievement && !to.query.level,
})
const { account, api, setAccount, restore, progress, progressFailed, syncProgress } = useSession()
const { record, reward, clearReward } = useGameReward()
const avatarError = ref(false)
const downloaded = computed(() => progress.value?.achievements.some(a => a.id === 'avatar' && a.unlocked))
function saveAvatar() {
  if (!account.value) return
  avatarError.value = false
  try {
    downloadAvatar(account.value.publicId)
  } catch {
    avatarError.value = true
    return
  }
  if (downloaded.value) clearReward()
  else if (reward.value?.state !== 'saving') {
    void record({ type: 'avatar', action: 'download' })
  }
}
const editing = ref(false)
const pending = ref(false)
const error = ref('')
const nickname = ref('')
const field = ref<InstanceType<typeof AuthNickname>>()

const available = computed(() => Date.parse(account.value?.nicknameChangeAvailableAt || ''))
const now = ref(Date.now())
const locked = computed(() => available.value > now.value)
const nextDate = computed(() => new Date(available.value).toLocaleString('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
}))
watch(available, (until, _, onCleanup) => {
  now.value = Date.now()
  if (until > now.value) {
    editing.value = false
    // A calendar month can exceed the maximum delay supported by setTimeout.
    const tick = () => {
      now.value = Date.now()
      if (until > now.value) timer = window.setTimeout(tick, Math.min(86400000, until - now.value))
    }
    let timer: number
    tick()
    onCleanup(() => window.clearTimeout(timer))
  }
}, { immediate: true })

async function edit() {
  nickname.value = account.value?.nickname || ''
  editing.value = true
  error.value = ''
  await nextTick()
  document.getElementById('nickname')?.focus()
}

async function save() {
  if (locked.value || pending.value || !field.value?.validate()) return
  const id = account.value?.id
  error.value = ''
  pending.value = true
  try {
    const { user } = await api<{ user: Profile }>('/auth/nickname', { nickname: nickname.value.trim() }, 'PATCH')
    if (account.value?.id === id && user.id === id) {
      setAccount(user)
      editing.value = false
    }
  } catch (e) {
    if (e instanceof ApiError && e.code === 'NICKNAME_COOLDOWN') await restore()
    if (!field.value?.showConflict(e)) error.value = errorText(e)
  } finally {
    pending.value = false
  }
}
watch(() => account.value?.id, () => { editing.value = false })
</script>

<template>
  <div class="profile-top">
    <AuthPanel :title="authPages.account" logout>
      <template v-if="account">
        <div class="identity">
          <button type="button" class="avatar-download" aria-label="Скачать аватар в PNG" title="Скачать аватар в PNG" @click="saveAvatar">
            <PlayerAvatar :id="account.publicId" class="size-[4.5rem]" />
            <span><Download :size="14" aria-hidden="true" />Скачать</span>
          </button>
          <div class="min-w-0">
            <strong class="break-anywhere">{{ account.nickname || account.email }}</strong>
            <div v-if="account.nickname" class="break-anywhere text-sm text-muted">{{ account.email }}</div>
            <div class="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <BadgeCheck class="text-accent" :size="17"/>
              {{ account.role === 'admin' ? 'Администратор' : 'Пользователь' }}
            </div>
            <p v-if="locked" role="status" class="mt-2 text-sm text-muted">
              Никнейм можно изменить с <time :datetime="account.nicknameChangeAvailableAt || undefined">{{ nextDate }}</time>
            </p>
            <button v-else-if="!editing" class="auth-link mt-2 inline-flex items-center gap-1.5" @click="edit">
              <Pencil :size="15" aria-hidden="true"/>{{ account.nickname ? 'Изменить никнейм' : 'Добавить никнейм' }}
            </button>
          </div>
        </div>
        <p v-if="avatarError" role="alert" class="auth-error mb-5">Не удалось создать PNG. Попробуй ещё раз.</p>
        <GameReward v-else-if="reward" class="mb-5" :reward="reward" />
        <form v-if="editing" class="mb-7 grid gap-4" @submit.prevent="save" @keydown.esc="editing = false">
          <AuthNickname v-model="nickname" ref="field" editing />
          <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
          <div class="grid grid-cols-2 gap-3">
            <button class="btn primary" type="submit" :disabled="pending || nickname.trim() === (account.nickname || '')">Сохранить</button>
            <button class="btn secondary" type="button" :disabled="pending" @click="editing = false">Отмена</button>
          </div>
        </form>
        <div class="grid gap-3">
          <NuxtLink v-if="account.role === 'admin'" class="btn primary" to="/admin">
            <ShieldCheck :size="20"/>Панель администратора
          </NuxtLink>
          <NuxtLink v-if="account.publicId" class="btn secondary" :to="playerPath(account.publicId)">
            <UserRound :size="18" />Публичный профиль
          </NuxtLink>
          <NuxtLink class="btn secondary" to="/change-password"><KeyRound :size="18"/>Сменить пароль</NuxtLink>
        </div>
      </template>
    </AuthPanel>
    <div v-if="account" class="min-w-0">
      <AccountLevel v-if="progress" :progress="progress" />
      <p v-if="progressFailed" class="auth-desc" role="status">
        Не удалось обновить прогресс.
        <button class="auth-link" @click="syncProgress()">Повторить</button>
      </p>
      <p v-else-if="!progress" class="auth-desc" role="status">Загружаем прогресс…</p>
    </div>
  </div>
  <Achievements v-if="progress" :progress="progress" />
</template>

<style scoped>
.avatar-download { display: grid; flex: none; justify-items: center; gap: .45rem; border-radius: 1rem; }
.avatar-download span { display: flex; align-items: center; gap: .25rem; font-size: .75rem; font-weight: 650; color: var(--color-accent); }
.avatar-download:hover .player-avatar { box-shadow: 0 0 0 2px var(--color-accent); }
.profile-top {
  display: grid;
  grid-template-columns: minmax(0, 25rem) minmax(0, 1fr);
  align-items: start;
  gap: clamp(2rem, 8vw, 8rem);
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}
@media (max-width: 960px) {
  .profile-top { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 2rem; }
}
@media (max-width: 760px) {
  .profile-top { grid-template-columns: 100%; gap: .85rem; }
}
</style>

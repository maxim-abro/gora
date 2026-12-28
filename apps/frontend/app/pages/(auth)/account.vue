<script setup lang="ts">
import { nickAttrs } from '~/cosmetics'
import { playerPath } from '~/players'
import { BadgeCheck, Download, KeyRound, Pencil, ShieldCheck, UserRound } from '@lucide/vue'
import { downloadAvatar } from '@gora/web/avatar'
import { useSession, ApiError, errorText, type Profile } from '~/account'
import AuthNickname from '~/components/auth/Nickname.vue'
import { authPages } from '#shared/site'

definePageMeta({
  layout: 'auth',
  // A notification focuses its card after mount. Keep Nuxt from scrolling back over it.
  scrollToTop: to => !to.query.achievement && !to.query.level && to.query.achievements !== 'collections',
})
const { adminOrigin } = useRuntimeConfig().public
const { state: legal } = useLegal()
const { account, api, setAccount, restore, progress, progressFailed, syncProgress } = useSession()
const avatarSeed = computed(
  () => progress.value?.wallet?.avatarSeed ?? account.value?.avatarSeed ?? account.value?.publicId,
)
const avatarError = ref(false)
function saveAvatar() {
  if (!avatarSeed.value) return
  avatarError.value = false
  try {
    downloadAvatar(avatarSeed.value)
  } catch {
    avatarError.value = true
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
const nextDate = computed(() =>
  new Date(available.value).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }),
)
watch(
  available,
  (until, _, onCleanup) => {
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
  },
  { immediate: true },
)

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
    const { user } = await api<{ user: Profile }>(
      '/auth/nickname',
      { nickname: nickname.value.trim() },
      'PATCH',
    )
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
watch(
  () => account.value?.id,
  () => {
    editing.value = false
  },
)
</script>

<template>
  <div class="profile-top">
    <AuthPanel :title="authPages.account" logout>
      <template v-if="account">
        <div class="identity" :class="{ decorated: progress?.wallet?.outfit?.background }">
          <ShopScene
            v-if="progress?.wallet?.outfit?.background"
            class="identity-background"
            :art="progress.wallet.outfit.background"
          />
          <button
            type="button"
            class="avatar-download"
            aria-label="Скачать аватар в PNG"
            title="Скачать аватар в PNG"
            @click="saveAvatar"
          >
            <StyledAvatar
              :frame="progress?.wallet?.outfit?.frame"
              :level-frame="progress?.wallet?.outfit?.levelFrame"
              :id="avatarSeed ?? account.publicId"
              class="size-[4.5rem]"
            />
            <span><Download :size="14" aria-hidden="true" />Скачать</span>
          </button>
          <div class="min-w-0">
            <strong
              class="break-anywhere"
              v-bind="nickAttrs(account.nickname ? progress?.wallet?.outfit?.nickname : undefined)"
              >{{ account.nickname || account.email }}</strong
            >
            <div v-if="account.nickname" class="break-anywhere text-sm text-muted">{{ account.email }}</div>
            <div class="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <BadgeCheck class="text-accent" :size="17" />
              {{ account.role === 'admin' ? 'Администратор' : 'Пользователь' }}
            </div>
            <p v-if="locked" role="status" class="mt-2 text-sm text-muted">
              Никнейм можно изменить с
              <time :datetime="account.nicknameChangeAvailableAt || undefined">{{ nextDate }}</time>
            </p>
            <button
              v-else-if="!editing"
              class="auth-link mt-2 inline-flex items-center gap-1.5"
              @click="edit"
            >
              <Pencil :size="15" aria-hidden="true" />{{
                account.nickname ? 'Изменить никнейм' : 'Добавить никнейм'
              }}
            </button>
          </div>
        </div>
        <p v-if="avatarError" role="alert" class="auth-error mb-5">
          Не удалось создать PNG. Попробуй ещё раз.
        </p>
        <form v-if="editing" class="mb-7 grid gap-4" @submit.prevent="save" @keydown.esc="editing = false">
          <AuthNickname v-model="nickname" ref="field" editing />
          <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
          <div class="grid grid-cols-2 gap-3">
            <button
              class="btn primary"
              type="submit"
              :disabled="pending || nickname.trim() === (account.nickname || '')"
            >
              Сохранить
            </button>
            <button class="btn secondary" type="button" :disabled="pending" @click="editing = false">
              Отмена
            </button>
          </div>
        </form>
        <div class="grid gap-3">
          <a v-if="account.role === 'admin'" class="btn primary" :href="adminOrigin">
            <ShieldCheck :size="20" />Панель администратора
          </a>
          <NuxtLink class="btn secondary" to="/privacy-settings"
            ><ShieldCheck :size="18" />Приватность и данные</NuxtLink
          >
          <NuxtLink
            v-if="account.publicId && legal?.visibility.profile"
            class="btn secondary"
            :to="playerPath(account.publicId)"
          >
            <UserRound :size="18" />Публичный профиль
          </NuxtLink>
          <NuxtLink class="btn secondary" to="/change-password"
            ><KeyRound :size="18" />Сменить пароль</NuxtLink
          >
        </div>
      </template>
    </AuthPanel>
    <div v-if="account" class="min-w-0">
      <AccountLevel v-if="progress" :progress="progress" :free-packs="progress.wallet?.freePacks" />
      <div class="grid grid-cols-2 gap-3 mt-4">
        <NuxtLink to="/shop" class="btn secondary px-2">Магазин</NuxtLink>
        <NuxtLink to="/inventory" class="btn secondary px-2">Инвентарь</NuxtLink>
      </div>
      <CrystalWallet v-if="progress?.wallet" :key="account.id" :wallet="progress.wallet" />
      <p v-if="progressFailed" class="auth-desc" role="status">
        Не удалось обновить прогресс.
        <button class="auth-link" @click="syncProgress()">Повторить</button>
      </p>
      <p v-else-if="!progress" class="auth-desc" role="status">Загружаем прогресс…</p>
    </div>
  </div>
  <Achievements v-if="progress" :progress="progress" :seed="avatarSeed" />
</template>

<style scoped>
.identity.decorated {
  padding: 1rem;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 0.9rem;
  background: #050811;
}
.identity-background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.52;
  z-index: -2;
}
.identity.decorated::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(90deg, #05081144, #050811a8 32%, #0508118c);
}
.identity.decorated .text-muted {
  color: #d5dbe6;
}
.identity:has([data-shape]) {
  gap: 1.35rem;
}
.avatar-download:has([data-shape]) {
  gap: 0.9rem;
}
.avatar-download {
  display: grid;
  flex: none;
  justify-items: center;
  gap: 0.45rem;
  border-radius: 1rem;
}
.avatar-download > span:not(.styled-avatar) {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 650;
  color: var(--color-accent);
}
.avatar-download:hover .player-avatar {
  box-shadow: 0 0 0 2px var(--color-accent);
}
.profile-top {
  display: grid;
  grid-template-columns: minmax(0, 25rem) minmax(0, 1fr);
  align-items: start;
  gap: clamp(2rem, 8vw, 8rem);
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}
@media (max-width: 960px) {
  .profile-top {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
    gap: 2rem;
  }
}
@media (max-width: 760px) {
  .profile-top {
    grid-template-columns: 100%;
    gap: 0.85rem;
  }
}
</style>

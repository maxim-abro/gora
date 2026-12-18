<script setup lang="ts">
import { BadgeCheck, KeyRound, Pencil, ShieldCheck } from '@lucide/vue'
import { useSession, errorText, type Profile } from '~/account'
import AuthNickname from '~/components/auth/Nickname.vue'
import { authPages } from '#shared/site'

definePageMeta({ layout: 'auth' })
const { account, api, setAccount } = useSession()
const editing = ref(false)
const pending = ref(false)
const error = ref('')
const nickname = ref('')
const field = ref<InstanceType<typeof AuthNickname>>()

async function edit() {
  nickname.value = account.value?.nickname || ''
  editing.value = true
  error.value = ''
  await nextTick()
  document.getElementById('nickname')?.focus()
}

async function save() {
  if (pending.value || !field.value?.validate()) return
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
    if (!field.value?.showConflict(e)) error.value = errorText(e)
  } finally {
    pending.value = false
  }
}
watch(() => account.value?.id, () => { editing.value = false })
</script>

<template>
  <AuthPanel :title="authPages.account" logout>
    <template v-if="account">
      <div class="identity">
        <span class="initial" aria-hidden="true">{{ (account.nickname || account.email)[0].toUpperCase() }}</span>
        <div class="min-w-0">
          <strong class="break-anywhere">{{ account.nickname || account.email }}</strong>
          <div v-if="account.nickname" class="break-anywhere text-sm text-muted">{{ account.email }}</div>
          <div class="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <BadgeCheck class="text-accent" :size="17"/>
            {{ account.role === 'admin' ? 'Администратор' : 'Пользователь' }}
          </div>
          <button v-if="!editing" class="auth-link mt-2 inline-flex items-center gap-1.5" @click="edit">
            <Pencil :size="15" aria-hidden="true"/>{{ account.nickname ? 'Изменить никнейм' : 'Добавить никнейм' }}
          </button>
        </div>
      </div>
      <form v-if="editing" class="mb-7 grid gap-4" @submit.prevent="save" @keydown.esc="editing = false">
        <AuthNickname v-model="nickname" ref="field" editing />
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>
        <div class="grid grid-cols-2 gap-3">
          <button class="btn primary" type="submit" :disabled="pending">Сохранить</button>
          <button class="btn secondary" type="button" :disabled="pending" @click="editing = false">Отмена</button>
        </div>
      </form>
      <div class="grid gap-3">
        <NuxtLink v-if="account.role === 'admin'" class="btn primary" to="/admin">
          <ShieldCheck :size="20"/>Панель администратора
        </NuxtLink>
        <NuxtLink class="btn secondary" to="/change-password"><KeyRound :size="18"/>Сменить пароль</NuxtLink>
      </div>
    </template>
  </AuthPanel>
</template>

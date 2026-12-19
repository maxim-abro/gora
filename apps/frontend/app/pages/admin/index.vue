<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { Ban, Check, ChevronLeft, ChevronRight, KeyRound, LoaderCircle, LockOpen, RefreshCw, Search, ShieldCheck, SlidersHorizontal, UserRound, Users, X } from '@lucide/vue'
import { useSession, errorText, type Member, type Members } from '~/account'

definePageMeta({ layout: 'admin' })

const { account, api } = useSession()

type Action = 'role' | 'block' | 'revoke'
const search = ref('')
const role = ref('')
const status = ref('')
const page = ref(1)
const limit = 12
const data = ref<Members>({items: [], total: 0})
const totalPages = computed(() => Math.max(1, Math.ceil(data.value.total / limit)))
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const feedback = ref('')
const dialog = ref<HTMLDialogElement>()
const selected = ref<Member>()
const action = ref<Action>()
const issue = ref('')
const dates = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month:'short', year:'numeric' })
const statusText = (m: Member) => m.blocked ? 'Заблокирован' : m.emailVerified ? 'Активен' : 'Ждёт подтверждения'
const roleText = (m: Member) => m.role === 'admin' ? 'Администратор' : 'Пользователь'
const confirmation = computed(() => {
  if (action.value === 'role') return selected.value?.role === 'admin'
    ? ['Снять права администратора', 'У пользователя больше не будет доступа к управлению аккаунтами.', 'Снять права']
    : ['Назначить администратором', 'Пользователь сможет менять роли, блокировать аккаунты и завершать чужие сеансы.', 'Назначить']
  if (action.value === 'revoke') return ['Завершить все сеансы', 'Пользователю нужно будет войти снова на всех устройствах.', 'Завершить']
  return selected.value?.blocked
    ? ['Разблокировать аккаунт', 'Пользователь снова сможет войти. Его роль сохранится.', 'Разблокировать']
    : ['Заблокировать аккаунт', 'Пользователь потеряет доступ к аккаунту до разблокировки.', 'Заблокировать']
})

let controller: AbortController | undefined
let debounce: number | undefined
async function load() {
  window.clearTimeout(debounce)
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = ''
  try {
    const result = await api<Members>('/admin/users/search', {
      search: search.value.trim(), role: role.value || undefined, status: status.value || undefined,
      limit, offset: (page.value - 1) * limit,
    }, 'POST', AbortSignal.any([request.signal, AbortSignal.timeout(15000)]))
    if (request.signal.aborted) return
    data.value = result
    if (page.value > totalPages.value) {
      page.value = totalPages.value
      void load()
    }
  } catch (e) {
    if (!request.signal.aborted) error.value = errorText(e)
  } finally { if (controller === request) loading.value = false }
}
function move(delta: number) {
  page.value += delta
  feedback.value = ''
  void load()
}
watch([search, role, status], (values, previous) => {
  page.value = 1
  feedback.value = ''
  controller?.abort()
  loading.value = true
  window.clearTimeout(debounce)
  debounce = window.setTimeout(load, values[0] === previous[0] ? 0 : 280)
})
watch(() => account.value?.id, () => {
  dialog.value?.close()
  data.value = {items:[], total:0}
  if (account.value?.role === 'admin') void load()
})
onUnmounted(() => { window.clearTimeout(debounce); controller?.abort() })
void load()

async function manage(member: Member) {
  issue.value = feedback.value = ''
  action.value = undefined
  selected.value = member
  await nextTick()
  dialog.value?.showModal()
}
async function apply() {
  const member = selected.value
  const op = action.value
  if (!member || !op || saving.value) return
  saving.value = true
  issue.value = ''
  try {
    const body = op === 'role' ? { role: member.role === 'admin' ? 'user' : 'admin' }
      : op === 'block' ? { blocked: !member.blocked } : {}
    await api('/admin/users/' + member.id + '/' + op, body, op === 'revoke' ? 'POST' : 'PATCH')
    dialog.value?.close()
    feedback.value = (op === 'role' ? 'Роль изменена' : op === 'revoke' ? 'Сеансы завершены'
      : member.blocked ? 'Доступ восстановлен' : 'Доступ закрыт') + ' · ' + member.email
    await load()
  } catch (e) { issue.value = errorText(e) }
  finally { saving.value = false }
}
</script>

<template>
  <section class="admin-page" aria-labelledby="users-title" v-if="account?.role === 'admin' && !account.mustChangePassword">
    <div class="catalog-header">
      <h1 id="users-title" class="page-title"><Users/> Пользователи</h1>
      <button class="refresh-users" :disabled="loading" @click="load">
        <RefreshCw :size="16" :class="{'animate-spin':loading}"/> Обновить
      </button>
    </div>
    <div class="member-filters">
      <label class="search-box">
        <Search :size="19" aria-hidden="true"/>
        <input v-model="search" placeholder="Почта или никнейм" type="search" aria-label="Почта или никнейм" maxlength="254" autocomplete="off" />
      </label>
      <select v-model="role" aria-label="Роль">
        <option value="">Все роли</option><option value="admin">Администраторы</option><option value="user">Пользователи</option>
      </select>
      <select v-model="status" aria-label="Статус">
        <option value="">Все статусы</option><option value="active">Активные</option>
        <option value="pending">Ждут подтверждения</option><option value="blocked">Заблокированные</option>
      </select>
    </div>
    <p v-if="feedback" role="status" class="mb-5 flex items-center gap-2 text-sm text-accent [overflow-wrap:anywhere]"><Check :size="18"/>{{ feedback }}</p>
    <div class="members" :aria-busy="loading">
      <p v-if="error" role="alert" class="p-8 text-center text-red-300">{{ error }} <button class="underline" @click="load">Повторить</button></p>
      <div v-else-if="!data.items.length" class="grid justify-items-center gap-4 px-4 py-14 text-center">
        <LoaderCircle v-if="loading" class="animate-spin text-accent" />
        <template v-else>
          <Search :size="28" class="text-muted" />
          <h2 class="card-title">Пользователей не найдено</h2>
          <button v-if="search || role || status" class="btn secondary" @click="search = role = status = ''">Сбросить фильтры</button>
        </template>
      </div>
      <table v-else aria-label="Пользователи GORA Labs">
        <thead><tr><th>Аккаунт</th><th>Роль</th><th>Статус</th><th>Регистрация</th><th><span class="sr-only">Управление</span></th></tr></thead>
        <tbody>
          <tr v-for="user in data.items" :key="user.id">
            <td class="member-name">
              <div class="flex min-w-0 items-center gap-3">
                <span class="avatar" :class="{staff:user.role==='admin'}">{{ (user.nickname || user.email)[0].toUpperCase() }}</span>
                <div class="min-w-0 font-semibold [overflow-wrap:anywhere]">
                  <div v-if="user.nickname">{{ user.nickname }}</div>
                  <div :class="{ 'text-sm font-medium text-muted': user.nickname }">{{ user.email }}</div>
                  <div class="mt-1 text-xs font-medium text-muted" v-if="user.id===account.id">Твой аккаунт</div>
                </div>
              </div>
            </td>
            <td data-label="Роль"><span class="flex items-center gap-2"><ShieldCheck v-if="user.role==='admin'" class="text-accent" :size="17"/>{{ roleText(user) }}</span></td>
            <td data-label="Статус"><span class="member-state" :class="{blocked:user.blocked,waiting:!user.emailVerified}">{{ statusText(user) }}</span></td>
            <td data-label="Регистрация" class="text-muted">{{ dates.format(new Date(user.createdAt)) }}</td>
            <td class="actions">
              <button v-if="user.id !== account.id && user.emailVerified" class="manage"
                :aria-label="'Управлять аккаунтом ' + user.email" :disabled="loading" @click="manage(user)">
                <SlidersHorizontal :size="17"/> <span>Управлять</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="!error && data.total" class="flex items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted sm:px-6">
        <span aria-live="polite">Найдено {{ data.total }}</span>
        <div v-if="totalPages > 1" class="flex items-center gap-2">
          <button class="icon-btn" aria-label="Предыдущая страница" :disabled="page === 1 || loading" @click="move(-1)"><ChevronLeft :size="18"/></button>
          {{ page }} / {{ totalPages }}
          <button class="icon-btn" aria-label="Следующая страница" :disabled="page === totalPages || loading" @click="move(1)"><ChevronRight :size="18"/></button>
        </div>
      </div>
    </div>
    <dialog ref="dialog" aria-labelledby="manage-title" class="manage-dialog" @cancel="saving && $event.preventDefault()">
      <template v-if="selected">
        <div class="flex items-start justify-between gap-3">
          <h2 id="manage-title">{{ action ? confirmation[0] : 'Управление аккаунтом' }}</h2>
          <button class="icon-btn -mr-2 -mt-1" aria-label="Закрыть" :disabled="saving" @click="dialog?.close()"><X :size="21"/></button>
        </div>
        <p class="my-4 font-semibold [overflow-wrap:anywhere]">{{ selected.email }}</p>
        <template v-if="action">
          <p class="text-sm leading-relaxed text-muted">{{ confirmation[1] }}
            <template v-if="action!=='revoke' && !selected.blocked">Все активные сеансы завершатся.</template>
          </p>
          <div class="mt-6 flex flex-wrap justify-end gap-2">
            <button class="btn secondary" :disabled="saving" @click="action=undefined; issue=''">Отмена</button>
            <button class="btn" :class="action==='block' && !selected.blocked ? 'bg-red-400 text-black' : 'primary'" :disabled="saving" @click="apply">
              <LoaderCircle v-if="saving" :size="18" class="animate-spin" />{{ confirmation[2] }}
            </button>
          </div>
        </template>
        <template v-else>
          <p class="mb-6 text-sm text-muted">{{ roleText(selected) }} · {{ statusText(selected) }}</p>
          <div class="grid gap-2">
            <button v-if="!selected.blocked" class="manage-action" @click="action='role'">
              <component :is="selected.role==='admin' ? UserRound : ShieldCheck" :size="19"/>
              {{ selected.role === 'admin' ? 'Снять права администратора' : 'Назначить администратором' }}
            </button>
            <button v-if="!selected.blocked" class="manage-action" :disabled="!selected.sessions" @click="action='revoke'">
              <KeyRound :size="19"/> {{ selected.sessions ? 'Завершить сеансы (' + selected.sessions + ')' : 'Нет активных сеансов' }}
            </button>
            <button class="manage-action" :class="selected.blocked ? 'text-accent' : 'text-red-300'" @click="action='block'">
              <component :is="selected.blocked ? LockOpen : Ban" :size="19"/>
              {{ selected.blocked ? 'Разблокировать' : 'Заблокировать' }}
            </button>
          </div>
        </template>
        <p v-if="issue" class="mt-4 text-sm text-red-300" role="alert">{{ issue }}</p>
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.admin-page .catalog-header {flex-direction:row;align-items:center}
.refresh-users,.manage {display:inline-flex;align-items:center;justify-content:center;gap:.55rem;color:#c8ccd6;font-size:.875rem;font-weight:600}
.refresh-users:hover,.manage:hover {color:var(--color-accent)}
.member-filters {display:grid;grid-template-columns:1fr auto auto;gap:.8rem;margin-bottom:1.4rem}
.search-box,select {background:var(--color-panel);border:1px solid #303541;border-radius:12px;min-width:0;min-height:3rem;padding:0 1rem;font-size:.92rem}
.search-box {display:flex;align-items:center;gap:.65rem;color:var(--color-muted)}
.search-box input {color:white;outline:0;min-width:0;width:100%;height:100%;font-size:1rem}
.search-box:focus-within {border-color:var(--color-accent)}
select {appearance:none;cursor:pointer;padding-right:2.5rem;
  background-image:linear-gradient(45deg,transparent 50%,#b7c2d1 50%),linear-gradient(135deg,#b7c2d1 50%,transparent 50%);
  background-position:calc(100% - 20px) center,calc(100% - 15px) center;background-size:5px 5px;background-repeat:no-repeat;
}
.members {border:1px solid var(--color-line);border-radius:1rem;overflow:hidden;background:var(--color-panel)}
table {width:100%;text-align:left;font-size:.9rem}
td,th {padding:1.1rem .8rem}
th {color:var(--color-muted);font-size:.82rem;font-weight:600;background:#181c25}
td {border-top:1px solid var(--color-line)}
td:first-child,th:first-child {padding-left:1.5rem}
td:last-child {padding-right:1.5rem;text-align:right}
.member-name {max-width:22vw}
.member-state,.avatar {display:inline-flex;align-items:center;justify-content:center;border-radius:2rem;background:#80ed4514;color:var(--color-accent)}
.avatar {width:2.4rem;height:2.4rem;flex:none;font-size:1rem;font-weight:700}
.avatar:not(.staff) {color:#ccdaef;background:#252c39}
.member-state {padding:.35rem .7rem;font-weight:600;font-size:.79rem}
.member-state.blocked {background:#ff838319;color:#ffacac}
.member-state.waiting {background:#ffd38518;color:#ffd385}
.manage {min-height:2.5rem}
.manage-dialog {position:fixed;inset:0;margin:auto;width:min(92%,28rem);padding:1.7rem;border-radius:1rem;background:var(--color-panel);border:1px solid #323946;color:white}
.manage-dialog::backdrop {background:#000a;backdrop-filter:blur(6px)}
.manage-dialog h2 {font-size:1.4rem}
.manage-action {display:flex;align-items:center;gap:.75rem;text-align:left;padding:.9rem;background:#1a202a;border:1px solid #333a48;border-radius:.7rem;font-size:.88rem;font-weight:600}
.manage-action:hover:not(:disabled){border-color:#687287}
.admin-page button:disabled{opacity:.45}
@media (max-width:1120px) { .manage span{display:none} td,th {font-size:.83rem} }
@media (max-width:950px) {
  .member-filters {grid-template-columns:1fr 1fr}
  .search-box {grid-column:1/-1}
  select {font-size:.84rem;padding-left:.7rem}
  table,tbody,tr,td {display:block}
  thead {display:none}
  tr {padding:1rem 1.25rem}
  tr+tr {border-top:1px solid var(--color-line)}
  td,td:first-child,td:last-child {max-width:none;border:0;padding:.5rem 0}
  .member-name {margin-bottom:.75rem;font-size:.95rem}
  td[data-label] {display:flex;gap:1rem;justify-content:space-between;align-items:center}
  td[data-label]::before {content:attr(data-label);color:var(--color-muted)}
  .actions:empty{display:none}
  .manage {width:100%;margin-top:.5rem;border-radius:.65rem;border:1px solid #323946}
  .manage span{display:inline}
}
@media (max-width:540px) {
  .member-filters{gap:.55rem}
  select{text-overflow:ellipsis;padding-right:1.9rem}
  .refresh-users {font-size:0;gap:0;width:2.5rem;height:2.5rem}
  .admin-page .catalog-header {gap:.25rem}
  .manage-dialog {padding:1.25rem}
}
@media (max-width:465px) { .member-filters{grid-template-columns:1fr} }
</style>

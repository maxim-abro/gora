<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { ElAlert, ElButton, ElDrawer, ElInput, ElMessage, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from 'element-plus'
import { Backpack, Ban, ChevronRight, History, KeyRound, Trophy, LockOpen, RefreshCw, Search, ShieldCheck, UserRound } from '@lucide/vue'
import type { Member, Members } from '@gora/shared'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { errorText } from '@gora/web/client'
import InventoryEditor from './InventoryEditor.vue'
import ResetProgress from './ResetProgress.vue'
import ProgressEditor from './ProgressEditor.vue'
import { api, user } from './session'
import { canManage, memberRequest, type UserAction } from './model'

const role = ref('')
const status = ref('')
const search = ref('')
const page = ref(1)
const limit = 12
const data = shallowRef<Members>({ items: [], total: 0 })
const loading = ref(false)
const error = ref('')
const member = shallowRef<Member>()
const action = ref<UserAction>()
const editing = ref<'progress' | 'inventory' | 'reset'>()
const saving = ref(false)
const issue = ref('')
const roles = [['admin','Администраторы'], ['user','Пользователи']]
const statuses = [['active','Активные'], ['pending','Ждут подтверждения'], ['blocked','Заблокированные']]
const statusOf = (m: Member) => m.blocked ? 'Заблокирован' : m.emailVerified ? 'Активен' : 'Ждёт подтверждения'
const roleOf = (m: Member) => m.role === 'admin' ? 'Администратор' : 'Пользователь'
const date = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
const registered = (m: Member) => date.format(new Date(m.createdAt))
const confirm = computed(() => {
  if (action.value === 'role') return member.value?.role === 'admin'
    ? ['Снять права администратора', 'Пользователь потеряет доступ к панели. Все его сеансы завершатся.', 'Снять права']
    : ['Назначить администратором', 'Пользователь сможет менять роли, блокировать аккаунты и управлять вопросами. Все его сеансы завершатся.', 'Назначить']
  if (action.value === 'revoke') return ['Завершить все сеансы', 'Пользователю придётся войти заново на всех устройствах.', 'Завершить']
  return member.value?.blocked ? ['Разблокировать аккаунт', 'Пользователь снова сможет войти. Роль сохранится.', 'Разблокировать']
    : ['Заблокировать аккаунт', 'Все сеансы завершатся. Вход будет закрыт до разблокировки.', 'Заблокировать']
})
let controller: AbortController | undefined
let timer: number | undefined
async function load() {
  window.clearTimeout(timer)
  controller?.abort()
  const operation = controller = new AbortController()
  loading.value = true
  error.value = ''
  try {
    const result = await api<Members>('/admin/users/search', {
      search: search.value.trim(), role: role.value || undefined, status: status.value || undefined,
      offset: (page.value - 1) * limit, limit,
    }, 'POST', AbortSignal.any([operation.signal, AbortSignal.timeout(15000)]))
    if (operation.signal.aborted) return
    data.value = result
    page.value = Math.min(page.value, Math.max(1, Math.ceil(result.total / limit)))
  } catch (e) {
    if (!operation.signal.aborted) error.value = errorText(e)
  } finally { if (controller === operation) loading.value = false }
}
watch([search, role, status], ([text], [previous]) => {
  controller?.abort()
  window.clearTimeout(timer)
  loading.value = true
  if (page.value !== 1) page.value = 1
  else timer = window.setTimeout(load, text === previous ? 0 : 280)
})
watch(page, load)
onUnmounted(() => { controller?.abort(); window.clearTimeout(timer) })
void load()
function inspect(item: Member) {
  if (loading.value) return
  member.value = item
  issue.value = ''
  action.value = undefined
}
async function apply() {
  if (!member.value || !action.value || saving.value) return
  const order = memberRequest(user.value, member.value, action.value)
  if (!order) return
  saving.value = true
  issue.value = ''
  try {
    await api(order.path, order.body, order.method)
    ElMessage.success({ role: 'Роль изменена', block: member.value.blocked ? 'Аккаунт разблокирован' : 'Аккаунт заблокирован', revoke: 'Сеансы завершены' }[action.value])
    member.value = undefined
    void load()
  } catch (e) { issue.value = errorText(e) }
  finally { saving.value = false }
}
</script>

<template>
  <section>
    <div class="titlebar">
      <h1>Пользователи <span class="count">{{ data.total }}</span></h1>
      <ElButton :loading="loading" title="Обновить" aria-label="Обновить" @click="load">
        <RefreshCw v-if="!loading" :size="16" /><span class="wide">Обновить</span>
      </ElButton>
    </div>
    <div class="panel">
      <div class="tools">
        <ElInput v-model="search" clearable placeholder="Почта или никнейм" aria-label="Почта или никнейм" maxlength="254" autocomplete="off">
          <template #prefix><Search :size="18" /></template>
        </ElInput>
        <ElSelect v-model="role" clearable value-on-clear="" placeholder="Все роли" aria-label="Роль">
          <ElOption v-for="[key, label] in roles" :key="key" :label="label" :value="key" />
        </ElSelect>
        <ElSelect v-model="status" clearable value-on-clear="" placeholder="Все статусы" aria-label="Статус">
          <ElOption v-for="[key, label] in statuses" :key="key" :label="label" :value="key" />
        </ElSelect>
      </div>
      <ElAlert v-if="error" :title="error" type="error" :closable="false"><ElButton @click="load">Повторить</ElButton></ElAlert>
      <template v-else>
        <ElTable class="desktop-users" :data="data.items" row-key="id" :empty-text="loading ? 'Загружаем…' : 'Пользователи не найдены'"
          :aria-busy="loading" @row-click="inspect">
          <ElTableColumn label="Аккаунт" min-width="245">
            <template #default="{ row }">
              <div class="identity">
                <PlayerAvatar :id="row.avatarSeed ?? row.publicId" class="portrait" />
                <div><strong>{{ row.nickname || row.email }}</strong> <em v-if="row.id === user?.id">Вы</em><small v-if="row.nickname">{{ row.email }}</small></div>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="Роль" min-width="161">
            <template #default="{ row }"><span :class="['role', { admin: row.role === 'admin' }]">
              <component :is="row.role === 'admin' ? ShieldCheck : UserRound" :size="16" />{{ roleOf(row as Member) }}
            </span></template>
          </ElTableColumn>
          <ElTableColumn label="Статус" min-width="152">
            <template #default="{ row }">
              <ElTag round :type="row.blocked ? 'danger' : row.emailVerified ? 'success' : 'warning'">{{ statusOf(row as Member) }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="Регистрация" min-width="134">
            <template #default="{ row }">{{ registered(row as Member) }}</template>
          </ElTableColumn>
          <ElTableColumn width="54" align="center">
            <template #default="{ row }"><ElButton text :aria-label="'Открыть аккаунт ' + row.email" @click.stop="inspect(row as Member)"><ChevronRight :size="17" /></ElButton></template>
          </ElTableColumn>
        </ElTable>
        <div class="mobile-users">
          <button v-for="row in data.items" :key="row.id" type="button" class="identity" @click="inspect(row)">
            <PlayerAvatar :id="row.avatarSeed ?? row.publicId" class="portrait" />
            <span><strong>{{ row.nickname || row.email }}</strong> <em v-if="row.id === user?.id">Вы</em>
              <small v-if="row.nickname">{{ row.email }}</small><small>{{ roleOf(row) }} · {{ statusOf(row) }}</small></span>
            <ChevronRight class="chevron" :size="16" />
          </button>
          <p v-if="!data.items.length" class="empty">{{ loading ? 'Загружаем…' : 'Пользователи не найдены' }}</p>
        </div>
        <footer v-if="data.total || search || role || status">
          <span aria-live="polite">Найдено {{ data.total }}</span>
          <ElButton v-if="search || role || status" text @click="search = role = status = ''">Сбросить фильтры</ElButton>
          <ElPagination v-model:current-page="page" :page-size="limit" :total="data.total" layout="prev, pager, next" :pager-count="5" hide-on-single-page />
        </footer>
      </template>
    </div>
    <ElDrawer :model-value="!!member" :title="action ? confirm[0] : 'Карточка пользователя'" size="min(100vw, 430px)"
      :show-close="!saving" :close-on-press-escape="!saving && !editing" :close-on-click-modal="!saving && !editing"
      @update:model-value="member = undefined; editing = undefined">
      <template v-if="member">
        <div class="identity large"><PlayerAvatar :id="member.avatarSeed ?? member.publicId" class="portrait" />
          <div><strong>{{ member.nickname || member.email }}</strong><small v-if="member.nickname">{{ member.email }}</small></div>
        </div>
        <dl><dt>Роль</dt><dd>{{ roleOf(member) }}</dd><dt>Статус</dt><dd>{{ statusOf(member) }}</dd>
          <dt>Регистрация</dt><dd>{{ registered(member) }}</dd><dt>Активных сеансов</dt><dd>{{ member.sessions }}</dd></dl>
        <ElButton v-if="member.emailVerified && !action" type="primary" class="open-progress" @click="editing = 'progress'">
          <Trophy :size="18" />Достижения, XP и гемы
        </ElButton>
        <ElButton v-if="member.emailVerified && !action" class="open-progress" @click="editing = 'inventory'">
          <Backpack :size="18" />Инвентарь
        </ElButton>
        <RouterLink v-if="!action" class="user-history" :to="{ name: 'history', query: { player: member.publicId } }">
          <History :size="18" />Журнал изменений<ChevronRight :size="16" />
        </RouterLink>
        <ProgressEditor v-if="editing === 'progress'" :member="member" @close="editing = undefined" />
        <InventoryEditor v-if="editing === 'inventory'" :key="member.id" :member="member" @close="editing = undefined" />
        <ElAlert v-if="issue" type="error" :closable="false" :title="issue" />
        <p v-if="!canManage(user,member)" class="muted">{{ member.id === user?.id ? 'Это твой аккаунт. Изменить собственные права здесь нельзя.' : 'Сначала пользователь должен подтвердить почту.' }}</p>
        <template v-else-if="action">
          <p>{{ confirm[1] }}</p>
          <div class="actions">
            <ElButton :disabled="saving" @click="action = undefined; issue = ''">Отмена</ElButton>
            <ElButton :type="action === 'block' && !member.blocked ? 'danger' : 'primary'" :loading="saving" @click="apply">{{ confirm[2] }}</ElButton>
          </div>
        </template>
        <div v-else class="manage">
          <ElButton v-if="!member.blocked" @click="action='role'"><ShieldCheck :size="18" />{{ member.role === 'admin' ? 'Снять права администратора' : 'Назначить администратором' }}</ElButton>
          <ElButton v-if="!member.blocked" :disabled="!member.sessions" @click="action='revoke'"><KeyRound :size="18" />Завершить сеансы</ElButton>
          <ElButton :type="member.blocked ? 'success' : 'danger'" plain @click="action='block'"><component :is="member.blocked ? LockOpen : Ban" :size="18" />{{ member.blocked ? 'Разблокировать' : 'Заблокировать' }}</ElButton>
        </div>
        <ElButton v-if="member.emailVerified && !action" type="danger" plain class="open-progress reset-button" @click="editing = 'reset'">
          Сбросить весь прогресс
        </ElButton>
        <ResetProgress v-if="editing === 'reset'" :key="member.id" :member="member" @close="editing = undefined" />
      </template>
    </ElDrawer>
  </section>
</template>

<style scoped>
.reset-button { margin-top: 24px }
.user-history { display: flex; align-items: center; gap: 8px; padding: 11px 15px; margin-bottom: 14px; border: 1px solid var(--el-border-color); border-radius: 9px; font-size: 13px; font-weight: 620 }
.user-history svg:last-child { margin-left: auto }
.user-history:hover { border-color: var(--lime) }
</style>

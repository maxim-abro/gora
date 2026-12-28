<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import {
  ElAlert,
  ElButton,
  ElDialog,
  ElDrawer,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElSwitch,
} from 'element-plus'
import { Check, Gem, Search, Trophy, Zap } from '@lucide/vue'
import type { AdminProgress, Member } from '@gora/shared'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'
import { progressEdit, suggestedXp, validAmount } from './progress'

const props = defineProps<{ member: Member }>()
const emit = defineEmits<{ close: [] }>()
const name = computed(() => props.member.nickname || props.member.email)
const path = '/admin/users/' + props.member.id + '/progress'
const opened = ref(true)
const current = shallowRef<AdminProgress>()
const selected = ref(new Set<string>())
const customXp = ref<string>()
const balance = ref('')
const query = ref('')
const loading = ref(false)
const saving = ref(false)
const confirm = ref(false)
const issue = ref('')
const stale = ref(false)
const controller = new AbortController()

const calculated = computed(() => (current.value ? suggestedXp(current.value, selected.value) : 0))
const xp = computed(() => customXp.value ?? String(calculated.value))
const changes = computed(
  () => current.value?.achievements.filter(a => a.unlocked !== selected.value.has(a.id)) ?? [],
)
const dirty = computed(
  () =>
    !!current.value &&
    (changes.value.length > 0 ||
      xp.value !== String(current.value.xp) ||
      balance.value !== String(current.value.balance)),
)
const edit = computed(
  () => current.value && progressEdit(current.value, xp.value, balance.value, selected.value),
)
const badges = computed(() => {
  const term = query.value.trim().toLowerCase()
  return (
    current.value?.achievements.filter(a => (a.title + ' ' + a.description).toLowerCase().includes(term)) ??
    []
  )
})
function toggle(id: string) {
  if (selected.value.has(id)) selected.value.delete(id)
  else selected.value.add(id)
}
async function load() {
  if (loading.value || saving.value) return
  issue.value = ''
  loading.value = true
  try {
    const data = await api<AdminProgress>(
      path,
      undefined,
      'GET',
      AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
    )
    current.value = data
    customXp.value = undefined
    balance.value = String(data.balance)
    selected.value = new Set(data.achievements.filter(a => a.unlocked).map(a => a.id))
    stale.value = false
  } catch (e) {
    issue.value = errorText(e)
  } finally {
    loading.value = false
  }
}
async function close() {
  if (saving.value || confirm.value) return
  if (dirty.value) {
    try {
      await ElMessageBox.confirm('Изменения прогресса не сохранятся.', 'Закрыть без сохранения?', {
        confirmButtonText: 'Закрыть',
        cancelButtonText: 'Продолжить',
        type: 'warning',
      })
    } catch {
      return
    }
  }
  opened.value = false
}
async function save() {
  if (!edit.value || !dirty.value || saving.value || stale.value) return
  saving.value = true
  issue.value = ''
  try {
    const saved = await api<AdminProgress>(path, edit.value, 'PATCH')
    ElMessage.success('Прогресс сохранён · Уровень ' + saved.level)
    opened.value = false
  } catch (e) {
    stale.value = e instanceof ApiError && e.code === 'PROGRESS_CHANGED'
    issue.value = stale.value
      ? 'Прогресс уже изменился. Загрузи актуальные данные и повтори правку.'
      : errorText(e)
  } finally {
    saving.value = false
    confirm.value = false
  }
}
onMounted(load)
onUnmounted(() => controller.abort())
</script>

<template>
  <ElDrawer
    v-model="opened"
    title="Прогресс игрока"
    size="min(100vw, 550px)"
    append-to-body
    class="progress-editor"
    :before-close="close"
    :show-close="!saving"
    @closed="emit('close')"
  >
    <div class="identity">
      <PlayerAvatar :id="member.avatarSeed ?? member.publicId" class="portrait" />
      <div>
        <strong>{{ name }}</strong><small v-if="member.nickname">{{ member.email }}</small>
      </div>
      <b v-if="current" class="level">Уровень {{ current.level }}</b>
    </div>
    <p v-if="loading" role="status" class="empty">Загружаем прогресс…</p>
    <template v-else-if="current">
      <div class="amounts">
        <label
          ><span><Zap :size="16" />Итоговый XP</span>
          <ElInput
            :model-value="xp"
            inputmode="numeric"
            maxlength="10"
            aria-label="Итоговый XP"
            :aria-invalid="!validAmount(xp)"
            @input="customXp = $event"
          />
        </label>
        <label
          ><span><Gem :size="16" />Гемы</span>
          <ElInput
            v-model="balance"
            inputmode="numeric"
            maxlength="10"
            aria-label="Гемы"
            :aria-invalid="!validAmount(balance)"
          />
        </label>
      </div>
      <div class="hint">
        <span v-if="!edit" role="alert" class="invalid">Введи целые числа от 0 до 1 000 000 000.</span>
        <template v-else-if="customXp !== undefined">
          XP задан вручную. Бонусы уже входят в эту сумму.
          <button type="button" class="restore" @click="customXp = undefined">
            Вернуть расчёт · {{ calculated }} XP
          </button>
        </template>
        <template v-else>Бонусы за достижения меняют XP. Баланс гемов настраивается отдельно.</template>
      </div>
      <div class="section-title">
        <Trophy :size="17" />Достижения <span>{{ selected.size }} / {{ current.achievements.length }}</span>
      </div>
      <ElInput v-model="query" placeholder="Найти достижение" clearable aria-label="Найти достижение">
        <template #prefix><Search :size="17" /></template>
      </ElInput>
      <div
        v-for="badge in badges"
        :key="badge.id"
        class="badge"
        :class="{ changed: badge.unlocked !== selected.has(badge.id) }"
      >
        <div>
          <strong>{{ badge.title }}</strong> <b v-if="badge.automatic">Награда за уровень</b
          ><b v-else>+{{ badge.bonus }} XP</b>
          <small>{{ badge.description }}</small>
          <button
            v-if="!badge.automatic && badge.earned !== selected.has(badge.id)"
            type="button"
            class="restore"
            @click="toggle(badge.id)"
          >
            {{ badge.earned ? 'Снято вручную · Восстановить' : 'Выдано вручную · Отменить' }}
          </button>
        </div>
        <ElSwitch
          :disabled="badge.automatic"
          :model-value="selected.has(badge.id)"
          :aria-label="badge.title"
          @change="toggle(badge.id)"
        />
      </div>
      <p v-if="!badges.length" class="empty">Достижения не найдены</p>
    </template>
    <template #footer>
      <ElAlert v-if="issue" :title="issue" type="error" :closable="false" />
      <div class="actions">
        <ElButton :disabled="saving" @click="close">{{ dirty ? 'Отмена' : 'Назад' }}</ElButton>
        <ElButton v-if="!current || stale" type="primary" :loading="loading" @click="load">
          {{ stale ? 'Сбросить и обновить' : 'Повторить' }}
        </ElButton>
        <ElButton v-else type="primary" :disabled="!edit || !dirty || loading" @click="confirm = true">
          <Check :size="16" />Сохранить
        </ElButton>
      </div>
    </template>
    <ElDialog
      v-if="current"
      v-model="confirm"
      append-to-body
      title="Сохранить изменения?"
      width="min(94vw, 460px)"
      align-center
      :show-close="!saving"
      :close-on-press-escape="!saving"
      :close-on-click-modal="false"
    >
      <strong class="who">{{ name }}</strong>
      <dl class="summary-list">
        <dt>XP</dt>
        <dd>{{ current.xp }} → {{ xp }}</dd>
        <dt>Гемы</dt>
        <dd>{{ current.balance }} → {{ balance }}</dd>
        <template v-for="a in changes" :key="a.id">
          <dt>{{ a.title }}</dt>
          <dd :class="selected.has(a.id) ? 'grant' : 'invalid'">
            {{ selected.has(a.id) ? 'Выдать' : 'Снять' }}
          </dd>
        </template>
      </dl>
      <template #footer
        ><div class="actions">
          <ElButton :disabled="saving" @click="confirm = false">Назад</ElButton>
          <ElButton type="primary" :loading="saving" @click="save">Подтвердить</ElButton>
        </div></template
      >
    </ElDialog>
  </ElDrawer>
</template>

<style scoped>
:global(.progress-editor .el-drawer__footer) {
  padding: 14px 22px;
  border-top: 1px solid var(--line);
}
:global(.progress-editor .el-drawer__body) {
  overscroll-behavior: contain;
}
.identity {
  margin-bottom: 22px;
}
.level {
  border-radius: 9px;
  color: var(--lime);
  background: #86ed5010;
  font-size: 12px;
  padding: 4px 9px;
  white-space: nowrap;
  margin-left: auto;
}
.amounts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.amounts span,
.section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 650;
  margin-bottom: 8px;
}
.amounts svg {
  color: var(--lime);
}
.amounts label + label svg {
  color: #b6a1ff;
}
.amounts :deep(input) {
  font-size: 16px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.hint,
.badge small {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.55;
  display: block;
}
.hint {
  margin: 10px 0 22px;
}
.section-title {
  font-size: 16px;
  letter-spacing: -0.025em;
  padding-top: 20px;
  margin-bottom: 13px;
  border-top: 1px solid var(--line);
}
.section-title svg,
.badge b {
  color: #f5ca6d;
}
.section-title span {
  margin-left: auto;
  font-size: 13px;
  color: var(--muted);
}
.badge {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 15px 0;
  border-bottom: 1px solid var(--line);
}
.badge.changed {
  background: #86ed5008;
  box-shadow: -3px 0 var(--lime);
  padding-inline: 9px;
}
.badge b {
  white-space: nowrap;
  font-size: 11px;
  margin-left: 3px;
}
.badge small {
  margin-top: 3px;
}
.restore {
  display: block;
  margin-top: 5px;
  background: none;
  padding: 0;
  border: 0;
  font: inherit;
  color: #b2c7ff;
  font-size: 12px;
  font-weight: 600;
}
.restore:hover {
  text-decoration: underline;
}
.invalid {
  color: #ff8994;
}
.grant {
  color: var(--lime);
}
.who {
  overflow-wrap: anywhere;
}
.summary-list {
  margin: 14px 0 0;
  padding: 14px 0;
  gap: 10px;
  grid-template-columns: minmax(0, 1fr) auto;
}
.summary-list dd {
  font-weight: 680;
  font-variant-numeric: tabular-nums;
}
@media (max-width: 430px) {
  :global(.progress-editor .el-drawer__body) {
    padding: 16px;
  }
  :global(.progress-editor .el-drawer__footer) {
    padding: 12px 16px max(12px, env(safe-area-inset-bottom));
  }
  .identity {
    flex-wrap: wrap;
    gap: 8px;
  }
  .identity .portrait {
    width: 30px;
  }
  .amounts {
    gap: 10px;
  }
}
</style>

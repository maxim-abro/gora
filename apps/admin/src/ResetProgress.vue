<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { ElAlert, ElButton, ElDialog, ElInput, ElMessage } from 'element-plus'
import type { AdminResetPreview, AdminResetRequest, Member } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'

const { member } = defineProps<{ member: Member }>()
const emit = defineEmits<{ close: [] }>()
const path = '/admin/users/' + member.id + '/reset'
const preview = shallowRef<AdminResetPreview>()
const loading = ref(false)
const saving = ref(false)
const issue = ref('')
const confirm = ref('')
const labels = {
  level: 'Уровень', xp: 'XP', balance: 'Гемы', achievements: 'Достижения',
  items: 'Вещи', designs: 'Дизайны',
} as const

async function load() {
  if (loading.value || saving.value) return
  issue.value = ''
  loading.value = true
  try {
    preview.value = await api<AdminResetPreview>(path, undefined, 'GET', AbortSignal.timeout(15000))
  } catch (e) {
    issue.value = errorText(e)
  } finally { loading.value = false }
}

async function apply() {
  if (saving.value || !preview.value || confirm.value !== member.email) return
  saving.value = true
  try {
    const body: AdminResetRequest = { revision: preview.value.revision, confirm: confirm.value }
    await api(path, body)
    ElMessage.success('Игровой прогресс сброшен')
    emit('close')
  } catch (e) {
    confirm.value = ''
    preview.value = undefined
    issue.value = e instanceof ApiError && e.code === 'PROGRESS_CHANGED'
      ? 'Прогресс изменился. Обнови данные и проверь их ещё раз.'
      : errorText(e)
  } finally { saving.value = false }
}

onMounted(load)
</script>

<template>
  <ElDialog :model-value="true" append-to-body align-center title="Сбросить весь прогресс?"
    width="min(94vw, 460px)" :close-on-click-modal="false" :close-on-press-escape="!saving"
    :show-close="!saving" @close="emit('close')">
    <div class="reset">
      <strong>{{ member.nickname || member.email }}</strong>
      <p v-if="loading">Загружаю прогресс…</p>
      <template v-else-if="preview">
        <dl>
          <div v-for="(label, field) in labels" :key="field">
            <dt>{{ label }}</dt><dd>{{ preview[field].toLocaleString('ru-RU') }} → {{ field === 'level' ? 1 : 0 }}</dd>
          </div>
        </dl>
        <p>Удалятся рекорды, статистика, история находок, инвентарь и игровые уведомления. Отменить сброс нельзя.</p>
        <p v-if="preview.legendaryReturns">В тираж вернутся номера легендарных вещей ({{ preview.legendaryReturns }} шт.). Проданные дубликаты не вернутся.</p>
        <p>Аккаунт, роль, настройки, аватар и опубликованные вопросы сохранятся.</p>
        <label for="confirm-reset">Для подтверждения введи почту <strong>{{ member.email }}</strong></label>
        <ElInput id="confirm-reset" v-model="confirm" autocomplete="off" :disabled="saving" placeholder="Почта пользователя" />
      </template>
      <ElAlert v-if="issue" type="error" :closable="false" :title="issue" />
    </div>
    <template #footer>
      <div class="reset-actions">
        <ElButton :disabled="saving" @click="emit('close')">Отмена</ElButton>
        <ElButton v-if="issue" @click="load">Обновить</ElButton>
        <ElButton v-else type="danger" :disabled="!preview || confirm !== member.email" :loading="saving" @click="apply">Сбросить навсегда</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<style scoped>
.reset { display: grid; gap: 12px; line-height: 1.45; overflow-wrap: anywhere }
.reset p, dl, dd { margin: 0 }
.reset strong, dd { color: var(--el-text-color-primary) }
dl { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px 6px; background: var(--el-fill-color-light); border-radius: 10px; padding: 14px }
dt { font-size: 12px }
dd { text-align: left; font-weight: 650; font-variant-numeric: tabular-nums }
.reset-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap }
.reset-actions button { margin: 0 }
@media (max-width: 425px) { dl { grid-template-columns: repeat(2,minmax(0,1fr)) } }
</style>

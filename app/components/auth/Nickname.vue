<script setup lang="ts">
import { UserRound } from '@lucide/vue'
import { ApiError, errorText } from '~/account'

const props = defineProps<{ editing?: boolean }>()
const value = defineModel<string>({ required: true })
const input = ref<HTMLInputElement>()
const taken = ref('')
const hint = computed(() => props.editing
  ? 'Никнейм виден в рейтинге Ф1. Оставь поле пустым, чтобы вернуть номер пилота.'
  : 'Виден в рейтинге Ф1. От 3 до 20 символов.')
const problem = computed(() => {
  const name = value.value.trim()
  if (!name) return ''
  if (!/^[A-Za-zА-Яа-яЁё0-9._-]+$/.test(name))
    return 'Используй русские или латинские буквы, цифры, точку, дефис и подчёркивание.'
  if (name.length < 3 || name.length > 20) return 'Никнейм должен содержать от 3 до 20 символов.'
  if (!/[A-Za-zА-Яа-яЁё0-9]/.test(name)) return 'Добавь хотя бы одну букву или цифру.'
  return taken.value
})
watch(value, () => { taken.value = '' })
function validate() {
  if (!problem.value) return true
  input.value?.focus()
  return false
}
function showConflict(error: unknown) {
  if (!(error instanceof ApiError) || error.code !== 'NICKNAME_TAKEN') return false
  taken.value = errorText(error)
  input.value?.focus()
  return true
}
defineExpose({ validate, showConflict })
</script>

<template>
  <div class="auth-field">
    <label for="nickname">Никнейм <small v-if="!editing">· необязательно</small></label>
    <div class="input-box" :class="{ invalid: problem }">
      <UserRound :size="19" aria-hidden="true" />
      <input id="nickname" v-model="value" ref="input" name="nickname" type="text" autocomplete="nickname"
        autocapitalize="none" :spellcheck="false" maxlength="20" placeholder="Например, turbo.77"
        :aria-invalid="!!problem" aria-describedby="nickname-hint" />
    </div>
    <small id="nickname-hint" aria-live="polite" :class="{ problem }">
      {{ problem || hint }}
    </small>
  </div>
</template>

<style scoped>
.auth-field .problem { color: #ffaaa6; }
.input-box.invalid { border-color: #ff928e; box-shadow: none; }
</style>

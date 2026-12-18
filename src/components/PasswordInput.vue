<script setup lang="ts">
import { computed, ref } from 'vue'
import { Eye, EyeOff, LockKeyhole } from '@lucide/vue'
import { passwordHint, passwordProblem } from '../password'

const props = defineProps<{ id: string; label: string; fresh?: boolean; match?: string }>()
const value = defineModel<string>({ required: true })
const visible = ref(false)
const problem = computed(() => {
  if (!props.fresh || !value.value) return ''
  if (props.match === undefined) return passwordProblem(value.value)
  return props.match === value.value ? '' : 'Пароли не совпадают.'
})
const hint = computed(() => {
  if (problem.value) return problem.value
  if (props.match !== undefined) return value.value ? 'Пароли совпадают.' : ''
  return value.value ? 'Пароль подходит.' : passwordHint
})
</script>

<template>
  <div class="auth-field">
    <label :for="id">{{ label }}</label>
    <div class="input-box">
      <LockKeyhole aria-hidden="true" :size="19" />
      <input :id="id" :name="id" v-model="value" :type="visible ? 'text' : 'password'"
        :autocomplete="fresh ? 'new-password' : 'current-password'" required maxlength="128"
        :minlength="fresh ? 8 : 1" :aria-invalid="!!problem" :aria-describedby="fresh ? id + '-hint' : undefined" />
      <button class="icon-btn" type="button" :aria-controls="id" :aria-pressed="visible"
        :aria-label="(visible ? 'Скрыть' : 'Показать') + ' пароль'" @click="visible = !visible">
        <component :is="visible ? EyeOff : Eye" :size="19"/>
      </button>
    </div>
    <small v-if="fresh" :id="id + '-hint'" aria-live="polite" :class="{ problem, valid: value && !problem }">{{ hint }}</small>
  </div>
</template>

<style scoped>
.auth-field small:empty { display: none; }
.auth-field small.problem { color: #ffaaa6; }
.auth-field small.valid { color: var(--color-accent); }
.auth-field .input-box:has([aria-invalid=true]) { border-color: #ff928e; box-shadow: none; }
</style>

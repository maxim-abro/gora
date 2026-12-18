<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff, LockKeyhole } from '@lucide/vue'

defineProps<{ id: string; label: string; fresh?: boolean; hint?: string }>()
const value = defineModel<string>({ required: true })
const visible = ref(false)
</script>

<template>
  <div class="auth-field">
    <label :for="id">{{ label }}</label>
    <div class="input-box">
      <LockKeyhole aria-hidden="true" :size="19" />
      <input :id="id" :name="id" v-model="value" :type="visible ? 'text' : 'password'"
        :autocomplete="fresh ? 'new-password' : 'current-password'" required maxlength="128"
        :minlength="fresh ? 12 : 1" :aria-describedby="hint ? id + '-hint' : undefined" />
      <button class="icon-btn" type="button" :aria-controls="id" :aria-pressed="visible"
        :aria-label="(visible ? 'Скрыть' : 'Показать') + ' пароль'" @click="visible = !visible">
        <component :is="visible ? EyeOff : Eye" :size="19"/>
      </button>
    </div>
    <small v-if="hint" :id="id + '-hint'">{{ hint }}</small>
  </div>
</template>

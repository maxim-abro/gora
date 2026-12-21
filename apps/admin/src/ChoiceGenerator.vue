<script setup lang="ts">
import { ElOption, ElSelect } from 'element-plus'
import { Shuffle, Tag } from '@lucide/vue'
import GenerateButton from './GenerateButton.vue'
import { choiceTopics } from './session'

const topic = defineModel<string>({ required: true })
defineProps<{ disabled: boolean; loading?: boolean; label?: string; title: string }>()
defineEmits<{ generate: [] }>()
</script>

<template>
  <div class="generator">
    <ElSelect v-if="choiceTopics.length" v-model="topic" aria-label="Тема генерации"
      :disabled="disabled || loading">
      <template #prefix>
        <Shuffle v-if="topic === 'random'" :size="16" aria-hidden="true" />
        <Tag v-else :size="16" aria-hidden="true" />
      </template>
      <ElOption value="random" label="Случайная тема" />
      <ElOption v-for="item in choiceTopics" :key="item.id" :value="item.id" :label="item.label" />
    </ElSelect>
    <GenerateButton :label="label" :title="title" :disabled="disabled" :loading="loading" @click="$emit('generate')" />
  </div>
</template>

<style scoped>
.generator { display: flex; align-items: center; gap: 8px; min-width: 0 }
.el-select { flex: 1 1 auto; width: 228px; min-width: 0 }
:deep(.el-select__wrapper) { min-height: 38px; border-radius: 11px; font-size: 13px }
:deep(.el-select__prefix) { color: #b7b2fc }
.magic { flex-shrink: 0 }
@media (max-width: 470px) {
  .generator { flex-direction: column; align-items: stretch }
  .el-select { flex: none; width: 100% }
  :deep(.el-select__wrapper) { min-height: 41px }
}
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElOption, ElSelect } from 'element-plus'
import { Shuffle, Tag } from '@lucide/vue'
import GenerateButton from './GenerateButton.vue'
import { choiceTopics } from './session'
import { active } from './aiJobs'

const topic = defineModel<string>({ required: true })
defineProps<{ disabled: boolean; loading?: boolean; label?: string; title: string }>()
defineEmits<{ generate: [count: number] }>()
const count = ref(1)
const free = computed(() => Math.max(0, 5 - active.value))
const quantity = (n: number) => n + (n === 1 ? ' вопрос' : n === 5 ? ' вопросов' : ' вопроса')
</script>

<template>
  <div class="generator">
    <ElSelect
      v-if="choiceTopics.length"
      v-model="topic"
      class="topic"
      aria-label="Тема генерации"
      :disabled="disabled || loading"
    >
      <template #prefix>
        <Shuffle v-if="topic === 'random'" :size="16" aria-hidden="true" />
        <Tag v-else :size="16" aria-hidden="true" />
      </template>
      <ElOption value="random" label="Случайная тема" />
      <ElOption v-for="item in choiceTopics" :key="item.id" :value="item.id" :label="item.label" />
    </ElSelect>
    <ElSelect
      v-model="count"
      class="quantity"
      aria-label="Количество вопросов"
      :disabled="disabled || loading || !free"
    >
      <ElOption v-for="n in 5" :key="n" :value="n" :label="quantity(n)" :disabled="n > free" />
    </ElSelect>
    <GenerateButton
      :label="count === 1 ? label : undefined"
      :title="count === 1 ? title : 'Добавить в очередь ' + quantity(count)"
      :disabled="disabled || count > free"
      :loading="loading"
      @click="$emit('generate', count)"
    />
    <small v-if="active" role="status">
      {{
        free
          ? 'Свободно мест в очереди · ' + free + ' из 5'
          : 'Очередь заполнена. Дождись завершения одного из запросов.'
      }}
    </small>
  </div>
</template>

<style scoped>
.generator {
  display: grid;
  grid-template-columns: minmax(0, 216px) 140px auto;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.topic,
.quantity {
  min-width: 0;
}
small {
  grid-column: 1/-1;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.45;
}
:deep(.el-select__wrapper) {
  min-height: 38px;
  border-radius: 11px;
  font-size: 13px;
}
:deep(.el-select__prefix) {
  color: #b7b2fc;
}
@container (max-width: 540px) {
  .generator {
    grid-template-columns: minmax(0, 1fr) 135px;
  }
  .magic {
    grid-column: 1/-1;
  }
}
@container (max-width: 365px) {
  .generator {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

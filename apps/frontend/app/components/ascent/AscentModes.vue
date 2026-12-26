<script setup lang="ts">
import ExpeditionGame from './ExpeditionGame.vue'
import AscentGame from './AscentGame.vue'

defineProps<{ mode?: string }>()
defineEmits<{ close: []; select: [mode: string] }>()
</script>

<template>
  <AscentGame v-if="mode === 'classic'" @close="$emit('select','')" />
  <ExpeditionGame v-else @classic="$emit('select','classic')" @close="$emit('close')" />
</template>

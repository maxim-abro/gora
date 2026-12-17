<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { X } from '@lucide/vue'
import type { Project } from '../projects'
import Museum from './Museum.vue'
import Quiz from './Quiz.vue'
import Reaction from './Reaction.vue'
import ColorMix from './ColorMix.vue'
import Memory from './Memory.vue'

defineProps<{ project: Project | 'about' }>()
defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="dialog-title"
    class="m-auto max-h-[90dvh] w-[min(34rem,92vw)] rounded-2xl border border-white/15 bg-panel text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    @close="$emit('close')"
    @click.self="dialog?.close()"
  >
    <div>
      <header class="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
        <h2 class="text-xl" id="dialog-title">{{ project === 'about' ? 'О лаборатории' : project.title }}</h2>
        <button class="icon-btn -mr-2" aria-label="Закрыть" @click="dialog?.close()"><X :size="21" /></button>
      </header>
      <div class="space-y-5 p-5 leading-relaxed sm:p-7">
        <template v-if="project === 'about'">
          <img class="w-full rounded-xl" src="/art/mountain.webp" alt="Лаборатория на горной вершине" />
          <p>Привет! Я Макс, разработчик и автор GORA Labs. В свободное время пишу код для удовольствия. Так здесь оказались и музей нулевых, и стартовая решётка Формулы-1.</p>
          <p class="text-muted">Сердечко сохранит проект в этом браузере. А кнопка GORA OS превратит коллекцию в рабочий стол.</p>
          <a class="btn secondary" href="https://maxim-abro.github.io/max-landing/" target="_blank" rel="noopener">Мой сайт</a>
        </template>
        <Museum v-else-if="project.id === 'museum'" />
        <Quiz v-else-if="project.id === 'cinema' || project.id === 'raid'" :mode="project.id" />
        <Reaction v-else-if="project.id === 'start'" />
        <ColorMix v-else-if="project.id === 'color'" />
        <Memory v-else-if="project.id === 'memory'" />
      </div>
    </div>
  </dialog>
</template>

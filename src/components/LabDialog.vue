<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { X } from '@lucide/vue'
import type { Project } from '../projects'
import Quiz from './Quiz.vue'
import Reaction from './Reaction.vue'
import ColorMix from './ColorMix.vue'
import Memory from './Memory.vue'

const props = defineProps<{ project: Project | 'about' }>()
const isStart = computed(() => props.project !== 'about' && props.project.id === 'start')
defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="dialog-title"
    class="m-auto max-h-[90dvh] w-[min(34rem,92vw)] overscroll-contain rounded-2xl border border-white/15 bg-panel text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    :class="{ 'race-dialog': isStart }"
    @close="$emit('close')"
    @click.self="dialog?.close()"
  >
    <div>
      <header class="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
        <h2 v-if="isStart" class="race-head" id="dialog-title">
          <span class="race-number">4</span> Roxy Racing
          <span class="sr-only">Старт Формулы-1 на реакцию</span>
        </h2>
        <h2 v-else class="text-xl" id="dialog-title">{{ project === 'about' ? 'О лаборатории' : project.title }}</h2>
        <button class="icon-btn -mr-2" aria-label="Закрыть" @click="dialog?.close()"><X :size="21" /></button>
      </header>
      <Reaction v-if="isStart" />
      <div v-else class="space-y-5 p-5 leading-relaxed sm:p-7">
        <template v-if="project === 'about'">
          <img class="w-full rounded-xl" src="/art/mountain.webp" alt="Лаборатория на горной вершине" />
          <p>Привет! Я Макс, разработчик и автор GORA Labs. В свободное время пишу код для удовольствия. Так здесь оказались и музей интернета, и стартовая решётка Формулы-1.</p>
          <p class="text-muted">Сердечко сохранит проект в этом браузере. А кнопка GORA OS превратит коллекцию в рабочий стол.</p>
          <a class="btn secondary" href="https://maxim-abro.github.io/max-landing/" target="_blank" rel="noopener">Мой сайт</a>
        </template>
        <Quiz v-else-if="project.id === 'cinema' || project.id === 'raid'" :mode="project.id" />
        <ColorMix v-else-if="project.id === 'color'" />
        <Memory v-else-if="project.id === 'memory'" />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.race-dialog {
  --mint: #53efbe;
  width: min(94vw, 850px);
  max-height: 94dvh;
  background: #0b131e;
  border-color: #304457;
  color: #f6f9fc;
  border-radius: 1.35rem;
}
.race-head {
  display: flex;
  align-items: center;
  gap: .75rem;
  font-size: clamp(1.05rem, 4vw, 1.6rem);
  font-weight: 800;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: -.055em;
}
.race-number {
  display: grid;
  place-items: center;
  transform: skewX(-11deg);
  font-style: normal;
  width: 1.75em;
  height: 1.3em;
  background: var(--mint);
  color: #08241f;
  border-radius: .3rem;
}
@media (max-height: 540px) {
  .race-dialog header { padding-block: .35rem; }
}
</style>

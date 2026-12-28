<script setup lang="ts">
import { useSession } from '~/account'
import { computed, onMounted, ref } from 'vue'
import { ChevronLeft, Clapperboard, Palette, X } from '@lucide/vue'
import type { Project } from '#shared/projects'
const Quiz = defineAsyncComponent(() => import('./Quiz.vue'))
const Reaction = defineAsyncComponent(() => import('./Reaction.vue'))
const ColorMix = defineAsyncComponent(() => import('./ColorMix.vue'))
const Memory = defineAsyncComponent(() => import('./Memory.vue'))
const HeroRgb = defineAsyncComponent(() => import('./hero-rgb/HeroRgb.vue'))
const CategoryPicker = defineAsyncComponent(() => import('./hero-rgb/CategoryPicker.vue'))
import type { Category } from './hero-rgb/heroes'
import SiteVersion from './SiteVersion.vue'

const props = defineProps<{ project: Project | 'about' }>()
const isDuel = computed(() => props.project !== 'about' && props.project.id === 'duel')
const isInterface = computed(() => props.project !== 'about' && props.project.id === 'interface')
const isMemory = computed(() => props.project !== 'about' && props.project.id === 'memory')
const isStart = computed(() => props.project !== 'about' && props.project.id === 'start')
const isHero = computed(() => props.project !== 'about' && props.project.id === 'hero-rgb')
defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
const { toastHost, ready, account } = useSession()
const category = ref<Category>()
// A drag from a range input onto the backdrop can emit a click on the dialog.
let backdropPointer: number | null = null

function trackBackdrop(event: PointerEvent) {
  if (!event.isPrimary) return
  if (event.type === 'pointerdown') {
    backdropPointer = event.target === dialog.value && event.button === 0 ? event.pointerId : null
  } else if (event.pointerId !== backdropPointer || event.target !== dialog.value) {
    backdropPointer = null
  }
}

onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="dialog-title"
    class="m-auto max-h-[90dvh] w-[min(34rem,92vw)] overscroll-contain rounded-2xl border border-white/15 bg-panel text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    :class="{
      'interface-dialog': isInterface,
      'duel-dialog': isDuel,
      'memory-dialog': isMemory,
      'race-dialog': isStart,
      'hero-dialog': isHero,
      'category-dialog': isHero && !category,
    }"
    @close="$emit('close')"
    @pointerdown.capture="trackBackdrop"
    @pointerup.capture="trackBackdrop"
    @pointercancel="backdropPointer = null"
    @click.self="backdropPointer !== null && dialog?.close()"
  >
    <div>
      <header class="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
        <h2 v-if="isStart" class="race-head" id="dialog-title">
          <span class="race-number">4</span> Roxy Racing
          <span class="sr-only">Старт Формулы-1 на реакцию</span>
        </h2>
        <h2 v-else class="flex items-center gap-3 text-xl" id="dialog-title">
          <Clapperboard v-if="isDuel" class="text-accent" :size="23" />
          <Palette v-if="isHero" class="text-accent" :size="23" />
          {{ project === 'about' ? 'О лаборатории' : project.title }}
        </h2>
        <button v-if="isHero && category" class="category-back" @click="category = undefined">
          <ChevronLeft :size="17" />Категории
        </button>
        <SiteVersion v-else-if="isHero" class="ml-auto hidden text-xs sm:inline sm:text-sm" />
        <button class="icon-btn -mr-2" aria-label="Закрыть" @click="dialog?.close()"><X :size="21" /></button>
      </header>
      <Reaction v-if="isStart" />
      <LazyDuelGame v-else-if="isDuel" />
      <Memory v-else-if="isMemory" />
      <template v-else-if="isInterface">
        <LazyInterfaceGame v-if="ready" :key="account?.publicId ?? 'guest'" />
      </template>
      <template v-else-if="isHero">
        <HeroRgb
          v-if="category && ready"
          :key="category + (account?.publicId ?? 'guest')"
          :category="category"
        />
        <CategoryPicker v-else-if="!category" @select="category = $event" />
      </template>
      <div v-else class="space-y-5 p-5 leading-relaxed sm:p-7">
        <template v-if="project === 'about'">
          <img class="w-full rounded-xl" src="/art/mountain.webp" alt="Лаборатория на горной вершине" />
          <p>
            Привет! Я Макс, разработчик и автор GORA Labs. В свободное время пишу код для удовольствия. Так
            здесь оказались и музей интернета, и стартовая решётка Формулы-1.
          </p>
          <p class="text-muted">Нажми на сердечко, чтобы сохранить проект в избранном в этом браузере.</p>
          <a
            class="btn secondary"
            href="https://maxim-abro.github.io/max-landing/"
            target="_blank"
            rel="noopener"
            >Мой сайт</a
          >
        </template>
        <Quiz v-else-if="project.id === 'cinema' || project.id === 'raid'" :mode="project.id" />
        <ColorMix v-else-if="project.id === 'color'" />
      </div>
    </div>
    <div ref="toastHost" class="contents"></div>
  </dialog>
</template>

<style scoped>
.interface-dialog {
  width: min(96vw, 48rem);
  max-width: none;
  max-height: 95dvh;
}
.interface-dialog header {
  padding-block: 0.7rem;
}
.interface-dialog h2 {
  font-size: clamp(1rem, 4vw, 1.3rem);
}
.duel-dialog {
  width: min(95vw, 49rem);
  max-width: none;
  max-height: 95dvh;
}
.duel-dialog header {
  padding-block: 0.55rem;
}
@media (max-width: 550px) {
  .duel-dialog header {
    padding: 0.25rem 0.95rem;
  }
  .duel-dialog h2 {
    font-size: 1.1rem;
    gap: 0.55rem;
  }
}
.hero-dialog {
  width: min(96vw, 64rem);
  max-width: none;
  max-height: 96dvh;
  background: #10131a;
}
.category-dialog {
  width: min(94vw, 42rem);
}
.category-back {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.15rem;
  font-size: 0.86rem;
  color: var(--color-accent);
  font-weight: 640;
  min-height: 2.25rem;
}
.category-back:hover {
  text-decoration: underline;
}
.hero-dialog header {
  padding-block: 0.6rem;
}
.hero-dialog h2 {
  font-size: 1.45rem;
}
@media (max-width: 760px) {
  .hero-dialog header {
    padding: 0.28rem 1.15rem;
  }
  .hero-dialog h2 {
    font-size: 1.17rem;
  }
  .hero-dialog {
    width: min(96vw, 32rem);
  }
}
@media (max-width: 420px) {
  .hero-dialog header {
    padding-inline: 0.85rem;
    gap: 0.4rem;
  }
  .hero-dialog h2 {
    gap: 0.4rem;
    font-size: 1.03rem;
  }
  .category-back {
    font-size: 0.77rem;
  }
}
@media (max-width: 355px) {
  .hero-dialog h2 svg {
    display: none;
  }
}
@media (max-height: 560px) and (orientation: landscape) {
  .hero-dialog {
    width: min(96vw, 48rem);
  }
  .hero-dialog header {
    padding-block: 0.22rem;
  }
}
.memory-dialog {
  width: min(94vw, 908px);
  max-height: 94dvh;
}
@media (max-width: 855px) {
  .memory-dialog {
    width: min(94vw, 34rem);
  }
}
.race-dialog {
  --mint: #53efbe;
  width: min(94vw, 1000px);
  max-height: 94dvh;
  background: #0b131e;
  border-color: #304457;
  color: #f6f9fc;
  border-radius: 1.35rem;
}
.race-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: clamp(1.05rem, 4vw, 1.6rem);
  font-weight: 800;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: -0.055em;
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
  border-radius: 0.3rem;
}
@media (max-height: 540px) {
  .race-dialog header {
    padding-block: 0.35rem;
  }
}
</style>

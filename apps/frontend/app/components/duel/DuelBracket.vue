<script setup lang="ts">
import { Check, ChevronLeft, ChevronRight, ListTree, X } from '@lucide/vue'
import type { Round } from './tournament'

const props = defineProps<{ rounds: Round[]; current: number }>()
defineEmits<{ close: [] }>()
const selected = ref(props.rounds.findIndex(round => round.matches.some(match => match.index === props.current)))
if (selected.value < 0) selected.value = props.rounds.length - 1
const round = computed(() => props.rounds[selected.value])
const list = ref<HTMLOListElement>()
watch(selected, () => {
  const el = list.value
  if (!el) return
  const current = el.querySelector<HTMLElement>('[aria-current]')
  el.scrollTop = current ? current.offsetTop - el.clientHeight / 3 : 0
}, { flush: 'post' })
onMounted(() => list.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }))
</script>

<template>
  <section aria-label="Сетка турнира">
    <div class="flex items-center justify-between">
      <h3 class="flex items-center gap-2 font-bold"><ListTree class="text-accent" :size="19" />Сетка турнира</h3>
      <button class="tool" @click="$emit('close')"><X :size="17" />Назад</button>
    </div>
    <div class="my-3 flex items-center justify-between rounded-xl bg-base p-1">
      <button class="icon-btn" :disabled="!selected" aria-label="Предыдущий раунд" @click="selected--"><ChevronLeft :size="20" /></button>
      <select v-model="selected" class="max-w-[70%] text-center text-sm font-semibold" aria-label="Раунд">
        <option v-for="(item, index) in rounds" :key="item.name" :value="index">{{ item.name }}</option>
      </select>
      <button class="icon-btn" :disabled="selected === rounds.length - 1" aria-label="Следующий раунд" @click="selected++"><ChevronRight :size="20" /></button>
    </div>
    <ol ref="list" tabindex="0" :aria-label="'Пары турнира, ' + round.name">
      <li v-for="match in round.matches" :key="match.index" :aria-current="match.index === current ? 'step' : undefined">
        <span class="text-muted tabular-nums">{{ match.index + 1 }}</span>
        <div>
          <span v-for="(film, side) in match.pair" :key="side" :class="{ winner: match.winner && film === match.winner }">
            <template v-if="film">
              <Check v-if="film === match.winner" class="inline" :size="14" aria-label="Победитель" />
              {{ film.title }} <small>({{ film.year }})</small>
            </template>
            <span v-else class="text-muted">Ещё не определён</span>
          </span>
        </div>
      </li>
    </ol>
    <p v-if="round.byes.length" class="mt-3 text-sm leading-relaxed text-muted">
      Прошли без отбора — {{ round.byes.map(item => item.title).join(', ') }}.
    </p>
  </section>
</template>

<style scoped>
button:disabled { opacity: .28; }
ol { position: relative; max-height: 49dvh; overflow-y: auto; overscroll-behavior: contain; }
li { display: grid; grid-template-columns: 2.5rem 1fr; align-items: center; font-size: .86rem; padding: .8rem; border-bottom: 1px solid var(--color-line); }
li[aria-current] { background: #80ed4510; box-shadow: inset 3px 0 var(--color-accent); }
li div { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 1rem; overflow-wrap: anywhere; }
.winner { color: var(--color-accent); font-weight: 660; }
@media (max-width: 540px) {
  li div { grid-template-columns: 1fr; gap: .35rem; }
  li { grid-template-columns: 2rem 1fr; font-size: .79rem; }
}
</style>

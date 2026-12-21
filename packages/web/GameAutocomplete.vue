<script setup lang="ts">
import { nextTick, ref, shallowRef, useId, watch } from 'vue'
import type { GameSuggestion } from '@gora/shared'
import { errorText } from './client'

const props = defineProps<{
  above?: boolean
  search: (text: string, signal: AbortSignal) => Promise<GameSuggestion[]>
}>()
const emit = defineEmits<{ select: [game: GameSuggestion]; change: [] }>()
const id = useId()
const input = ref<HTMLInputElement>()
const value = ref('')
const active = ref(-1)
const open = ref(false)
const options = shallowRef<GameSuggestion[]>([])
const status = ref('')

watch([value, open], ([text, show], _, cleanup) => {
  options.value = []
  active.value = -1
  status.value = ''
  if (!show || text.trim().length < 2) return
  const controller = new AbortController()
  status.value = 'Ищем…'
  const timer = setTimeout(async () => {
    try {
      const items = await props.search(text.trim(), AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]))
      if (controller.signal.aborted) return
      options.value = items
      status.value = items.length ? '' : 'Игры не найдены'
    } catch (e) {
      if (!controller.signal.aborted) status.value = errorText(e)
    }
  }, 250)
  cleanup(() => { clearTimeout(timer); controller.abort() })
}, { flush: 'sync' })

async function move(step: number) {
  open.value = true
  const count = options.value.length
  if (!count) return
  active.value = active.value < 0 && step < 0 ? count - 1 : (active.value + step + count) % count
  await nextTick()
  document.getElementById(id + '-' + active.value)?.scrollIntoView({ block: 'nearest' })
}

function choose(item?: GameSuggestion) {
  if (!item) return
  open.value = false
  value.value = item.title
  input.value?.blur()
  emit('select', item)
}
</script>

<template>
  <div class="game-picker" :class="{ above }">
    <input ref="input" v-model="value" type="search" role="combobox" autocomplete="off"
      maxlength="100" placeholder="Например, вов или GTA 5" aria-label="Найти игру"
      aria-autocomplete="list" :aria-expanded="open && options.length > 0" :aria-controls="id"
      :aria-activedescendant="active >= 0 ? id + '-' + active : undefined"
      @focus="open = true" @input="open = true; emit('change')" @blur="open = false"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="choose(options[Math.max(0, active)])" @keydown.esc="open = false">
    <div v-if="status" role="status" class="picker-note">{{ status }}</div>
    <div v-show="options.length" :id="id" class="picker-options" role="listbox" aria-label="Подсказки">
      <div v-for="(item, i) of options" :id="id + '-' + i" :key="item.id"
        role="option" :aria-selected="active === i" @mousedown.prevent @click="choose(item)">
        <span>{{ item.title }}<small v-if="item.titleRu">{{ item.titleRu }}</small></span>
        <small>{{ item.year }}</small>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-picker { position: relative; font-size: 14px; color: #edf2fb }
input { box-sizing: border-box; font: inherit; background: #0e1219; width: 100%; color: inherit; padding: 12px; border: 1px solid #394557; border-radius: 9px }
input:focus { outline: none; border-color: #86ed50 }
.picker-options, .picker-note { position: absolute; z-index: 4; left: 0; right: 0; top: calc(100% + 6px); background: #181d27; border: 1px solid #343c4a; border-radius: 10px; padding: 5px; box-shadow: 0 15px 40px #0006; overflow: auto; max-height: min(45dvh, 320px) }
.above :is(.picker-note,.picker-options) { top: auto; bottom: calc(100% + 6px); max-height: min(32dvh, 204px) }
@media (max-width: 640px) { .game-picker input { font-size: 16px } }
.picker-note { padding: 14px; color: #adb7c9 }
[role=option] { cursor: pointer; display: flex; padding: 10px; justify-content: space-between; align-items: center; gap: 12px; overflow-wrap: anywhere; border-radius: 6px }
[role=option]:hover, [aria-selected=true] { background: #263d20; color: #abf884 }
[role=option] > small { flex: none; white-space: nowrap }
small { display: block; font-size: 12px; color: #adb7c9 }
</style>

<script setup lang="ts">
import { Ellipsis } from '@lucide/vue'
import type { CosmeticItem } from '@gora/shared'
import { itemName, slots } from '~/cosmetics'

const { keep, count, disabled } = defineProps<{ keep: CosmeticItem; count: number; disabled: boolean }>()
const emit = defineEmits<{ sell: [] }>()
const root = ref<HTMLDivElement>()
const trigger = ref<HTMLButtonElement>()
const action = ref<HTMLButtonElement>()
const open = ref(false)

function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) open.value = false
}
watch(open, (shown, _, cleanup) => {
  if (!shown) return
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
  cleanup(() => {
    document.removeEventListener('pointerdown', outside)
    document.removeEventListener('focusin', outside)
  })
})
function close() {
  open.value = false
  trigger.value?.focus({ preventScroll: true })
}
async function expand() {
  open.value = true
  await nextTick()
  action.value?.focus({ preventScroll: true })
}
function sell() {
  close()
  emit('sell')
}
</script>

<template>
  <div ref="root" class="menu" @keydown.esc="close">
    <button
      ref="trigger"
      class="more"
      :aria-label="`Действия · ${slots[keep.slot]} «${itemName(keep)}»`"
      :aria-expanded="open"
      @click="open = !open"
      @keydown.down.prevent="expand"
    >
      <Ellipsis :size="21" />
    </button>
    <div v-if="open" class="dropdown">
      <button ref="action" :disabled="disabled || !count" @click="sell">
        Продать дубликаты
        <span v-if="count" class="reward">+{{ count }} <CrystalIcon class="size-4" /></span>
      </button>
      <p v-if="!count">Нет дубликатов</p>
      <p v-else-if="keep.serial">Останется №{{ keep.serial }}{{ keep.equipped ? ' · Надето' : '' }}. Остальные номера сгорят.</p>
      <p v-else>{{ keep.equipped ? 'Надетая вещь останется' : 'Останется 1 шт.' }}</p>
    </div>
  </div>
</template>

<style scoped>
.menu {
  position: absolute;
  inset: 0.8rem 0.8rem auto;
  z-index: 1;
  pointer-events: none;
}
.more, .dropdown { pointer-events: auto; }
.more {
  display: grid;
  place-items: center;
  margin-left: auto;
  width: 2rem;
  height: 2rem;
  border-radius: 0.65rem;
  border: 1px solid #ffffff3b;
  background: #070b15db;
  color: white;
}
.more:hover, .more[aria-expanded='true'] { border-color: var(--color-accent); color: var(--color-accent); }
.dropdown {
  background: #181e29;
  margin: 0.32rem -0.3rem 0;
  border: 1px solid #ffffff30;
  border-radius: 0.8rem;
  box-shadow: 0 0.6rem 1.4rem #0009;
  padding: 0.25rem;
  font-size: 0.8rem;
}
.dropdown button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.28rem;
  width: 100%;
  border-radius: 0.55rem;
  padding: 0.5rem;
  background: #ffffff09;
  text-align: left;
  font-weight: 650;
}
.dropdown button:enabled:hover { background: #85ea5020; color: var(--color-accent); }
.dropdown button:disabled { opacity: 0.55; }
.dropdown p { color: #b7c1d2; font-size: 0.75rem; padding: 0.4rem 0.5rem; }
.reward { display: flex; gap: 0.22rem; align-items: center; color: #9deeff; }
@media (max-width: 540px) {
  .menu { inset: 0.55rem 0.55rem auto; }
  .dropdown { font-size: 0.75rem; }
}
</style>

<script setup lang="ts">
import type { Achievement } from '@gora/shared'
import { Check, ShieldCheck } from '@lucide/vue'
const { frames, seed, equipped, disabled } = defineProps<{
  frames: Achievement[]
  seed: string
  equipped?: number
  disabled: boolean
}>()
defineEmits<{ select: [level: number] }>()
const route = useRoute()
const selected = computed(() => Number(route.query.frame))
const shelf = ref<HTMLElement>()
function reveal() {
  if (!selected.value) return
  const target = shelf.value?.querySelector<HTMLElement>('[data-selected]')
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'center' })
}
onMounted(reveal)
watch(selected, reveal, { flush: 'post' })
</script>

<template>
  <section ref="shelf" class="trophies" aria-labelledby="frames-title">
    <h2 id="frames-title">
      Рамки за уровни <span>{{ frames.length }} / {{ frames[0]?.tier?.steps }}</span>
    </h2>
    <p><ShieldCheck :size="16" />Нельзя продать или использовать в крафте</p>
    <div class="cases">
      <button
        v-for="frame in frames"
        :key="frame.id"
        :data-selected="frame.frameLevel === selected || undefined"
        :disabled="disabled"
        :aria-pressed="frame.frameLevel === equipped"
        @click="$emit('select', frame.frameLevel!)"
      >
        <small>Уровень {{ frame.frameLevel }}</small>
        <StyledAvatar :id="seed" :level-frame="frame.frameLevel" class="size-16" />
        <strong>{{ frame.title }}</strong>
        <span
          ><Check v-if="frame.frameLevel === equipped" :size="15" />{{
            frame.frameLevel === equipped ? 'Снять' : 'Надеть'
          }}</span
        >
      </button>
    </div>
  </section>
</template>

<style scoped>
.trophies {
  margin-block: 1.75rem;
}
h2 {
  font-weight: 750;
  font-size: 1.2rem;
}
h2 span {
  color: var(--color-accent);
  margin-left: 0.5rem;
  font-size: 0.95rem;
}
p,
button span {
  display: flex;
  align-items: center;
  gap: 0.32rem;
  font-size: 0.82rem;
}
p {
  color: var(--color-muted);
  margin: 0.35rem 0 1rem;
}
p svg {
  flex: none;
}
.cases {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr));
  gap: 0.75rem;
}
button {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.15rem;
  border: 1px solid #ffffff20;
  background: radial-gradient(ellipse at 50% 40%, #293550, #111622 70%);
  padding: 0.8rem 0.45rem;
  border-radius: 1rem;
}
button[aria-pressed='true'],
button:hover {
  border-color: var(--color-accent);
}
button:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}
button:disabled {
  opacity: 0.65;
}
button span {
  color: var(--color-accent);
  font-weight: 700;
}
small {
  font-size: 0.77rem;
  color: #c3cade;
}
strong {
  font-size: 0.9rem;
  line-height: 1.25;
}
@media (max-width: 500px) {
  .cases {
    grid-template-columns: 1fr 1fr;
  }
}
</style>

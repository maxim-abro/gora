<script setup lang="ts">
import { LoaderCircle, Sparkles } from '@lucide/vue'

defineProps<{ loading?: boolean; disabled?: boolean; label?: string }>()
</script>

<template>
  <button type="button" class="magic" :disabled="disabled || loading" :aria-busy="loading">
    <LoaderCircle v-if="loading" class="loader" :size="17" aria-hidden="true" />
    <Sparkles v-else class="stars" :size="17" aria-hidden="true" />
    <span>{{ loading ? 'Отправляю…' : label || 'Сгенерировать' }}</span>
  </button>
</template>

<style scoped>
.magic {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  justify-content: center;
  font-size: 13px;
  font-weight: 670;
  line-height: 1.2;
  color: #fff;
  padding: 0 15px;
  gap: 8px;
  min-height: 38px;
  min-width: 162px;
  border-radius: 12px;
  border: 1px solid transparent;
  background:
    linear-gradient(110deg, #123f3e, #27336a 35%, #58357b 65%, #23435c 88%, #123f3e) 0% 50% / 200% 100%
      padding-box,
    linear-gradient(105deg, #9cfaba, #69eaff, #9f92ff, #f8a9ff, #69eaff, #9cfaba) 0% 50% / 220% 100%
      border-box;
  box-shadow:
    inset 0 1px 5px #fff2,
    0 0 16px #8558f332,
    -5px 0 16px #56e9d311;
  transition:
    box-shadow 0.22s,
    transform 0.2s,
    filter 0.2s;
  animation: shift 5s ease-in-out infinite alternate;
}
.magic::before {
  content: '';
  position: absolute;
  inset: -60% -30%;
  z-index: -1;
  background: linear-gradient(110deg, transparent 38%, #fff1 44%, #fff4 50%, #fff1 55%, transparent 62%);
  animation: glint 5.2s ease-in-out infinite;
}
.stars {
  color: #e5fffa;
  fill: #b6fff544;
  filter: drop-shadow(0 0 4px #81fff9aa);
  transition: transform 0.3s;
}
.magic:enabled:hover,
.magic:focus-visible {
  filter: brightness(1.2);
  box-shadow:
    inset 0 1px 5px #fff2,
    2px 3px 22px #8558f35c,
    -5px 0 20px #56e9d324;
}
.magic:enabled:hover .stars {
  transform: rotate(12deg) scale(1.12);
}
.magic:enabled:active {
  transform: scale(0.97);
}
.magic:disabled:not([aria-busy='true']) {
  opacity: 0.56;
  animation: none;
  box-shadow: none;
  filter: saturate(0.5);
}
.magic:disabled:not([aria-busy='true'])::before {
  display: none;
}
.magic[aria-busy='true'] {
  cursor: progress;
  animation-duration: 1.5s;
}
.magic[aria-busy='true']::before {
  animation-duration: 1.65s;
}
.loader {
  animation: spin 1s linear infinite;
}
@keyframes shift {
  to {
    background-position:
      100% 50%,
      100% 50%;
  }
}
@keyframes glint {
  0%,
  62% {
    transform: translateX(-65%);
  }
  94%,
  100% {
    transform: translateX(65%);
  }
}
@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
@media (max-width: 470px) {
  .magic {
    min-height: 41px;
    min-width: 152px;
    padding-inline: 10px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .magic,
  .magic::before,
  .loader,
  .stars {
    animation: none;
    transition: none;
  }
  .magic::before {
    display: none;
  }
}
</style>

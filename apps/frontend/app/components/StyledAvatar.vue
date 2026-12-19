<script setup lang="ts">
import type { CosmeticStyle } from '@gora/shared'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { tier, tint } from '~/cosmetics'

const { id, frame } = defineProps<{ id: string; frame?: CosmeticStyle }>()
</script>

<template>
  <span class="styled-avatar" :style="frame && { '--rim': tint(frame) }">
    <PlayerAvatar :id="id" class="size-full" />
    <svg v-if="frame" viewBox="0 0 48 48" class="rim" aria-hidden="true" shape-rendering="crispEdges">
      <path
        fill="none"
        stroke="#0c1020"
        stroke-width="4"
        d="M10 4H38V6H42V10H44V38H42V42H38V44H10V42H6V38H4V10H6V6H10Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        d="M10 4H38V6H42V10H44V38H42V42H38V44H10V42H6V38H4V10H6V6H10Z"
      />
      <g v-for="n in 4" :key="n" :transform="'rotate(' + n * 90 + ' 24 24)'" fill="currentColor">
        <path v-if="frame.theme === 'frost'" d="M1 5h4V1h3v4h4v3H8v4H5V8H1zM14 2h3v5h-3z" />
        <path v-else-if="frame.theme === 'neon'" d="M1 1h14v2H5v2H3v10H1zM6 6h5v2H8v3H6z" />
        <path v-else d="M3 0h2v2h3v2h3v4H8v3H4V8H2V5H0V3h3zM12 1h3v2h-3z" />
        <path v-if="tier(frame) > 0" d="M21 2h6v4h-6z" />
        <path v-if="tier(frame) > 1" d="M17 1h2v2h-2zm12 0h2v2h-2zM23 0h2v8h-2z" />
        <path v-if="tier(frame) > 2" fill="white" d="M5 5h3v3H5zM23 2h2v2h-2z" />
        <path v-if="tier(frame) === 4" fill="#ff8d28" d="M11 6h7v2h-5v2h-2zM30 6h7v4h-2V8h-5z" />
      </g>
    </svg>
  </span>
</template>

<style scoped>
.styled-avatar {
  display: inline-block;
  aspect-ratio: 1;
  flex: none;
  position: relative;
  vertical-align: middle;
}
.rim {
  position: absolute;
  top: -10%;
  left: -10%;
  width: 120%;
  height: 120%;
  color: var(--rim);
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--rim) 42%, transparent));
  pointer-events: none;
}
</style>

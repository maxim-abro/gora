<script setup lang="ts">
import type { PackTheme } from '@gora/shared'
import { themes } from '~/cosmetics'
const { theme } = defineProps<{ theme: PackTheme }>()
</script>

<template>
  <div
    class="showcase"
    :style="{ '--glow': themes[theme].ink, '--shade': themes[theme].deep }"
    aria-hidden="true"
  >
    <ShopScene
      still class="panorama"
      :art="{ theme, rarity: theme === 'frost' ? 'rare' : theme === 'neon' ? 'epic' : 'legendary' }"
    />
    <div class="foil">
      <ShopScene still class="cover" :art="{ theme, rarity: 'legendary' }" />
      <div class="insignia">
        <svg viewBox="0 0 32 32" fill="currentColor" shape-rendering="crispEdges">
          <path
            v-if="theme === 'frost'"
            d="M14 1h4v5h3V3h3v5h-3v2h-3v4h4v-3h2V8h5v3h-3v3h5v4h-5v3h3v3h-5v-3h-2v-3h-4v4h3v2h3v5h-3v-3h-3v5h-4v-5h-3v3H8v-5h3v-2h3v-4h-4v3H8v3H3v-3h3v-3H1v-4h5v-3H3V8h5v3h2v3h4v-4h-3V8H8V3h3v3h3z"
          />
          <path
            v-else-if="theme === 'neon'"
            d="M16 1h11v3h-3v4h-3v4h-3v1h10v3h-4v3h-4v3h-4v3h-4v3H8v3H4v-3h3v-5h3v-5H3v-3h3v-4h3V8h3V4h4z"
          />
          <path
            v-else
            fill-rule="evenodd"
            d="M14 0h4v5h-4zM14 27h4v5h-4zM0 14h5v4H0zm27 0h5v4h-5zM4 4h4v4H4zm20 0h4v4h-4zM4 24h4v4H4zm20 0h4v4h-4zM12 7h8v3h3v3h2v7h-3v3h-3v2h-7v-2H9v-3H7v-8h3v-2h2zm2 5v2h-2v4h2v2h4v-2h2v-4h-2v-2z"
          />
        </svg>
      </div>
      <b>GORA</b>
    </div>
  </div>
</template>

<style scoped>
.showcase {
  isolation: isolate;
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  height: clamp(13rem, 18vw, 16rem);
  background: #090b15;
}
.panorama,
.cover,
.showcase::after,
.foil::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.panorama {
  opacity: 0.78;
}
.showcase::after {
  content: '';
  background:
    radial-gradient(ellipse at center, var(--shade), transparent 67%), linear-gradient(transparent 65%, #10131b);
}
.foil {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 1.2rem;
  color: var(--glow);
  height: clamp(9.7rem, 13.6vw, 12.3rem);
  width: clamp(7rem, 9.9vw, 9rem);
  grid-template-columns: 100%;
  grid-template-rows: auto auto;
  background: var(--shade);
  transform: rotate(-9deg) perspective(450px) rotateY(14deg);
  border-inline: 3px solid;
  box-shadow:
    inset 0 0 14px var(--glow),
    0 10px 18px #040515b3,
    0 0 34px color-mix(in srgb, var(--glow) 46%, transparent);
  transition: transform 0.25s;
}
.foil::before {
  content: '';
  position: absolute;
  inset: -4px -5px;
  background: repeating-linear-gradient(90deg, var(--glow) 0 2px, var(--shade) 3px 5px);
  clip-path: polygon(0 0, 100% 0, 100% 7%, 0 7%, 0 93%, 100% 93%, 100% 100%, 0 100%);
}
.foil::after {
  content: '';
  background:
    linear-gradient(115deg, #fff6, transparent 22% 60%, #fff2 61% 68%, transparent 69%),
    linear-gradient(0deg, #000a, transparent 60%);
}
.insignia {
  display: grid;
  place-items: center;
  width: 52%;
  aspect-ratio: 1;
  transform: rotate(45deg);
  border: 2px solid;
  background: #11142d;
  box-shadow:
    0 0 0 4px #0009,
    0 0 0 5px var(--glow);
}
.insignia svg {
  width: 75%;
  height: auto;
  transform: rotate(-45deg);
  filter: drop-shadow(0 0 5px var(--glow));
}
b {
  color: white;
  font: 0.78rem var(--font-pixel);
  letter-spacing: 0.12em;
  text-shadow: 2px 2px 0 #121330;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .showcase:hover .foil {
    transform: rotate(-3deg) scale(1.06);
  }
}
</style>

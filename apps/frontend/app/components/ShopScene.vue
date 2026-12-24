<script setup lang="ts">
import type { CosmeticStyle } from '@gora/shared'
import { artPath } from '~/cosmetics'

const { art, still } = defineProps<{ art: CosmeticStyle; still?: boolean }>()

// Fixed coordinates keep the snow and sparks identical on the server and client.
const particles = Array.from({ length: 36 }, (_, i) =>
  'M' + ((i * 47 + 13) % 320) + ' ' + ((i * i * 11 + 31 * i) % 144) + 'h1.5v1.5h-1.5z',
).join('')
</script>

<template>
  <span class="scene" aria-hidden="true">
    <img :src="artPath(art, 'scene')" width="320" height="144" alt="" draggable="false" />
    <svg v-if="art.rarity === 'legendary' && !still" :class="art.theme"
      viewBox="0 0 320 144" preserveAspectRatio="xMidYMid slice" fill="currentColor">
      <template v-if="art.theme === 'neon'">
        <g transform="translate(172 70) skewY(-11)" fill="none">
          <ellipse class="plasma" rx="93" ry="10" stroke="#fff" stroke-width="2" pathLength="100" stroke-dasharray="12 38" />
          <ellipse class="plasma" rx="112" ry="13" stroke="#fff1b1" pathLength="100" stroke-dasharray="8 27 12 53" />
        </g>
        <path class="meteor" d="M100 59 63 72 61 71 63 69ZM275 31l-34 13-2-1 2-2Z" />
      </template>
      <g v-else-if="art.theme === 'newyear'">
        <g v-for="(at, i) in ['69 32', '151 30', '248 26']" :key="at" :transform="'translate(' + at + ')'">
          <path class="firework" :style="{ animationDelay: -i * 1.3 + 's' }" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-dasharray="2 4"
            d="M0-3V-32M0 3V32M-3 0H-32M3 0H32M-2-2-23-23M2 2 23 23M-2 2-23 23M2-2 23-23M1-3 11-27M-1 3-11 27M-3 1-27 11M3-1 27-11M-1-3-11-27M1 3 11 27M-3-1-27-11M3 1 27 11" />
        </g>
        <path class="dust" :d="particles" />
      </g>
      <g v-else-if="art.theme === 'magic'">
        <path class="spell" d="M110 100Q211 77 179 63Q166 57 123 67M116 44C131 20 251 -4 251 16Q252 24 217 33"
          fill="none" stroke="currentColor" stroke-width="1.5" pathLength="100" stroke-dasharray="1 2 4 43" />
        <path class="dust" :d="particles" />
        <path class="meteor" d="M72 21l-29 12-2-1 1-2Z" />
      </g>
      <g v-else-if="art.theme === 'citadel'">
        <path class="embers" :d="particles" />
        <path class="embers far" :d="particles" />
        <circle class="pulse" cx="162" cy="35" r="1.2" fill="#fff" />
      </g>
      <g v-else-if="art.theme === 'ruins'">
        <path class="aurora" d="M0 0H280Q230 13 130 40T0 29Z" />
        <path class="shimmer" d="M73 109h19m4 8h11m66-18h9m8 6h24m-31 13h31m-17 8h10m28-16h22m-14 3h9"
          fill="none" stroke="currentColor" stroke-dasharray="4 6 2 8" />
      </g>
      <g v-else-if="art.theme === 'vhs'">
        <path class="scan" d="M115 33h88v1h-88zm2 3h85v2h-85zm25 5h45v1h-45z" />
        <path class="noise" d="M117 65h44m9 1h34m-82 3h8m15 1h22m-15 3h38m-30 6h40"
          fill="none" stroke="currentColor" stroke-dasharray="5 6 1 2 1 3" />
      </g>
      <g v-else-if="art.theme === 'racing'" fill="none" stroke="currentColor">
        <path class="trails" d="M92 83 0 88M90 87 0 100M204 85 320 72M208 86 320 82M214 90 320 104"
          stroke-width="1.5" pathLength="100" stroke-dasharray="6 14" />
        <path class="pulse" d="M112 1l-5 21m8-18 10 16M109 5 88 16M233 2l-15 17m19-20 1 17m3-16 19 14" />
      </g>
      <template v-else>
        <g v-if="art.theme === 'sun'" transform="translate(168 57)">
          <circle class="halo" r="47" fill="none" stroke="#fff69b" stroke-width="4" stroke-dasharray="1 4" pathLength="120" />
          <circle class="pulse" r="22" fill="#fffdd5" />
        </g>
        <g v-else-if="art.theme === 'forest'" transform="translate(156 69)">
          <path class="pulse" d="M-92 5h3v3h-3zM-35-32h2v2h-2zM47 24h3v3h-3zM102-7h2v2h-2z" />
        </g>
        <g v-else transform="translate(178 59)">
          <path class="pulse" d="M0-36 4-5 29 0 4 5 0 36-4 5-29 0-4-5Z" />
        </g>
        <path class="dust" :d="particles" />
        <path class="dust far" :d="particles" />
      </template>
    </svg>
  </span>
</template>

<style scoped>
.scene {
  display: block;
  overflow: hidden;
  pointer-events: none;
}
img, svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
img {
  object-fit: cover;
  image-rendering: pixelated;
}
svg {
  display: none;
  color: white;
}
.sun { color: #fff59a; }
.forest { color: #fffca8; filter: drop-shadow(0 0 2px #ffd700); }
@media (prefers-reduced-motion: no-preference) {
  svg { display: block; }
  .pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: radiance 3.4s ease-in-out infinite alternate;
  }
  .halo { animation: turn 32s linear infinite; }
  .dust { animation: drift 6s linear infinite; }
  .citadel { color: #ffb264; filter: drop-shadow(0 0 2px #ff326c) }
  .embers { animation: drift 4.5s linear infinite reverse }
  .embers.far { color: #ff80ec }
  .ruins { color: #9cffe8 }
  .aurora { filter: blur(7px); mix-blend-mode: screen; animation: aurora 6s ease-in-out alternate infinite }
  .shimmer { animation: transit 9s linear infinite; opacity: .65 }
  .vhs { color: #90ffff }
  .scan { animation: scan 3.5s linear infinite }
  .noise { animation: noise 5s steps(7) infinite }
  .racing { color: #b6ffff; filter: drop-shadow(0 0 2px #27cdff); }
  .trails { animation: speed 1.4s linear infinite; }
  .magic { color: #b6fff9; filter: drop-shadow(0 0 2px #00edff); }
  .magic .dust { animation-direction: reverse; }
  .spell { animation: transit 5s linear infinite reverse; }
  .newyear { filter: drop-shadow(0 0 2px #ff8be3); }
  .firework {
    transform-box: fill-box;
    transform-origin: center;
    animation: burst 4.2s ease-out infinite;
  }
  .sun .dust, .forest .dust { animation-direction: reverse; }
  .forest .far { color: #8dffc0; }
  .far { animation-delay: -4s; animation-duration: 9s; }
  .plasma { animation: transit 6s linear infinite; }
  .plasma + .plasma { animation-duration: 9s; }
  .meteor { animation: streak 5s ease-in infinite; }
}
@keyframes aurora {
  from { opacity: .05; transform: translate(-12px, -6px) }
  to { opacity: .32; transform: translate(17px, 5px) }
}
@keyframes scan {
  0%, 85%, 100% { opacity: 0 }
  25%, 60% { opacity: .32 }
  85%, 100% { transform: translateY(43px) }
}
@keyframes noise {
  0%, 76%, 96%, 100% { opacity: 0 }
  78% { opacity: .55; stroke-dashoffset: 0 }
  90% { opacity: .22; stroke-dashoffset: 50 }
}
@keyframes burst {
  0% { opacity: 0; transform: scale(0.08); }
  6% { opacity: 1; }
  35%, 100% { opacity: 0; transform: translateY(6px) scale(1.25); }
}
@keyframes speed { to { stroke-dashoffset: -40; } }
@keyframes drift {
  from { opacity: 0; transform: translate(10px, -30px); }
  25%, 75% { opacity: 1; }
  to { opacity: 0; transform: translate(-10px, 30px); }
}
@keyframes radiance {
  from { opacity: 0.15; transform: scale(0.7); }
  to { opacity: 0.95; transform: scale(1.15); }
}
@keyframes turn {
  to { stroke-dashoffset: -120; }
}
@keyframes transit {
  to { stroke-dashoffset: 100; }
}
@keyframes streak {
  0% { opacity: 0; transform: translate(70px, -24px); }
  13% { opacity: 1; }
  27%, 100% { opacity: 0; transform: translate(-85px, 30px); }
}
</style>

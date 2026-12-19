<script setup lang="ts">
import type { CosmeticStyle } from '@gora/shared'
import { tier, tint, themes } from '~/cosmetics'
const { art } = defineProps<{ art: CosmeticStyle }>()
const ink = computed(() => tint(art))
const sky = computed(() => themes[art.theme])
const uid = useId().replace(/:/g, '')
const buildings = Array.from({ length: 32 }, (_, i) => ({ x: i * 8, y: 24 + ((i * 17 + i * i * 7) % 44) }))
const stars = Array.from(
  { length: 56 },
  (_, i) => 'M' + ((17 + i * 79) % 256) + ' ' + ((31 + i * i * 3 + i * 11) % 53) + 'h1v1h-1z',
).join('')
</script>

<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 256 100"
    preserveAspectRatio="xMidYMid slice"
    shape-rendering="crispEdges"
  >
    <defs>
      <linearGradient :id="uid" x2="0" y2="1">
        <stop stop-color="#070b23" />
        <stop offset=".43" :stop-color="sky.deep" />
        <stop offset=".72" :stop-color="ink" />
        <stop offset="1" stop-color="#0b1020" />
      </linearGradient>
    </defs>
    <path :fill="'url(#' + uid + ')'" d="M0 0H256V100H0Z" />
    <path :d="stars" fill="#fff" opacity=".8" />
    <g :fill="ink">
      <path
        d="M168 12h16v2h5v3h4v4h3v5h2v16h-2v5h-3v4h-4v3h-5v2h-16v-2h-5v-3h-4v-4h-3v-5h-2V26h2v-5h3v-4h4v-3h5z"
      />
      <path
        v-if="tier(art) > 1"
        d="M84 7h3v3h-3zm-3 3h3v3h-3zm-3 3h3v3h-3zm-3 3h3v3h-3zm-3 3h3v3h-3zm-3 3h3v3h-3zM126 21h2v7h-2zm-3 3h8v2h-8z"
      />
      <path
        v-if="tier(art) === 4"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        d="M139 38V24h4v-6h5v-5h7V9h8V6h25v3h8v4h7v5h5v6h4v14"
      />
    </g>
    <g v-if="art.theme === 'frost'">
      <path :fill="ink" opacity=".43" d="M0 1l45 23 39-7 38 17 33-7-36 18-36-16-45 10L0 18z" />
      <path fill="#155693" d="M0 37l40 22 22-16 40 20 43-25 26 25 41-31 44 27v30H0z" />
      <path
        :fill="ink"
        d="M29 65l33-22 25 13-25-7-5 8-3-4zm82-7 34-20 16 15-16-8-5 7-2-5zm70-2 31-24 30 19-28-11-7 13 1-12z"
      />
      <path fill="#082a55" d="M0 44l32 15 29 5 26 16 42-19 32 15 42-17 12 4 41-28v65H0z" />
      <g fill="#051332">
        <path
          v-for="n in 29"
          :key="n"
          :transform="'translate(' + (n * 9 - 8) + ' ' + (79 - ((n * 19) % 18)) + ')'"
          d="M0 0l-4 9h2l-5 7h3l-5 9H9l-5-9h3L2 9h2z"
        />
        <path d="M0 78l70 13 40-3 41 5 79-15h26v22H0z" />
      </g>
    </g>
    <g v-else-if="art.theme === 'neon'">
      <path :fill="sky.deep" d="M153 33h46v1h-46zm0 5h46v2h-46zm0 6h46v3h-46zm0 7h46v4h-46z" />
      <g v-for="(b, i) in buildings" :key="b.x" :transform="'translate(' + b.x + ' ' + b.y + ')'">
        <path fill="#251351" d="M0 0h8v80H0zM2-3h3v4H2z" />
        <path :fill="i % 2 ? '#ff51d8' : ink" d="M1 3h6v1H1zm0 4h2v2H1zm3 0h2v2H4zm0 6h2v2H4zm0 5h2v2H4z" />
      </g>
      <g
        :fill="ink"
        v-for="x in [9, 57, 98, 198, 228]"
        :key="x"
        :transform="'translate(' + x + ' ' + (20 + (x % 41)) + ')'"
      >
        <path fill="#0e0826" d="M0 4h15v75H0zM3 0h9v6H3zM6-16h1V1H6z" />
        <path d="M0 6h15v2H0zm4-5h6v1H4zm1-18h3v2H5zM2 10h1v28H2zm4 4h6v1H6zm0 5h6v1H6z" />
      </g>
      <path fill="#0a071b" d="M0 76h41v-9h23v10h20v8h46V65h10v17h40v-9h59V61h17v39H0z" />
    </g>
    <g v-else>
      <path fill="#c33e23" d="M0 49l48 12 19-10 27 16 42-5 25 7 42-20 53 4v47H0z" />
      <path fill="#6d2033" d="M0 49l67 24 50-9 29 14 75-21 35 9v34H0z" />
      <g
        v-for="x in [12, 61, 135, 190, 225]"
        :key="x"
        :transform="'translate(' + x + ' ' + (22 + (x % 33)) + ')'"
      >
        <path fill="#28102d" d="M0 0h20v4h-3v5h-2v35h4v16H1V44h4V9H3V4H0z" />
        <path :fill="ink" d="M5 9h2v33H5zM0 0h20v1H0zm10 8h2v7h-2z" />
      </g>
      <path fill="#160f24" d="M0 63l58 10 30 12 32-6 23 8 36-13 30 6 47-15v35H0z" />
    </g>
    <path v-if="tier(art) > 2" :fill="ink" :d="stars" transform="translate(0 44)" opacity=".65" />
  </svg>
</template>

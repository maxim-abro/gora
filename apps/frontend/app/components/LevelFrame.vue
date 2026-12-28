<script setup lang="ts">
// One scalable, layered rim for the profile, leaderboard and the small header avatar.
// Each tier adds geometry as well as a material. Keep the centre clear at every size.
const { level } = defineProps<{ level: number }>()
const rank = computed(() => level / 10)
const metals = [
  ['#414a58', '#8795a7', '#e4edf9', '#cae2ff'],
  ['#743924', '#cd7647', '#ffdb95', '#ff9e59'],
  ['#095044', '#22aa7a', '#b0ffb3', '#50ffab'],
  ['#17428b', '#499de1', '#d5ffff', '#6fffff'],
  ['#9a4810', '#eda329', '#fff5a8', '#ffcb47'],
  ['#292b93', '#5778ff', '#bdefff', '#6cfaff'],
  ['#5d1988', '#b652fc', '#fdd1ff', '#fc8bff'],
  ['#882138', '#ff5542', '#ffe182', '#ffb11b'],
  ['#204784', '#4bd9cc', '#ddfff0', '#9c8bff'],
  ['#b04312', '#ffad31', '#fff9bd', '#5afaff'],
]
const ink = computed(() => metals[rank.value - 1] ?? metals[0])
const id = useId()
const metal = 'url(#' + id + '-metal)'
const gem = 'url(#' + id + '-gem)'
const sparks = [14, 111, 190, 262, 301]
</script>

<template>
  <svg
    class="level-rim"
    :class="{ high: rank >= 6, apex: rank === 10 }"
    :style="{ '--light': ink[3] }"
    viewBox="0 0 128 128"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="id + '-metal'" x1=".2" y1="0" x2=".73" y2="1">
        <stop :stop-color="ink[2]" />
        <stop offset=".22" :stop-color="ink[1]" />
        <stop offset=".42" :stop-color="ink[0]" />
        <stop offset=".56" :stop-color="ink[2]" />
        <stop offset=".78" :stop-color="ink[1]" />
        <stop offset="1" :stop-color="ink[0]" />
      </linearGradient>
      <linearGradient :id="id + '-gem'" x1="0" y1="0" x2=".4" y2="1">
        <stop stop-color="#fff" />
        <stop offset=".45" :stop-color="ink[3]" />
        <stop offset="1" :stop-color="ink[0]" />
      </linearGradient>
    </defs>
    <g v-if="rank >= 5" class="sun" :stroke="ink[3]" stroke-linecap="round">
      <path
        v-for="i in rank >= 9 ? 36 : 20"
        :key="i"
        :transform="'rotate(' + i * (rank >= 9 ? 10 : 18) + ' 64 64)'"
        :d="i % 2 ? 'M64 16V10' : 'M64 16V6'"
        :stroke-width="i % 2 ? 1 : 2"
      />
    </g>
    <g
      v-for="side in [1, -1]"
      :key="side"
      :transform="side === 1 ? '' : 'translate(128 0) scale(-1 1)'"
      stroke="#100f23"
      stroke-width="1.5"
      stroke-linejoin="round"
    >
      <!-- Stepped laurel, carved ice and wings on the higher ranks. -->
      <g v-if="rank === 3" :fill="metal">
        <path
          v-for="i in 4"
          :key="i"
          :transform="'rotate(' + (i * 14 - 50) + ' 64 64)'"
          d="M20 74Q9 71 9 57Q21 60 20 74Z"
        />
      </g>
      <g v-if="rank === 4 || rank === 7 || rank === 9">
        <g v-for="i in rank === 4 ? 2 : 4" :key="i" :transform="'rotate(' + (i * 20 - 46) + ' 64 64)'">
          <path :fill="metal" d="M21 71L9 64 6 49 17 55 23 67Z" />
          <path :fill="gem" stroke="none" d="M8 53L16 57 20 68Z" />
        </g>
      </g>
      <g v-if="rank === 6 || rank === 8">
        <path :fill="metal" d="M23 90L5 65 13 65 3 35 26 51 18 53 24 72 16 72Z" />
        <path :fill="ink[3]" stroke="none" d="M18 77L9 67H16L7 41 21 51H15L21 69H13Z" />
      </g>
      <g v-if="rank >= 8" :fill="metal">
        <path d="M25 67L6 46 1 19 24 38 32 51ZM27 86L11 77 5 61 24 70Z" />
        <path :fill="gem" stroke="none" d="M5 26L23 43 25 52 10 43ZM8 47L26 58 26 64Z" />
        <path v-if="rank === 10" d="M23 46L8 16 28 24 38 41ZM31 99L15 95 5 79 23 87Z" />
        <path v-if="rank === 10" :fill="gem" stroke="none" d="M12 19L27 27 32 37Z" />
      </g>
    </g>
    <circle cx="64" cy="64" r="42" stroke="#0a1120" stroke-width="10" />
    <circle cx="64" cy="64" r="42" :stroke="metal" stroke-width="7" />
    <circle cx="64" cy="64" r="39" :stroke="ink[2]" stroke-width="1.5" />
    <circle
      v-if="rank >= 2"
      cx="64"
      cy="64"
      r="45"
      :stroke="ink[2]"
      stroke-width="2.5"
      :stroke-dasharray="rank >= 5 ? '16 3 2 2' : '5 12'"
    />
    <circle
      v-if="rank >= 4"
      cx="64"
      cy="64"
      r="42"
      :stroke="ink[0]"
      stroke-width="2"
      stroke-dasharray="2 4"
    />
    <circle
      v-if="rank >= 6"
      class="orbit"
      cx="64"
      cy="64"
      r="40"
      :stroke="ink[3]"
      stroke-width="2"
      stroke-linecap="round"
      stroke-dasharray="24 39"
    />
    <g v-if="rank >= 2" stroke="#11142b" stroke-width="1.6" :fill="metal">
      <g
        v-for="angle in rank >= 5 ? [45, 90, 135, 225, 270, 315] : [90, 270]"
        :key="angle"
        :transform="'rotate(' + angle + ' 64 64)'"
      >
        <path d="M56 21L64 13 72 21 64 26Z" />
        <path v-if="rank >= 3" stroke="none" :fill="gem" d="M60 21L64 16 68 21 64 24Z" />
      </g>
    </g>
    <g v-if="rank >= 5" :fill="metal" stroke="#1b1020" stroke-width="1.7" stroke-linejoin="round">
      <path v-if="rank >= 7" d="M48 22L33 8 53 13 64 2 75 13 95 8 80 22 64 24Z" />
      <path
        v-if="rank === 10"
        d="M45 24L28 21 21 5 39 15 46 4 55 14H73L82 4 89 15 107 5 100 21 83 24 64 20Z"
      />
      <path d="M50 24L43 9 57 16 64 3 71 16 85 9 78 24 64 21Z" />
      <path class="heart" :fill="gem" d="M64 7L72 18 64 28 56 18Z" />
      <path fill="white" stroke="none" d="M64 10L63 19 59 18Z" />
    </g>
    <g v-if="rank >= 3" :fill="metal" stroke="#101026" stroke-width="1.6">
      <path v-if="rank >= 6" d="M64 116L39 108 30 95 48 101 64 103 80 101 98 95 89 108Z" />
      <path d="M45 102L57 104 64 100 71 104 83 102 73 113 64 121 55 113Z" />
      <path :fill="gem" :class="{ heart: rank >= 7 }" d="M64 104L71 109 64 118 57 109Z" />
    </g>
    <g v-if="rank >= 7" fill="white">
      <g v-for="(angle, i) in sparks" :key="angle" :transform="'rotate(' + angle + ' 64 64)'">
        <path
          class="spark"
          :style="{ animationDelay: -i * 0.63 + 's' }"
          d="M64 8L65.5 15 70 17 65.5 18 64 25 62.5 18 58 17 62.5 15Z"
        />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.level-rim {
  position: absolute;
  width: 140%;
  height: 140%;
  inset: -20%;
  pointer-events: none;
  overflow: visible;
  filter: drop-shadow(0 1px 2px #000b);
}
.high {
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--light) 44%, transparent));
}
.apex {
  filter: drop-shadow(0 0 4px #ffbd4970);
}
.heart,
.spark {
  filter: drop-shadow(0 0 3px var(--light));
}
@media (prefers-reduced-motion: no-preference) {
  .high .orbit,
  .apex .sun {
    transform-origin: 64px 64px;
    animation: turn 14s linear infinite;
  }
  .apex .sun {
    animation-duration: 30s;
    animation-direction: reverse;
  }
  .spark {
    animation: blink 3.2s ease-in-out infinite;
  }
  .heart {
    animation: pulse 3s ease-in-out infinite;
  }
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
@keyframes blink {
  0%,
  55%,
  100% {
    opacity: 0;
  }
  76% {
    opacity: 1;
  }
}
@keyframes pulse {
  50% {
    filter: drop-shadow(0 0 5px var(--light)) brightness(1.42);
  }
}
</style>

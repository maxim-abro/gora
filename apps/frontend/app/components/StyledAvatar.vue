<script setup lang="ts">
import type { CosmeticStyle } from '@gora/shared'
import PlayerAvatar from '@gora/web/PlayerAvatar.vue'
import { artPath, frameShape, tint } from '~/cosmetics'

const { id, frame, levelFrame } = defineProps<{ id: string; frame?: CosmeticStyle; levelFrame?: number }>()
</script>

<template>
  <span
    class="styled-avatar"
    :data-shape="levelFrame ? 'circle' : frame && frameShape(frame)"
    :data-frame="frame?.theme"
  >
    <PlayerAvatar :id="id" class="size-full" />
    <LevelFrame v-if="levelFrame" :level="levelFrame" />
    <span
      v-else-if="frame"
      class="rim"
      :class="{ legendary: frame.rarity === 'legendary', podium: frame.theme === 'racing' }"
      :data-theme="frame.theme"
      :style="{ '--sprite': 'url(' + artPath(frame, 'frame') + ')', '--rim': tint(frame) }"
      aria-hidden="true"
    >
      <svg v-if="frame.rarity === 'legendary'" viewBox="0 0 96 96" fill="#fff" :class="frame.theme">
        <template v-if="frame.theme === 'frost'">
          <path
            v-for="x in [48, 14, 82]"
            :key="x"
            :transform="'translate(' + x + ' ' + (x === 48 ? 13 : 48) + ')'"
            d="M0-11 2-2 8 0 2 2 0 11-2 2-8 0-2-2Z"
          />
        </template>
        <path
          v-else-if="frame.theme === 'neon'"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          pathLength="100"
          stroke-dasharray="8 42"
          d="M25 15H71L81 25V71L71 81H25L15 71V25Z"
        />
        <template v-else-if="frame.theme === 'newyear' || frame.theme === 'magic'">
          <path
            v-for="(at, i) in frame.theme === 'newyear'
              ? ['21 22', '47 13', '73 22']
              : ['32 12', '64 12', '48 84']"
            :key="at"
            :transform="'translate(' + at + ')'"
            :style="{ animationDelay: -i * 0.8 + 's' }"
            d="M0-7 1-1 6 0 1 1 0 7-1 1-6 0-1-1Z"
          />
        </template>
        <template v-else-if="frame.theme === 'citadel'">
          <path class="eyes" d="M40 17l6 2-1 2-4-1zm16 0-6 2 1 2 4-1z" />
          <path class="jewel" d="M48 77l3 5-3 6-3-6z" />
        </template>
        <g v-else-if="frame.theme === 'ruins'">
          <path
            v-for="at in ['14 45', '80 51', '58 13']"
            :key="at"
            :transform="'translate(' + at + ')'"
            d="M0-8 1-1 6 0 1 1 0 8-1 1-6 0-1-1Z"
          />
        </g>
        <g v-else-if="frame.theme === 'vhs'" class="tracking">
          <path d="M37 74h21v2H37zm2 3h7v1h-7zm8 1h10v1H47z" />
          <path fill="#48ffff" d="M40 82h17v2H40z" />
        </g>
        <template v-else-if="frame.theme === 'racing'">
          <rect
            v-for="i in 5"
            :key="i"
            :x="25 + 7 * i"
            y="5"
            width="4"
            height="7"
            :style="{ animationDelay: i * 0.32 + 's' }"
          />
        </template>
        <template v-else-if="frame.theme === 'forest'">
          <path fill="#beffac" d="M16 33q-10-4-7-13 9 2 7 13M80 63q10 4 7 13-9-2-7-13" />
          <path fill="#fffaac" d="M79 32q-1-11 9-12 0 10-9 12M17 64q1 11-9 12 0-10 9-12" />
        </template>
        <path v-else d="M48 1l2 5-2 5-2-5zM48 85l2 5-2 5-2-5zM1 48l5-2 5 2-5 2zM85 48l5-2 5 2-5 2z" />
      </svg>
    </span>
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
/* The opening is 56px wide in a 96px sprite. Tuck the face just under its inner edge. */
[data-shape] .player-avatar {
  transform: scale(0.86);
  border-radius: 0;
}
[data-shape='circle'] .player-avatar {
  border-radius: 50%;
}
:is([data-frame='citadel'], [data-frame='ruins']) .player-avatar {
  transform: scale(0.96);
}
[data-frame='vhs'] .player-avatar {
  transform: scale(1.05);
}
[data-shape='oct'] {
  --cut: 29%;
}
[data-shape='cut'] {
  --cut: 14%;
}
:is([data-shape='oct'], [data-shape='cut']) .player-avatar {
  --end: calc(100% - var(--cut));
  clip-path: polygon(
    var(--cut) 0,
    var(--end) 0,
    100% var(--cut),
    100% var(--end),
    var(--end) 100%,
    var(--cut) 100%,
    0 var(--end),
    0 var(--cut)
  );
}
.rim {
  position: absolute;
  inset: -16.667%;
  background: var(--sprite) center / contain no-repeat;
  image-rendering: pixelated;
  pointer-events: none;
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--rim) 36%, transparent));
}
.legendary {
  filter: drop-shadow(0 0 4px #ff9e3099);
}
.legendary.podium {
  filter: drop-shadow(0 0 4px #1acaff99);
}
.legendary:is(
  [data-theme='magic'],
  [data-theme='newyear'],
  [data-theme='citadel'],
  [data-theme='ruins'],
  [data-theme='vhs']
) {
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--rim) 60%, transparent));
}
.rim svg {
  display: none;
  width: 100%;
  height: 100%;
  color: #fffbc4;
  filter: drop-shadow(0 0 2px currentColor);
}
@media (prefers-reduced-motion: no-preference) {
  .rim svg {
    display: block;
  }
  .legendary::before {
    content: '';
    position: absolute;
    inset: 0;
    mask: var(--sprite) center / contain no-repeat;
    background: linear-gradient(115deg, transparent 42%, #ffffffe0 50%, transparent 58%) 100% 0 / 320% 100%;
    animation: shine 4.2s ease-in-out infinite;
  }
  .frost path,
  .forest path {
    animation: glint 2.6s ease-in-out infinite;
  }
  .frost path:nth-child(2),
  .forest path:nth-child(2) {
    animation-delay: -0.8s;
  }
  .frost path:nth-child(3) {
    animation-delay: -1.6s;
  }
  .podium .racing {
    color: #43efff;
  }
  .magic,
  .newyear {
    color: var(--rim);
  }
  .magic path,
  .newyear path {
    animation: glint 2.6s ease-in-out infinite;
  }
  .citadel,
  .ruins,
  .vhs {
    color: var(--rim);
  }
  .citadel .eyes,
  .citadel .jewel,
  .ruins path {
    animation: glint 3s ease-in-out infinite;
  }
  .citadel .jewel,
  .ruins path:nth-child(2) {
    animation-delay: -1s;
  }
  .ruins path:last-child {
    animation-delay: -2s;
  }
  .vhs .tracking {
    animation: tracking 3.8s steps(6) infinite;
  }
  .racing rect {
    animation: lights 4s ease-out infinite;
  }
  .neon path {
    animation: current 2.2s linear infinite;
  }
  .sun {
    animation: orbit 10s linear infinite;
  }
}
@keyframes tracking {
  0%,
  75%,
  100% {
    opacity: 0;
  }
  76% {
    opacity: 0.8;
    transform: translateY(-2px);
  }
  91% {
    opacity: 0.12;
    transform: translateY(3px);
  }
}
@keyframes lights {
  0%,
  4% {
    fill: white;
  }
  8%,
  35% {
    fill: #39ffff;
  }
  42%,
  100% {
    fill: transparent;
  }
}
@keyframes shine {
  42%,
  100% {
    background-position: 0 0;
  }
}
@keyframes glint {
  0%,
  70%,
  100% {
    opacity: 0.05;
  }
  35% {
    opacity: 1;
  }
}
@keyframes current {
  to {
    stroke-dashoffset: -50;
  }
}
@keyframes orbit {
  to {
    transform: rotate(1turn);
  }
}
</style>

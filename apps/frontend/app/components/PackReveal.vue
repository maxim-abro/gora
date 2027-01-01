<script setup lang="ts">
import type { CosmeticItem } from '@gora/shared'
import { rarities, tiers } from '~/cosmetics'

const { drops } = defineProps<{ drops: CosmeticItem[] }>()
// For a batch each card hints at the rarest item in that pack.
const backs = computed(() =>
  drops.length <= 3
    ? drops
    : Array.from({ length: 5 }, (_, i) =>
        drops
          .slice(i * 3, i * 3 + 3)
          .reduce((a, b) => (tiers.indexOf(a.rarity) >= tiers.indexOf(b.rarity) ? a : b)),
      ),
)
const emit = defineEmits<{ done: [] }>()
const cards = useTemplateRef<HTMLElement[]>('cards')

onMounted(async () => {
  // Wait only for the cards. The pack itself has a looping glint.
  const animations = cards.value?.flatMap(card => card.getAnimations()) ?? []
  await Promise.allSettled(animations.map(animation => animation.finished))
  if (cards.value?.length) emit('done')
})
</script>

<template>
  <div class="opening-stage">
    <div class="stage" :class="{ bulk: backs.length === 5 }" aria-hidden="true">
      <div class="burst"></div>
      <div
        v-for="(item, i) in backs"
        :key="item.id"
        ref="cards"
        class="back"
        :style="{ '--glow': rarities[item.rarity].color, '--n': i - (backs.length - 1) / 2 }"
      >
        <img src="/gora.svg" alt="" />
      </div>
      <div class="pouch"><ShopPack opening /></div>
      <i
        v-for="n in 24"
        :key="n"
        :style="{ '--angle': n * 15 + 'deg', '--distance': 8 + (n % 3) * 2 + 'rem' }"
      ></i>
    </div>
    <button class="btn secondary" @click="emit('done')">Пропустить</button>
  </div>
</template>

<style scoped>
.opening-stage {
  text-align: center;
  padding-bottom: 0.8rem;
}
.stage {
  display: grid;
  place-items: center;
  position: relative;
  height: clamp(16rem, 42vh, 23rem);
  margin-inline: -1rem;
  overflow: hidden;
  perspective: 50rem;
}
.stage > * {
  position: absolute;
}
.pouch {
  height: 65%;
  animation: unseal 1.13s ease-in both;
}
.burst {
  width: 100%;
  aspect-ratio: 1;
  background: radial-gradient(circle, #f8fff8 2%, #81ffbe 12%, #31cbb650 30%, transparent 64%);
  animation: flash 1.2s 0.42s ease-out both;
}
.back {
  display: grid;
  place-items: center;
  width: min(25%, 9rem);
  aspect-ratio: 0.69;
  border-radius: 0.85rem;
  border: 2px solid var(--glow);
  background:
    repeating-linear-gradient(45deg, #ffffff08 0 1px, transparent 1px 5px),
    radial-gradient(ellipse, color-mix(in srgb, var(--glow) 35%, #0c1121), #0c1121 72%);
  outline: 1px solid color-mix(in srgb, var(--glow) 65%, transparent);
  outline-offset: -0.5rem;
  box-shadow: 0 0 2rem color-mix(in srgb, var(--glow) 32%, transparent);
  animation: fan 1.28s 0.63s cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
.stage.bulk {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding-inline: 5%;
  perspective: none;
}
.bulk .back {
  position: relative;
  width: min(88%, 6rem);
  outline-offset: -0.3rem;
  animation: deal 1.05s calc(0.8s + var(--n) * 55ms) cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
.back img {
  width: 75%;
}
i {
  width: 0.32rem;
  height: 0.32rem;
  background: #eaffa9;
  box-shadow: 0 0 0.5rem #8cffc6;
  animation: scatter 1s 0.55s ease-out both;
}
@keyframes unseal {
  0% {
    transform: scale(0.86) rotate(-8deg);
  }
  26% {
    transform: scale(1.04) rotate(4deg);
  }
  36% {
    transform: rotate(-4deg);
  }
  43% {
    transform: rotate(0);
  }
  62% {
    transform: translateY(6%) scale(1.08);
    opacity: 1;
  }
  100% {
    transform: translateY(110%) rotate(12deg) scale(0.6);
    opacity: 0;
  }
}
@keyframes flash {
  from {
    opacity: 0;
    transform: scale(0.15);
  }
  30% {
    opacity: 0.85;
  }
  to {
    opacity: 0;
    transform: scale(1.6);
  }
}
@keyframes fan {
  0% {
    transform: translateY(18%) scale(0.32);
    opacity: 0;
  }
  22% {
    transform: translateY(-30%) scale(0.78);
    opacity: 1;
  }
  58%,
  84% {
    transform: translate(calc(var(--n) * 114%), 0) rotate(calc(var(--n) * 10deg));
  }
  100% {
    transform: translate(calc(var(--n) * 119%), 0) rotateY(90deg);
  }
}
@keyframes deal {
  from {
    transform: translateY(28%) scale(0.65);
    opacity: 0;
  }
  32% {
    transform: translateY(-6%);
    opacity: 1;
  }
  50%,
  82% {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: scaleX(0.05);
    opacity: 0;
  }
}
@keyframes scatter {
  0% {
    transform: rotate(var(--angle)) translateY(2rem);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  100% {
    transform: rotate(var(--angle)) translateY(var(--distance));
    opacity: 0;
  }
}
</style>

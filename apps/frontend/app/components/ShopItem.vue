<script setup lang="ts">
import type { CosmeticStyle, CosmeticSlot } from '@gora/shared'
import { itemName, nickStyle, rarities, slots } from '~/cosmetics'

defineProps<{
  item: CosmeticStyle & { slot: CosmeticSlot; serial?: number | null }
  seed: string
  name: string
}>()
</script>

<template>
  <div class="item" :style="{ '--tier': rarities[item.rarity].color }">
    <div class="example">
      <ShopScene v-if="item.slot === 'background'" class="absolute inset-0 size-full" :art="item" />
      <StyledAvatar v-else-if="item.slot === 'frame'" class="size-14" :id="seed" :frame="item" />
      <b v-else class="truncate max-w-full px-2 text-lg" :style="nickStyle(item)">{{ name }}</b>
    </div>
    <div class="caption">
      <small
        >{{ slots[item.slot] }} <template v-if="item.serial">· №{{ item.serial }}</template></small
      >
      <strong>{{ itemName(item) }}</strong>
      <span class="quality">{{ rarities[item.rarity].label }}</span>
    </div>
  </div>
</template>

<style scoped>
.item {
  overflow: hidden;
  border-radius: 0.9rem;
  background: #12161f;
  border: 1px solid color-mix(in srgb, var(--tier) 33%, transparent);
}
.example {
  position: relative;
  height: 6.6rem;
  display: grid;
  grid-template-columns: 100%;
  place-items: center;
  background: radial-gradient(ellipse at 50% 100%, color-mix(in srgb, var(--tier) 24%, transparent), #090e18);
}
.caption {
  display: grid;
  gap: 0.26rem;
  padding: 0.85rem;
  text-align: left;
}
small {
  color: var(--color-muted);
  font-size: 0.75rem;
}
strong {
  font-size: 0.97rem;
  overflow-wrap: anywhere;
}
.quality {
  color: var(--tier);
  font-size: 0.75rem;
  font-weight: 650;
}
.quality::before {
  display: inline-block;
  content: '';
  background: currentColor;
  width: 0.42rem;
  height: 0.42rem;
  transform: rotate(45deg);
  margin-right: 0.47rem;
}
@media (max-width: 540px) {
  .caption {
    padding: 0.65rem;
  }
  .example {
    height: 5.3rem;
  }
  strong {
    font-size: 0.86rem;
  }
}
</style>

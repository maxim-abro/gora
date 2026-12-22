<script setup lang="ts">
import type { CosmeticStyle, CosmeticSlot } from '@gora/shared'
import { itemName, nickAttrs, designColor, rarities, slots } from '~/cosmetics'

const { item, seed, name, count = 1 } = defineProps<{
  item: CosmeticStyle & { slot: CosmeticSlot; serial?: number | null }
  count?: number
  seed: string
  name: string
}>()
</script>

<template>
  <div class="item" :class="{ legendary: item.rarity === 'legendary', racing: item.theme === 'racing' }" :style="{ '--tier': designColor(item) }">
    <div class="example">
      <ShopScene v-if="item.slot === 'background'" class="absolute inset-0 size-full" :art="item" />
      <StyledAvatar v-else-if="item.slot === 'frame'" class="size-14" :id="seed" :frame="item" />
      <b v-else class="truncate max-w-full px-2 text-lg" v-bind="nickAttrs(item)">{{ name }}</b>
    </div>
    <div class="caption">
      <div class="details">
        <small>
          {{ slots[item.slot] }}<template v-if="item.serial && count === 1"> · №{{ item.serial }}</template>
        </small>
        <span v-if="count > 1" class="quantity">
          <span class="sr-only">Количество </span><span aria-hidden="true">×</span>{{ count }}
        </span>
      </div>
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
.item.legendary {
  border-color: #ffbb47ad;
  background: linear-gradient(125deg, #47311b, #1b1719 72%);
  box-shadow: 0 0 14px #f89f2517;
}
.item.legendary.racing {
  border-color: #47eaff99;
  background: linear-gradient(125deg, #10314a, #101823 72%);
  box-shadow: 0 0 14px #25eaff17;
}
.legendary.racing small { color: #badbea; }
.legendary .quality::before {
  width: 0.86rem;
  height: 0.68rem;
  transform: none;
  clip-path: polygon(0 12%, 30% 40%, 50% 0, 70% 40%, 100% 12%, 90% 85%, 10% 85%);
}
.legendary small { color: #e6d4be; }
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
.details {
  display: flex;
  min-height: 1.3rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.2rem;
}
.quantity {
  color: var(--tier);
  background: color-mix(in srgb, var(--tier) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--tier) 32%, transparent);
  border-radius: 0.4rem;
  padding: 0 0.38rem;
  font-size: 0.8rem;
  line-height: 1.45;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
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

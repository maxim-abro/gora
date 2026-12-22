<script setup lang="ts">
import type { CosmeticDesign } from '@gora/shared'
import { artPath, designColor, itemName, rarities, slots, themes, tint } from '@gora/web/cosmetics'
import { site } from './session'

defineProps<{ item: CosmeticDesign & { serial?: number | null }; count?: number }>()
</script>

<template>
  <div class="design">
    <div class="icon" aria-hidden="true">
      <b v-if="item.slot === 'nickname'" :style="{color: tint(item)}">Aa</b>
      <img v-else :class="item.slot" :src="site + artPath(item, item.slot === 'frame' ? 'frame' : 'scene')" alt="" />
    </div>
    <div>
      <strong>{{ itemName(item) }}<template v-if="item.serial"> №{{ item.serial }}</template></strong>
      <span v-if="count && count > 1" class="quantity">×{{ count }}</span>
      <small>{{ slots[item.slot] }} · {{ themes[item.theme].title }}</small>
      <small :style="{color: designColor(item)}">{{ rarities[item.rarity].label }}</small>
    </div>
  </div>
</template>

<style scoped>
.design { display: flex; align-items: center; gap: 12px; min-width: 0; overflow-wrap: anywhere }
.icon { display: grid; place-items: center; width: 58px; height: 58px; flex: none; background: #0a0e17; border-radius: 10px; overflow: hidden }
.icon b { font-size: 23px; letter-spacing: -.05em }
img { width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated }
.frame { width: 86%; height: 86%; object-fit: contain }
small { display: block; font-size: 12px; line-height: 1.5 }
.quantity { margin-left: 6px; background: #ffffff10; font-size: 12px; border-radius: 6px; padding: 2px 6px; white-space: nowrap }
@media (max-width: 430px) {
  .icon { width: 42px; height: 48px }
  .design { gap: 8px; font-size: 13px }
  .frame { height: auto }
}
</style>

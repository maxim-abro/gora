<script setup lang="ts">
import { collections } from '~/cosmetics'

defineProps<{ opening?: boolean; racing?: boolean }>()
</script>

<template>
  <div aria-hidden="true" class="pack" :class="{ opening, racing }">
    <div class="seal"></div>
    <div class="foil">
      <template v-if="racing">
        <ShopScene still class="track" :art="{ theme: 'racing', rarity: 'common' }" />
        <ShopScene still class="finish" :art="{ theme: 'racing', rarity: 'legendary' }" />
      </template>
      <div v-else class="worlds">
        <ShopScene v-for="theme in collections" :key="theme" still class="strip" :art="{ theme, rarity: 'legendary' }" />
      </div>
      <div class="pack-brand">
        <img src="/gora.svg" alt="" />
        <strong v-if="racing">ГРАН-ПРИ</strong>
        <svg v-else viewBox="0 0 56 24" fill="currentColor">
          <path d="M28 0 31 9 40 12 31 15 28 24 25 15 16 12 25 9Z M6 6 8 10 12 12 8 14 6 18 4 14 0 12 4 10Z M50 6 52 10 56 12 52 14 50 18 48 14 44 12 48 10Z" />
        </svg>
      </div>
    </div>
    <div class="seal"></div>
  </div>
</template>

<style scoped>
.pack {
  position: relative;
  height: 100%;
  aspect-ratio: 0.705;
  display: grid;
  grid-template-rows: 7% 86% 7%;
  grid-template-columns: minmax(0, 1fr);
  filter: drop-shadow(0 1.4rem 1rem #0008);
  --metal: linear-gradient(112deg, #5ef798, #bffedf 13%, #35a866 25%, #eefff5 47%, #6df185 58%, #145750 80%, #a1ffb6);
}
.pack.racing {
  --metal: linear-gradient(112deg, #27e5ff, #d6ffff 14%, #0879ce 30%, #fff 47%, #5cf8ff 60%, #09296c 84%, #aeffff);
  container-type: inline-size;
}
.track, .finish { position: absolute; inset: 0 0 55%; }
.finish { inset: 47% 0 0; }
.racing .pack-brand {
  inset: 32% -3% 37%;
  transform: skewY(-12deg);
  background: linear-gradient(120deg, #051226, #174882 48%, #071538 82%);
  border-color: #75edff;
}
.racing .pack-brand::after {
  content: '';
  position: absolute;
  inset: 100% 0 auto;
  height: 10cqw;
  background: repeating-conic-gradient(#fff 0 25%, #0c1625 0 50%) 0 0 / 10cqw 10cqw;
}
.racing .pack-brand strong {
  font-size: 10cqw;
  letter-spacing: 0.12em;
  line-height: 1;
  font-weight: 900;
  font-style: italic;
  color: #78f6ff;
}
.seal {
  background: repeating-linear-gradient(90deg, #03192c88 0 1px, transparent 2px 4px), var(--metal);
  box-shadow: inset 0 2px 2px #fff9, inset 0 -3px 4px #062e27a8;
  border-radius: 2px;
}
.foil {
  margin-inline: 1.5%;
  position: relative;
  overflow: hidden;
  border: 2px solid transparent;
  background: linear-gradient(#0b1521, #0b1521) padding-box, var(--metal) border-box;
}
.worlds {
  position: absolute;
  inset: -19% -2%;
  display: grid;
  grid-auto-rows: 1fr;
  transform: skewY(-21deg);
}
.strip {
  position: relative;
  border-bottom: 2px solid #afffee;
}
.strip :deep(img) { transform: skewY(21deg) scale(1.86); }
.pack-brand {
  position: absolute;
  inset: 34% -3% 29%;
  transform: skewY(-10deg);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  align-content: center;
  gap: 10%;
  background: linear-gradient(120deg, #040b1e, #12403c 48%, #09121f 82%);
  border-block: 2px solid #b8ffdc;
  box-shadow: 0 0 0 3px #09151c, 0 0 22px 4px #000b;
}
.pack-brand img { width: 76%; }
.pack-brand svg { width: 23%; color: #b4ff81; }
.foil::before, .foil::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(90deg, #030c24a1, #ffffff50 4%, transparent 9%, transparent 87%, #fff3 96%, #090818cc);
  box-shadow: inset 0 0 8px #000a;
}
.foil::after {
  box-shadow: none;
  background: linear-gradient(117deg, transparent 33%, #fff6 43%, #96d9ff30 47%, transparent 48%, #fff4 51%, transparent 59%) 100% 0 / 310% 100%;
}
@media (prefers-reduced-motion: no-preference) {
  .foil::after { animation: glint 5s ease-in-out infinite; }
  .opening .seal:first-child { animation: tear 0.52s 0.4s ease-in both; }
  .opening .foil::after { animation-duration: 1.1s; }
}
@keyframes glint {
  45%, 100% { background-position: 0 0; }
}
@keyframes tear {
  to { transform: translate(60%, -460%) rotate(54deg); opacity: 0; }
}
</style>

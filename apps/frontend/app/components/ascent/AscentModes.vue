<script setup lang="ts">
import { ArrowRight, Flame, Mountain, Pickaxe, X } from '@lucide/vue'
import ExpeditionGame from './ExpeditionGame.vue'
import AscentGame from './AscentGame.vue'

defineProps<{ mode?: string }>()
defineEmits<{ close: []; select: [mode: string] }>()
const menu = ref<HTMLDialogElement>()
const muted = ref(false)
watch(menu, el => el?.showModal(), { flush: 'post' })
</script>

<template>
  <ExpeditionGame v-if="mode === 'lava' || mode === 'hook'" :key="mode" :mode="mode"
    v-model:muted="muted" @menu="$emit('select','')" @close="$emit('close')" />
  <AscentGame v-else-if="mode === 'classic'" @close="$emit('select','')" />
  <dialog v-else ref="menu" class="routes" aria-labelledby="asc-name" @close="$emit('close')">
    <div class="top">
      <Mountain :size="24" /><h2 id="asc-name">Восхождение</h2>
      <button aria-label="Закрыть" @click="menu?.close()"><X :size="22" /></button>
    </div>
    <div class="cards">
      <button class="trail hot" @click="$emit('select','lava')">
        <span class="genre"><Flame :size="17" /> Roguelike</span>
        <span class="card-foot">
          <strong>Извержение</strong>
          <span class="desc">Уходи от лавы, разбивай стражей и выбирай усиления каждые 100 м.</span>
          <span class="go">Играть <ArrowRight :size="19" /></span>
        </span>
      </button>
      <button class="trail cold" @click="$emit('select','hook')">
        <span class="genre"><Pickaxe :size="17" /> Физика</span>
        <span class="card-foot">
          <strong>Ледоруб</strong>
          <span class="desc">Цепляйся за скалы и раскачивайся. Один срыв может стоить всей высоты.</span>
          <span class="go">Играть <ArrowRight :size="19" /></span>
        </span>
      </button>
    </div>
    <button class="classic" @click="$emit('select','classic')">Классический режим с прицелом <ArrowRight :size="16" /></button>
  </dialog>
</template>

<style scoped>
.routes{margin:auto;box-sizing:border-box;width:min(960px,96vw);max-width:100vw;max-height:96dvh;border:1px solid #ffffff26;border-radius:22px;background:#0d1220;color:white;overflow:auto;box-shadow:0 20px 80px #000b}
.routes::backdrop{background:#030611e8;backdrop-filter:blur(8px)}
.top,.top button,.classic,.genre,.go{display:flex;align-items:center;gap:10px}
.top{padding:10px 14px 10px 24px;color:var(--color-accent)}
.top h2{color:#fff;font-size:1.28rem;font-weight:780;letter-spacing:-.04em}
.top button{color:#c4ccda;margin-left:auto;padding:10px;border-radius:10px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 18px}
.trail{position:relative;display:flex;isolation:isolate;overflow:hidden;flex-direction:column;justify-content:space-between;align-items:flex-start;text-align:left;border:1px solid #ffffff33;border-radius:16px;min-height:clamp(335px,64dvh,520px);padding:clamp(18px,2.4vw,32px);background:#121934}
.hot{--hue:#ffae64;--image:url('/art/ascent-lava.webp')}
.cold{--hue:#7debff;--image:url('/art/ascent-night.webp')}
.trail::after,.trail::before{content:'';position:absolute;inset:0;z-index:-1}
.trail::before{background:var(--image) center / cover}
.trail::after{background:linear-gradient(180deg,#0002,transparent 24%,#080d1a26 39%,#080c1aeb 75%,#080d1a)}
.trail:is(:hover,:focus-visible){border-color:var(--hue)}
.trail:is(:hover,:focus-visible)::before{transform:scale(1.055)}
.genre{color:var(--hue);border:1px solid #fff3;background:#0c1226db;border-radius:9px;padding:7px 12px;font-size:.81rem;font-weight:740}
.card-foot{display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.card-foot strong{font-size:clamp(1.8rem,3.8vw,2.85rem);line-height:1.1;letter-spacing:-.055em;font-weight:820;text-shadow:0 2px 6px #0007}
.desc{line-height:1.5;font-size:.95rem;max-width:352px;min-height:4.5em;color:#e3e7f2;font-weight:500}
.go{background:var(--hue);border-radius:11px;padding:12px 21px;color:#0c1224;font-weight:760;gap:22px}
.classic{padding:16px 8px;margin:auto;font-size:.84rem;color:#b8c2d7;font-weight:600}
.top button:hover,.classic:hover{color:white;background:#ffffff0b}
@media (prefers-reduced-motion:no-preference){.trail::before{transition:transform .35s ease}}
@media(max-width:670px) and (orientation:portrait){
  .routes{height:100dvh;width:100vw;max-height:none;display:flex;flex-direction:column;border:none;border-radius:0}
  .top{padding:6px 6px 6px 16px}
  .cards{flex:1;grid-template-columns:1fr;grid-template-rows:1fr 1fr;gap:10px;padding:0 10px}
  .trail{min-height:212px;padding:16px;gap:1rem}
  .card-foot{gap:7px}
  .genre{font-size:.72rem;padding:5px 9px}
  .desc{font-size:.84rem;min-height:0}
  .go{font-size:.86rem;padding:8px 14px}
  .classic{font-size:.76rem;padding:13px 4px}
}
@media(max-height:520px) and (orientation:landscape){
  .routes{width:100%;height:100dvh;max-height:none;border:0;border-radius:0}
  .top{padding:1px 14px}.top h2{font-size:1rem}.classic{padding:8px;font-size:.78rem}
  .trail{padding:10px 14px;min-height:max(216px,calc(100dvh - 83px))}
  .genre,.go{padding:5px 10px;font-size:.74rem}.card-foot{gap:6px}.card-foot strong{font-size:1.4rem}
  .desc{min-height:3em;font-size:.76rem;line-height:1.3}
}
</style>

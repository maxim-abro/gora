<script setup lang="ts">
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronsRight, Feather, Flag, Heart, HeartPulse,
  Maximize, Minimize, Mountain, Pause, Play, RotateCcw, Shield, Sword, TentTree, Trophy, Volume2, VolumeX,
  Wind, X, Zap } from '@lucide/vue'
import { controls, zones, type Perk } from '@gora/shared/expedition.mjs'
import { useSession } from '~/account'
import { useExpedition } from './useExpedition'

defineEmits<{ close: []; classic: [] }>()
const { toastHost } = useSession()
const muted = ref(false)
const dialog = ref<HTMLDialogElement>()
const panel = ref<HTMLElement>()
const wide = ref(false)
const { field, ready, failed, started, paused, best, notice, status, run, reward,
  up, key, press, pause, resume, reset, select } = useExpedition(muted)
const perks: Record<Perk, [typeof Wind, string, string, string]> = {
  feather: [Feather, 'Перо орла', 'Ещё один прыжок в воздухе', '#9deaff'],
  sword: [Sword, 'Стальной клинок', 'Удар мечом наносит на 1 единицу урона больше', '#ffd293'],
  heart: [Heart, 'Тёплый пуховик', 'Добавляет 2 полных сердца к запасу здоровья', '#ff96ac'],
  boots: [ArrowUp, 'Горные ботинки', 'Прыжки становятся выше', '#baff65'],
  sun: [Shield, 'Солнечный щит', 'Защищает от первого урона на каждом склоне', '#ffe880'],
  dash: [Zap, 'Второе дыхание', 'Ещё один рывок в воздухе', '#e3b4ff'],
  blood: [HeartPulse, 'Оберег охотника', 'Каждый второй побеждённый враг лечит на 1 сердце', '#ff96ac'],
  wings: [Wind, 'Плащ ветра', 'Медленнее падаешь и дальше прыгаешь', '#84efdf'],
}
const pad: [string,number,typeof ArrowUp][] = [
  ['Влево',controls.left,ArrowLeft],['Вправо',controls.right,ArrowRight],['Спуск',controls.drop,ArrowDown],
  ['Рывок',controls.dash,ChevronsRight],['Удар',controls.attack,Sword],['Прыжок',controls.jump,ArrowUp],
]
const overlay = computed(() => paused.value || run.value.phase !== 'play')
const picked = computed(() => (Object.keys(perks) as Perk[]).filter(k=>run.value.perks[k]))
const summit = computed(() => run.value.phase === 'summit')
const tip = computed(()=>{
  const s=run.value
  if (notice.value) return notice.value
  if (!started.value) return s.zone ? 'Следуй к флагу' : 'Доберись до лагеря на высоте 100 м'
  if (s.floor?.kind === 'high' && s.loot.some(v=>!v.taken && v.kind==='flower' && s.x-v.x>380 && s.x-v.x<645)) return 'Вверху слева растёт целебный эдельвейс'
  if (s.floor?.kind === 'fork') return 'Сверху — узкие уступы, снизу — сундук'
  if (s.floor?.kind === 'crack') return 'Уступ осыпается!'
  if (s.floor?.kind === 'arena') return 'Страж вершины · Разрубай огненные шары'
  if (s.loot.some(v=>!v.taken && v.kind==='chest' && v.p===s.floor)) return 'Победи охранника сундука'
  if (s.floor?.kind === 'camp') return 'Иди к флагу'
  if (!s.zone && s.height<8) return 'Прыгни ещё раз в воздухе'
  return ''
})
function cancel() {
  if (paused.value) resume()
  else if (!overlay.value && ready.value) pause()
  else if (failed.value) dialog.value?.close()
}
watch(overlay, shown => {
  if (shown) nextTick(() => panel.value?.querySelector('button')?.focus({preventScroll:true}))
})
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="expedition" :class="{ wide }" @close="$emit('close')"
    @cancel.prevent="cancel" @keydown="key" aria-label="Восхождение">
    <div class="shell-game">
      <div class="scene">
        <div ref="field" class="field" :inert="overlay" tabindex="0" role="application" aria-label="Восхождение"
          aria-describedby="instruction" @pointerdown="field?.focus()" @contextmenu.prevent />
        <p id="instruction" class="sr-only">Стрелки для движения, пробел для двойного прыжка, J для удара, Shift для рывка. Стрелка вниз для спуска. Escape открывает паузу.</p>
        <div class="hud">
          <div class="vitals">
            <div class="hearts" :aria-label="'Здоровье ' + run.hp + ' из ' + run.maxHp">
              <svg v-for="i in run.maxHp" :key="i" viewBox="0 0 11 10" :class="{ lost:i>run.hp }" aria-hidden="true">
                <path fill="currentColor" d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z"/>
                <path v-if="i<=run.hp" fill="#ffc7b6" d="M1 2h1V1h2v1H2v2H1z"/>
              </svg>
              <Shield v-if="run.shield" class="shield" />
            </div>
            <div class="resources">
              <span class="gem" aria-hidden="true"/><span>Припасы</span><strong>{{ run.gems }}</strong>
            </div>
          </div>
          <div class="stage" :class="{ hiddenInCamp:overlay }">
            <span class="location"><Mountain :size="19" />{{ zones[run.zone] }}</span>
            <div class="altitude"><b>{{ run.height }} м</b><div class="meter"><i :style="{width:(run.height-run.zone*100)+'%'}"/></div>
              <Flag :size="13" />{{ (run.zone+1)*100 }} м
            </div>
          </div>
          <div class="tools">
            <button :aria-label="muted ? 'Включить звук' : 'Выключить звук'" @click="muted=!muted; field?.focus()"><VolumeX v-if="muted" /><Volume2 v-else /></button>
            <button class="expand" :aria-label="wide ? 'Свернуть' : 'На весь экран'" @click="wide=!wide; field?.focus()"><Minimize v-if="wide" /><Maximize v-else /></button>
            <button :disabled="!ready || run.phase!=='play'" :aria-label="paused ? 'Вернуться в игру' : 'Пауза и правила'" @click="paused ? resume() : pause()">
              <Play v-if="paused" /><Pause v-else /></button>
            <button aria-label="Закрыть" @click="dialog?.close()"><X /></button>
          </div>
        </div>
        <p v-if="!ready" class="loading" role="status">{{ failed ? 'Не удалось загрузить игру. Обнови страницу.' : 'Прокладываем маршрут…' }}</p>
        <div v-if="ready && !overlay && tip" class="tip" role="status">{{ tip }}</div>
        <div v-if="!overlay && ready" class="pad" @contextmenu.prevent>
          <button v-for="[label,code,icon] in pad" :key="label" :aria-label="label"
            @pointerdown.prevent="press($event,code)" @pointerup="up" @pointercancel="up" @lostpointercapture="up">
            <component :is="icon" />
          </button>
        </div>
        <div v-if="overlay" ref="panel" class="overlay">
          <section v-if="run.phase==='camp'" class="draft">
            <div class="eyebrow"><TentTree />{{ run.height }} м · Впереди {{ zones[run.zone+1] }}</div>
            <h2>Выбери перк</h2>
            <p>{{ run.paid ? 'Дополнительный перк куплен. Выбери бесплатный.' : 'Один бесплатно. Можно купить ещё один за 8 припасов.' }}</p>
            <div class="stats">
              <span><Heart :size="17" fill="#ff5363" color="#ff5363" />{{ run.hp }} / {{ run.maxHp }}</span>
              <span><i class="gem"/>{{ run.gems }}</span>
              <button :disabled="run.gems<3 || run.hp===run.maxHp" @click="select('meal')">Похлёбка +2 ♥ за 3 <i class="gem"/></button>
            </div>
            <div class="offers">
              <div v-for="(id, i) of run.offer" :key="id" class="choice" :style="{ '--card': perks[id][3] }">
                <button class="card" @click="select(id)">
                  <component :is="perks[id][0]" :size="34" />
                  <strong>{{ perks[id][1] }}<span v-if="run.perks[id]"> II</span></strong>
                  <span>{{ perks[id][2] }}</span>
                  <b><kbd>{{ i+1 }}</kbd> Взять и идти</b>
                </button>
                <button v-if="!run.paid && run.offer.length>1" class="buy" :disabled="run.gems<8" @click="select(id,true)">Купить за 8 <i class="gem"/></button>
              </div>
            </div>
            <p v-if="status">{{ status }}</p>
            <GameReward v-if="!run.zone || reward?.state==='failed'" :reward="reward" />
          </section>
          <section v-else class="summary">
            <div class="eyebrow"><Mountain />Восхождение · {{ run.height }} м</div>
            <h2>{{ paused ? 'Привал' : summit ? 'Вершина покорена!' : 'Поход окончен' }}</h2>
            <div class="route">
              <span v-for="(zone,i) in zones" :key="zone" :class="{ reached:(i+1)*100<=run.height }" :title="zone">
                <component :is="i<4?TentTree:Flag" :size="19"/>{{ (i+1)*100 }} м
              </span>
            </div>
            <p v-if="paused">Прыгай на врагов, бей мечом или прорывайся рывком. Ударом можно отбить огонь магов. Победи охранника, чтобы открыть сундук. На каждом склоне спрятан эдельвейс. Он лечит и даёт щит.</p>
            <p v-else>{{ summit ? 'Все пять склонов пройдены, страж вершины повержен.' : 'Сердца закончились. В следующий раз начнёшь у подножия с новым маршрутом и без перков.' }}</p>
            <div class="stats"><span><Sword :size="17"/>Враги · {{ run.defeated }}</span><span>Тайники · {{ run.chests }}</span><span>Цветы · {{ run.flowers }}/5</span><span><Trophy :size="17"/>{{ best }} м</span></div>
            <div v-if="picked.length" class="picked">
              <span v-for="id in picked" :key="id" :style="{color:perks[id][3]}">{{ perks[id][1] }}{{ run.perks[id]>1?' II':'' }}</span>
            </div>
            <div class="actions">
              <button v-if="paused" class="primary" @click="resume"><Play /> Продолжить</button>
              <button :class="{ primary: !paused }" @click="reset"><RotateCcw /> Новый поход</button>
            </div>
            <p v-if="status">{{ status }}</p>
            <p v-else-if="!reward" class="xp">Первый лагерь за день даёт 25 XP. «Первый привал» — ещё 20 XP один раз, «Снова в горы» — 30 XP за три разных дня. Войди до старта.</p>
            <GameReward :reward="reward" />
            <button v-if="paused" class="classic" @click="$emit('classic')">Классический режим с прицелом <ArrowRight :size="15" /></button>
          </section>
        </div>
      </div>
      <footer>
        <span><kbd>A</kbd><kbd>D</kbd> Бег</span>
        <span><kbd>Пробел</kbd> Прыжок ×{{ 2+run.perks.feather }}</span>
        <span><kbd>J</kbd> Удар</span>
        <span><kbd>Shift</kbd> Рывок</span>
        <span><kbd>S</kbd> Спуск</span>
        <span><kbd>Esc</kbd> Пауза</span>
      </footer>
    </div>
    <div ref="toastHost" class="contents"></div>
  </dialog>
</template>

<style scoped>
.expedition{margin:auto;padding:0;width:min(96vw,1220px,168dvh);height:min(94dvh,808px);max-width:100vw;max-height:100dvh;border:1px solid #ffffff36;border-radius:20px;background:#101523;color:#fff;overflow:hidden;box-shadow:0 25px 90px #000b;font-variant-numeric:tabular-nums}
.expedition::backdrop{background:#030611e6;backdrop-filter:blur(8px)}
.expedition.wide{width:100vw;height:100dvh;border:0;border-radius:0}
.shell-game{height:100%;display:flex;flex-direction:column}
.scene{position:relative;min-height:0;flex:1;isolation:isolate;user-select:none;touch-action:none}
.field,.hud,.overlay{position:absolute;inset:0}
.field{overflow:hidden;outline:none}
.field :deep(canvas){display:block;width:100%;height:100%;image-rendering:pixelated}
.hud{display:grid;grid-template-columns:1fr auto 1fr;align-items:start;gap:8px;bottom:auto;padding:19px 22px 65px;background:linear-gradient(180deg,#040b20dc,transparent);pointer-events:none;text-shadow:0 1px 5px #061026}
.hearts,.tools,.tools button,.resources,.altitude,.location,footer,footer span,.eyebrow,.stats,.stats span,.stats button,.actions,.actions button,.buy,.card b,.picked,.classic,.route,.route span{display:flex;align-items:center;justify-content:center}
.hearts,.resources{justify-content:flex-start;gap:4px}
.hearts{min-height:22px}
.hearts svg{width:clamp(15px,1.9vw,22px);color:#ff4656;filter:drop-shadow(0 2px 0 #661937) drop-shadow(0 0 2px #160824)}
.hearts svg.lost{color:#39435b;filter:drop-shadow(0 1px 1px #050818)}
.hearts .shield{color:#83f8ff;filter:none}
.resources{margin-top:5px;font-size:13px;font-weight:580;gap:6px}
.resources strong{font-size:16px}
.gem{display:inline-block;width:14px;height:16px;flex-shrink:0;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(130deg,#fff 27%,#67faff 28% 50%,#05bbf6 51% 65%,#296ded 66%)}
.tools{pointer-events:auto;justify-self:end;gap:4px}
.tools button,.pad button{width:40px;height:40px;color:white;background:#09142d96;border:1px solid #ffffff36;border-radius:11px}
.tools svg{width:19px}
button:disabled{opacity:.5;cursor:default}
button:not(:disabled):hover{background-color:#ffffff21}
button:focus-visible{outline:2px solid #ccff84;outline-offset:1px}
.location{gap:7px;letter-spacing:-.03em;font-weight:780;font-size:clamp(16px,1.9vw,22px)}
.location svg{color:#c1ff7f}
.altitude{gap:6px;font-size:12px;font-weight:660;margin-top:3px}
.meter{width:clamp(60px,10vw,128px);background:#09132799;height:6px;border-radius:6px;overflow:hidden;border:1px solid #ffffff2b}
.meter i{display:block;height:100%;background:#beff7b}
.tip,.loading{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);max-width:94%;width:max-content;background:#070e22d9;border:1px solid #ffffff26;padding:9px 16px;font-weight:640;font-size:14px;line-height:1.35;border-radius:12px;pointer-events:none;text-align:center}
.loading{bottom:45%}
.pad{display:none}
footer{padding:14px;gap:clamp(14px,2.7vw,46px);font-size:13px;color:#e3eaf7;font-weight:580;flex-wrap:wrap}
footer span{gap:5px}
kbd{padding:3px 7px;line-height:1.3;border-radius:5px;background:#ffffff0b;border:1px solid #ffffff33;border-bottom-width:2px;font:inherit;font-size:.92em;color:#fff}
.overlay{top:73px;padding:12px 16px 26px;background:linear-gradient(0deg,#07091baf 75%,transparent);display:flex;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
.overlay section{width:min(100%,760px);margin:auto;text-align:center;border-radius:20px;background:#0d1426f7;box-shadow:0 16px 70px #08051db0;border:1px solid #ffffff2b;padding:clamp(16px,3vw,30px)}
.overlay .summary{max-width:510px}
.eyebrow{font-weight:680;gap:8px;font-size:14px;color:#c0ff83}
.overlay h2{font-size:clamp(25px,3vw,36px);line-height:1.15;letter-spacing:-.04em;font-weight:790;margin:10px 0}
.overlay p{font-size:14px;color:#c3cee2;line-height:1.48}
.stats,.actions,.picked{gap:10px 20px;flex-wrap:wrap;font-size:14px;font-weight:650;margin:15px 0}
.stats span,.stats button,.buy,.actions button,.card b,.classic{gap:6px}
.stats button,.actions button,.picked span,.classic{padding:9px 12px;border-radius:10px;background:#ffffff0c}
.offers{display:flex;gap:12px;justify-content:center}
.choice{background:linear-gradient(155deg,color-mix(in srgb,var(--card) 10%,#121a31),#0f182d);border-radius:14px;border:1px solid color-mix(in srgb,var(--card) 36%,transparent);flex:1;max-width:260px;display:flex;flex-direction:column}
.card{flex:1;display:flex;flex-direction:column;align-items:center;border-radius:13px;gap:9px;padding:20px 11px;font-size:14px;line-height:1.35;color:#ced5ea}
.card svg,.card strong,.card b{color:var(--card)}
.card strong{font-size:17px}
.card b{margin-top:auto;padding-top:6px;font-size:13px}
.buy{padding:12px 4px;font-size:12px;border-top:1px solid #ffffff24;border-radius:0 0 13px 13px}
.picked span{font-size:12px;padding:4px 8px}
.actions{gap:9px}
.actions button{padding:13px 17px}
.actions svg{width:17px;height:17px}
.actions .primary{background:#aefa67;color:#081222}
.actions .primary:hover{background:#c9ff98}
.overlay .xp{font-size:12px}
.classic{margin:12px auto 0;background:none;color:#c1cde0;font-size:13px}
.overlay :deep(.game-reward){justify-content:center;margin-top:12px}
.route{margin:18px 0;gap:5px}
.route span{flex:1;flex-direction:column;gap:6px;color:#aab8d5;font-size:12px;padding:7px 0;background:#ffffff09;border-radius:8px}
.route .reached{color:#bbf986;background:#a6f55114}
@media (pointer:coarse),(max-width:760px),(max-height:480px){
  .expedition{width:100vw;height:100dvh;border:none;border-radius:0}
  footer{display:none!important}
  .pad{display:flex;position:absolute;align-items:center;gap:6px;bottom:max(15px,env(safe-area-inset-bottom));inset-inline:12px;pointer-events:none}
  .pad button{width:clamp(39px,13vw,66px);height:clamp(49px,15vw,64px);background:#080d26af;pointer-events:auto;touch-action:none;display:grid;place-items:center;border-radius:16px;-webkit-touch-callout:none}
  .pad button:nth-child(4){margin-left:auto}
  .pad button:last-child{background:#b3ff6ee6;color:#102031}
  .pad button:active{background:#38cbff;color:#091327}
  .tip{bottom:calc(87px + env(safe-area-inset-bottom));font-size:12px}
  .hud{padding:11px 12px 50px}
  .tools .expand{display:none!important}
  .tools button{width:36px;height:36px}
  .scene:has(.overlay){touch-action:pan-y}
}
@media(max-width:680px){
  .hud{grid-template-columns:1fr auto}
  .hearts{gap:3px}
  .resources{margin-top:1px;font-size:11px}
  .hiddenInCamp{visibility:hidden}
  .stage{margin-top:4px;grid-column:1/-1;grid-row:2}
  .altitude{font-size:11px}
  .overlay{top:60px;background:#051127a6;padding:6px}
  .overlay section{padding:15px 10px}
  .eyebrow,.stats,.actions,.overlay p{font-size:13px}
  .stats,.actions{gap:8px;margin:9px 0}
  .offers{flex-direction:column;gap:7px}
  .choice{max-width:none;flex:auto}
  .card{padding:11px;text-align:left;gap:3px 12px;display:grid;grid-template-columns:32px 1fr auto;font-size:12px}
  .card svg{grid-row:1/3}
  .card strong{font-size:15px}
  .card span{grid-row:2;grid-column:2/-1}
  .card b{font-size:11px;grid-row:1;grid-column:3;margin:0;padding:0}
  .card kbd{display:none}
  .buy{padding:9px}
  .tip{max-width:94vw}
}
@media(max-height:500px){
  .overlay{top:48px;padding-block:0 12px}
  .hud{padding:5px 12px 36px}
  .pad button{height:48px;width:55px}
  .tip{bottom:12px;max-width:42%;padding:6px 9px}
  .stage{margin:0}.location{font-size:15px}.altitude{margin:0}
  .overlay section{padding:12px}
  .overlay h2{font-size:21px;margin:2px}
  .stats,.actions,.route{margin:7px 0}
  .card{padding:9px;gap:4px}.card svg{height:22px}
}
</style>

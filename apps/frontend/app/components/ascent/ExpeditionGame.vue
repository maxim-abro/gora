<script setup lang="ts">
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronsRight, Feather, Flag, Heart, HeartPulse,
  Maximize, Minimize, Mountain, Pause, Play, RotateCcw, Shield, Sword, TentTree, Trophy, Volume2, VolumeX,
  Coins, MoveHorizontal, X, Zap } from '@lucide/vue'
import { controls, zones, keepers, prices, price, type Perk } from '@gora/shared/expedition.mjs'
import { useSession } from '~/account'
import { useExpedition } from './useExpedition'

defineEmits<{ close: []; classic: [] }>()
const { toastHost } = useSession()
const muted = ref(false)
const dialog = ref<HTMLDialogElement>()
const panel = ref<HTMLElement>()
const wide = ref(false)
const { field, ready, failed, started, paused, best, notice, status, run, reward,
  up, key, press, pause, resume, reset, select, checkpoint, pending, issue, storageWarning, climb,
  retry, reload, canRetry } = useExpedition(muted)
const save = computed(()=>checkpoint.value.state)
const perks: Record<Perk, [typeof Sword, string, string, string]> = {
  heart: [Heart, 'Выносливость', '+1 сердце', '#ff96ac'],
  sword: [Sword, 'Закалка стали', '+1 к урону меча', '#ffd293'],
  purse: [Coins, 'Старатель', '+35% к добыче с округлением вниз', '#ffcf52'],
  reach: [MoveHorizontal, 'Длинный клинок', '+13 к дальности удара', '#92ceff'],
  boots: [ArrowUp, 'Горные ботинки', 'Прыжок выше на ~15%', '#baff65'],
  sun: [Shield, 'Солнечный щит', '+1 защита на каждом склоне', '#ffe880'],
  dash: [Zap, 'Второе дыхание', 'Ещё один рывок в воздухе', '#e3b4ff'],
  blood: [HeartPulse, 'Оберег охотника', '+1 ♥ за 5 врагов, на II ур. за 2', '#ff96ac'],
  feather: [Feather, 'Перо орла', 'Третий прыжок в воздухе', '#9deaff'],
}
const skills = Object.keys(perks) as Perk[]
const shop = computed(()=>skills.map(id=>({id,cost:price(save.value,id),rank:save.value.perks[id]})))
const pad: [string,number,typeof ArrowUp][] = [
  ['Влево',controls.left,ArrowLeft],['Вправо',controls.right,ArrowRight],['Спуск',controls.drop,ArrowDown],
  ['Рывок',controls.dash,ChevronsRight],['Удар',controls.attack,Sword],['Прыжок',controls.jump,ArrowUp],
]
const overlay = computed(() => !!issue.value || paused.value || run.value.phase !== 'play')
const picked = computed(() => (Object.keys(perks) as Perk[]).filter(k=>run.value.perks[k]))
const summit = computed(() => run.value.phase === 'summit')
const lessons: Record<string, string> = {
  'Срыв в пропасть': 'Оставь второй прыжок на момент, когда начнёшь падать.',
  'Шипы': 'Перепрыгни шипы или пройди их рывком.',
  'Струя лавы': 'Жёлтый восклицательный знак предупреждает о выбросе. Пережди его на краю.',
  'Попадание снаряда': 'Ударь мечом перед попаданием, чтобы разбить снаряд.',
  'Крылан': 'Дождись пикирования и отойди с точки, где стоял.',
  'Прыгун': 'Бей сразу после его приземления.',
  'Страж': 'Зайди сверху и прыгни стражу на голову.',
  'Кабан': 'Когда загорится огонёк, готовься перепрыгнуть кабана.',
  'Маг': 'Сблизься рывком сразу после выстрела.',
  'Самострел': 'Отбей выстрел и атакуй во время перезарядки.',
  [keepers[0]]: 'Перепрыгни разгон и бей кабана, когда он развернётся у края.',
  [keepers[1]]: 'Уходи от двойного залпа на верхний уступ.',
  [keepers[2]]: 'Во время разгона исполин стреляет. Пройди сквозь него рывком.',
  [keepers[3]]: 'Перепрыгивай веер огня с боковых уступов.',
  [keepers[4]]: 'Прибереги рывок на случай, когда страж совместит залп и разгон.',
}
const tip = computed(()=>{
  const s=run.value
  if (status.value) return status.value
  if (notice.value) return notice.value
  if (!started.value) return s.zone ? 'Победи стража и доберись до флага' : 'Собирай золото для прокачки после гибели'
  if (s.floor?.kind === 'ice') return 'Скользко! Тормози заранее'
  if (s.floor?.kind === 'lift') return 'Подвижный уступ'
  if (s.floor?.kind === 'ridge' && s.loot.some(v=>!v.taken && v.kind==='flower' && v.p.room===s.floor?.room)) return 'Вверху слева растёт целебный эдельвейс'
  if (s.floor?.kind === 'fork') return 'Сверху — узкие уступы, снизу — сундук'
  if (s.floor?.kind === 'crack') return 'Уступ осыпается!'
  if (s.floor?.kind === 'arena') return s.mobs.at(-1)?.hp ? keepers[s.zone]+' · Уклоняйся рывком' : 'Путь к флагу открыт'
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
  if (shown) nextTick(() => panel.value?.focus({preventScroll:true}))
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
              <Shield v-if="run.shield" class="shield" /><small v-if="run.shield>1">{{ run.shield }}</small>
            </div>
            <div v-if="run.phase==='play' || run.phase==='camp'" class="resources">
              <span class="gem" aria-hidden="true"/><span>Золото</span><strong>{{ run.gold }}</strong>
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
        <div v-if="overlay" ref="panel" class="overlay" tabindex="-1">
          <section v-if="issue" class="summary">
            <h2>Сохранение похода</h2>
            <p role="alert">{{ issue }}</p>
            <div class="actions">
              <button v-if="canRetry()" class="primary" @click="retry">Повторить</button>
              <button @click="reload">Загрузить сохранение</button>
            </div>
          </section>
          <section v-else-if="run.phase==='camp'" class="summary">
            <div class="eyebrow"><TentTree />Лагерь на высоте {{ run.height }} м</div>
            <h2>{{ zones[run.zone+1] }}</h2>
            <p>Передышка восстановила до двух сердец. Золото можно потратить в базовом лагере после гибели или победы.</p>
            <div class="stats">
              <span><Heart :size="17" fill="#ff5363" color="#ff5363" />{{ run.hp }} / {{ run.maxHp }}</span>
              <span><i class="gem"/>{{ run.gold }}</span>
            </div>
            <GameReward :reward="reward" />
            <div class="actions"><button class="primary" :disabled="pending" @click="climb">{{ pending?'Сохраняю…':'Продолжить подъём' }} <ArrowRight/></button></div>
          </section>
          <section v-else-if="paused" class="summary">
            <div class="eyebrow"><Mountain />Восхождение · {{ run.height }} м</div>
            <h2>Привал</h2>
            <div class="route">
              <span v-for="(zone,i) in zones" :key="zone" :class="{reached:(i+1)*100<=run.height}" :title="zone">
                <component :is="i<4?TentTree:Flag" :size="19"/>{{ (i+1)*100 }} м
              </span>
            </div>
            <p>Прыгай на врагов, бей мечом и отбивай снаряды. Рывок спасает от шипов. Следи за вспышками на уступах и отыщи целебный эдельвейс.</p>
            <div class="stats"><span><Sword :size="17"/>Враги · {{ run.defeated }}</span><span>Тайники · {{ run.chests }}</span><span><Trophy :size="17"/>{{ best }} м</span></div>
            <div v-if="picked.length" class="picked">
              <span v-for="id in picked" :key="id" :style="{color:perks[id][3]}">{{ perks[id][1] }} · {{ run.perks[id] }}</span>
            </div>
            <div class="actions">
              <button class="primary" @click="resume"><Play /> Продолжить</button>
              <button :disabled="pending" @click="reset"><RotateCcw /> Новый поход</button>
            </div>
            <p v-if="status" role="alert">{{ status }}</p>
            <button v-if="status" class="classic" @click="reload">Загрузить сохранение</button>
            <p class="xp">При перезапуске золото текущего похода пропадёт. Улучшения и запас в лагере останутся.</p>
            <p class="xp">Первый лагерь за день даёт 25 XP, впервые ещё 20 XP. Три разных дня дают 30 XP, первая прокачка — 15 XP. Войди до старта.</p>
            <button v-if="paused" class="classic" @click="$emit('classic')">Классический режим с прицелом <ArrowRight :size="15" /></button>
          </section>
          <section v-else class="workshop">
            <div class="eyebrow"><TentTree />Базовый лагерь · {{ run.height }} м</div>
            <h2>{{ summit ? 'Вершина покорена!' : 'Поход окончен' }}</h2>
            <p v-if="!summit">{{ run.reason }}. {{ lessons[run.reason] || 'Улучшения останутся навсегда.' }}</p>
            <p v-else>Пять склонов пройдены. Впереди новый маршрут с твоими улучшениями.</p>
            <div class="ledger">
              <span>За поход <b>+{{ run.gold }}</b></span>
              <span><i class="gem"/> В лагере <b>{{ save.bank }}</b></span>
              <span><Trophy :size="15"/> {{ best }} м</span>
            </div>
            <div class="skills">
              <button v-for="{id,cost,rank} in shop" :key="id" :style="{ '--card': perks[id][3] }" :disabled="pending || cost===null || save.bank<cost"
                @click="select(id)" :class="{maxed:cost===null}">
                <component :is="perks[id][0]" :size="21"/>
                <strong>{{ perks[id][1] }}</strong>
                <span>{{ perks[id][2] }}</span>
                <small>{{ rank }} / {{ prices[id].length }}</small>
                <b v-if="cost!==null"><i class="gem"/>{{ cost }}</b><b v-else>Макс.</b>
              </button>
            </div>
            <p v-if="storageWarning" role="alert">Браузер блокирует сохранение. Прогресс доступен только в этой вкладке.</p>
            <GameReward :reward="reward" />
            <div class="actions">
              <button class="primary" :disabled="pending" @click="reset"><RotateCcw /> {{ pending?'Сохраняю…':'Новый поход' }}</button>
              <span>{{ 3+save.perks.heart }} ♥ · Урон {{ 1+save.perks.sword }} · Смертей {{ save.deaths }}</span>
            </div>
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
.hearts,.tools,.tools button,.resources,.altitude,.location,footer,footer span,.eyebrow,.stats,.stats span,.actions,.actions button,.picked,.classic,.route,.route span{display:flex;align-items:center;justify-content:center}
.hearts,.resources{justify-content:flex-start;gap:4px}
.hearts{min-height:22px}
.hearts svg{width:clamp(15px,1.9vw,22px);color:#ff4656;filter:drop-shadow(0 2px 0 #661937) drop-shadow(0 0 2px #160824)}
.hearts svg.lost{color:#39435b;filter:drop-shadow(0 1px 1px #050818)}
.hearts .shield{color:#83f8ff;filter:none}
.resources{margin-top:5px;font-size:13px;font-weight:580;gap:6px}
.resources strong{font-size:16px}
.gem{display:inline-block;width:14px;height:16px;flex-shrink:0;border-radius:50%;border:2px solid #ffc03c;background:linear-gradient(130deg,#fff3ad 27%,#ffdb59 28% 50%,#ffa42f 51% 65%,#cc6a26 66%);box-shadow:0 1px 0 #af571b}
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
.overlay{outline:none}
.overlay .workshop{width:min(100%,850px);padding:20px}
.workshop .actions{margin-bottom:0;font-size:13px;color:#c3cee2}
.workshop h2{margin:5px 0;font-size:26px}
.ledger,.ledger span,.skills b{display:flex;align-items:center;justify-content:center;gap:6px}
.ledger{font-size:14px;gap:22px;margin:12px auto;font-weight:650}
.ledger b,.skills b{color:#ffdc76}
.skills{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.skills button{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:4px 8px;padding:12px;text-align:left;background:linear-gradient(140deg,color-mix(in srgb,var(--card) 10%,#101930),#111c31);border:1px solid color-mix(in srgb,var(--card) 45%,transparent);border-radius:11px;line-height:1.28}
.skills button:disabled{opacity:.72;border-color:#ffffff12;background:#ffffff06}
.skills button.maxed{opacity:1}.skills .maxed b{color:#baff78}
.skills button:enabled:hover{border-color:var(--card);box-shadow:inset 0 0 0 1px var(--card)}
.skills strong,.skills svg{color:var(--card)}
.skills strong{font-size:14px}
.skills span{font-size:12px;color:#d4def2;grid-area:2/1/3/3}
.skills small{font-size:11px;color:#d3d9ea;text-align:right;grid-area:1/3}
.skills b{font-size:13px;grid-area:2/3;justify-content:flex-end}
.skills .gem{width:11px;height:12px}
.summary .xp{margin-top:8px}
@media(max-width:850px){.skills{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){
  .skills{grid-template-columns:1fr;gap:5px}
  .skills button{padding:7px 10px;gap:2px 6px}
  .skills span{grid-area:2/2}
  .overlay .workshop{padding:10px 8px}
  .ledger{font-size:12px;gap:10px;flex-wrap:wrap}
  .workshop .actions{position:sticky;bottom:-6px;background:#0d1426;box-shadow:0 -6px 12px #0d1426;border-radius:10px;padding-block:6px;gap:5px}
  .workshop .actions span{font-size:11px}
}
.eyebrow{font-weight:680;gap:8px;font-size:14px;color:#c0ff83}
.overlay h2{font-size:clamp(25px,3vw,36px);line-height:1.15;letter-spacing:-.04em;font-weight:790;margin:10px 0}
.overlay p{font-size:14px;color:#c3cee2;line-height:1.48}
.stats,.actions,.picked{gap:10px 20px;flex-wrap:wrap;font-size:14px;font-weight:650;margin:15px 0}
.stats span,.actions button,.classic{gap:6px}
.actions button,.picked span,.classic{padding:9px 12px;border-radius:10px;background:#ffffff0c}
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
  .hearts{gap:3px;flex-wrap:wrap}
  .hearts svg{width:clamp(12px,3.8vw,15px)}
  .resources{margin-top:1px;font-size:11px}
  .hiddenInCamp{visibility:hidden}
  .stage{margin-top:4px;grid-column:1/-1;grid-row:2}
  .altitude{font-size:11px}
  .overlay{top:60px;background:#051127a6;padding:6px}
  .overlay section{padding:15px 10px}
  .eyebrow,.stats,.actions,.overlay p{font-size:13px}
  .stats,.actions{gap:8px;margin:9px 0}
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
}
</style>

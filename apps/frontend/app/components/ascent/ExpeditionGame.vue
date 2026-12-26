<script setup lang="ts">
import { ArrowLeft, ArrowRight, ArrowUp, ChevronsUp, ChevronsRight, Feather, Flame, Heart,
  Maximize, Minimize, Mountain, Pause, Pickaxe, Play, RotateCcw, Shield, ShieldPlus,
  Snowflake, Timer, Trophy, Volume2, VolumeX, X, Zap } from '@lucide/vue'
import type { Supply, Trail } from '@gora/shared/expedition.mjs'
import { useExpedition } from './useExpedition'

const { mode } = defineProps<{ mode: Trail }>()
defineEmits<{ close: []; menu: [] }>()
const muted = defineModel<boolean>('muted', { required: true })
const dialog = ref<HTMLDialogElement>()
const panel = ref<HTMLElement>()
const wide = ref(false)
const hot = mode === 'lava'
const { field, ready, failed, started, paused, best, landed, notice, status, run, reward,
  down, move, up, key, press, pause, resume, reset, select, leave } = useExpedition(mode, muted)
const supplies: Record<Supply, [typeof Flame, string, string, string]> = {
  feather: [Feather, 'Перо', 'Ещё один прыжок в воздухе', '#73eaff'],
  spring: [ChevronsUp, 'Пружина', 'Высота прыжка растёт примерно на 14%', '#baff65'],
  dash: [Zap, 'Разряд', 'Ещё один рывок до приземления', '#ffec68'],
  frost: [Snowflake, 'Иней', 'Лава поднимается на 16% медленнее', '#74caff'],
  phoenix: [Flame, 'Феникс', 'Один раз спасаешься из лавы', '#ff9454'],
  armor: [ShieldPlus, 'Доспехи', 'Два щита сейчас и ещё один каждые 100 м', '#a8a0ff'],
  freeze: [Timer, 'Вечная зима', 'Лава замирает на 8 секунд', '#7feaff'],
  boost: [ChevronsUp, 'Гейзер', 'Мгновенный взлёт на три платформы', '#ffba6b'],
  guard: [Shield, 'Барьер', 'Блокирует три удара стражей', '#71ffc7'],
}
const overlay = computed(() => paused.value || run.value.dead || run.value.offer.length > 0)
const next = computed(() => (Math.floor(run.value.high / 5)+1) * 100)
function cancel() {
  if (paused.value) resume()
  else if (!overlay.value && ready.value) pause()
  else if (failed.value) dialog.value?.close()
}
watch(overlay, shown => {
  if (shown) nextTick(() => panel.value?.querySelector('button')?.focus())
})
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="expedition" :class="{ wide, hot }" @close="$emit('close')"
    @cancel.prevent="cancel" @keydown="key" aria-labelledby="mode-title">
    <div class="shell-game">
      <header>
        <button class="back" aria-label="Выбрать режим" @click="$emit('menu')"><ArrowLeft /><span>Режимы</span></button>
        <h2 id="mode-title"><component :is="hot ? Flame : Pickaxe" />{{ hot ? 'Извержение' : 'Ледоруб' }}</h2>
        <div class="tools">
          <button :aria-label="muted ? 'Включить звук' : 'Выключить звук'" @click="muted=!muted; field?.focus()"><VolumeX v-if="muted" /><Volume2 v-else /></button>
          <button class="expand" :aria-label="wide ? 'Свернуть' : 'На весь экран'" @click="wide=!wide; field?.focus()"><Minimize v-if="wide" /><Maximize v-else /></button>
          <button :disabled="!ready || run.dead || !!run.offer.length" :aria-label="paused ? 'Продолжить игру' : 'Пауза и правила'" @click="paused ? resume() : pause()">
            <Play v-if="paused" /><Pause v-else /></button>
          <button aria-label="Закрыть" @click="dialog?.close()"><X /></button>
        </div>
      </header>
      <div class="scene">
        <div ref="field" class="field" :inert="overlay" tabindex="0" role="application" aria-labelledby="mode-title"
          aria-describedby="instruction" @pointerdown="down" @pointermove="move" @pointerup="up"
          @pointercancel="up" @lostpointercapture="up" @pointerleave="leave" @contextmenu.prevent />
        <p id="instruction" class="sr-only">{{ hot ? 'Стрелки для движения, пробел для прыжка, Shift для рывка.' : 'Удерживай пробел для зацепа за следующий уступ. Стрелками двигай тело. Отпусти пробел, чтобы отпустить ледоруб.' }} Escape открывает паузу.</p>
        <div v-if="!ready" class="overlay">
          <div v-if="failed" role="alert">Не удалось загрузить игру. Обнови страницу.</div>
          <p v-else role="status">Готовим маршрут…</p>
        </div>
        <template v-else>
          <div class="hud">
            <div class="pill height" aria-live="polite"><Mountain />{{ landed }} м</div>
            <div v-if="hot" class="resources">
              <span v-if="started" class="pill" aria-label="Расстояние до лавы"><Flame />{{ Math.max(0, Math.round((run.y - run.lava)/4)) }} м</span>
              <span v-if="run.charge" class="pill"><Zap />{{ run.charge }}</span>
              <span v-if="run.shields" class="pill"><Shield />{{ run.shields }}</span>
              <span v-if="run.ice" class="pill"><Snowflake />{{ Math.ceil(run.ice/60) }}с</span>
              <span v-if="run.revives" class="pill"><Heart /></span>
            </div>
            <div class="pill best"><Trophy /><span>Рекорд</span>{{ best }} м</div>
          </div>
          <div v-if="!overlay" class="tip" :class="{ floor: hot }">
            <p v-if="notice" role="status">{{ notice }}</p>
            <p v-else-if="hot && !started"><span class="desktop">A / D — бег · Пробел — прыжок ×2 · Shift — рывок</span><span class="touch">Прыгай дважды и обгоняй лаву</span></p>
            <p v-else-if="!hot && !run.high">{{ run.anchor ? (run.y > 84 ? 'Отпусти ледоруб, чтобы приземлиться' : 'Веди вниз и влево, затем отпусти') : 'Зажми кольцо на уступе и тяни вниз и влево' }}</p>
            <p v-else-if="hot && run.high % 15 >= 13">Страж · Бей рывком или прыгай на голову</p>
            <p v-else-if="hot && run.high < 5">Первое усиление на 100 м</p>
            <p v-else-if="hot" class="to-go">Следующее усиление · {{ next }} м</p>
            <p v-else-if="run.high < 3">Тяни в сторону, противоположную движению</p>
          </div>
          <div v-if="hot && !overlay" class="pad" @contextmenu.prevent>
            <button v-for="(label,i) in ['Влево','Вправо','Рывок','Прыжок']" :key="label" :aria-label="label"
              @pointerdown.prevent="press($event, [1,2,8,4][i])" @lostpointercapture="up" @pointercancel="up" @pointerup="up">
              <component :is="[ArrowLeft, ArrowRight, ChevronsRight, ArrowUp][i]" />
            </button>
          </div>
          <div v-if="overlay" ref="panel" class="overlay">
            <section v-if="run.offer.length" class="draft">
              <small>{{ run.draft * 100 }} м · Лава на паузе</small>
              <h3>Выбери усиление</h3>
              <div class="offers">
                <button v-for="(id, i) of run.offer" :key="id" :style="{ '--card': supplies[id][3] }" @click="select(i)">
                  <component :is="supplies[id][0]" :size="36" />
                  <strong>{{ supplies[id][1] }}</strong><span>{{ supplies[id][2] }}</span><kbd>{{ i+1 }}</kbd>
                </button>
              </div>
              <GameReward v-if="run.draft === 1 || reward?.state === 'failed'" :reward="reward" />
            </section>
            <section v-else class="pause">
              <small>{{ hot ? 'Извержение' : 'Ледоруб' }} · Максимум за попытку {{ run.high * 20 }} м</small>
              <h3>{{ run.dead ? 'Лава догнала' : 'Пауза' }}</h3>
              <p v-if="run.dead">Побеждено стражей · {{ run.defeated }}<br>Открыто сундуков · {{ run.stash }}</p>
              <template v-else-if="hot">
                <p>Прыгай по уступам быстрее лавы. От стен можно отталкиваться. Стражей бей рывком или прыгай им на голову. В сундуках щит и заморозка лавы.</p>
                <p class="desktop">A / D — бег, пробел или W — двойной прыжок, Shift — рывок. Можно кликнуть по нужному уступу.</p>
              </template>
              <p v-else>Зажми верхнюю грань скалы и потяни вниз, чтобы подняться. Тяни в сторону, чтобы раскачаться. Отпусти на ходу, чтобы лететь дальше. Можно упереться и в пол.<span class="desktop"> На клавиатуре зажми пробел и двигайся стрелками.</span></p>
              <p v-if="run.perks.length" class="perks">{{ run.perks.map(id => supplies[id][1]).join(' · ') }}</p>
              <p v-if="status">{{ status }}</p>
              <p v-else-if="!reward" class="xp">За первые 100 м в этом режиме за день — 25 XP. Достижение «{{ hot ? 'По краю кратера' : 'Мёртвая хватка' }}» — ещё 20 XP один раз. Войди до старта.</p>
              <GameReward :reward="reward" />
              <button v-if="!run.dead" class="btn primary" @click="resume"><Play :size="18" />Продолжить</button>
              <button class="btn" :class="run.dead ? 'primary' : 'secondary'" @click="reset"><RotateCcw :size="17" />{{ run.dead ? 'Ещё раз' : 'Начать заново' }}</button>
              <button class="change" @click="$emit('menu')">Сменить режим</button>
            </section>
          </div>
        </template>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.expedition{--hue:#6af4ff;margin:auto;width:min(97vw,1100px,151dvh);height:min(96dvh,855px);max-width:100vw;max-height:100dvh;border:1px solid #ffffff36;border-radius:20px;background:#101523;color:#fff;overflow:hidden;box-shadow:0 25px 90px #000b}
.expedition::backdrop{background:#030611e6;backdrop-filter:blur(8px)}
.hot{--hue:#ffb36b}
.expedition.wide{width:100vw;height:100dvh;border:0;border-radius:0}
.shell-game{height:100%;display:flex;flex-direction:column}
header,header button,h2,.tools,.hud,.pill,.resources,.pad,.pad button{display:flex;align-items:center}
header{background:#101420;gap:12px;padding:7px 12px}
h2{gap:9px;font-size:1.16rem;font-weight:780;letter-spacing:-.03em}
h2 svg,.height svg{color:var(--hue)}
.tools{margin-left:auto}
header button{border-radius:11px;width:42px;height:42px;justify-content:center;color:#e3e7f6}
header button svg{width:20px;height:20px}
header .back{width:auto;gap:7px;padding:0 13px;background:#ffffff0b;font-size:.85rem;font-weight:660}
header button:hover{background:#ffffff18;color:white}
header button:disabled{opacity:.45}
.scene{position:relative;flex:1;min-height:0;overflow:hidden;background:#152039}
.field,.overlay{position:absolute;inset:0}
.field,.pad,.pad button{touch-action:none;user-select:none;-webkit-touch-callout:none}
.field{cursor:crosshair;outline:none}
.field:active{cursor:grabbing}
.field :deep(canvas){display:block;pointer-events:none}
.hud,.tip,.pad{position:absolute;pointer-events:none}
.hud{inset:16px 18px auto;gap:8px;align-items:flex-start}
.pill,.tip p,.pad button{background:#0b1128df;border:1px solid #ffffff38;border-radius:13px;box-shadow:0 4px 10px #080f2b26;gap:8px;padding:9px 14px;font-weight:690;font-size:.92rem;line-height:1.4}
.pill svg{width:19px;height:19px}
.best{margin-left:auto}.best span{font-size:.84rem;font-weight:500;color:#ccd4ed}
.best svg{color:#ffd55a}.resources{gap:5px;flex-wrap:wrap;justify-content:center}
.resources .pill{gap:4px;padding:9px;color:#84fff5}.resources .pill:first-child{color:#ffe686}
.tip{inset:auto 10px 4%;display:flex;justify-content:center;text-align:center}
.tip p{max-width:100%;font-size:.87rem;font-weight:610;padding:11px 17px}
.tip p.to-go{font-size:.78rem}
.pad,.touch{display:none}
.overlay{display:flex;text-align:center;background:#080e20b8;backdrop-filter:blur(6px);padding:16px;overflow:auto;overscroll-behavior:contain}
.overlay>*{margin:auto}
.overlay section{width:100%;max-width:455px;display:grid;gap:14px;padding:25px;border:1px solid #ffffff36;border-radius:20px;background:#101525f5}
.overlay h3{font-size:clamp(1.45rem,3vw,2rem);font-weight:780;letter-spacing:-.045em;line-height:1.1}
.overlay small,.perks{color:var(--hue);font-weight:680}
.pause p{font-size:.93rem;line-height:1.54;color:#ced6eb}
.pause .xp{color:#afbcd6;font-size:.8rem}
.change{font-size:.87rem;color:#c0cde3}
.overlay section.draft{max-width:770px}
.offers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:8px}
.offers button{background:linear-gradient(180deg,color-mix(in srgb,var(--card) 13%,#0f1424),#161b2d);border-radius:15px;border:1px solid #ffffff38;display:flex;flex-direction:column;align-items:center;padding:24px 12px 17px;gap:14px}
.offers button:is(:hover,:focus-visible){border-color:var(--card);outline:none;box-shadow:inset 0 0 28px color-mix(in srgb,var(--card) 8%,transparent)}
.offers :is(strong,svg){color:var(--card)}.offers strong{font-size:1.1rem}
.offers span{font-size:.88rem;line-height:1.45;color:#d4d7e4}
.offers kbd{font-weight:650;margin-top:auto;border-radius:6px;border:1px solid #ffffff40;padding:2px 8px;color:#c9cde0}
.overlay :deep(.game-reward){justify-content:center}
@media (max-width:740px),(max-height:550px){
  .expedition{width:100vw;height:100dvh;border:0;border-radius:0}
  header{padding:4px 6px;gap:8px}header button,header .back{width:38px;height:40px;padding:0}
  header .back span,.expand,.best span{display:none}
  h2{font-size:.98rem;gap:4px}h2 svg{width:18px}
  .hud{inset:9px 9px auto;gap:4px}.pill,.resources .pill{font-size:.77rem;gap:4px;padding:7px 8px}
  .pill svg{width:15px;height:16px}.tip p{font-size:.78rem;padding:9px 12px}
  .tip{bottom:3%}
  .overlay{padding:10px}.overlay section{gap:12px;padding:15px}.pause p{font-size:.85rem}
  .offers{gap:6px}.offers button{gap:6px;padding:12px 8px}.offers span{font-size:.79rem}
  .offers kbd{display:none}
}
@media(pointer:coarse),(max-width:740px){
  .touch{display:inline}.desktop{display:none}
  .pad{display:flex;inset:auto 12px max(14px,env(safe-area-inset-bottom));gap:10px}
  .pad button{pointer-events:auto;justify-content:center;border-radius:50%;width:clamp(49px,15vw,72px);height:clamp(49px,15vw,72px);padding:0;background:#0e153cc9;border:2px solid #fff8}
  .pad button:nth-child(3){margin-left:auto;color:#ffdd73}
  .pad button:last-child{background:#ffd082;color:#130d24}
  .pad button:active{background:#fff;color:#161934}
  .floor{bottom:calc(87px + env(safe-area-inset-bottom))}
  .floor p.to-go{display:none}
}
@media (max-width:600px){
  .offers{grid-template-columns:1fr}
  .offers button{display:grid;grid-template-columns:46px 1fr;text-align:left;padding:14px}
  .offers svg{grid-row:span 2}.offers strong{font-size:1rem}
}
@media (max-height:520px) and (orientation:landscape){
  .pad button{width:45px;height:45px}.floor,.tip{bottom:10px;inset-inline:120px}.tip p{padding:6px 10px;font-size:.74rem}
  .overlay section{padding:12px;gap:8px}.offers{margin:0}.offers button{padding:8px}
}
</style>

<script setup lang="ts">
import type { HistoryYear } from './history'

defineProps<{ year: HistoryYear }>()
const active = ref(false)
const reportIndex = ref(0)
const reports = [
  { direction: 'Из Москвы', text: 'Документы и сообщения из Москвы попадают в группу новостей talk.politics.soviet. Участники переводят их на английский.' },
  { direction: 'В Москву', text: 'В ответ приходят обзоры американских теленовостей. Сотрудники «Демоса» переводят их и пересылают внутри страны.' },
]
// These are the original KOI8-R bytes for the example, not two hard-coded renderings.
const bytes = Uint8Array.of(240, 210, 201, 215, 197, 212, 44, 32, 237, 207, 211, 203, 215, 193, 33)
const encodings = ['Windows-1251', 'CP866', 'KOI8-R']
const encoding = ref(encodings[0])
const message = computed(() => new TextDecoder(encoding.value).decode(bytes))
</script>

<template>
  <div class="monitor" :data-year="year">
    <div class="screen">
      <template v-if="year === 1990">
        <div class="status">UUCP / RELCOM <span>{{ active ? 'OK' : 'WAIT' }}</span></div>
        <div class="route" aria-hidden="true">
          <svg v-for="i in 2" :key="i" viewBox="0 0 32 28" fill="currentColor" shape-rendering="crispEdges">
            <path fill-rule="evenodd" d="M4 1h24v1h1v17H3V2h1zm2 3v12h20V4zM1 20h30v4H1zm21 1v1h6v-1zM3 25h26v2H3z"/>
            <path d="M9 7h2v1H9zm2 1h2v1h-2zm2 1h2v1h-2zm-2 1h2v1h-2zm-2 1h2v1H9zm7 0h5v1h-5z"/>
          </svg>
          <div class="wire">
            <svg viewBox="0 0 16 12" :class="{ sent: active }" fill="currentColor" shape-rendering="crispEdges">
              <path d="M0 0h16v1H0zm0 2h2v1h2v1h2v1h4V4h2V3h2V2h2v10H0z"/>
            </svg>
          </div>
        </div>
        <div class="cities"><span>Москва</span><span>Хельсинки</span></div>
        <p role="status">{{ active ? 'Передано 3 письма. Линия свободна.' : 'В очереди 3 письма. Модем ждёт звонка.' }}</p>
        <button @click="active = !active">{{ active ? 'В начало' : 'Начать сеанс связи' }}</button>
      </template>
      <template v-else-if="year === 1991">
        <div class="status">RELCOM / NEWS <span>08.1991</span></div>
        <div class="modes">
          <button v-for="(report, i) in reports" :key="report.direction"
            :aria-pressed="reportIndex === i" @click="reportIndex = i">{{ report.direction }}</button>
        </div>
        <p role="status">{{ reports[reportIndex].text }}</p>
        <div class="status bottom">21.08 <span>13 159 сообщений</span></div>
      </template>
      <template v-else-if="year === 1992">
        <div class="status">EUnet / Relcom <span>1992</span></div>
        <div class="meter" :class="{ full: active }" aria-hidden="true">
          <i v-for="i in 16" :key="i" />
        </div>
        <p role="status">{{ active ? '≈ 4× · С каналом через Амстердам' : '1× · До подключения нового канала' }}</p>
        <button @click="active = !active">{{ active ? 'Сравнить с прежней связью' : 'Подключить Амстердам' }}</button>
      </template>
      <template v-else>
        <div class="status">MAIL / 15 BYTES <span>1993</span></div>
        <p>Подбери кодировку письма</p>
        <output>{{ message }}</output>
        <div class="modes">
          <button v-for="name in encodings" :key="name"
            :aria-pressed="encoding === name" @click="encoding = name">{{ name }}</button>
        </div>
        <p class="hint" role="status">{{ encoding === 'KOI8-R' ? 'Готово! Теперь буквы на месте.' : 'Буквы перепутались. Попробуй ещё.' }}</p>
      </template>
    </div>
    <div class="rim" aria-hidden="true"><span>GORA</span><i /></div>
  </div>
</template>

<style scoped>
.monitor {
  --ink: #96ff8e; --glass: #071b11; padding: 4% 4% 0;
  background: linear-gradient(142deg,#c8c2ac,#969283 80%);
  border-radius: 1.2rem; box-shadow: inset 2px 3px #fff7e575, inset -3px -4px #302d2a7a, 0 12px 26px #0005;
  font-family: var(--font-mono);
}
.monitor[data-year="1991"] { --ink: #ffd082; --glass: #211407; }
.monitor[data-year="1992"] { --ink: #8eeaff; --glass: #071621; }
.monitor[data-year="1993"] { --ink: #d4c1ff; --glass: #19112c; }
.screen {
  position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: flex-start;
  gap: 1.3rem; min-height: 18rem; padding: 6%; color: var(--ink); background: var(--glass);
  border: .36rem solid #393b36; border-bottom-color: #666358;
  box-shadow: 0 1px 1px #fffe, inset 0 0 32px #000b;
  border-radius: .9rem; text-shadow: 0 0 10px color-mix(in srgb, var(--ink) 30%, transparent);
  font-size: clamp(.86rem, 1.28vw, 1.03rem); line-height: 1.5; overflow-wrap: anywhere;
}
.screen::before {
  content: ''; position: absolute; z-index: -1; inset: 0; border-radius: inherit;
  background: repeating-linear-gradient(#0002 0 1px, transparent 1px 4px), radial-gradient(at 10% 0%,#fff1,transparent 72%);
}
.rim, .status, .cities { display: flex; width: 100%; justify-content: space-between; align-items: center; }
.rim { height: 2.15rem; gap: 1.1rem; font: .63rem var(--font-pixel); color: #47463f; text-shadow: 1px 1px #ffffff80; }
.rim i { width: .64rem; height: .44rem; background: #a1ff67; border: 1px solid #495043; box-shadow: 0 0 6px #c5ff72; }
.rim::after { content: ''; flex: 1; max-width: 28%; height: .64rem; background: repeating-linear-gradient(90deg,#4e4d47 0 3px,transparent 3px 7px); }
.rim span { margin-right: auto; }
.status { padding-bottom: .7rem; border-bottom: 1px dashed; font-size: .84em; }
.bottom { margin-top: auto; padding: .75rem 0 0; border: 0; border-top: 1px dashed; }
.route { width: 100%; display: flex; align-items: center; }
.route > svg { width: 19%; max-width: 4.6rem; }
.route > svg:nth-child(2) { order: 2; }
.wire { flex: 1; border-top: 2px dashed; margin: 0 4%; }
.wire svg { width: 1.6rem; margin: -0.7rem 0.1rem; position: relative; left: 0; background: var(--glass); transition: left .55s ease; }
.wire svg.sent { left: calc(100% - 1.6rem); }
.cities { margin-top: -.97rem; font-size: .87em; }
button {
  padding: .52rem .8rem; min-height: 2.6rem; font-weight: bold; line-height: 1.25;
  border: 1px solid var(--ink); border-radius: .23rem; font-size: .94em;
}
.screen > button { margin-top: auto; }
button:focus-visible { outline-color: var(--ink); }
button:hover, button[aria-pressed=true], .screen > button { background: var(--ink); color: var(--glass); }
.screen > button:hover { box-shadow: 0 0 12px color-mix(in srgb, var(--ink) 42%, transparent); }
.modes { display: flex; flex-wrap: wrap; gap: .45rem; width: 100%; }
.modes button { font-size: .85em; padding-inline: .6em; }
.meter { width: 100%; display: flex; gap: 1%; height: 3.4rem; margin-top: .6rem; }
.meter i { flex: 1; border: 1px solid; opacity: .3; }
.meter i:nth-child(-n + 4), .meter.full i { background: var(--ink); opacity: 1; }
output { font-size: 1.35em; font-weight: bold; }
.hint { font-size: .87em; }
@media (max-width: 480px) {
  .screen { gap: 1rem; min-height: 16rem; padding: 5%; }
  .modes button { font-size: .81em; padding-inline: .45em; }
  .cities { margin-top: -.55rem; }
}
</style>

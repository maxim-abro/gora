<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { ElAlert, ElButton } from 'element-plus'
import {
  Activity, ArrowDownLeft, ArrowUpRight, CalendarDays, ChartNoAxesColumn, Clock3, Gamepad2,
  Gem, Globe2, MonitorSmartphone, Radio, RefreshCw, Sparkles, UserRound, UserRoundPlus, Users,
} from '@lucide/vue'
import type { Dashboard, DashboardPeriod } from '@gora/shared'
import { errorText } from '@gora/web/client'
import { api, dashboardRevision, site } from './session'
import { count, describe, distribution, ranking, series, shortDate, stamp, total, type Metric } from './dashboard'
import ServiceHealth from './ServiceHealth.vue'
import DailyChart from './DailyChart.vue'

const ranges = [
  { days: 1, title: 'Сегодня', name: 'DAU', icon: UserRound, color: '#91baff' },
  { days: 7, title: '7 дней', name: 'WAU', icon: Users, color: '#59decb' },
  { days: 30, title: '30 дней', name: 'MAU', icon: CalendarDays, color: '#bb98ff' },
] as const
const tabs: { title: string; keys: Metric[] }[] = [
  { title: 'Регистрации', keys: ['registrations'] },
  { title: 'Аудитория', keys: ['active', 'guests'] },
  { title: 'Запуски', keys: ['launches'] },
]
const filters = { all: 'Все', games: 'Игры', tests: 'Тесты' }
const tab = ref(0)
const filter = ref('all')
const days = ref<DashboardPeriod>(7)
const data = shallowRef<Dashboard>()
const error = ref('')
const loading = ref(false)
const rows = computed(() => data.value?.daily.slice(-data.value.days) ?? [])
const projects = computed(() => ranking(data.value?.projects ?? [], filter.value))
const groups = computed(() => [
  { title: 'Устройства', icon: MonitorSmartphone, items: distribution(data.value?.devices ?? []) },
  { title: 'Страны', icon: Globe2, items: distribution(data.value?.countries ?? [], true) },
])
const formatShare = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 })
const icon = { registration: UserRoundPlus, launch: Gamepad2, pack: Gem, avatar: UserRound,
  earned: Gem, achievement: Sparkles, suggestion: Activity }

let request: AbortController | undefined
let timer: number | undefined
let deadline = Infinity
let queued = false
let lastUpdate = 0

// Coalesce bursts of commits. An update arriving during a fetch needs one more snapshot.
function schedule(delay: number) {
  const next = Math.max(Date.now() + delay, lastUpdate + 3000)
  if (deadline <= next) return
  deadline = next
  window.clearTimeout(timer)
  timer = window.setTimeout(refresh, next - Date.now())
}
function changed() {
  if (loading.value) queued = true
  else schedule(300)
}
async function refresh() {
  deadline = Infinity
  window.clearTimeout(timer)
  if (document.hidden) return
  request?.abort()
  const controller = request = new AbortController()
  loading.value = true
  queued = false
  lastUpdate = Date.now()
  try {
    const result = await api<Dashboard>('/admin/dashboard?days=' + days.value, undefined, 'GET',
      AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
    if (controller.signal.aborted) return
    data.value = result
    error.value = ''
    // Dropped tabs send no close event. Recalculate when the next presence expires.
    schedule(queued ? 300 : (result.online.expiresIn ?? 60) * 1000 + 100)
  } catch (e) {
    if (controller.signal.aborted) return
    error.value = errorText(e)
    schedule(30000)
  } finally {
    if (request === controller) loading.value = false
  }
}
watch(dashboardRevision, changed)
watch(days, refresh)
onMounted(() => {
  document.addEventListener('visibilitychange', refresh)
  void refresh()
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', refresh)
  window.clearTimeout(timer)
  request?.abort()
})
</script>

<template>
  <div class="dash">
    <div class="titlebar">
      <h1>Дашборд</h1>
      <div class="sync">
        <span v-if="data">{{ stamp(data.asOf) }} МСК</span>
        <ElButton text :loading="loading" aria-label="Обновить данные" title="Обновить данные" @click="refresh">
          <RefreshCw v-if="!loading" :size="16" />
        </ElButton>
      </div>
    </div>
    <ElAlert v-if="error" type="error" :closable="false" :title="error" show-icon />
    <p v-if="!data && loading" class="empty" role="status">Загружаем статистику…</p>
    <template v-if="data">
      <div class="kpis">
        <section class="panel kpi online" :class="{ stale: error }" title="Видимая вкладка сайта за последние 60 секунд">
          <div class="lead"><i class="pulse" />Онлайн <Radio :size="18" /></div>
          <b>{{ count(data.online.users + data.online.guests) }}</b>
          <div class="detail">Аккаунты {{ count(data.online.users) }} · Гости {{ count(data.online.guests) }}</div>
        </section>
        <section v-for="r of ranges" :key="r.days" class="panel kpi" :style="{ '--tone': r.color }">
          <div class="lead">{{ r.name }} <span>{{ r.title }}</span><component :is="r.icon" :size="17" /></div>
          <b>{{ count(data.active[r.days]) }}</b>
          <div class="detail"><UserRoundPlus :size="14" /> Регистрации <strong>{{ count(total(data.daily.slice(-r.days), 'registrations')) }}</strong></div>
        </section>
      </div>
      <div class="subline">
        <span>Онлайн за минуту. DAU, WAU и MAU учитывают уникальные аккаунты за 1, 7 и 30 дней.</span>
        <RouterLink to="/users">Все пользователи <ArrowUpRight :size="14" /></RouterLink>
      </div>
      <div class="period">
        <h2>За период <span>{{ shortDate(rows[0].day) }}{{ rows.length > 1 ? ' — ' + shortDate(rows[rows.length-1].day) : '' }}</span></h2>
        <div class="switch" role="group" aria-label="Период">
          <button v-for="r of ranges" :key="r.days" :aria-pressed="data.days === r.days" @click="days = r.days">{{ r.title }}</button>
        </div>
      </div>
      <div class="panels" :aria-busy="loading" :class="{ switching: loading && days !== data.days }">
        <section class="panel chart">
          <div class="head">
            <h2><ChartNoAxesColumn :size="19" />Динамика</h2>
            <div class="switch" role="group" aria-label="График">
              <button v-for="(t,i) in tabs" :key="i" :aria-pressed="i === tab" @click="tab = i">{{ t.title }}</button>
            </div>
          </div>
          <div class="legend">
            <div v-for="key of tabs[tab].keys" :key="key">
              <i :style="{ background: series[key].color }" />{{ series[key].label }}
              <strong v-if="key !== 'active' && key !== 'guests'">{{ count(total(rows, key)) }}</strong>
            </div>
          </div>
          <DailyChart :rows="rows" :metrics="tabs[tab].keys" />
        </section>
        <section class="panel chart">
          <div class="head"><h2><Gem :size="19" />Гемы</h2></div>
          <div class="legend">
            <div><ArrowDownLeft :size="16" :color="series.earned.color" />Заработано <strong>{{ count(total(rows,'earned')) }}</strong></div>
            <div><ArrowUpRight :size="16" :color="series.spent.color" />Потрачено <strong>{{ count(total(rows,'spent')) }}</strong></div>
          </div>
          <DailyChart :rows="rows" :metrics="['earned','spent']" />
        </section>
        <p class="note" v-if="data.daily[0].active === null">
          Посещения, запуски и заработанные гемы учитываются с {{ stamp(data.since) }} МСК. Прочерк означает, что данных ещё нет.
        </p>
        <section class="panel games">
          <div class="head">
            <h2><Gamepad2 :size="20" />Игры и тесты</h2>
            <div class="switch" role="group" aria-label="Тип проекта">
              <button v-for="(name,key) of filters" :key="key" :aria-pressed="filter === key" @click="filter = key">{{ name }}</button>
            </div>
          </div>
          <div class="rank headings"><span>Проект</span><span>Игроки</span><span>Запуски</span></div>
          <div v-for="p in projects" :key="p.id" class="rank">
            <div>
              <a :href="site + (p.test ? '/tests/' : '/games/') + p.id" target="_blank" rel="noopener">{{ p.title }}</a>
              <div class="track"><i :style="{ width: p.launches / (projects[0].launches || 1) * 100 + '%', background: p.test ? '#bb98ff' : '#59decb' }" /></div>
            </div>
            <span>{{ count(p.players) }}</span><strong>{{ count(p.launches) }}</strong>
          </div>
          <p class="hint">Запуск засчитывается с первого действия в игре или тесте. Гости учитываются по браузеру.</p>
        </section>
        <section class="panel feed">
          <div class="head"><h2><Clock3 :size="18" />Последние действия</h2></div>
          <div v-if="data.recent.length" class="events">
            <div v-for="(e,i) of data.recent" :key="i" class="event">
              <div class="badge" :class="e.action"><component :is="icon[e.action]" :size="16" /></div>
              <div class="event-title">
                <a v-if="e.publicId" :href="site + '/players/' + e.publicId" target="_blank" rel="noopener">{{ e.nickname || 'Игрок ' + e.publicId.slice(0,6) }}</a>
                <strong v-else>Гость</strong>
                <div>{{ describe(e) }} <b v-if="e.gems" :class="e.action">{{ e.action === 'earned' ? '+' : '−' }}{{ count(e.gems) }} <Gem :size="11" /></b></div>
              </div>
              <time :datetime="e.at">{{ stamp(e.at) }}</time>
            </div>
          </div>
          <p v-else class="empty">За этот период действий пока нет</p>
        </section>
        <section v-for="group of groups" :key="group.title" class="panel audience">
          <div class="head"><h2><component :is="group.icon" :size="18" />{{ group.title }}</h2><span>Браузеры</span></div>
          <div v-if="group.items.length" class="breakdown">
            <div v-for="item of group.items" :key="item.key" class="segment">
              <span>{{ item.label }}</span><strong>{{ count(item.count) }}</strong><span>{{ formatShare.format(item.share) }}%</span>
              <div class="track"><i :style="{ width: item.share + '%' }" /></div>
            </div>
          </div>
          <p v-else class="empty">Пока нет посещений</p>
        </section>
      </div>
      <p class="hint">Посещения и запуски после введения настроек cookies учитываются только при согласии на аналитику. Регистрации считаются после подтверждения почты. Гемы учитывают игровые награды, продажу дубликатов и покупки без ручных правок. Страна определяется по IP последнего посещения браузера и может зависеть от VPN. Все даты по Москве.
        Данные о странах предоставлены <a href="https://www.nro.net/" rel="noopener noreferrer" target="_blank">NRO</a>
        по лицензии <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p>
    </template>
    <ServiceHealth />
  </div>
</template>

<style scoped>
.dash { --gap: clamp(12px,1.35vw,21px); --pad: clamp(17px,1.6vw,25px); font-variant-numeric: tabular-nums }
.sync, .lead, .detail, .subline, .subline a, .period, .head, h2, .legend, .legend div, .event, .event-title b { display: flex; align-items: center; gap: 8px }
.sync, .hint, .note, .subline, .head>span { color: var(--muted); font-size: 12px }
.sync .el-button { height: 32px; width: 32px }
.kpis, .panels { display: grid; gap: var(--gap); grid-template-columns: repeat(4, minmax(0, 1fr)) }
.panel { padding: var(--pad) }
.lead { font-weight: 680; font-size: 13px; color: var(--tone) }
.lead span { color: #aab4c3; font-weight: 530; font-size: 12px }
.lead svg { margin-left: auto }
.kpi b { display: block; font-size: clamp(29px,2.4vw,36px); font-weight: 680; line-height: 1.15; margin-block: 13px; letter-spacing: -.05em }
.online { --tone: var(--lime); border-color: #385139; background: radial-gradient(ellipse at 100% 0%,#82ee5015,transparent 90%),#121c1b }
.online.stale { --tone: var(--muted); background: var(--surface); border-color: var(--line) }
.pulse { width: 7px; height: 7px; background: currentColor; border-radius: 50%; box-shadow: 0 0 0 4px #87ed5017; margin-inline: 3px }
.detail { color: #acb7c8; font-size: 12px; gap: 6px; flex-wrap: wrap }
.detail strong { color: #f5f7fb }
.subline, .period, .head { justify-content: space-between; flex-wrap: wrap }
.subline { margin: 13px 2px 26px; font-size: 11px }
.subline a { color: #cdebbd; gap: 4px; font-weight: 600 }
.subline a:hover { color: var(--lime) }
.period { margin-bottom: 14px }
h2 { font-size: 16px; font-weight: 670; letter-spacing: -.03em; margin: 0 }
h2 svg { color: #a5b1c6 }
.period h2 { font-size: 19px }
h2 span { color: var(--muted); letter-spacing: 0; font-size: 12px; font-weight: 540 }
.switch { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--line); border-radius: 10px; background: #0c0f16 }
.switch button { border: none; background: none; color: #a6b0c1; padding: 6px 10px; font-size: 11px; font-weight: 620; border-radius: 7px }
.period button { padding: 7px 14px; font-size: 12px }
.switch button:hover { color: white }
.switch button[aria-pressed=true] { color: white; background: #2b3340 }
.period button[aria-pressed=true] { color: var(--lime); background: #213020 }
.switching { opacity: .6 }
.hint a { text-decoration: underline }
.panels { grid-template-columns: minmax(0,1.22fr) minmax(0,1fr) }
.head { min-height: 37px }
.chart { display: flex; flex-direction: column }
.legend { gap: 10px 19px; min-height: 30px; flex-wrap: wrap; margin-block: 15px auto; font-size: 12px; color: #bdc5d3 }
.legend div { gap: 5px }
.legend strong { color: #f5f7fb; font-weight: 660; font-size: 19px; margin-left: 3px; letter-spacing: -.03em }
.legend i { width: 9px; height: 9px; border-radius: 3px }
.note { grid-column: 1 / -1; margin: -4px 2px 2px; font-size: 11px }
.rank { display: grid; grid-template-columns: minmax(0,1fr) 17% 17%; gap: 12px; text-align: right; align-items: center; padding: 8px 0; font-size: 13px }
.rank>:first-child { text-align: left; font-weight: 560 }
.rank>span { color: #acb7c8 }
.headings { margin: 12px 0 3px; font-size: 11px; border-bottom: 1px solid var(--line) }
.track { width: 100%; height: 4px; border-radius: 4px; background: #282f3a; margin-top: 6px; overflow: hidden }
.track i { display: block; background: #91baff; height: 100%; border-radius: inherit }
.hint { margin-top: 18px; font-size: 11px; line-height: 1.7 }
.events, .breakdown { max-height: 459px; overflow-y: auto; margin: 10px -8px 0 0; padding-right: 8px; scrollbar-width: thin; scrollbar-color: #343c4a transparent }
.event { gap: 12px; padding-block: 11px; font-size: 12px; border-bottom: 1px solid var(--line) }
.event:last-child { border-bottom: 0 }
.badge { display: grid; place-items: center; flex: none; width: 31px; height: 31px; color: #91baff; background: #91baff14; border-radius: 10px }
.earned,.achievement { color: #bb98ff }
.launch { color: #59decb }
.avatar,.pack { color: #ffb378 }
.badge { background: color-mix(in srgb, currentColor 10%, transparent) }
.event-title { min-width: 0; overflow-wrap: anywhere; font-weight: 630 }
.event-title>div { color: #acb7c8; font-weight: 510; margin-top: 1px; font-size: 11px }
.event-title b { display: inline-flex; gap: 3px; margin-left: 4px; white-space: nowrap; font-weight: 630 }
time { margin-left: auto; font-size: 10px; color: var(--muted); text-align: right }
.breakdown { max-height: 218px }
.segment { display: grid; grid-template-columns: 1fr auto 60px; padding: 10px 0; gap: 2px 8px; font-size: 13px }
.segment span:last-of-type { text-align: right; color: var(--muted) }
.segment .track { grid-column: 1/-1; height: 6px }
.audience:last-child .track i { background: #59decb }
@media(max-width: 960px) {
  .dash { --gap: 12px; --pad: 15px }
  .panels { grid-template-columns: minmax(0,1.1fr) minmax(0,1fr) }
  .detail { font-size: 11px }
  .head { gap: 11px }
  .legend { gap: 10px; font-size: 11px }
  .legend strong { font-size: 16px }
}
@media(max-width: 785px) {
  .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  .panels { grid-template-columns: minmax(0,1fr) }
  .subline { margin-bottom: 17px }
  .event { gap: 9px }
  .period h2 { font-size: 16px }
  .legend { margin-top: 12px }
  .head { min-height: 27px }
}
@media(max-width: 540px) {
  .dash { --gap: 9px; --pad: 13px }
  .titlebar { gap: 2px }
  .sync { font-size: 10px; gap: 3px }
  .lead { gap: 5px; font-size: 12px }
  .lead span, .detail { font-size: 10px }
  .detail { gap: 4px }
  .detail svg { display: none }
  .kpi b { font-size: 26px; margin-block: 9px }
  .period { gap: 9px }
  .period h2 { width: 100%; justify-content: space-between }
  .period .switch, .chart .switch { display: flex; width: 100% }
  .period button, .chart button { flex: 1 }
  .switch button { padding-inline: 7px }
  .chart .switch button { padding-inline: 4px }
  .rank { gap: 6px; font-size: 12px; grid-template-columns: minmax(0,1fr) 47px 53px }
  .headings, .note { font-size: 10px }
  .legend { font-size: 10px; gap: 7px }
  .legend div { gap: 3px }
  .note { margin-block: 4px }
  .events { max-height: 390px }
  time { max-width: 65px }
}
</style>

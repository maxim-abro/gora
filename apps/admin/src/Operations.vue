<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { RefreshCw } from '@lucide/vue'
import type { Controls, DatabaseTable, Economy, Feature, Operations } from '@gora/shared'
import { ApiError, errorText } from '@gora/web/client'
import { api } from './session'
import Trend from './Trend.vue'
import TableCatalog from './TableCatalog.vue'

const tabs = [
  ['monitor', 'Мониторинг'],
  ['errors', 'Журнал ошибок'],
  ['releases', 'Релизы'],
  ['access', 'Доступ'],
  ['economy', 'Экономика'],
  ['retention', 'Удержание'],
  ['database', 'Таблицы БД'],
] as const
const route = useRoute()
const router = useRouter()
const tab = computed(() => tabs.find(([id]) => id === route.query.tab)?.[0] ?? 'monitor')
const tables = shallowRef<DatabaseTable[]>()
function selectTab(id: string) {
  void router.replace({ query: { ...route.query, tab: id === 'monitor' ? undefined : id } })
}
const days = ref(1)
const report = shallowRef<Operations>()
const economy = shallowRef<Economy>()
const settings = ref<Controls>()
const pending = ref(false)
const saving = ref(false)
const error = ref('')
const changed = ref(false)
const features: Record<Feature, string> = {
  ascent: 'Восхождение',
  start: 'Старт Формулы-1',
  memory: 'Пиксельная память',
  choices: 'Сложные выборы',
  interface: 'Угадай игру по интерфейсу',
  color: 'Колба RGB',
  'hero-rgb': 'Угадай цвет',
  duel: 'Дуэль',
  cinema: 'Тест по кино',
  raid: 'Тест по рейду',
  franchises: 'Истории франшиз',
  shop: 'Магазин и покупка паков',
  craft: 'Крафт',
}
const names: Record<string, string> = {
  api: 'API',
  site: 'Сайт',
  admin: 'Админка',
  games: 'Игры',
  inventory: 'Инвентарь',
  vue: 'Vue',
  promise: 'Promise',
  runtime: 'JavaScript',
}
const rarities: Record<string, string> = {
  common: 'Обычные',
  uncommon: 'Необычные',
  rare: 'Редкие',
  epic: 'Эпические',
  legendary: 'Легендарные',
}
const trends = [
  ['cpu', 'CPU сервера', '%'],
  ['ram', 'Оперативная память', '%'],
  ['http', 'API · p95', ' мс'],
  ['sql', 'SQL · p95', ' мс'],
  ['errors', 'Ошибки', ''],
] as const
const values = computed(() => {
  const e = economy.value
  return e
    ? [
        ['За игры и тесты', '+' + e.earned],
        ['Продажа дубликатов', '+' + e.sold],
        ['Покупка паков', '−' + e.packSpend],
        ['Прочие расходы', '−' + e.otherSpend],
        ['Открыто паков', e.packs],
        ['Скрафчено вещей', e.drops.filter(d => d.source === 'craft').reduce((n, r) => n + r.amount, 0)],
      ]
    : []
})
const date = (v: string) =>
  new Date(v).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', dateStyle: 'short', timeStyle: 'short' })
function drop(source: string, rarity: string) {
  return economy.value?.drops.find(d => d.rarity === rarity && d.source === source)?.amount ?? 0
}
let generation = 0
async function load(reset = false) {
  const seq = ++generation
  pending.value = true
  error.value = ''
  try {
    if (tab.value === 'database') {
      const result = await api<DatabaseTable[]>('/admin/operations/tables')
      if (seq === generation) tables.value = result
      return
    }
    const [data, money, state] = await Promise.all([
      api<Operations>('/admin/operations?days=' + days.value),
      tab.value === 'economy' || tab.value === 'retention'
        ? api<Economy>('/admin/economy?days=' + days.value)
        : undefined,
      !settings.value || reset ? api<Controls>('/admin/controls') : undefined,
    ])
    if (seq !== generation) return
    report.value = data
    if (money) economy.value = money
    if (state) {
      settings.value = state
      changed.value = false
    }
  } catch (e) {
    if (seq === generation) error.value = errorText(e)
  } finally {
    if (seq === generation) pending.value = false
  }
}
async function save() {
  if (!settings.value || saving.value) return
  const body = JSON.parse(JSON.stringify(settings.value)) as Controls
  saving.value = true
  try {
    await ElMessageBox.confirm(
      body.maintenance
        ? 'После сохранения сайт будет доступен только администраторам. Вход и правовые страницы останутся открыты.'
        : 'Применить изменения доступа на сайте?',
      'Подтверждение',
      { confirmButtonText: 'Применить', cancelButtonText: 'Отмена', type: 'warning' },
    )
    settings.value = await api<Controls>('/admin/controls', body)
    changed.value = false
    ElMessage.success('Настройки сохранены')
    await load()
  } catch (e) {
    if (e === 'cancel' || e === 'close') return
    if (e instanceof ApiError && e.status === 409) {
      await load(true)
      ElMessage.warning('Настройки уже изменились. Загружена актуальная версия.')
    } else ElMessage.error(errorText(e))
  } finally {
    saving.value = false
  }
}
watch([days, tab], () => {
  economy.value = undefined
  void load()
})
watch(days, () => {
  report.value = undefined
})
let timer: number
onMounted(() => {
  void load()
  timer = window.setInterval(() => {
    if (!document.hidden && !pending.value && (tab.value === 'monitor' || tab.value === 'errors')) void load()
  }, 60000)
})
onUnmounted(() => {
  generation++
  clearInterval(timer)
})
</script>
<template>
  <div class="operations">
    <header>
      <h1>Управление сайтом</h1>
      <el-button :loading="pending" @click="load()"><RefreshCw :size="16" />Обновить</el-button>
    </header>
    <nav aria-label="Управление сайтом">
      <button v-for="[id, name] in tabs" :key="id" :aria-pressed="tab === id" @click="selectTab(id)">
        {{ name }}
      </button>
    </nav>
    <div v-if="tab !== 'database' && tab !== 'releases' && tab !== 'access'" class="period">
      <button v-for="n in [1, 7, 30]" :key="n" :aria-pressed="days === n" @click="days = n">
        {{ n === 1 ? 'Сутки' : n + ' дней' }}
      </button>
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="pending && (tab === 'database' ? !tables : !report)" role="status">Загружаем данные…</p>
    <TableCatalog v-if="tab === 'database' && tables" :tables="tables" />
    <template v-else-if="tab !== 'database' && report">
      <template v-if="tab === 'monitor'">
        <p>
          Интервал графика — {{ days === 1 ? '10 минут' : days === 7 ? 'час' : '6 часов' }}. Для CPU и памяти
          показано среднее, для API и SQL — максимальный минутный p95. Пробелы означают, что измерений нет.
        </p>
        <div class="trends">
          <Trend
            v-for="[metric, label, unit] in trends"
            :key="metric + days"
            :metric="metric"
            :label="label"
            :unit="unit"
            :samples="report.samples"
            :days="days"
          />
        </div>
      </template>
      <section v-if="tab === 'errors'">
        <h2>Ошибки за период</h2>
        <p>
          До 100 последних групп. Ошибки браузера учитываются с согласия на аналитику, по одному сообщению
          каждого типа на раздел за загрузку страницы.
        </p>
        <div class="scroll">
          <table v-if="report.faults.length">
            <thead>
              <tr>
                <th>Последняя · МСК</th>
                <th>Версия</th>
                <th>Где</th>
                <th>Ошибка</th>
                <th>Событий</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in report.faults" :key="JSON.stringify(f)">
                <td>{{ date(f.last) }}</td>
                <td>{{ names[f.component] }} {{ f.version }}</td>
                <td>{{ names[f.area] || f.area }}</td>
                <td>{{ names[f.kind] || f.kind }}</td>
                <td>{{ f.hits }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else>Ошибок за период не зарегистрировано.</p>
        </div>
      </section>
      <section v-if="tab === 'releases'">
        <h2>История релизов</h2>
        <p>Время первого обнаружения версии на сервере. Проверка каждые пять минут.</p>
        <div class="scroll">
          <table v-if="report.releases.length">
            <thead>
              <tr>
                <th>Дата · МСК</th>
                <th>Приложение</th>
                <th>Версия</th>
                <th>Коммит</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in report.releases" :key="r.component + r.time">
                <td>{{ date(r.time) }}</td>
                <td>{{ names[r.component] }}</td>
                <td>{{ r.version }}</td>
                <td>
                  <a
                    :href="'https://github.com/maxim-abro/gora/commit/' + r.sha"
                    target="_blank"
                    rel="noopener"
                    >{{ r.sha.slice(0, 8) }} ↗</a
                  >
                </td>
              </tr>
            </tbody>
          </table>
          <p v-else>Ожидаем первую версию.</p>
        </div>
      </section>
      <section v-if="tab === 'access' && settings">
        <h2>Доступ к сайту</h2>
        <p>Изменения применяются после сохранения. Открытые страницы обновят доступ в течение минуты.</p>
        <fieldset :disabled="saving" @change="changed = true">
          <label class="maintenance"
            ><input v-model="settings.maintenance" type="checkbox" />Технические работы</label
          >
          <p>В этом режиме сайт доступен только администраторам. Войти можно по адресу /login.</p>
          <div class="features">
            <label v-for="(name, key) in features" :key="key"
              >{{ name }}
              <select
                :value="settings.flags[key] ?? 'everyone'"
                @change="
                  settings.flags[key] = ($event.target as HTMLSelectElement).value as
                    'off' | 'admin' | 'everyone'
                "
              >
                <option value="everyone">Все</option>
                <option value="admin">Администраторы</option>
                <option value="off">Выключено</option>
              </select>
            </label>
          </div>
        </fieldset>
        <footer>
          <el-button type="primary" :disabled="!changed" :loading="saving" @click="save">Сохранить</el-button
          ><el-button :disabled="saving || !changed" @click="load(true)">Отменить правки</el-button>
        </footer>
        <details v-if="report.changes.length">
          <summary>Последние изменения</summary>
          <p v-for="c in report.changes" :key="c.revision">
            {{ date(c.time) }} МСК · №{{ c.revision }} ·
            {{ c.settings.maintenance ? 'Техработы' : 'Обычный режим' }} · Ограничено разделов —
            {{ Object.values(c.settings.flags).filter(v => v !== 'everyone').length }}
          </p>
        </details>
      </section>
      <template v-if="tab === 'economy' && economy">
        <p>
          Кристаллы за календарные дни по Москве, включая сегодня. Ручные корректировки администратора
          исключены.
        </p>
        <div class="counters">
          <section v-for="[name, value] in values" :key="name">
            <span>{{ name }}</span><strong>{{ value }}</strong>
          </section>
        </div>
        <section>
          <h2>Полученные вещи</h2>
          <p>
            Учёт редкости начался с установки этого обновления. Проданные и использованные вещи остаются в
            статистике.
          </p>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th>Редкость</th>
                  <th>Из паков</th>
                  <th>Из крафта</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(label, key) in rarities" :key="key">
                  <td>{{ label }}</td>
                  <td>{{ drop('pack', key) }}</td>
                  <td>{{ drop('craft', key) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
      <section v-if="tab === 'retention' && economy">
        <h2>Возвращаемость игроков</h2>
        <p>
          Считаем аккаунты с визитом в день подтверждения почты и повторным визитом ровно через 1, 7 или 30
          дней. Выбранный период относится к дате возврата. Учитываются визиты с согласием на аналитику.
        </p>
        <div class="counters">
          <article v-for="r in economy.retention" :key="r.days">
            <h3>День {{ r.days }}</h3>
            <strong>{{ r.eligible ? ((100 * r.returned) / r.eligible).toFixed(1) + '%' : '—' }}</strong>
            <p>
              {{
                r.eligible ? 'Вернулись ' + r.returned + ' из ' + r.eligible : 'Пока нет подходящих игроков'
              }}
            </p>
          </article>
        </div>
        <p>История D30 накапливается с момента обновления. Сегодняшние данные ещё пополняются.</p>
      </section>
    </template>
  </div>
</template>
<style scoped>
.operations {
  max-width: 1220px;
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}
header,
nav,
.period,
footer,
.features label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
header,
.features label {
  justify-content: space-between;
}
button:not(.el-button),
select {
  font: inherit;
  color: inherit;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 9px;
  padding: 8px 13px;
}
button[aria-pressed='true'] {
  color: var(--lime);
  border-color: #639543;
  background: #192a1d;
}
section,
article {
  min-width: 0;
  background: var(--surface);
  border-radius: 16px;
  border: 1px solid var(--line);
  padding: 20px;
}
.trends,
.counters,
.features {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(min(345px, 100%), 1fr));
}
.counters {
  grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
}
h2,
h3 {
  font-size: 17px;
  margin: 0 0 10px;
}
p,
small,
span,
th {
  font-size: 13px;
  color: var(--muted);
}
p + div,
details {
  margin-top: 16px;
}
strong {
  display: block;
  font-size: 26px;
  margin-top: 8px;
}
.scroll {
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
  text-align: left;
}
th,
td {
  padding: 12px 10px;
  border-bottom: 1px solid var(--line);
}
a {
  color: var(--lime);
}
fieldset {
  padding: 0;
  margin: 20px 0;
  min-width: 0;
  border: none;
}
.features label {
  border-bottom: 1px solid var(--line);
  padding: 8px 0;
}
select {
  max-width: 100%;
}
.maintenance {
  font-weight: 650;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
input {
  accent-color: var(--lime);
  width: 18px;
  height: 18px;
}
summary {
  cursor: pointer;
}
[role='alert'] {
  color: var(--el-color-danger);
}
nav {
  flex-direction: row;
  min-height: 0;
  gap: 6px;
}
nav button {
  flex: 1 1 auto;
  font-size: 13px;
}
@media (max-width: 700px) {
  nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  nav button:not(.el-button) {
    padding: 9px 3px;
    font-size: 12px;
  }
  .features label {
    display: grid;
    gap: 6px;
    grid-template-columns: 1fr;
  }
}
</style>

import type { AnalyticsProject, Dashboard, DashboardDay } from '@gora/shared'

export const catalog = {
  ascent: 'Восхождение',
  interface: 'Угадай игру по интерфейсу', start: 'Старт Формулы-1', memory: 'Пиксельная память', choices: 'Сложные выборы',
  duel: 'Кинодуэль', 'hero-rgb': 'Угадай цвет', color: 'Колба RGB',
  cinema: 'Угадай фильм', raid: 'Кто ты в рейде?',
} satisfies Record<AnalyticsProject, string>

export function ranking(projects: Dashboard['projects'], filter: string) {
  return (Object.keys(catalog) as AnalyticsProject[]).map(id => ({
    id, title: catalog[id], test: id === 'cinema' || id === 'raid',
    players: 0, launches: 0, ...projects.find(p => p.id === id),
  })).filter(p => filter === 'all' || p.test === (filter === 'tests'))
    .sort((a,b) => b.launches - a.launches || b.players - a.players || a.title.localeCompare(b.title, 'ru'))
}

export const count = (n: number | null) => n?.toLocaleString('ru-RU') ?? '—'
export const shortDate = (day: string) => day.slice(8) + '.' + day.slice(5, 7)
const local = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
})
export const stamp = (iso: string) => local.format(new Date(iso))
export type Metric = Exclude<keyof DashboardDay, 'day'>
export function total(rows: DashboardDay[], metric: Metric) {
  return rows.reduce((sum, day) => sum + (day[metric] ?? 0), 0)
}
export const series = {
  registrations: { label: 'Регистрации', color: '#91baff' },
  active: { label: 'Аккаунты', color: '#86ed50' },
  guests: { label: 'Гости', color: '#9e9aff' },
  launches: { label: 'Запуски', color: '#59decb' },
  earned: { label: 'Заработано', color: '#bb98ff' },
  spent: { label: 'Потрачено', color: '#ffb378' },
}
export function chartScale(max: number) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, max / 4)))
  const step = [1, 2, 2.5, 5, 10].map(n => n * magnitude).find(n => Number.isInteger(n) && n * 4 >= max)!
  return [4, 3, 2, 1, 0].map(n => n * step)
}

const names = new Intl.DisplayNames(['ru'], { type: 'region' })
const devices: Record<string,string> = { mobile: 'Смартфоны', desktop: 'Компьютеры', tablet: 'Планшеты', unknown: 'Другие' }
export function distribution(items: Dashboard['devices'], countries = false) {
  const all = items.reduce((sum, r) => sum + r.count, 0)
  return items.map(({key,count}) => ({
    key, count, share: all ? count / all * 100 : 0,
    label: countries ? (key === 'ZZ' ? 'Не определена' : names.of(key) ?? key) : devices[key] ?? 'Другие',
  }))
}

export function describe(event: Dashboard['recent'][number]) {
  const actions = {
    registration: 'Подтверждение регистрации',
    launch: event.project ? catalog[event.project] : 'Запуск игры',
    earned: 'Начисление гемов',
    pack: 'Покупка пака', avatar: 'Смена аватарки',
    achievement: 'Новое достижение', suggestion: 'Предложение вопроса',
  }
  return actions[event.action]
}

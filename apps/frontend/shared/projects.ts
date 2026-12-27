import type { RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router'

export const projects = [
  {
    id: 'ascent',
    title: 'Восхождение',
    section: 'games',
    description: 'Покори пять склонов за один поход. Пробивай броню стражей рывком и собирай золото для прокачки. После гибели маршрут меняется.',
  },
  {
    id: 'hero-rgb',
    title: 'Угадай цвет',
    section: 'games',
    description: 'Выбери категорию и вспомни цвет детали на персонаже. Одна попытка на каждый оттенок.',
  },
  {
    id: 'museum',
    title: 'Музей интернета',
    section: 'museum',
    description: 'Открой историю Рунета и вспомни, как мы выходили в сеть и писали в гостевых книгах.',
  },
  {
    id: 'cinema',
    title: 'Угадай фильм',
    section: 'tests',
    topic: 'cinema',
    description: 'Узнаешь любимый фильм по самому странному пересказу сюжета?',
  },
  {
    id: 'raid',
    title: 'Кто ты в рейде?',
    section: 'tests',
    topic: 'games',
    description: 'Собери группу, переживи пару вайпов и узнай свою роль в мире WoW.',
  },
  {
    id: 'choices',
    title: 'Сложные выборы',
    section: 'games',
    adult: true,
    description: 'Пинг 300 мс или 15 FPS. Мокрые носки или крошки в постели. Третьего не дано.',
  },
  {
    id: 'start',
    title: 'Старт Формулы-1',
    section: 'games',
    description: 'Дождись, когда погаснут все пять огней, и проверь свою реакцию.',
  },
  {
    id: 'color',
    title: 'Колба RGB',
    section: 'games',
    description: 'Повтори случайный оттенок за одну попытку. Получится попасть на 100%?',
  },
  {
    id: 'interface',
    title: 'Угадай игру по интерфейсу',
    section: 'games',
    description: 'Хватит пары иконок или кусочка мини-карты? Вспомни игру и найди её в каталоге.',
  },
  {
    id: 'memory',
    title: 'Пиксельная память',
    section: 'games',
    description: 'Открывай по две плитки и найди все пары за минимум ходов.',
  },
  {
    id: 'duel',
    title: 'Кинодуэль',
    section: 'games',
    description: 'Фильмы и мультфильмы из топ-250 Кинопоиска. Выбирай по одному из пары, пока не останется победитель.',
  },
] as const

export type Project = typeof projects[number]

export function catalogProjects(section: 'games' | 'tests', topic?: unknown) {
  const filter = topic === 'games' || topic === 'cinema' ? topic : undefined
  return projects.filter(project => project.section === section &&
    (project.section !== 'tests' || !filter || project.topic === filter))
}

export function isAdult(project: Project) {
  return 'adult' in project && project.adult
}

export function projectPath(project: Project) {
  return project.id === 'museum' ? '/museum' : '/' + project.section + '/' + project.id
}

export function projectTarget(project: Project, from: RouteLocationNormalizedLoaded): RouteLocationRaw {
  if (project.id === 'museum') return { path: '/museum' }
  return {
    path: from.name === 'favorites' ? '/favorites/' + project.id : projectPath(project),
    query: from.name === 'tests' ? from.query : {},
    state: { openedFromList: true },
  }
}

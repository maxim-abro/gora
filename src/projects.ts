import type { RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router'

export const projects = [
  {
    id: 'museum',
    title: 'Музей интернета',
    section: 'museum',
    description: 'Вспомни, как мы выходили в сеть, ставили статусы и писали в гостевых книгах.',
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
    description: 'Деньги, совесть и бессмертная улитка. Каждый раз выбирай один из двух вариантов.',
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
    description: 'Смешай три цвета и попробуй попасть в оттенок с точностью до единицы.',
  },
  {
    id: 'memory',
    title: 'Пиксельная память',
    section: 'games',
    description: 'Открывай по две плитки и найди все пары за минимум ходов.',
  },
] as const

export type Project = typeof projects[number]

export function isAdult(project: Project) {
  return 'adult' in project && project.adult
}

export function projectTarget(project: Project, from: RouteLocationNormalizedLoaded): RouteLocationRaw {
  if (project.id === 'museum') return { name: 'museum' }
  const inCollection = from.name === 'desktop' || from.name === 'favorites'
  return {
    name: inCollection ? from.name : project.section,
    params: { project: project.id },
    query: from.name === 'tests' ? from.query : {},
    state: { openedFromList: true },
  }
}

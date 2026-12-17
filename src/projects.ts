export const categories = ['Все', 'Игры', 'Тесты', 'Ретро', 'Эксперименты'] as const
export type Category = typeof categories[number]

export const projects = [
  {
    id: 'museum',
    title: 'Музей интернета',
    category: 'Ретро',
    description: 'Вспомни, как мы выходили в сеть, ставили статусы и писали в гостевых книгах.',
  },
  {
    id: 'cinema',
    title: 'Угадай фильм',
    category: 'Тесты',
    description: 'Узнаешь любимый фильм по самому странному пересказу сюжета?',
  },
  {
    id: 'raid',
    title: 'Кто ты в рейде?',
    category: 'Тесты',
    description: 'Собери группу, переживи пару вайпов и узнай свою роль в мире WoW.',
  },
  {
    id: 'start',
    title: 'Старт Формулы-1',
    category: 'Игры',
    description: 'Дождись, когда погаснут все пять огней, и проверь свою реакцию.',
  },
  {
    id: 'color',
    title: 'Колба RGB',
    category: 'Эксперименты',
    description: 'Смешай три цвета и попробуй попасть в оттенок с точностью до единицы.',
  },
  {
    id: 'memory',
    title: 'Пиксельная память',
    category: 'Игры',
    description: 'Открывай по две плитки и найди все пары за минимум ходов.',
  },
] as const satisfies readonly {
  id: string
  title: string
  category: Exclude<Category, 'Все'>
  description: string
}[]

export type Project = typeof projects[number]

import type frames from '@gora/shared/hero-frames.json'

export type RGB = [number, number, number]

export const categories = [
  { id: 'all', name: 'Все' },
  { id: 'games', name: 'Игры' },
  { id: 'movies', name: 'Фильмы' },
  { id: 'cartoons', name: 'Мультики' },
] as const
export type Category = (typeof categories)[number]['id']

export interface Hero {
  id: keyof typeof frames
  name: string
  category: Exclude<Category, 'all'>
  source: string
  detail: string
}

const heroes: Hero[] = [
  {
    id: 'mario',
    name: 'Марио',
    category: 'games',
    source: 'Super Mario',
    detail: 'комбинезона',
  },
  {
    id: 'crash',
    name: 'Краш Бандикут',
    category: 'games',
    source: 'Crash Bandicoot 4',
    detail: 'шорт',
  },
  {
    id: 'scorpion',
    name: 'Скорпион',
    category: 'games',
    source: 'Mortal Kombat 11',
    detail: 'жилета',
  },
  {
    id: 'rayman',
    name: 'Рейман',
    category: 'games',
    source: 'Rayman Legends',
    detail: 'толстовки',
  },
  {
    id: 'baron',
    name: 'Кровавый Барон',
    category: 'games',
    source: 'Ведьмак 3',
    detail: 'накидки',
  },
  {
    id: 'jimmy',
    name: 'Джимми Хопкинс',
    category: 'games',
    source: 'Bully',
    detail: 'школьной куртки',
  },
  {
    id: 'kratos',
    name: 'Кратос',
    category: 'games',
    source: 'God of War',
    detail: 'татуировки',
  },
]

export function heroesIn(category: Category) {
  return heroes.filter(hero => category === 'all' || hero.category === category)
}

export function shuffledHeroes(category: Category, previousId?: string) {
  const order = heroesIn(category)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  // Keep the last hero of the previous game from immediately appearing again.
  if (order.length > 1 && order[0].id === previousId) {
    const j = 1 + Math.floor(Math.random() * (order.length - 1))
    ;[order[0], order[j]] = [order[j], order[0]]
  }
  return order
}

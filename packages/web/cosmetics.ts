import type { CosmeticItem, CosmeticSlot, CosmeticStyle, PackTheme, Rarity } from '@gora/shared'

export const themes = {
  frost: {
    title: 'Полярная ночь',
    frames: ['cut', 'circle', 'oct', 'circle', 'oct'],
    ink: '#49ebff',
    deep: '#1554ac',
    names: ['Иней', 'Мята', 'Айсберг', 'Аврора', 'Полярная звезда'],
    colors: ['#e0f4ff', '#74ffd2', '#61caff', '#bd9aff', '#ffde80'],
  },
  neon: {
    title: 'Неон-сити',
    frames: ['cut', 'square', 'circle', 'cut', 'cut'],
    ink: '#ff80ed',
    deep: '#8421d9',
    names: ['Хром', 'Матрица', 'Импульс', 'Ультрафиолет', 'Сверхновая'],
    colors: ['#f8eaff', '#89ff80', '#8baaff', '#fa84ff', '#ffc058'],
  },
  sun: {
    title: 'Затерянный храм',
    frames: ['square', 'circle', 'cut', 'oct', 'circle'],
    ink: '#ffb548',
    deep: '#cd4122',
    names: ['Кварц', 'Нефрит', 'Лазурит', 'Аметист', 'Сердце солнца'],
    colors: ['#fff2d8', '#c0ff78', '#63e0ff', '#e1a3ff', '#ffaf53'],
  },
  forest: {
    title: 'Зачарованный лес',
    frames: ['cut', 'square', 'oct', 'circle', 'circle'],
    ink: '#82f6af',
    deep: '#075c43',
    names: ['Утренний туман', 'Грибная поляна', 'Водопад', 'Глициния', 'Древо жизни'],
    colors: ['#c5ded0', '#a0f451', '#42efff', '#f6a0ff', '#ffe879'],
  },
  racing: {
    title: 'Гран-при',
    frames: ['cut', 'circle', 'oct', 'square', 'cut'],
    ink: '#54e9ff',
    deep: '#124db4',
    names: ['Гавань Монако', 'Дождевые шины', 'О Руж', 'Пит-стоп', 'Ночной финиш'],
    colors: ['#ff9b50', '#d2a2ff', '#56efa2', '#ff7277', '#2af5ff'],
  },
  newyear: {
    title: 'Новый год',
    frames: ['circle', 'circle', 'circle', 'circle', 'circle'],
    ink: '#ff9dbf',
    deep: '#9e164f',
    names: ['Мандарины', 'Ёлка на площади', 'Пряничный город', 'Бой курантов', 'Новогодний салют'],
    colors: ['#ffa34d', '#53e6ac', '#ff829d', '#8ccaff', '#ff73d1'],
  },
  magic: {
    title: 'Гарри Поттер',
    frames: ['circle', 'circle', 'circle', 'circle', 'circle'],
    ink: '#c4adff',
    deep: '#503395',
    names: ['Совиная почта', 'Хогвартс-экспресс', 'Зельеварение', 'Большой зал', 'Хогвартс'],
    colors: ['#ffcc89', '#ff7772', '#58f19c', '#c19aff', '#73fff2'],
  },
  citadel: {
    title: 'Последний рейд',
    frames: ['circle', 'circle', 'circle', 'circle', 'circle'],
    ink: '#f99bff',
    deep: '#701693',
    names: ['Привал', 'Стражи моста', 'Горнило', 'Врата Бездны', 'Затмение дракона'],
    colors: ['#ffb96a', '#96caff', '#ff7452', '#4df2cf', '#f78bff'],
  },
  ruins: {
    title: 'После людей',
    frames: ['circle', 'circle', 'circle', 'circle', 'circle'],
    ink: '#67ffcb',
    deep: '#064b58',
    names: ['Шоссе на рассвете', 'Конечная станция', 'Парк без билетов', 'Последний сигнал', 'Северное сияние'],
    colors: ['#ffa581', '#7feec0', '#ffe375', '#ff7a99', '#58ffdb'],
  },
  vhs: {
    title: 'Видеопрокат 90-х',
    frames: ['circle', 'circle', 'circle', 'circle', 'circle'],
    ink: '#77f0ff',
    deep: '#a91b67',
    names: ['Второй джойстик', 'Сторона Б', 'На двое суток', 'Антенны на крыше', 'Ночной сеанс'],
    colors: ['#ffce87', '#ff89e6', '#77f4b2', '#ff905c', '#69eaff'],
  },
} satisfies Record<PackTheme, object>
export const rarities = {
  common: { label: 'Обычный', color: '#e5ecf6' },
  uncommon: { label: 'Необычный', color: '#73ef91' },
  rare: { label: 'Редкий', color: '#70b6ff' },
  epic: { label: 'Эпический', color: '#d79bff' },
  legendary: { label: 'Легендарный', color: '#ffbb47' },
} satisfies Record<Rarity, object>
export const slots = { frame: 'Рамка', background: 'Фон', nickname: 'Цвет ника' } satisfies Record<
  CosmeticSlot,
  string
>
export const tiers = Object.keys(rarities) as Rarity[]
export const collections = Object.keys(themes) as PackTheme[]
export const slotKeys = Object.keys(slots) as CosmeticSlot[]
export const tier = (style: CosmeticStyle) => tiers.indexOf(style.rarity)
export const itemName = (style: CosmeticStyle) => themes[style.theme].names[tier(style)]
export const tint = (style: CosmeticStyle) => themes[style.theme].colors[tier(style)]
export const frameShape = (style: CosmeticStyle) => themes[style.theme].frames[tier(style)]
export const artPath = (style: CosmeticStyle, kind: 'frame' | 'scene') =>
  `/cosmetics/${style.theme}-${style.rarity}-${kind}.png`

export function stackInventory(items: readonly CosmeticItem[], selected: Record<string, string> = {}) {
  const groups = new Map<string, CosmeticItem[]>()
  for (const item of items) {
    const key = `${item.theme}:${item.slot}:${item.rarity}`
    const copies = groups.get(key)
    if (copies) copies.push(item)
    else groups.set(key, [item])
  }

  // The API lists newest first. Keep the worn copy actionable even after a new drop.
  return Array.from(groups, ([key, copies]) => {
    const picked = copies.find((copy) => copy.id === selected[key])
    const worn = copies.find((copy) => copy.equipped)
    const item = picked ?? worn ?? copies[0]!
    return { key, item, copies, keep: worn ?? item }
  })
}

export function nickAttrs(style?: CosmeticStyle) {
  if (!style) return
  const color = tint(style)
  return {
    style: { color, textShadow: style.rarity === 'epic' ? '0 0 14px ' + color + '88' : undefined },
    'data-legendary-nick': style.rarity === 'legendary' ? style.theme : undefined,
  }
}

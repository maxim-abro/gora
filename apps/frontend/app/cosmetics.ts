import type { CosmeticSlot, CosmeticStyle, PackTheme, Rarity } from '@gora/shared'

export const themes = {
  frost: {
    title: 'Полярная ночь',
    ink: '#49ebff',
    deep: '#1554ac',
    names: ['Иней', 'Мята', 'Айсберг', 'Аврора', 'Полярная звезда'],
    colors: ['#e0f4ff', '#74ffd2', '#61caff', '#bd9aff', '#ffde80'],
  },
  neon: {
    title: 'Неон-сити',
    ink: '#ff80ed',
    deep: '#8421d9',
    names: ['Хром', 'Матрица', 'Импульс', 'Ультрафиолет', 'Сверхновая'],
    colors: ['#f8eaff', '#89ff80', '#8baaff', '#fa84ff', '#ffc058'],
  },
  sun: {
    title: 'Затерянный храм',
    ink: '#ffb548',
    deep: '#cd4122',
    names: ['Кварц', 'Нефрит', 'Лазурит', 'Аметист', 'Сердце солнца'],
    colors: ['#fff2d8', '#c0ff78', '#63e0ff', '#e1a3ff', '#ffaf53'],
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
export function nickStyle(style?: CosmeticStyle) {
  if (!style) return
  const color = tint(style)
  return { color, textShadow: tier(style) >= 3 ? '0 0 14px ' + color + '88' : undefined }
}

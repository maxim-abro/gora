import type { UserChangeField, UserChangeKind } from '@gora/shared'
import { itemName, slots } from '@gora/web/cosmetics'

export const actions: Record<UserChangeKind, string> = {
  inventory: 'Инвентарь',
  reset: 'Полный сброс',
  progress: 'Прогресс',
  role: 'Смена роли',
  block: 'Блокировка',
  unblock: 'Разблокировка',
  revoke: 'Завершение сеансов',
}
const fields = { items: 'Вещи', designs: 'Дизайны', badges: 'Достижения', xp: 'XP', balance: 'Гемы', level: 'Уровень', blocked: 'Доступ', role: 'Роль', sessions: 'Активные сеансы' }
export function fieldLabel(change: UserChangeField) {
  if (change.field === 'inventory') {
    const { action, item } = change
    if (action === 'clear' || !item) return 'Очистка инвентаря'
    const label = action === 'grant' ? 'Выдача' : 'Удаление'
    return label + ' · ' + slots[item.slot] + ' «' + itemName(item) + '»' + (item.serial ? ' №' + item.serial : '')
  }
  return change.field === 'achievement' ? '«' + change.title + '»' : fields[change.field]
}
export function displayValue(change: UserChangeField, side: 'before' | 'after') {
  switch (change.field) {
    case 'role': return change[side] === 'admin' ? 'Администратор' : 'Пользователь'
    case 'blocked': return change[side] ? 'Заблокирован' : 'Открыт'
    case 'achievement': return change[side] ? 'Открыто' : 'Закрыто'
    default: return change[side]?.toLocaleString('ru-RU') ?? 'Нет данных'
  }
}

const date = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
})
export const moscowTime = (iso: string) => date.format(new Date(iso))

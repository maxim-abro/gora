import {
  Coins,
  Feather,
  Footprints,
  Heart,
  HeartPulse,
  MoveHorizontal,
  Shield,
  Sword,
  Zap,
} from '@lucide/vue'
import type { Perk } from '@gora/shared/expedition.mjs'

type Talent = {
  name: string
  icon: typeof Sword
  color: string
  effect: string
  value: (rank: number) => string
  row: number
  column: number
}

const combat = '#ffa492',
  support = '#ffdb78',
  mobility = '#80dfff'
export const talents: Record<Perk, Talent> = {
  heart: {
    name: 'Выносливость',
    icon: Heart,
    color: '#ff8daa',
    row: 1,
    column: 2,
    effect: 'Начинай каждый поход с дополнительным сердцем за каждый ранг.',
    value: n => 3 + n + ' ♥',
  },
  sword: {
    name: 'Закалка стали',
    icon: Sword,
    color: combat,
    row: 2,
    column: 1,
    effect: 'Каждый ранг добавляет единицу урона при ударе мечом.',
    value: n => String(1 + n),
  },
  purse: {
    name: 'Старатель',
    icon: Coins,
    color: support,
    row: 2,
    column: 2,
    effect: 'Получай больше золота за находки и победы. Добыча округляется вниз.',
    value: n => '+' + n * 35 + '%',
  },
  boots: {
    name: 'Горные ботинки',
    icon: Footprints,
    color: mobility,
    row: 2,
    column: 3,
    effect: 'Отталкивайся сильнее и забирайся на более высокие уступы.',
    value: n => ['100%', '115%', '133%'][n],
  },
  reach: {
    name: 'Длинный клинок',
    icon: MoveHorizontal,
    color: combat,
    row: 3,
    column: 1,
    effect: 'Увеличь дальность удара, чтобы раньше доставать врагов и сбивать снаряды.',
    value: n => 48 + n * 13 + ' px',
  },
  sun: {
    name: 'Солнечный щит',
    icon: Shield,
    color: support,
    row: 3,
    column: 2,
    effect: 'В начале каждого склона получай щит. Каждый заряд поглощает один удар.',
    value: n => ['Без щита', '1 заряд', '2 заряда'][n],
  },
  dash: {
    name: 'Второе дыхание',
    icon: Zap,
    color: mobility,
    row: 3,
    column: 3,
    effect: 'Совершай второй рывок в воздухе до следующего приземления.',
    value: n => (n ? '2 рывка' : '1 рывок'),
  },
  blood: {
    name: 'Оберег охотника',
    icon: HeartPulse,
    color: combat,
    row: 4,
    column: 1,
    effect: 'Восстанавливай одно сердце за серию побед над врагами.',
    value: n => ['Нет', 'За 5 врагов', 'За 2 врагов'][n],
  },
  feather: {
    name: 'Перо орла',
    icon: Feather,
    color: mobility,
    row: 4,
    column: 3,
    effect: 'Прыгни ещё раз в воздухе, чтобы дотянуться до уступа или спастись от падения.',
    value: n => (n ? '3 прыжка' : '2 прыжка'),
  },
}

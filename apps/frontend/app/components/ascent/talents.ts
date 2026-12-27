import {
  Bomb,
  Crosshair,
  Swords,
  Focus,
  Coins,
  Droplet,
  Gem,
  Magnet,
  Orbit,
  Repeat2,
  Sparkles,
  Waves,
  Wind,
  Feather,
  Footprints,
  Heart,
  HeartPulse,
  MoveHorizontal,
  Shield,
  Sword,
  Zap,
} from '@lucide/vue'
import { critChance, critDamage, type Perk, type Technique } from '@gora/shared/expedition.mjs'

type Talent = {
  name: string
  icon: typeof Sword
  color: string
  effect: string
  value: (rank: number) => string
}

const combat = '#ffa492',
  support = '#ffdb78',
  mobility = '#80dfff'

export const branches = { sword: 'Бой', purse: 'Добыча', boots: 'Ловкость' }
export type Branch = keyof typeof branches
function technique(color: string, icon: typeof Sword, name: string, effect: string): Talent {
  return { color, icon, name, effect, value: rank => (rank ? 'Изучен' : 'Не изучен') }
}
export const talents: Record<Perk, Talent> = {
  heart: {
    name: 'Выносливость',
    icon: Heart,
    color: '#ff8daa',
    effect: 'Начинай каждый поход с дополнительным сердцем за каждый ранг.',
    value: n => 3 + n + ' ♥',
  },
  sword: {
    name: 'Урон меча',
    icon: Sword,
    color: combat,
    effect: 'Каждый ранг добавляет единицу урона при ударе мечом.',
    value: n => String(1 + n),
  },
  crit: {
    name: 'Шанс крита',
    icon: Crosshair,
    color: combat,
    effect:
      'Крит срабатывает при попадании мечом. Первый ранг даёт шанс 5%, пятый — 25%. Силу крита можно улучшать отдельно.',
    value: n => critChance(n) + '%',
  },
  precision: {
    name: 'Сила крита',
    icon: Focus,
    color: combat,
    effect: 'Увеличь дополнительный урон критического удара мечом. Бонус складывается с уроном от приёмов.',
    value: n => '+' + critDamage(n),
  },
  impact: {
    name: 'Натиск',
    icon: Swords,
    color: mobility,
    effect: 'Рывок и прыжок на врага наносят больше урона. Можно одновременно ударить мечом.',
    value: n => String(1 + n),
  },
  purse: {
    name: 'Старатель',
    icon: Coins,
    color: support,
    effect: 'Получай больше золота за находки и победы. Добыча округляется вниз.',
    value: n => '+' + n * 35 + '%',
  },
  boots: {
    name: 'Горные ботинки',
    icon: Footprints,
    color: mobility,
    effect: 'Отталкивайся сильнее и забирайся на более высокие уступы.',
    value: n => ['100%', '115%', '133%'][n],
  },
  combo: technique(
    combat,
    Repeat2,
    'Серия',
    'Каждое третье попадание мечом наносит на 2 урона больше. Можно менять цели. Счёт начинается заново на каждом склоне.',
  ),
  magnet: technique(
    support,
    Magnet,
    'Магнит',
    'Подбирай монеты в радиусе 108 пикселей. Можно пролететь над уступом и забрать золото.',
  ),
  reach: {
    name: 'Длинный клинок',
    icon: MoveHorizontal,
    color: combat,
    effect: 'Увеличь дальность удара, чтобы раньше доставать врагов и сбивать снаряды.',
    value: n => 48 + n * 13 + ' px',
  },
  sun: {
    name: 'Солнечный щит',
    icon: Shield,
    color: support,
    effect: 'В начале каждого склона получай щит. Каждый заряд поглощает один удар.',
    value: n => ['Без щита', '1 заряд', '2 заряда'][n],
  },
  dash: {
    name: 'Второе дыхание',
    icon: Zap,
    color: mobility,
    effect: 'Совершай второй рывок в воздухе до следующего приземления.',
    value: n => (n ? '2 рывка' : '1 рывок'),
  },
  sweep: technique(
    combat,
    Orbit,
    'Вихрь',
    'Взмах меча задевает врагов и за спиной. Дальность с обеих сторон зависит от «Длинного клинка».',
  ),
  gild: technique(
    support,
    Gem,
    'Златосталь',
    'Монета заряжает меч. Следующее попадание наносит на 2 урона больше. Запас — один заряд.',
  ),
  spark: technique(
    mobility,
    Sparkles,
    'Молния',
    'После рывка есть 1,5 секунды на усиленное попадание мечом. Оно нанесёт на 2 урона больше.',
  ),
  vault: technique(
    mobility,
    Wind,
    'Подхват',
    'Попадание рывком возвращает один потраченный воздушный прыжок. Так можно продолжить полёт.',
  ),
  blood: {
    name: 'Оберег охотника',
    icon: HeartPulse,
    color: combat,
    effect: 'Восстанавливай одно сердце за серию побед над врагами.',
    value: n => ['Нет', 'За 5 побед', 'За 3 победы'][n],
  },
  feather: {
    name: 'Перо орла',
    icon: Feather,
    color: mobility,
    effect: 'Прыгни ещё раз в воздухе, чтобы дотянуться до уступа или спастись от падения.',
    value: n => (n ? '3 прыжка' : '2 прыжка'),
  },
  leech: technique(
    combat,
    Droplet,
    'Жатва',
    'Когда у тебя одно сердце, победа над врагом вернёт ещё одно. Срабатывает раз за склон.',
  ),
  bomb: technique(
    support,
    Bomb,
    'Порох',
    'Открывай сундуки даже под охраной. Взрыв наносит 4 урона всем врагам в радиусе 160 пикселей.',
  ),
  quake: technique(
    mobility,
    Waves,
    'Обвал',
    'Отскакивай от врага выше обычного. Ударная волна наносит 2 урона остальным врагам в радиусе 160 пикселей.',
  ),
}

export const upgrades = [
  'heart',
  'sword',
  'purse',
  'boots',
  'crit',
  'precision',
  'reach',
  'impact',
  'sun',
  'dash',
  'blood',
  'feather',
] as const satisfies readonly Perk[]

export const presets: { name: string; moves: [Technique, Technique, Technique]; play: string }[] = [
  {
    name: 'Гроза казны',
    moves: ['magnet', 'gild', 'spark'],
    play: 'Схвати монету на лету и рванись к врагу. Если ударить мечом за 1,5 секунды, оба заряда дадут суммарно +4 к урону.',
  },
  {
    name: 'Подрывник',
    moves: ['magnet', 'bomb', 'leech'],
    play: 'Врывайся в охраняемый тайник. Если взрыв добьёт врага, когда у тебя одно сердце, «Жатва» вернёт ещё одно.',
  },
  {
    name: 'Дуэлянт',
    moves: ['combo', 'sweep', 'spark'],
    play: 'Набери два попадания, проскочи за спину врага и сразу ударь. «Вихрь» достанет цель, а «Серия» и «Молния» добавят 4 урона.',
  },
  {
    name: 'Сокол',
    moves: ['spark', 'vault', 'quake'],
    play: 'Потрать второй прыжок и врежься во врага рывком. Используй вернувшийся прыжок и приземлись на голову следующего.',
  },
  {
    name: 'Охотник',
    moves: ['combo', 'sweep', 'leech'],
    play: 'Собирай врагов вокруг себя и бей сразу в обе стороны. Каждая задетая цель приближает усиленный удар, а «Жатва» страхует на последнем сердце.',
  },
  {
    name: 'Первая вылазка',
    moves: ['combo', 'magnet', 'spark'],
    play: 'Три начальных приёма из разных веток. Собирай золото на ходу, пробивайся рывком и добивай врагов серией ударов.',
  },
]

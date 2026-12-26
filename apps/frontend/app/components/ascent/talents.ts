import {
  Anvil,
  ArrowUpFromLine,
  Bomb,
  ChevronsRight,
  Coins,
  Droplet,
  Flame,
  Gem,
  HeartPlus,
  KeyRound,
  Magnet,
  Orbit,
  Repeat2,
  ShieldAlert,
  ShieldPlus,
  Skull,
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
import type { Perk, Technique } from '@gora/shared/expedition.mjs'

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
// Node positions follow the shared prerequisites. Order determines siblings from left to right.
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
    name: 'Закалка стали',
    icon: Sword,
    color: combat,
    effect: 'Каждый ранг добавляет единицу урона при ударе мечом.',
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
  ram: technique(
    mobility,
    ChevronsRight,
    'Таран',
    'Попадание рывком наносит на 2 урона больше. Во время рывка можно одновременно бить мечом.',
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
  fury: technique(
    combat,
    Flame,
    'Ярость',
    'Пока осталось одно или два сердца, каждое попадание мечом наносит на 1 урон больше.',
  ),
  pick: technique(
    support,
    KeyRound,
    'Отмычка',
    'Открывай сундуки под охраной. Пройди рывком сквозь стража и забери добычу.',
  ),
  stomp: technique(
    mobility,
    Anvil,
    'Топот',
    'Прыжок на голову врага наносит на 2 урона больше. Бонус складывается с ударом меча.',
  ),
  sweep: technique(
    combat,
    Orbit,
    'Вихрь',
    'Взмах меча задевает врагов и за спиной. Дальность с обеих сторон зависит от «Длинного клинка».',
  ),
  execute: technique(
    combat,
    Skull,
    'Казнь',
    'Если у цели осталась треть здоровья или меньше, меч наносит на 2 урона больше. Работает и на боссах.',
  ),
  gild: technique(
    support,
    Gem,
    'Златосталь',
    'Монета заряжает меч. Следующее попадание наносит на 2 урона больше. Запас — один заряд.',
  ),
  mint: technique(
    support,
    ShieldPlus,
    'Чеканка',
    'Пятая монета на каждом склоне даёт один заряд щита. Максимум — два заряда.',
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
    value: n => ['Нет', 'За 5 врагов', 'За 2 врагов'][n],
  },
  feather: {
    name: 'Перо орла',
    icon: Feather,
    color: mobility,
    effect: 'Прыгни ещё раз в воздухе, чтобы дотянуться до уступа или спастись от падения.',
    value: n => (n ? '3 прыжка' : '2 прыжка'),
  },
  revenge: technique(
    combat,
    ShieldAlert,
    'Отплата',
    'В первые полсекунды после получения урона меч наносит на 2 урона больше. Работает и при потере щита.',
  ),
  leech: technique(
    combat,
    Droplet,
    'Жатва',
    'Победи врага с последним сердцем и восстанови одно сердце. Срабатывает раз за склон.',
  ),
  cache: technique(
    support,
    HeartPlus,
    'Провиант',
    'Каждый открытый сундук восстанавливает до двух сердец. Можно взять вместе с «Отмычкой».',
  ),
  bomb: technique(
    support,
    Bomb,
    'Порох',
    'При открытии сундука взрыв наносит 4 урона врагам в радиусе 160 пикселей. Герой не пострадает.',
  ),
  spring: technique(
    mobility,
    ArrowUpFromLine,
    'Пружина',
    'Отскакивай от головы врага выше обычного, чтобы достать до верхнего уступа.',
  ),
  quake: technique(
    mobility,
    Waves,
    'Обвал',
    'Прыжок на голову врага наносит 2 урона остальным врагам в радиусе 160 пикселей.',
  ),
}

export const presets: { name: string; moves: [Technique, Technique, Technique]; play: string }[] = [
  {
    name: 'Гроза казны',
    moves: ['magnet', 'gild', 'spark'],
    play: 'Схвати монету на лету и рванись к врагу. Если ударить мечом за 1,5 секунды, оба заряда дадут суммарно +4 к урону.',
  },
  {
    name: 'Подрывник',
    moves: ['pick', 'bomb', 'cache'],
    play: 'Влетай рывком в охраняемый сундук. Ты получишь золото и лечение, а охрану накроет взрывом.',
  },
  {
    name: 'Берсерк',
    moves: ['fury', 'revenge', 'leech'],
    play: 'На последнем сердце контратакуй за полсекунды. Удар получит +3 к урону, а первое добивание вернёт сердце.',
  },
  {
    name: 'Лавина',
    moves: ['stomp', 'quake', 'spring'],
    play: 'Прыгай в самую гущу врагов. Удар по голове заденет соседей, а высокий отскок позволит выбрать следующую цель.',
  },
  {
    name: 'Дуэлянт',
    moves: ['combo', 'sweep', 'execute'],
    play: 'Бей по обе стороны от себя. Разгоняй серию на мелких врагах и прибереги третье попадание для раненого стража.',
  },
  {
    name: 'Сокол',
    moves: ['ram', 'vault', 'spark'],
    play: 'Потрать второй прыжок и врежься во врага в воздухе. Используй вернувшийся прыжок и ударь мечом за 1,5 секунды.',
  },
  {
    name: 'Золотая броня',
    moves: ['magnet', 'mint', 'revenge'],
    play: 'Подбери пять монет над уступами. Когда противник собьёт заряд щита, сразу ответь усиленным ударом.',
  },
  {
    name: 'Первая вылазка',
    moves: ['combo', 'magnet', 'ram'],
    play: 'Три начальных приёма из разных веток. Собирай золото на ходу, пробивайся рывком и добивай врагов серией ударов.',
  },
]

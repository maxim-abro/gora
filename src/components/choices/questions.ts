type Option = { id: string, text: string }
type Dilemma = { id: string, options: [Option, Option] }

// Stable IDs keep progress and votes independent of wording and presentation order.
export const questions: Dilemma[] = [
  {
    id: 'limbs',
    options: [
      { id: 'arms', text: 'Остаться без рук' },
      { id: 'legs', text: 'Остаться без ног' },
    ],
  },
  {
    id: 'accidents',
    options: [
      { id: 'pee', text: 'Постоянно обоссываться' },
      { id: 'poop', text: 'Постоянно обсираться' },
    ],
  },
  {
    id: 'jackpot',
    options: [
      { id: 'now', text: '1 000 000 $ прямо сейчас' },
      { id: 'yearly', text: '50 000 $ каждый год до конца жизни' },
    ],
  },
  {
    id: 'ambush',
    options: [
      { id: 'goose', text: 'Каждое утро драться с гусём' },
      { id: 'kangaroo', text: 'Раз в год драться с кенгуру в случайный день' },
    ],
  },
  {
    id: 'lag',
    options: [
      { id: 'ping', text: 'Во всех играх пинг 300 мс' },
      { id: 'fps', text: 'Во всех играх максимум 15 FPS' },
    ],
  },
  {
    id: 'discomfort',
    options: [
      { id: 'socks', text: 'Всегда ходить в мокрых носках' },
      { id: 'crumbs', text: 'Всегда спать на простыне в крошках' },
    ],
  },
  {
    id: 'transport',
    options: [
      { id: 'teleport', text: 'Телепортироваться, но без одежды и вещей' },
      { id: 'flight', text: 'Летать, но со скоростью пешехода' },
    ],
  },
  {
    id: 'catchphrase',
    options: [
      { id: 'meow', text: 'Заканчивать каждую фразу словом «мяу»' },
      { id: 'greeting', text: 'Начинать любой разговор с «Ну чё, суки»' },
    ],
  },
  {
    id: 'price',
    options: [
      { id: 'finger', text: 'Отдать мизинец за 10 миллионов рублей' },
      { id: 'years', text: 'Отдать пять лет жизни за 100 миллионов рублей' },
    ],
  },
  {
    id: 'sound-effects',
    options: [
      { id: 'windows', text: 'Пердеть со звуком запуска Windows XP' },
      { id: 'alarm', text: 'Икать со звуком автосигнализации' },
    ],
  },
  {
    id: 'office',
    options: [
      { id: 'call', text: 'Назвать начальника «папочкой» на общем созвоне' },
      { id: 'mail', text: 'Месяц подписывать рабочие письма «Целую в попу»' },
    ],
  },
  {
    id: 'travel',
    options: [
      { id: 'flights', text: 'Бесплатно летать в любую точку мира' },
      { id: 'hotels', text: 'Бесплатно жить в любом отеле мира' },
    ],
  },
  {
    id: 'undo',
    options: [
      { id: 'seconds', text: 'Сколько угодно раз отматывать время на 10 секунд' },
      { id: 'save', text: 'Один раз загрузиться в любой день своей жизни' },
    ],
  },
  {
    id: 'confinement',
    options: [
      { id: 'solitary', text: 'Год в одиночной камере' },
      { id: 'reality', text: 'Десять лет на проекте «Дом-2»' },
    ],
  },
  {
    id: 'climax',
    options: [
      { id: 'ads', text: 'Смотреть минуту рекламы перед каждым оргазмом' },
      { id: 'horde', text: 'При каждом оргазме орать «За Орду!»' },
    ],
  },
  {
    id: 'wake-up',
    options: [
      { id: 'city', text: 'Каждое утро просыпаться где попало в своём городе' },
      { id: 'abroad', text: 'Раз в год просыпаться в чужой стране без документов' },
    ],
  },
  {
    id: 'disgust',
    options: [
      { id: 'drink', text: 'Выпить стакан воды из унитаза в поезде' },
      { id: 'eat', text: 'Съесть комок волос из слива в общаге' },
    ],
  },
  {
    id: 'honesty',
    options: [
      { id: 'truth', text: 'Всегда говорить только правду' },
      { id: 'trust', text: 'Верить всему, что тебе говорят' },
    ],
  },
  {
    id: 'pain',
    options: [
      { id: 'lego', text: 'Каждый день наступать босиком на LEGO' },
      { id: 'toe', text: 'Раз в неделю биться мизинцем о тумбочку' },
    ],
  },
  {
    id: 'perks',
    options: [
      { id: 'sleep', text: 'Высыпаться за два часа' },
      { id: 'food', text: 'Есть сколько угодно и не толстеть' },
    ],
  },
]

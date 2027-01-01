import type { Achievement } from '@gora/shared';

export const heroes = {
  mario: { goal: [27, 86, 214], original: '0f98a2f8a2ee9ea51d52.webp' },
  crash: { goal: [12, 107, 149], original: '0988e018cb171d49e59c.webp' },
  scorpion: { goal: [125, 96, 35], original: '43aaa8796536eecce8cd.webp' },
  rayman: { goal: [69, 44, 73], original: '0c8cc8d0f83f8e054a1b.webp' },
  baron: { goal: [151, 3, 2], original: '011ab4904a0a843d188d.webp' },
  jimmy: { goal: [34, 35, 59], original: '78f4d740208e76304910.webp' },
  kratos: { goal: [121, 78, 75], original: '96e3aa1a2e8d6be85b27.webp' },
};

export function accuracy(goal: number[], mix: number[]) {
  const diff = goal.reduce((sum, channel, i) => sum + Math.abs(channel - mix[i]), 0);
  return Math.round(((765 - diff) * 1000) / 765);
}

export const colorLimit = 10;
export const xpPerCrystal = 5;
export const earnedCrystals = (activityXp: number) => Math.floor(activityXp / xpPerCrystal);
export type Stats = {
  articles?: number;
  firstRelease?: boolean;
  highestLevel?: number | null;
  trained?: boolean;
  trailMaster?: boolean;
  trailBuild?: boolean;
  trailCrit?: boolean;
  trailSummit?: boolean;
  ascents?: number;
  eruptions?: number;
  climbs?: number;
  interfaceWins?: number;
  interfaceHintWins?: number;
  interfacePlayed?: number;
  xpAdjustment?: number;
  granted?: string[];
  revoked?: string[];
  privacyCheck?: number;
  packs: number;
  fivePacks?: boolean;
  styled: boolean;
  sold?: boolean;
  crafted?: boolean;
  forest?: boolean;
  collection?: {
    designs: number;
    themes: number;
    rarities: number;
    bestSeries: number;
    byTheme: Record<string, number>;
    bestSet: number;
    epic: boolean;
    legendary: boolean;
  } | null;
  votes: number;
  published: number;
  starts: number;
  fast: number;
  bestFiveTotal: number | null;
  wins: number;
  efficient: number;
  quizzes: number;
  tests: number;
  perfect: number;
  raids: number;
  duels: number;
  duelCredits: number;
  duelCategories: number;
  largestDuel: number;
  earnedExplorer: boolean;
  portraits: number;
  heroes: number;
  accurate: number;
  colors: number;
  precise: number;
};

// Level 1 starts at 0 XP. Each following step costs 50 more than the last.
export function levelAt(xp: number) {
  const level = 1 + Math.floor((Math.sqrt(9 + (4 * xp) / 25) - 3) / 2);
  const floor = 25 * (level - 1) * (level + 2);
  return { level, xp, floor, next: floor + 50 * (level + 1) };
}

const frameNames = [
  'Каменная тропа',
  'Медный перевал',
  'Лесной страж',
  'Ледяной пик',
  'Солнечный венец',
  'Грозовой хребет',
  'Аметистовая корона',
  'Сердце вулкана',
  'Полярное сияние',
  'Владыка вершин',
];
export const frameLevels = frameNames.map((_, i) => (i + 1) * 10);

// Level one is the starting state. Each fifth promotion milestone replaces one pack with three.
export function packsThrough(level: number) {
  return Math.max(0, level - 1) + 2 * Math.floor(level / 5);
}

function series(id: string, name: string, stages: Achievement[]): Achievement[] {
  return stages.map((badge, index) => ({
    ...badge,
    tier: { series: id, name, step: index + 1, steps: stages.length },
  }));
}

export const interfaceXp = { solo: 10, assisted: 5 } as const;

export function progress(s: Stats) {
  const withHint = s.interfaceHintWins ?? 0;
  const sources = [
    { label: 'Первая отметка «Прочитано» у статьи о франшизе', count: s.articles ?? 0, xp: 5 },
    { label: 'Ответ на новый вопрос в «Сложных выборах»', count: s.votes, xp: 5 },
    { label: 'Персонаж в игре «Угадай цвет»', count: s.portraits, xp: 10 },
    {
      label: 'Верный ответ в «Угадай игру по интерфейсу» без подсказки',
      count: (s.interfaceWins ?? 0) - withHint,
      xp: interfaceXp.solo,
    },
    {
      label: 'Верный ответ в «Угадай игру по интерфейсу» с подсказкой',
      count: withHint,
      xp: interfaceXp.assisted,
    },
    { label: 'Пройденный тест', count: s.quizzes, xp: 25 },
    { label: 'Оттенок в «Колбе RGB»', count: s.colors, xp: 5 },
    { label: 'Успешный старт Ф1', count: s.starts, xp: 5 },
    { label: 'Победа в «Пиксельной памяти»', count: s.wins, xp: 30 },
    {
      label: 'Первый новый турнир дня в каждой подборке «Кинодуэли»',
      count: s.duelCredits,
      xp: 25,
    },
    { label: 'Первые 100 м за день в классическом «Восхождении»', count: s.ascents ?? 0, xp: 25 },
    { label: 'Первый лагерь за день в «Восхождении»', count: s.eruptions ?? 0, xp: 25 },
    ...(s.climbs ? [{ label: 'Архивные подъёмы', count: s.climbs, xp: 25 }] : []),
    { label: 'Одобренный вопрос', count: s.published, xp: 40 },
  ];
  if (s.privacyCheck) sources.push({ label: 'Архивная награда', count: 1, xp: 5 });
  const base = sources.reduce((sum, item) => sum + item.count * item.xp, 0);
  const games = Math.min(
    6,
    [
      s.votes,
      s.portraits,
      s.colors,
      s.starts,
      s.wins,
      s.duels,
      s.interfaceWins,
      s.ascents || s.eruptions || s.climbs,
    ].filter(Boolean).length,
  );
  // Keep the bonus earned under the original five-game requirement.
  const legacyExplorer = s.earnedExplorer && !s.duels;
  const badge = (
    id: string,
    title: string,
    description: string,
    project: string,
    value: number,
    target = 1,
    bonus = 15,
  ) => ({
    id,
    title,
    description,
    project,
    value: Math.min(value, target),
    target,
    bonus,
    unlocked: value >= target,
  });
  const collection = s.collection;
  const designs = collection?.designs ?? 0;
  const achievements: Achievement[] = [
    badge(
      'origins',
      'У истоков',
      'Найди первый выпуск в истории версий и отметь его как прочитанный.',
      'versions',
      Number(!!s.firstRelease),
      1,
      10,
    ),
    badge(
      'archivist',
      'Летописец',
      'Отметь три разные статьи о франшизах как прочитанные.',
      'franchises',
      s.articles ?? 0,
      3,
      15,
    ),
    badge(
      'collector',
      'Коллекционер',
      'Открой первый пак в магазине.',
      'shop',
      Number(s.packs > 0),
      1,
      15,
    ),
    badge(
      'stylist',
      'Свой стиль',
      'Надень одновременно рамку, фон и цвет никнейма.',
      'inventory',
      Number(s.styled),
      1,
      25,
    ),
    badge(
      'buyback',
      'Ничего лишнего',
      'Впервые продай дубликаты в инвентаре.',
      'inventory',
      Number(!!s.sold),
    ),
    badge(
      'craft',
      'Кузнец',
      'Создай первый предмет из 10 вещей одной редкости.',
      'inventory',
      Number(!!s.crafted),
      1,
      25,
    ),
    badge(
      'forest',
      'Лесная находка',
      'Получи вещь из серии «Зачарованный лес».',
      'shop',
      Number(!!s.forest),
      1,
      20,
    ),
    ...[
      ['racing', 'На стартовой решётке', 'Гран-при'],
      ['newyear', 'Под ёлкой', 'Новый год'],
      ['magic', 'Письмо из Хогвартса', 'Гарри Поттер'],
      ['citadel', 'Сбор у входа', 'Последний рейд'],
      ['ruins', 'Есть кто живой?', 'После людей'],
      ['vhs', 'Член видеоклуба', 'Видеопрокат 90-х'],
    ].map(([theme, title, name]) =>
      badge(
        theme,
        title,
        'Получи первую вещь из серии «' + name + '».',
        'shop',
        Number(!!collection?.byTheme[theme]),
        1,
        20,
      ),
    ),
    ...series('designs', 'Коллекционер вещей', [
      badge('shelf', 'Первая полка', 'Собери 10 разных вещей.', 'inventory', designs, 10, 25),
      badge(
        'cabinet',
        'Пора покупать шкаф',
        'Собери 20 разных вещей.',
        'inventory',
        designs,
        20,
        50,
      ),
      badge('museum', 'Личный музей', 'Собери 30 разных вещей.', 'inventory', designs, 30, 75),
    ]),
    badge(
      'epic',
      'Фиолетовый дроп',
      'Получи первую эпическую вещь.',
      'inventory',
      Number(!!collection?.epic),
      1,
      25,
    ),
    badge(
      'legendary',
      'Номерная легенда',
      'Получи первую легендарную вещь с уникальным номером.',
      'inventory',
      Number(!!collection?.legendary),
      1,
      75,
    ),
    badge(
      'worlds',
      'Четыре мира',
      'Собери хотя бы по одной вещи из любых четырёх серий.',
      'inventory',
      collection?.themes ?? 0,
      4,
      25,
    ),
    badge(
      'matching',
      'Всё в тон',
      'Собери рамку, фон и цвет ника одной серии и одной редкости.',
      'inventory',
      collection?.bestSet ?? 0,
      3,
      40,
    ),
    badge(
      'spectrum',
      'От серого до золота',
      'Собери вещи всех пяти редкостей.',
      'inventory',
      collection?.rarities ?? 0,
      5,
      50,
    ),
    badge(
      'series',
      'Полное собрание',
      'Собери все 15 разных вещей одной серии.',
      'inventory',
      collection?.bestSeries ?? 0,
      15,
      100,
    ),
    ...[
      ['frost', 'Хранитель Севера', 'Полярная ночь'],
      ['neon', 'Город огней', 'Неон-сити'],
      ['sun', 'Искатель реликвий', 'Затерянный храм'],
      ['forest', 'Дух леса', 'Зачарованный лес'],
      ['racing', 'Чемпион мира', 'Гран-при'],
      ['newyear', 'Мешок подарков', 'Новый год'],
      ['magic', 'Выпускник Хогвартса', 'Гарри Поттер'],
      ['citadel', 'Убийца драконов', 'Последний рейд'],
      ['ruins', 'Мир после нас', 'После людей'],
      ['vhs', 'Просьба перемотать', 'Видеопрокат 90-х'],
    ].map(([theme, title, name]) =>
      badge(
        'series-' + theme,
        title,
        'Собери все 15 вещей из коллекции «' + name + '».',
        'inventory',
        collection?.byTheme[theme] ?? 0,
        15,
        100,
      ),
    ),
    badge(
      'five-packs',
      'Дай пять!',
      'Открой пять паков за один раз.',
      'shop',
      Number(!!s.fivePacks),
      1,
      25,
    ),
    badge(
      'first',
      'Первый шаг',
      'Заверши раунд любой игры или пройди тест.',
      'games',
      games + s.quizzes,
    ),
    badge(
      'choice',
      'Есть мнение',
      'Ответь на 10 разных вопросов в «Сложных выборах».',
      'choices',
      s.votes,
      10,
      25,
    ),
    badge(
      'decisive',
      'Без колебаний',
      'Сделай выбор в 20 разных вопросах.',
      'choices',
      s.votes,
      20,
      50,
    ),
    badge(
      'author',
      'Автор дилеммы',
      'Предложи вопрос, который пройдёт модерацию.',
      'choices',
      s.published,
      1,
      30,
    ),
    badge(
      'cinema',
      'Кинокритик',
      'Угадай все три фильма за один тест.',
      'cinema',
      s.perfect,
      1,
      25,
    ),
    badge('raid', 'Готов к рейду', 'Узнай свою роль в рейде.', 'raid', s.raids),
    badge('duel', 'Киножюри', 'Выбери победителя в «Кинодуэли».', 'duel', s.duels),
    badge(
      'festival',
      'Кинофестиваль',
      'Заверши «Кинодуэль» во всех трёх подборках.',
      'duel',
      s.duelCategories,
      3,
      30,
    ),
    badge(
      'marathon',
      'Киномарафон',
      'Определи победителя среди всех 250 участников «Кинодуэли» за один турнир.',
      'duel',
      Number(s.largestDuel === 250),
      1,
      50,
    ),
    badge('tests', 'Любознательный', 'Пройди оба теста.', 'tests', s.tests, 2, 25),
    badge(
      'heroes',
      'Полная палитра',
      'Подбери цвет для 7 разных персонажей в игре «Угадай цвет».',
      'hero-rgb',
      s.heroes,
      7,
      40,
    ),
    badge(
      'portrait',
      'По памяти',
      'Добейся точности 90% в игре «Угадай цвет».',
      'hero-rgb',
      s.accurate,
      1,
      25,
    ),
    badge(
      'color',
      'Глаз-алмаз',
      'Попади в оттенок с точностью 95% в «Колбе RGB».',
      'color',
      s.precise,
      1,
      25,
    ),
    badge('mix', 'Алхимик', 'Собери 10 оттенков в «Колбе RGB».', 'color', s.colors, 10, 25),
    badge('reaction', 'Молния', 'Стартуй в Ф1 за 250 мс или быстрее.', 'start', s.fast, 1, 25),
    badge(
      'start-series',
      'В зачёте',
      'Сделай 5 успешных стартов в Ф1, чтобы попасть в рейтинг по среднему времени.',
      'start',
      s.starts,
      5,
    ),
    ...series(
      'five-starts',
      'Среднее за пять стартов',
      [
        { ms: 300, title: 'Ровный темп', xp: 25 },
        { ms: 200, title: 'Поул-позиция', xp: 50 },
        { ms: 100, title: 'Быстрее света', xp: 100 },
      ].map(({ ms, title, xp }) =>
        badge(
          `start-avg-${ms}`,
          title,
          `Покажи среднее время не больше ${ms} мс за 5 последних успешных стартов в Ф1.`,
          'start',
          Number(s.bestFiveTotal !== null && s.bestFiveTotal <= ms * 5),
          1,
          xp,
        ),
      ),
    ),
    badge(
      'racer',
      'Завсегдатай трассы',
      'Сделай 10 успешных стартов в Ф1.',
      'start',
      s.starts,
      10,
      30,
    ),
    badge(
      'interface',
      'С полувзгляда',
      'Угадай игру по интерфейсу с первой попытки.',
      'interface',
      s.interfaceWins ?? 0,
    ),
    badge(
      'ascent',
      'Выше облаков',
      'Доберись до лагеря на высоте 100 м в классическом режиме.',
      'ascent',
      s.ascents ?? 0,
      1,
      20,
    ),
    badge(
      'eruption',
      'Первый привал',
      'Доберись до первого лагеря в «Восхождении» на высоте 100 м.',
      'ascent',
      s.eruptions ?? 0,
      1,
      20,
    ),
    badge(
      'trail-training',
      'Первая закалка',
      'Купи первое постоянное улучшение в базовом лагере.',
      'ascent',
      Number(!!s.trained),
      1,
      15,
    ),
    badge(
      'trail-mastery',
      'До конца ветки',
      'Изучи «Оберег охотника», «Солнечный щит» или «Перо орла» в дереве талантов.',
      'ascent',
      Number(!!s.trailMaster),
      1,
      25,
    ),
    badge(
      'trail-build',
      'Три козыря',
      'Собери первый набор из трёх активных приёмов в «Восхождении».',
      'ascent',
      Number(!!s.trailBuild),
      1,
      30,
    ),
    badge(
      'trail-crit',
      'Точный удар',
      'Купи первый ранг шанса крита в «Восхождении».',
      'ascent',
      Number(!!s.trailCrit),
      1,
      20,
    ),
    badge(
      'trail-summit',
      'Покоритель вершины',
      'Пройди все пять склонов «Восхождения» за один поход и доберись до флага на высоте 500 м.',
      'ascent',
      Number(!!s.trailSummit),
      1,
      50,
    ),
    badge(
      'trail-days',
      'Снова в горы',
      'Доберись до первого лагеря в три разных дня.',
      'ascent',
      s.eruptions ?? 0,
      3,
      30,
    ),
    ...(s.climbs || s.granted?.includes('ice-pick')
      ? [
          badge(
            'ice-pick',
            'Мёртвая хватка',
            'Архивное достижение за подъём на 100 м.',
            'ascent',
            s.climbs ?? 0,
            1,
            20,
          ),
        ]
      : []),
    badge('memory', 'Пара за парой', 'Найди все пары в «Пиксельной памяти».', 'memory', s.wins),
    badge(
      'sharp',
      'Фотопамять',
      'Найди все пары за 14 ходов или меньше.',
      'memory',
      s.efficient,
      1,
      40,
    ),
    badge(
      'miner',
      'Старатель',
      'Заработай 100 кристаллов. Потраченные тоже считаются.',
      'games',
      earnedCrystals(base),
      100,
      25,
    ),
    badge(
      'explorer',
      'Вся лаборатория',
      legacyExplorer
        ? 'Достижение открыто по прежним правилам за пять мини-игр и оба теста.'
        : 'Сыграй в шесть разных мини-игр и пройди оба теста.',
      'games',
      games + s.tests,
      legacyExplorer ? 7 : 8,
      75,
    ),
  ];
  if (s.privacyCheck || s.granted?.includes('privacy')) {
    achievements.push(
      badge(
        'privacy',
        'Цифровая гигиена',
        'Архивное достижение за знания о приватности.',
        'privacy-settings',
        s.privacyCheck ?? 0,
      ),
    );
  }
  for (const badge of achievements) {
    if (s.granted?.includes(badge.id)) badge.unlocked = true;
    if (s.revoked?.includes(badge.id)) badge.unlocked = false;
  }
  const bonus = achievements.reduce((sum, item) => sum + (item.unlocked ? item.bonus : 0), 0);
  const level = levelAt(Math.max(0, base + bonus + (s.xpAdjustment ?? 0)));
  const highest = Math.max(s.highestLevel ?? 1, level.level);
  // Award after computing XP. Frames cannot generate another level, be
  // granted as ordinary badges or be lost on a subsequent XP correction.
  achievements.push(
    ...series(
      'altitude',
      'Путь к вершине',
      frameLevels.map((target, i) => ({
        ...badge(
          'altitude-' + target,
          frameNames[i],
          'Достигни ' + target + '-го уровня и получи уникальную рамку аватара.',
          'levels',
          highest,
          target,
          0,
        ),
        frameLevel: target,
      })),
    ),
  );
  return {
    ...level,
    sources,
    achievements,
    bonus,
    colorLimit,
  };
}

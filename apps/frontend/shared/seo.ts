import { legalTitles, authPages, origin, publicPaths, sections } from './site'
import { catalogProjects, projectPath, projects, type Project } from './projects'

type Info = { title: string; description: string; art?: string }
export const details: Record<string, Info & { how: string }> = {
  ascent: {
    title: 'Восхождение — платформер с боями и прокачкой',
    description: 'Пройди пять склонов от леса до ледяной вершины. Обходи ловушки, побеждай стражей и прокачивай героя после гибели. При каждой попытке гора меняется.',
    how: 'Двигайся стрелками или A и D. Пробел — двойной прыжок, J — удар, Shift — рывок, S — спуск. Собирай золото. После гибели или победы трать его на постоянные улучшения. Первая покупка даёт 15 XP за «Первую закалку». Войди до старта. Первый лагерь за день даёт 25 XP, достижение «Первый привал» — ещё 20 XP один раз, «Снова в горы» — 30 XP за три разных дня. Классический режим доступен в меню паузы.',
  },
  'hero-rgb': {
    title: 'Угадай цвет персонажа — игра с палитрой RGB',
    description: 'Выбери категорию и вспомни, какого цвета деталь на персонаже. Смешай красный, зелёный и синий, а потом сравни свой вариант с оригиналом.',
    how: 'Выбери «Все» или одну из доступных категорий. Настрой три канала RGB и зафиксируй ответ. На каждого героя даётся одна попытка. После ответа переключай цвета на портрете, чтобы заметить разницу.',
    art: 'color',
  },
  duel: {
    title: 'Кинодуэль — турнир фильмов и мультфильмов на выбывание',
    description: 'Выбери любимое кино из топ-250 Кинопоиска. Играй с фильмами, мультфильмами или всей подборкой, пройди турнир до финала и поделись результатом.',
    how: 'Выбери подборку и размер турнира. В каждой паре нажми на фильм, который хочешь отправить дальше, или используй клавиши 1 и 2. Проигравший выбывает. Если сетка неполная, часть участников по жребию пропустит отбор. В финале ты определишь победителя.',
  },
  cinema: {
    title: 'Угадай фильм по странному описанию — тест про кино',
    description: 'Узнай три известных фильма по неожиданным пересказам. Выбирай один из трёх вариантов и проверь, сколько сюжетов ты разгадал.',
    how: 'Прочитай короткий пересказ и выбери название. Даже если сюжет кажется незнакомым, обрати внимание на детали. Результат появится после третьего вопроса.',
  },
  raid: {
    title: 'Кто ты в рейде World of Warcraft? Тест на игровую роль',
    description: 'Танк, хилер или боец? Ответь на вопросы о тактике, случайных мобах и неудачных попытках пройти босса и узнай свою роль в рейде WoW.',
    how: 'Выбери, как поступишь перед боем, в разгар схватки и после поражения. В конце узнай, какая роль подходит твоему стилю игры.',
  },
  choices: {
    title: 'Сложные выборы — игра «Что выберешь?» онлайн, 18+',
    description: 'Два варианта и один ответ. Выбирай между неудобными ситуациями и сразу узнавай, сколько игроков согласны с тобой. Играть можно без регистрации.',
    how: 'Нажми на один из двух вариантов или используй клавиши 1 и 2. После ответа появятся проценты и число голосов. В статистике останется первый выбор. Войди в аккаунт, чтобы предложить свой вопрос.',
  },
  start: {
    title: 'Старт Формулы-1 — тест скорости реакции онлайн',
    description: 'Проверь реакцию на старте Формулы-1. Дождись, пока погаснут пять красных огней, нажми пробел и сравни своё время в миллисекундах с топ-10 пилотов.',
    how: 'Запусти светофор и дождись, когда погаснут все огни. Нажми кнопку или пробел. Слишком ранний старт считается фальстартом. В топ-10 можно сравнить лучший старт или лучшее среднее время за пять успешных стартов подряд. Чтобы получать XP, войди перед стартом.',
  },
  color: {
    title: 'Колба RGB — игра на подбор цвета онлайн',
    description: 'Проверь, насколько точно ты различаешь оттенки. Подбери цвет образца тремя ползунками RGB и узнай процент совпадения за одну попытку.',
    how: 'Слева показан образец, справа — твой оттенок. Настрой количество красного, зелёного и синего и проверь совпадение. Для новой попытки выбери следующий цвет.',
  },
  interface: {
    title: 'Угадай игру по интерфейсу — викторина по видеоиграм',
    description: 'Узнай игру по фрагменту интерфейса. Рассмотри шкалы, карту и инвентарь, выбери название из каталога и проверь свою догадку.',
    how: 'Нажми на картинку, чтобы рассмотреть детали. Введи название игры и выбери вариант из поиска. За каждый правильный ответ с первой попытки получишь 10 XP, за первый успех — достижение «С полувзгляда» и ещё 15 XP. Для наград войди до начала игры. Пропуск тоже считается попыткой.',
  },
  memory: {
    title: 'Пиксельная память — найди пары карточек онлайн',
    description: 'Тренируй зрительную память в игре с пиксельными карточками. Собери восемь пар за минимум ходов и сравни своё время с результатами игроков в топ-10.',
    how: 'Открывай по две карточки за ход и собери все восемь пар. Таймер запускается с первой карточки. В топ-10 выше тот, кому понадобилось меньше ходов. При равенстве ходов побеждает лучшее время.',
  },
}
const pages: Record<string, Info> = {
  '/': { title: 'GORA Labs — мини-игры, тесты и музей интернета', description: 'Играй в браузере без установки. Проверь реакцию на старте Формулы-1, угадай фильм по пересказу или загляни в интернет девяностых и нулевых.' },
  '/shop': { title: 'Магазин оформления профиля', description: 'Открывай универсальный пак GORA. Собирай рамки, фоны и цвета ника из десяти коллекций, включая «Последний рейд», «После людей» и «Видеопрокат 90-х».' },
  '/inventory': { title: 'Мой инвентарь', description: 'Примерь рамки аватара, фоны и цвета никнейма из своей коллекции GORA Labs.' },
  '/leaderboard': { title: 'Рейтинг игроков — XP, Формула-1 и Пиксельная память', description: 'Смотри, кто набрал больше всего опыта в играх и тестах GORA Labs. Открывай профили, сравнивай уровни, достижения и личные рекорды.' },
  '/games': { title: 'Бесплатные мини-игры онлайн в браузере', description: 'Проведи кинодуэль, тренируй реакцию и память, подбирай оттенки RGB. Короткие игры GORA Labs для телефона и компьютера без скачивания.', art: 'memory' },
  '/tests': { title: 'Онлайн-тесты про кино и игры', description: 'Угадай фильм по необычному пересказу или узнай, кто ты в рейде World of Warcraft. Пройди короткие тесты и сразу посмотри результат.', art: 'cinema' },
  '/museum': { title: 'Музей интернета — модемы, ICQ и гостевые книги 2000-х', description: 'Открой интерактивную историю Рунета с 1990 по 2000 год. Вспомни модем, Аську и гостевые книги или загляни в соседние залы музея.', art: 'museum' },
  '/museum/history': { title: 'История Рунета по годам, 1990–2000', description: 'Проследи путь от «Релкома» и домена .su до Яндекса и «Народа». Открой хронику по годам, прочитай письмо в КОИ8-Р и оформи свою домашнюю страницу.', art: 'museum-1990' },
  '/museum/1990': { title: 'Интернет 1990-х — карточки доступа, каталоги и почта', description: 'Набери номер провайдера, найди сайт в каталоге и открой почтовый ящик. Посмотри, как выходили в сеть в 1990-е, в интерактивном музее GORA Labs.', art: 'museum-1990' },
  '/museum/2010': { title: 'Интернет 2010-х — смартфоны, фото и социальные сети', description: 'Загляни в интернет 2010-х. Вспомни квадратные фотографии, музыку на стене и первые впечатления от мобильного интернета.', art: 'museum-2010' },
  '/favorites': { title: 'Избранные игры и тесты', description: 'Открой коллекцию проектов GORA Labs, которые ты сохранил в этом браузере.' },
}
const legalDescriptions:Record<keyof typeof legalTitles,string>={
 terms:'Правила GORA Labs для игроков, модерация вопросов, начисление XP, гемы и паки с предметами.',
 privacy:'Какие данные обрабатывает GORA Labs, для чего они нужны и как воспользоваться своими правами.',
 publication:'Кто видит игровой профиль, достижения и рекорды на GORA Labs. Как закрыть профиль или скрыть никнейм в рейтингах.',
 cookies:'Какие cookies и локальные данные нужны для работы GORA Labs и как управлять аналитикой.',
 rights:'Порядок обращений по поводу авторских прав на материалы GORA Labs и форма обратной связи.',
 contacts:'Владелец GORA Labs, реквизиты оператора и форма для обращений игроков и правообладателей.',
}
for(const key of Object.keys(legalTitles) as (keyof typeof legalTitles)[])pages['/legal/'+key]={title:legalTitles[key],description:legalDescriptions[key]}
const descriptions: Record<keyof typeof authPages, string> = {
  'privacy-settings':'Управляй видимостью профиля, участием в рейтингах, аналитикой и данными аккаунта GORA Labs.',
  login: 'Войди в GORA Labs по электронной почте и паролю, чтобы управлять профилем и предлагать вопросы для игры.',
  register: 'Создай аккаунт GORA Labs и подтверди электронную почту, чтобы предлагать вопросы для «Сложных выборов».',
  'forgot-password': 'Укажи почту аккаунта GORA Labs, чтобы получить ссылку для восстановления доступа.',
  'verify-email': 'Подтверди адрес электронной почты, чтобы завершить регистрацию в GORA Labs.',
  'reset-password': 'Установи новый пароль по ссылке из письма и восстанови доступ к GORA Labs.',
  'change-password': 'Смени текущий пароль для входа в GORA Labs и заверши прежние сеансы.',
  account: 'Проверь данные своего аккаунта GORA Labs, измени пароль или выйди из профиля.',
}
for (const key of Object.keys(authPages) as (keyof typeof authPages)[]) {
  pages['/' + key] = { title: authPages[key], description: descriptions[key] }
}

function breadcrumbs(path: string, project?: Project) {
  const items = [{ name: 'Главная', item: origin + '/' }]
  if (project && project.section !== 'museum') {
    items.push({ name: sections[project.section], item: origin + '/' + project.section })
    items.push({ name: project.title, item: origin + path })
  } else if (path.startsWith('/museum/')) {
    items.push({ name: 'Музей интернета', item: origin + '/museum' })
    const name = path === '/museum/history' ? 'История Рунета' : path.split('/').at(-1) + '-е'
    items.push({ name, item: origin + path })
  } else return
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })),
  }
}

export function metadata(path: string, topic?: unknown) {
  const project = projects.find(p => p.id !== 'museum' && (projectPath(p) === path || '/favorites/' + p.id === path))
  const info = project ? details[project.id] : pages[path]
  if (!info) return
  const url = origin + (project ? projectPath(project) : path)
  const title = info.title + (path === '/' ? '' : ' — GORA Labs')
  const image = origin + '/art/' + (info.art || project?.id || 'mountain') + '.webp'
  const indexable = publicPaths.includes(path)
  const catalog = path === '/tests' ? catalogProjects('tests', topic) : path === '/games' ? catalogProjects('games') : undefined
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': origin + '/#site', url: origin + '/', name: 'GORA Labs', inLanguage: 'ru' },
      { '@type': catalog ? 'CollectionPage' : 'WebPage',
        name: title, description: info.description, url, image, inLanguage: 'ru',
        isPartOf: { '@id': origin + '/#site' },
        breadcrumb: indexable ? breadcrumbs(path, project) : undefined,
        ...(catalog ? { mainEntity: {
          '@type': 'ItemList',
          numberOfItems: catalog.length,
          itemListElement: catalog.map((entry, index) => ({
            '@type': 'ListItem', position: index + 1, name: entry.title, url: origin + projectPath(entry),
          })),
        } } : {}),
        ...(project ? { mainEntity: {
          '@type': project.section === 'games' ? 'VideoGame' : 'Quiz',
          name: project.title, url, image, description: info.description, inLanguage: 'ru',
          isAccessibleForFree: true, ...(project.section === 'games' ? {gamePlatform: 'Web browser'} : {}),
        } } : {}),
      },
    ],
  }
  return { title, description: info.description, image, url, indexable, schema }
}

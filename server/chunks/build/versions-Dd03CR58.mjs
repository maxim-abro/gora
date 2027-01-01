import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { ArrowDown, Search, X, History, Link2, Check, ArrowUp } from '@lucide/vue';
import { d as useSession } from '../virtual/entry.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, x as ssrInterpolate, u as unref, Y as ssrRenderAttr, g as ssrRenderComponent, a2 as ssrRenderClass, _ as includeBooleanAttr, K as ref, D as computed, V as useSSRContext } from '../_/vue.mjs';
import '../nitro/nitro.mjs';
import 'unhead/server';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'nostics';
import 'devalue';
import 'nostics/formatters/ansi';
import 'vue-router';
import 'unhead/utils';
import '../_/site.mjs';
import '../_/visibility.mjs';

const data = [
	{
		version: "0.56.0",
		date: "2027-01-01",
		title: "История версий и открытие паков",
		added: [
			"Нажми на номер версии внизу страницы, чтобы открыть историю GORA с поиском и фильтрами по типу изменений.",
			"Найди самый первый выпуск и отметь его прочитанным в своём аккаунте, чтобы получить достижение «У истоков» и 10 XP."
		],
		fixed: [
			"При открытии пяти паков карточки больше не перекрывают друг друга. В результатах видны все 15 вещей, включая дубликаты."
		]
	},
	{
		version: "0.55.0",
		date: "2026-12-29",
		title: "Истории франшиз",
		added: [
			"Вместо музея Рунета появился раздел «Франшизы». Выбери любимую серию игр или фильмов и пройди по хронологии от первого выпуска до последнего.",
			"Нажми на обложку, чтобы прочитать историю создания и интересные факты о конкретной игре или фильме."
		]
	},
	{
		version: "0.54.2",
		date: "2026-12-28",
		title: "Новые вопросы и подсказки",
		changed: [
			"Вопросы для «Сложных выборов» и подсказки к скриншотам можно готовить в фоне. Перед публикацией редактор проверяет каждый черновик."
		]
	},
	{
		version: "0.54.1",
		date: "2026-12-28",
		title: "Подсказка за половину опыта",
		changed: [
			"В «Угадай игру по интерфейсу» правильный ответ с подсказкой приносит 5 XP. Без подсказки по-прежнему можно заработать 10 XP."
		]
	},
	{
		version: "0.54.0",
		date: "2026-12-28",
		title: "Паки за уровни и особые рамки",
		added: [
			"За каждый новый уровень полагается один бесплатный пак, а за каждый пятый — сразу три.",
			"С 10-го до 100-го уровня каждые десять уровней открывается новая рамка для аватара. Наградные рамки нельзя продать."
		]
	},
	{
		version: "0.53.3",
		date: "2026-12-28",
		title: "Честный счётчик достижений",
		fixed: [
			"Пока игра недоступна, её закрытые достижения не учитываются в общем числе. Уже полученные награды остаются в профиле."
		]
	},
	{
		version: "0.53.2",
		date: "2026-12-28",
		title: "Угадай цвет по памяти",
		changed: [
			"После ответа в «Угадай цвет» можно сравнить свой портрет с оригиналом и увидеть точность в процентах. Точные значения RGB больше не раскрываются."
		]
	},
	{
		version: "0.53.1",
		date: "2026-12-27",
		title: "Горный козёл на дежурстве",
		added: [
			"На странице 404 и во время технических работ посетителей встречает разговорчивый горный козёл."
		]
	},
	{
		version: "0.53.0",
		date: "2026-12-27",
		title: "Порядок в инвентаре",
		changed: [
			"Инвентарь загружает одинаковые предметы одной стопкой. Для крафта по-прежнему можно выбрать каждую копию отдельно."
		]
	},
	{
		version: "0.52.0",
		date: "2026-12-27",
		title: "Рейтинги и повторы",
		changed: [
			"Обновили подсчёт мест в рейтингах. При проверке забегов «Восхождения» учитывается версия правил, по которой ты играл."
		]
	},
	{
		version: "0.51.0",
		date: "2026-12-27",
		title: "Новая попытка на горе",
		added: [
			"Прогресс «Восхождения» можно сбросить с подтверждением."
		],
		changed: [
			"Изменили силу стражей и восстановление здоровья между склонами."
		]
	},
	{
		version: "0.50.0",
		date: "2026-12-27",
		title: "Критические удары",
		added: [
			"В «Восхождении» можно усилить удар мечом, повысить шанс крита и его урон."
		],
		changed: [
			"Упростили дерево талантов. Чем выше склон, тем точнее нужно рассчитывать прыжки."
		]
	},
	{
		version: "0.49.0",
		date: "2026-12-26",
		title: "Свой набор приёмов",
		added: [
			"В лагере «Восхождения» можно собрать комбинацию из трёх приёмов и менять её между вылазками."
		]
	},
	{
		version: "0.48.0",
		date: "2026-12-26",
		title: "Дерево талантов",
		added: [
			"Изучение одного таланта открывает новые ветки прокачки в «Восхождении»."
		],
		fixed: [
			"Сгладили рывки персонажа при прыжке с разбега."
		]
	},
	{
		version: "0.47.0",
		date: "2026-12-26",
		title: "Сильнее с каждой попыткой",
		added: [
			"Собранное золото можно тратить после забега на постоянные улучшения."
		],
		changed: [
			"На горе стало больше маршрутов, ловушек и опасных стражей."
		]
	},
	{
		version: "0.46.0",
		date: "2026-12-26",
		title: "От подножия до вершины",
		changed: [
			"«Восхождение» стало платформером с пятью склонами. По пути встречаются развилки, враги и лагеря. После поражения маршрут меняется."
		]
	},
	{
		version: "0.45.0",
		date: "2026-12-26",
		title: "Лава и ледоруб",
		added: [
			"В «Восхождении» появились два режима. В одном нужно было обгонять лаву, в другом — цепляться ледорубом за скалы."
		]
	},
	{
		version: "0.44.0",
		date: "2026-12-26",
		title: "Восхождение",
		added: [
			"Открылась первая трасса «Восхождения». Каждый день гора меняла маршрут, а за достижение лагеря можно было получить опыт."
		]
	},
	{
		version: "0.43.0",
		date: "2026-12-24",
		title: "Три коллекции в одном паке",
		added: [
			"«Последний рейд», «После людей» и «Видеопрокат 90-х» пополнили магазин и крафт. В коллекциях девять новых лимитированных серий."
		]
	},
	{
		version: "0.42.0",
		date: "2026-12-24",
		title: "Крафт предметов",
		added: [
			"Выбери в инвентаре десять предметов одной редкости и обменяй их на случайный предмет ступенью выше. Максимальная редкость при крафте — эпическая.",
			"За первый крафт выдаётся достижение «Кузнец»."
		]
	},
	{
		version: "0.41.0",
		date: "2026-12-23",
		title: "Личный рекорд за пять стартов",
		added: [
			"Лучшее среднее время в Формуле-1 теперь видно в разделе рекордов профиля."
		]
	},
	{
		version: "0.40.0",
		date: "2026-12-23",
		title: "Два зачёта Формулы-1",
		added: [
			"В рейтинге можно переключаться между лучшим одиночным стартом и лучшим средним временем за пять стартов."
		]
	},
	{
		version: "0.39.0",
		date: "2026-12-23",
		title: "Стабильный старт",
		added: [
			"В «Старте Формулы-1» появились три достижения за среднюю реакцию в 300, 200 и 100 мс. Для зачёта нужно завершить пять стартов подряд."
		]
	},
	{
		version: "0.38.1",
		date: "2026-12-23",
		title: "Игры без мыши",
		changed: [
			"Улучшили управление с клавиатуры и подсказки в играх. Обновили превью каталога для поиска и соцсетей."
		]
	},
	{
		version: "0.38.0",
		date: "2026-12-22",
		title: "Зима и волшебство",
		added: [
			"В универсальный пак попали коллекции «Новый год» и «Гарри Поттер». В них шесть новых серий легендарок и награды за полные наборы."
		]
	},
	{
		version: "0.37.1",
		date: "2026-12-22",
		title: "Снова один пак",
		changed: [
			"Предметы «Гран-при» перенесли в общий пак."
		],
		fixed: [
			"Обозначения редкости снова одинаковы для всех коллекций независимо от цвета предмета."
		]
	},
	{
		version: "0.37.0",
		date: "2026-12-22",
		title: "Гран-при",
		added: [
			"Появились гоночные рамки, фоны и цвета ника. У легендарных предметов коллекции «Гран-при» собственные номера."
		]
	},
	{
		version: "0.36.1",
		date: "2026-12-22",
		title: "Судьба легендарных номеров",
		changed: [
			"Номера удалённых администратором легендарок возвращаются в тираж. Если продать дубликат самостоятельно, его номер сгорит."
		]
	},
	{
		version: "0.36.0",
		date: "2026-12-22",
		title: "Альбом коллекций",
		added: [
			"Во вкладке «Коллекции» недостающие предметы показаны чёрно-белыми. За каждый полный набор есть достижение.",
			"Открывай по пять паков за раз или выбирай «Открыть ещё» сразу после получения предметов."
		]
	},
	{
		version: "0.35.0",
		date: "2026-12-22",
		title: "Девять наград коллекционера",
		added: [
			"За первые 10, 20 и 30 уникальных предметов, находку легендарки и другие успехи в коллекционировании появились достижения."
		]
	},
	{
		version: "0.34.1",
		date: "2026-12-22",
		title: "Помощь с инвентарём",
		added: [
			"Теперь администратор может выдать недостающий предмет или убрать лишний, не затрагивая остальной прогресс."
		]
	},
	{
		version: "0.34.0",
		date: "2026-12-22",
		title: "Зачарованный лес",
		added: [
			"В универсальном паке появилась коллекция «Зачарованный лес»."
		],
		changed: [
			"Обновили анимацию открытия. Дубликаты можно продать прямо из меню карточки предмета."
		]
	},
	{
		version: "0.33.0",
		date: "2026-12-22",
		title: "Кристаллы за дубликаты",
		added: [
			"Лишние копии предметов можно продать за один кристалл каждая. Последняя копия остаётся у тебя."
		]
	},
	{
		version: "0.32.0",
		date: "2026-12-21",
		title: "Скриншоты и подсказки",
		changed: [
			"Схемы в викторине заменили фрагментами настоящих игровых скриншотов."
		],
		added: [
			"Если шкала здоровья или мини-карта ни о чём не говорит, можно попросить текстовую подсказку."
		]
	},
	{
		version: "0.31.0",
		date: "2026-12-21",
		title: "Угадай игру по интерфейсу",
		added: [
			"Узнай игру по фрагменту интерфейса. Начни вводить название и выбери ответ из списка совпадений."
		]
	},
	{
		version: "0.30.1",
		date: "2026-12-21",
		title: "Каталог из 12 000 игр",
		added: [
			"Для будущей викторины подготовили каталог игр с поиском по русским и английским названиям."
		]
	},
	{
		version: "0.30.0",
		date: "2026-12-21",
		title: "Видимость профиля",
		changed: [
			"При регистрации профиль по умолчанию открыт. Для публикации достаточно никнейма. В настройках можно закрыть профиль или скрыть отдельные результаты."
		]
	},
	{
		version: "0.29.0",
		date: "2026-12-21",
		title: "Рейтинги для гостей",
		added: [
			"Таблицы результатов можно смотреть без регистрации."
		],
		changed: [
			"Упростили регистрацию и настройки приватности. Гостевой прогресс хранится отдельно от аккаунта."
		]
	},
	{
		version: "0.28.1",
		date: "2026-12-20",
		title: "Стадии кинодуэли",
		added: [
			"Во время турнира видно, какая стадия идёт сейчас."
		],
		changed: [
			"У ссылок на страницы GORA появились превью для отправки друзьям."
		]
	},
	{
		version: "0.28.0",
		date: "2026-12-20",
		title: "Управление данными",
		added: [
			"В настройках приватности появились запросы на обработку данных. У документов сайта теперь есть версии."
		]
	},
	{
		version: "0.27.0",
		date: "2026-12-20",
		title: "Статистика игр",
		added: [
			"Команда GORA может следить за популярностью игр и активностью на сайте в реальном времени."
		]
	},
	{
		version: "0.26.3",
		date: "2026-12-19",
		title: "Одна карточка на все копии",
		changed: [
			"Одинаковые предметы собраны в стопки. Выбранная копия и индивидуальные номера легендарок сохраняются."
		]
	},
	{
		version: "0.26.2",
		date: "2026-12-19",
		title: "Пауза между покупками",
		changed: [
			"Если открыть слишком много паков подряд, магазин покажет, сколько осталось ждать до следующей покупки."
		]
	},
	{
		version: "0.26.1",
		date: "2026-12-19",
		title: "Легендарки ожили",
		changed: [
			"Каждый предмет получил свой пиксельный рисунок, а легендарные предметы ещё и анимацию."
		]
	},
	{
		version: "0.26.0",
		date: "2026-12-19",
		title: "Магазин и инвентарь",
		added: [
			"Открывай паки за кристаллы и собирай рамки для аватара, фоны профиля и цвета ника. Легендарные предметы выходят ограниченным тиражом."
		]
	},
	{
		version: "0.25.1",
		date: "2026-12-19",
		title: "История изменений профиля",
		added: [
			"При обращении игрока администратор может сверить значения опыта и баланса до и после ручной правки."
		]
	},
	{
		version: "0.25.0",
		date: "2026-12-19",
		title: "Отдельная панель управления",
		changed: [
			"Управление сайтом переехало в отдельную панель. Игры и личный кабинет остались на привычных адресах."
		]
	},
	{
		version: "0.24.0",
		date: "2026-12-19",
		title: "Кристаллы и смена аватара",
		added: [
			"За игровой опыт начисляются кристаллы. Примерь новый портрет и реши, стоит ли менять старый."
		]
	},
	{
		version: "0.23.1",
		date: "2026-12-19",
		title: "Сохранение аватара",
		changed: [
			"Картинка скачивается прямо в браузере. За скачивание больше не выдаются опыт и достижение."
		]
	},
	{
		version: "0.23.0",
		date: "2026-12-19",
		title: "Пиксельный портрет",
		added: [
			"Каждому игроку достался свой пиксельный аватар. Его можно скачать в PNG."
		]
	},
	{
		version: "0.22.0",
		date: "2026-12-19",
		title: "Опыт за финал турнира",
		added: [
			"За завершённые кинодуэли можно получить опыт и достижения. Награды охватывают все игры и тесты каталога."
		]
	},
	{
		version: "0.21.1",
		date: "2026-12-19",
		title: "Постеры в кинодуэли",
		changed: [
			"Постеры сохраняются на GORA. При следующем показе пары и на экране результатов их можно загрузить из сохранённой копии."
		]
	},
	{
		version: "0.21.0",
		date: "2026-12-19",
		title: "Кинодуэль",
		added: [
			"Собери турнир из фильмов и мультфильмов топ-250 Кинопоиска. В каждой паре выбери победителя, а итогом поделись с друзьями.",
			"Незавершённый турнир можно продолжить."
		]
	},
	{
		version: "0.20.0",
		date: "2026-12-19",
		title: "Уведомления без перезагрузки",
		changed: [
			"Сообщения и статус проверки вопросов обновляются прямо в открытой вкладке."
		],
		fixed: [
			"Фальстарт больше не показывается как состоявшийся заезд."
		]
	},
	{
		version: "0.19.0",
		date: "2026-12-19",
		title: "Новости о твоих вопросах",
		added: [
			"В уведомлениях появились новые уровни и решения по предложенным дилеммам. Из сообщения можно перейти к своему вопросу."
		]
	},
	{
		version: "0.18.0",
		date: "2026-12-19",
		title: "Колокольчик в шапке",
		added: [
			"Уведомления о новых достижениях появляются прямо во время игры. Посмотреть их снова можно через колокольчик."
		]
	},
	{
		version: "0.17.0",
		date: "2026-12-18",
		title: "Путешествие в ранний Рунет",
		added: [
			"В музее открылась история Рунета с 1990 по 2000 год. Интерактивные экспонаты можно было попробовать прямо на сайте."
		]
	},
	{
		version: "0.16.0",
		date: "2026-12-18",
		title: "Знакомство с соперниками",
		added: [
			"Из рейтингов можно перейти в публичные профили игроков.",
			"Перед раундом «Угадай цвет» можно выбрать категорию героев."
		]
	},
	{
		version: "0.15.0",
		date: "2026-12-18",
		title: "Уровни и первые достижения",
		added: [
			"За активность в играх начисляется опыт. В профиле появились уровень и 16 достижений с условиями получения."
		]
	},
	{
		version: "0.14.0",
		date: "2026-12-18",
		title: "Пиксельная память на время",
		added: [
			"В «Пиксельной памяти» появились секундомер и общая десятка лучших результатов.",
			"В профиле видно, когда снова можно сменить ник."
		]
	},
	{
		version: "0.13.0",
		date: "2026-12-18",
		title: "Никнеймы на стартовой решётке",
		added: [
			"Выбери ник при регистрации или измени его в профиле. В таблице пилотов появились имена игроков."
		]
	},
	{
		version: "0.12.0",
		date: "2026-12-18",
		title: "Десятка быстрых пилотов",
		added: [
			"«Старт Формулы-1» сохраняет результаты гостей и игроков с аккаунтом. Десять лучших стартов попадают в рейтинг."
		]
	},
	{
		version: "0.11.0",
		date: "2026-12-18",
		title: "Страницы открываются с готовым текстом",
		changed: [
			"Текст страницы можно увидеть ещё до загрузки всех скриптов. У игр и тестов появились собственные описания для поиска."
		]
	},
	{
		version: "0.10.0",
		date: "2026-12-18",
		title: "Дилеммы от игроков",
		added: [
			"Игроки могут отправлять свои пары для «Сложных выборов» на проверку."
		],
		changed: [
			"Страницы открываются по обычным ссылкам без решётки в адресе."
		]
	},
	{
		version: "0.9.0",
		date: "2026-12-18",
		title: "Как проголосовали другие",
		added: [
			"После выбора между двумя вариантами видно, как распределились голоса игроков.",
			"При регистрации сразу видно, какие требования к паролю уже выполнены."
		]
	},
	{
		version: "0.8.0",
		date: "2026-12-18",
		title: "Личный кабинет",
		added: [
			"На GORA можно зарегистрироваться, войти в свой аккаунт и управлять профилем."
		]
	},
	{
		version: "0.7.1",
		date: "2026-12-18",
		title: "Новая очередь героев",
		changed: [
			"С первого раунда герои появляются в случайном порядке без повторов. В подборке осталось семь персонажей."
		],
		fixed: [
			"Если отпустить ползунок за краем окна, игра больше не закрывается."
		]
	},
	{
		version: "0.7.0",
		date: "2026-12-17",
		title: "Угадай цвет персонажа",
		added: [
			"У восьми героев пропал цвет одной детали. Двигай ползунки RGB и смотри, как меняется портрет. В конце можно сравнить свои результаты."
		]
	},
	{
		version: "0.6.0",
		date: "2026-12-17",
		title: "Выбор без вопроса",
		changed: [
			"В «Сложных выборах» заменили все 20 дилемм. Теперь сразу видны два варианта без вводного вопроса."
		]
	},
	{
		version: "0.5.0",
		date: "2026-12-17",
		title: "Одна попытка в «Колбе RGB»",
		changed: [
			"Для каждого раунда выбирается случайный цвет. Точность первой попытки показываем в процентах.",
			"Из каталога убрали GORA OS."
		],
		fixed: [
			"После последней дилеммы игра показывает финал вместо повторного круга."
		]
	},
	{
		version: "0.4.0",
		date: "2026-12-17",
		title: "Ещё десять дилемм",
		added: [
			"В «Сложных выборах» стало вдвое больше ситуаций."
		],
		changed: [
			"Пары перемешиваются. Счётчик оставшихся вопросов убрали."
		]
	},
	{
		version: "0.3.0",
		date: "2026-12-17",
		title: "Сложные выборы",
		added: [
			"Десять дилемм, две половины экрана и только один вариант ответа. Игра запоминала пройденные вопросы до конца сессии."
		]
	},
	{
		version: "0.2.0",
		date: "2026-12-17",
		title: "Пять огней до старта",
		added: [
			"В «Старте Формулы-1» нужно дождаться, пока погаснут все пять огней, и как можно быстрее нажать на старт."
		],
		changed: [
			"Игры, тесты и музей интернета получили отдельные страницы."
		]
	},
	{
		version: "0.1.1",
		date: "2026-12-17",
		title: "Первые игры GORA",
		added: [
			"На главной появились мини-игры и тесты. Любимые проекты можно было сохранить в избранном.",
			"Внизу страницы появился номер версии."
		]
	}
];

const changeLabels = { added: "\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043E", changed: "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u043E", fixed: "\u0418\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E" };
const changes = Object.keys(changeLabels);
const normalize = (text) => text.toLowerCase().replaceAll("\u0451", "\u0435").trim();
function filterReleases(entries, query, filter) {
  const text = normalize(query);
  return entries.filter((entry) => {
    var _a;
    if (filter !== "all" && !((_a = entry[filter]) == null ? void 0 : _a.length)) return false;
    if (!text) return true;
    if (/^v?\d+\.\d*(?:\.\d*)?$/.test(text)) {
      const version = text.replace(/^v/, "");
      return version.split(".").length === 3 && !version.endsWith(".") ? entry.version === version : entry.version.startsWith(version);
    }
    return normalize([entry.title, ...changes.flatMap((key) => {
      var _a2;
      return (_a2 = entry[key]) != null ? _a2 : [];
    })].join(" ")).includes(text);
  });
}

// app/pages/versions.vue?vue&type=script&setup=true&lang.ts
var versions_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "versions",
	__ssrInlineRender: true,
	setup(__props) {
		const releases = data;
		const latest = releases[0];
		const first = releases[releases.length - 1];
		const filters = {
			all: "Все",
			...changeLabels
		};
		const filter = ref("all");
		const query = ref("");
		const visible = computed(() => filterReleases(releases, query.value, filter.value));
		const dateFormat = new Intl.DateTimeFormat("ru-RU", {
			timeZone: "UTC",
			day: "numeric",
			month: "long",
			year: "numeric"
		});
		const formatDate = (date) => dateFormat.format(new Date(date)).replace(/ г\.$/, "");
		const plural = new Intl.PluralRules("ru");
		function total(count) {
			const form = plural.select(count);
			return count + (form === "one" ? " выпуск" : form === "few" ? " выпуска" : " выпусков");
		}
		const { account, progress, syncProgress } = useSession();
		const badge = computed(() => progress.value?.achievements.find((item) => item.id === "origins"));
		const busy = ref(false);
		const failed = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				id: "versions",
				tabindex: "-1"
			}, _attrs))} data-v-cc2f365c><header class="masthead" data-v-cc2f365c><div class="shell" data-v-cc2f365c><h1 data-v-cc2f365c>История версий</h1><p data-v-cc2f365c>${ssrInterpolate(total(unref(releases).length))} с ${ssrInterpolate(formatDate(unref(first).date))} года</p><a${ssrRenderAttr("href", "#v" + unref(first).version)} data-v-cc2f365c> К первому выпуску `);
			_push(ssrRenderComponent(unref(ArrowDown), {
				size: 16,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`</a></div></header><section class="shell archive" aria-label="Выпуски GORA" data-v-cc2f365c><div class="toolbar" data-v-cc2f365c><div class="types" role="group" aria-label="Тип изменений" data-v-cc2f365c><!--[-->`);
			ssrRenderList(filters, (label, key) => {
				_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === key)} data-v-cc2f365c>`);
				if (key !== "all") _push(`<span class="${ssrRenderClass(["change-" + key, "dot"])}" aria-hidden="true" data-v-cc2f365c></span>`);
				else _push(`<!---->`);
				_push(` ${ssrInterpolate(label)}</button>`);
			});
			_push(`<!--]--></div><div class="search" data-v-cc2f365c>`);
			_push(ssrRenderComponent(unref(Search), {
				size: 19,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(query))} type="search" placeholder="Поиск по тексту или версии" aria-label="Поиск по тексту или версии" data-v-cc2f365c>`);
			if (unref(query)) {
				_push(`<button aria-label="Очистить поиск" data-v-cc2f365c>`);
				_push(ssrRenderComponent(unref(X), {
					size: 18,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`</button>`);
			} else _push(`<!---->`);
			_push(`</div></div><p class="sr-only" role="status" data-v-cc2f365c>Найдено выпусков: ${ssrInterpolate(unref(visible).length)}</p>`);
			if (!unref(visible).length) {
				_push(`<div class="not-found" data-v-cc2f365c>`);
				_push(ssrRenderComponent(unref(History), {
					size: 34,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`<p data-v-cc2f365c>Таких выпусков не нашлось</p><button class="btn secondary" data-v-cc2f365c>Сбросить фильтры</button></div>`);
			} else {
				_push(`<ol class="timeline" aria-label="От новых выпусков к старым" data-v-cc2f365c><!--[-->`);
				ssrRenderList(unref(visible), (entry) => {
					_push(`<li tabindex="-1"${ssrRenderAttr("id", "v" + entry.version)} class="${ssrRenderClass({ current: entry === unref(latest) })}" data-v-cc2f365c><div class="stamp" data-v-cc2f365c><a${ssrRenderAttr("href", "#v" + entry.version)}${ssrRenderAttr("aria-label", "Ссылка на версию " + entry.version)} data-v-cc2f365c> v${ssrInterpolate(entry.version)} `);
					_push(ssrRenderComponent(unref(Link2), {
						size: 16,
						"aria-hidden": "true"
					}, null, _parent));
					_push(`</a><time${ssrRenderAttr("datetime", entry.date)} data-v-cc2f365c>${ssrInterpolate(formatDate(entry.date))}</time></div><article data-v-cc2f365c><header data-v-cc2f365c><h2 data-v-cc2f365c>${ssrInterpolate(entry.title)}</h2>`);
					if (entry === unref(latest)) _push(`<span class="newest" data-v-cc2f365c>Последняя версия</span>`);
					else _push(`<!---->`);
					_push(`</header><!--[-->`);
					ssrRenderList(unref(changes), (key) => {
						_push(`<!--[-->`);
						if (entry[key]?.length) {
							_push(`<div class="notes" data-v-cc2f365c><h3 class="${ssrRenderClass("change-" + key)}" data-v-cc2f365c>${ssrInterpolate(unref(changeLabels)[key])}</h3><ul data-v-cc2f365c><!--[-->`);
							ssrRenderList(entry[key], (note) => {
								_push(`<li data-v-cc2f365c>${ssrInterpolate(note)}</li>`);
							});
							_push(`<!--]--></ul></div>`);
						} else _push(`<!---->`);
						_push(`<!--]-->`);
					});
					_push(`<!--]-->`);
					if (entry === unref(first) && unref(account) && unref(badge)) {
						_push(`<div class="read" data-v-cc2f365c>`);
						if (unref(badge).unlocked) {
							_push(`<span role="status" data-v-cc2f365c>`);
							_push(ssrRenderComponent(unref(Check), {
								size: 18,
								"aria-hidden": "true"
							}, null, _parent));
							_push(` «${ssrInterpolate(unref(badge).title)}» · +${ssrInterpolate(unref(badge).bonus)} XP </span>`);
						} else _push(`<button${includeBooleanAttr(unref(busy)) ? " disabled" : ""} class="btn secondary" data-v-cc2f365c>${ssrInterpolate(unref(busy) ? "Сохраняем…" : "Отметить как прочитанное")} <span data-v-cc2f365c>+${ssrInterpolate(unref(badge).bonus)} XP</span></button>`);
						if (unref(failed)) _push(`<p role="alert" data-v-cc2f365c>Не удалось сохранить отметку. Попробуй ещё раз.</p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else _push(`<!---->`);
					_push(`</article></li>`);
				});
				_push(`<!--]--></ol>`);
			}
			if (unref(visible).length) {
				_push(`<a class="top-link" href="#versions" data-v-cc2f365c>`);
				_push(ssrRenderComponent(unref(ArrowUp), {
					size: 17,
					"aria-hidden": "true"
				}, null, _parent));
				_push(` Наверх</a>`);
			} else _push(`<!---->`);
			_push(`</section></div>`);
		};
	}
});
// app/pages/versions.vue
var _sfc_setup = versions_vue_vue_type_script_setup_true_lang_default.setup;
versions_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/versions.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var versions_default = /*#__PURE__*/ _plugin_vue_export_helper_default(versions_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-cc2f365c"]]);

export { versions_default as default };
//# sourceMappingURL=versions-Dd03CR58.mjs.map

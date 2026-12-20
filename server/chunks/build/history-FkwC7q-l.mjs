import { s as ssrRenderNuxtLink } from './nuxt-link-ssr-render-0SzKfmrs.mjs';
import { s as ssrRenderList } from './render-list-DB4lmzmi.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { p as publicAssetsURL } from '../routes/renderer.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { ArrowLeft, ArrowUpRight, ArrowUp, ArrowRight, Globe, FolderOpen, Folder, BookOpen, ShoppingCart } from '@lucide/vue';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, y as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, U as createTextVNode, V as ssrRenderAttr, x as ssrInterpolate, D as ref, W as ssrRenderClass, E as computed, h as renderVNode, k as resolveDynamicComponent, X as ssrRenderDynamicModel, Y as includeBooleanAttr, F as shallowRef, R as useSSRContext } from '../_/vue.mjs';
import '../virtual/entry.mjs';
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
import 'nostics';
import 'nostics/formatters/ansi';
import 'vue-router';
import '../_/site.mjs';
import 'unhead/utils';
import 'vue-bundle-renderer/runtime';
import 'devalue';

// \0virtual:public?%2Fart%2Fmuseum-1990.webp
var _virtual_public__2Fart_2Fmuseum_1990_default = publicAssetsURL("/art/museum-1990.webp");
// app/components/museum/Terminal.vue?vue&type=script&setup=true&lang.ts
var Terminal_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Terminal",
	__ssrInlineRender: true,
	props: { year: {} },
	setup(__props) {
		const active = ref(false);
		const reportIndex = ref(0);
		const reports = [{
			direction: "Из Москвы",
			text: "Документы и сообщения из Москвы попадают в группу новостей talk.politics.soviet. Участники переводят их на английский."
		}, {
			direction: "В Москву",
			text: "В ответ приходят обзоры американских теленовостей. Сотрудники «Демоса» переводят их и пересылают внутри страны."
		}];
		const bytes = Uint8Array.of(240, 210, 201, 215, 197, 212, 44, 32, 237, 207, 211, 203, 215, 193, 33);
		const encodings = [
			"Windows-1251",
			"CP866",
			"KOI8-R"
		];
		const encoding = ref(encodings[0]);
		const message = computed(() => new TextDecoder(encoding.value).decode(bytes));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				class: "monitor",
				"data-year": __props.year
			}, _attrs))} data-v-07ad363e><div class="screen" data-v-07ad363e>`);
			if (__props.year === 1990) {
				_push(`<!--[--><div class="status" data-v-07ad363e>UUCP / RELCOM <span data-v-07ad363e>${ssrInterpolate(unref(active) ? "OK" : "WAIT")}</span></div><div class="route" aria-hidden="true" data-v-07ad363e><!--[-->`);
				ssrRenderList(2, (i) => {
					_push(`<svg viewBox="0 0 32 28" fill="currentColor" shape-rendering="crispEdges" data-v-07ad363e><path fill-rule="evenodd" d="M4 1h24v1h1v17H3V2h1zm2 3v12h20V4zM1 20h30v4H1zm21 1v1h6v-1zM3 25h26v2H3z" data-v-07ad363e></path><path d="M9 7h2v1H9zm2 1h2v1h-2zm2 1h2v1h-2zm-2 1h2v1h-2zm-2 1h2v1H9zm7 0h5v1h-5z" data-v-07ad363e></path></svg>`);
				});
				_push(`<!--]--><div class="wire" data-v-07ad363e><svg viewBox="0 0 16 12" class="${ssrRenderClass({ sent: unref(active) })}" fill="currentColor" shape-rendering="crispEdges" data-v-07ad363e><path d="M0 0h16v1H0zm0 2h2v1h2v1h2v1h4V4h2V3h2V2h2v10H0z" data-v-07ad363e></path></svg></div></div><div class="cities" data-v-07ad363e><span data-v-07ad363e>Москва</span><span data-v-07ad363e>Хельсинки</span></div><p role="status" data-v-07ad363e>${ssrInterpolate(unref(active) ? "Передано 3 письма. Линия свободна." : "В очереди 3 письма. Модем ждёт звонка.")}</p><button data-v-07ad363e>${ssrInterpolate(unref(active) ? "В начало" : "Начать сеанс связи")}</button><!--]-->`);
			} else if (__props.year === 1991) {
				_push(`<!--[--><div class="status" data-v-07ad363e>RELCOM / NEWS <span data-v-07ad363e>08.1991</span></div><div class="modes" data-v-07ad363e><!--[-->`);
				ssrRenderList(reports, (report, i) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(reportIndex) === i)} data-v-07ad363e>${ssrInterpolate(report.direction)}</button>`);
				});
				_push(`<!--]--></div><p role="status" data-v-07ad363e>${ssrInterpolate(reports[unref(reportIndex)].text)}</p><div class="status bottom" data-v-07ad363e>21.08 <span data-v-07ad363e>13 159 сообщений</span></div><!--]-->`);
			} else if (__props.year === 1992) {
				_push(`<!--[--><div class="status" data-v-07ad363e>EUnet / Relcom <span data-v-07ad363e>1992</span></div><div class="${ssrRenderClass([{ full: unref(active) }, "meter"])}" aria-hidden="true" data-v-07ad363e><!--[-->`);
				ssrRenderList(16, (i) => {
					_push(`<i data-v-07ad363e></i>`);
				});
				_push(`<!--]--></div><p role="status" data-v-07ad363e>${ssrInterpolate(unref(active) ? "≈ 4× · С каналом через Амстердам" : "1× · До подключения нового канала")}</p><button data-v-07ad363e>${ssrInterpolate(unref(active) ? "Сравнить с прежней связью" : "Подключить Амстердам")}</button><!--]-->`);
			} else {
				_push(`<!--[--><div class="status" data-v-07ad363e>MAIL / 15 BYTES <span data-v-07ad363e>1993</span></div><p data-v-07ad363e>Подбери кодировку письма</p><output data-v-07ad363e>${ssrInterpolate(unref(message))}</output><div class="modes" data-v-07ad363e><!--[-->`);
				ssrRenderList(encodings, (name) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(encoding) === name)} data-v-07ad363e>${ssrInterpolate(name)}</button>`);
				});
				_push(`<!--]--></div><p class="hint" role="status" data-v-07ad363e>${ssrInterpolate(unref(encoding) === "KOI8-R" ? "Готово! Теперь буквы на месте." : "Буквы перепутались. Попробуй ещё.")}</p><!--]-->`);
			}
			_push(`</div><div class="rim" aria-hidden="true" data-v-07ad363e><span data-v-07ad363e>GORA</span><i data-v-07ad363e></i></div></div>`);
		};
	}
});
// app/components/museum/Terminal.vue
var _sfc_setup$2 = Terminal_vue_vue_type_script_setup_true_lang_default.setup;
Terminal_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/museum/Terminal.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var Terminal_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(Terminal_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-07ad363e"]]), { __name: "MuseumTerminal" });
// app/components/museum/Desktop.vue?vue&type=script&setup=true&lang.ts
var Desktop_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Desktop",
	__ssrInlineRender: true,
	props: {
		year: {},
		title: {}
	},
	setup(__props) {
		const domain = ref("");
		const jokes = [
			"Мама просила позвонить, как только я выйду в интернет. Теперь сижу и думаю, как ей дозвониться.",
			"— Ты чего не спишь?\n— Качаю картинку.\n— А что на ней?\n— Пока небо.",
			"Поставил модем на беззвучный режим. Теперь о том, что я в интернете, узнаю по крику из соседней комнаты."
		];
		const joke = ref(0);
		const directory = [
			{
				name: "Книги",
				label: "Библиотека Мошкова",
				text: "Книги, песни и рассказы о путешествиях"
			},
			{
				name: "Юмор",
				label: "Анекдоты из России",
				text: "Свежая подборка шуток на каждый день"
			},
			{
				name: "Обзоры",
				label: "Вечерний Интернет",
				text: "Дневник сетевых находок Антона Носика"
			}
		];
		const folder = shallowRef(directory[0]);
		const exact = ref(true);
		const results = [
			[
				"Как работает ",
				"модем",
				"?"
			],
			[
				"Инструкция к ",
				"модему",
				""
			],
			[
				"Клуб владельцев ",
				"модемов",
				""
			]
		];
		const cart = ref([]);
		const books = [
			"Путешествие к центру Земли",
			"Человек-невидимка",
			"Машина времени"
		];
		const teasers = [
			{
				year: 1994,
				label: "Книги",
				symbol: "✎",
				text: "Коллекция текстов Максима Мошкова пополняется письмами читателей."
			},
			{
				year: 1995,
				label: "Связь",
				symbol: "↔",
				text: "Узел на станции М9 соединил сети московских провайдеров."
			},
			{
				year: 1997,
				label: "Поиск",
				symbol: "⌕",
				text: "Яндекс научился искать слова в разных падежах."
			}
		];
		const news = shallowRef(teasers[0]);
		const themes = [
			"Звёзды",
			"Тетрадь",
			"Закат"
		];
		const theme = ref(0);
		const name = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				class: "desktop",
				"data-year": __props.year
			}, _attrs))} data-v-624b7a43><div class="window" data-v-624b7a43><div class="bar" data-v-624b7a43>`);
			_push(ssrRenderComponent(unref(Globe), { size: 16 }, null, _parent));
			_push(`${ssrInterpolate(__props.title)}<span aria-hidden="true" data-v-624b7a43>▣</span></div>`);
			if (__props.year === 1994) {
				_push(`<div class="inside domains" data-v-624b7a43><b data-v-624b7a43>Домен для России</b><p data-v-624b7a43>Какая зона появилась 7 апреля 1994 года?</p><div class="choices" data-v-624b7a43><!--[-->`);
				ssrRenderList([
					".su",
					".ru",
					".рф"
				], (zone) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(domain) === zone)} data-v-624b7a43>${ssrInterpolate(zone)}</button>`);
				});
				_push(`<!--]--></div><p role="status" data-v-624b7a43>${ssrInterpolate(unref(domain) === ".ru" ? "Верно! Теперь у России есть домен .ru." : unref(domain) === ".su" ? "Домен СССР зарегистрировали ещё в 1990-м." : unref(domain) === ".рф" ? "Слишком рано. Кириллический домен появится позже." : "Выбери один из трёх адресов.")}</p></div>`);
			} else if (__props.year === 1995) _push(`<div class="inside humor" data-v-624b7a43><b data-v-624b7a43>Выпуск № 00${ssrInterpolate(unref(joke) + 1)}</b><p role="status" data-v-624b7a43>${ssrInterpolate(jokes[unref(joke)])}</p><button data-v-624b7a43>${ssrInterpolate(unref(joke) === jokes.length - 1 ? "К первому выпуску" : "Ещё анекдот →")}</button></div>`);
			else if (__props.year === 1996) {
				_push(`<div class="inside directory" data-v-624b7a43><b data-v-624b7a43>Каталог русского интернета</b><div class="choices" data-v-624b7a43><!--[-->`);
				ssrRenderList(directory, (item) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(folder) === item)} data-v-624b7a43>`);
					renderVNode(_push, createVNode(resolveDynamicComponent(unref(folder) === item ? unref(FolderOpen) : unref(Folder)), {
						fill: "#ffde6d",
						"stroke-width": "1.4"
					}, null), _parent);
					_push(` ${ssrInterpolate(item.name)}</button>`);
				});
				_push(`<!--]--></div><p role="status" data-v-624b7a43><strong data-v-624b7a43>${ssrInterpolate(unref(folder).label)}</strong>${ssrInterpolate(unref(folder).text)}</p></div>`);
			} else if (__props.year === 1997) {
				_push(`<div class="inside search" data-v-624b7a43><b data-v-624b7a43>Поиск по запросу «модем»</b><div class="choices" data-v-624b7a43><button${ssrRenderAttr("aria-pressed", unref(exact))} data-v-624b7a43>Точное слово</button><button${ssrRenderAttr("aria-pressed", !unref(exact))} data-v-624b7a43>Все формы</button></div><div role="status" data-v-624b7a43><p data-v-624b7a43>Найдено страниц — ${ssrInterpolate(unref(exact) ? 1 : results.length)}</p><ul data-v-624b7a43><!--[-->`);
				ssrRenderList(results.slice(0, unref(exact) ? 1 : results.length), (row) => {
					_push(`<li data-v-624b7a43>${ssrInterpolate(row[0])}<mark data-v-624b7a43>${ssrInterpolate(row[1])}</mark>${ssrInterpolate(row[2])}</li>`);
				});
				_push(`<!--]--></ul></div></div>`);
			} else if (__props.year === 1998) {
				_push(`<div class="inside store" data-v-624b7a43><b data-v-624b7a43>`);
				_push(ssrRenderComponent(unref(BookOpen), { size: 23 }, null, _parent));
				_push(` Фантастика</b><!--[-->`);
				ssrRenderList(books, (book) => {
					_push(`<label data-v-624b7a43><input${ssrRenderDynamicModel("checkbox", unref(cart), book)}${ssrRenderAttr("value", book)} type="checkbox" data-v-624b7a43> ${ssrInterpolate(book)}</label>`);
				});
				_push(`<!--]--><div class="basket" data-v-624b7a43><span role="status" data-v-624b7a43>`);
				_push(ssrRenderComponent(unref(ShoppingCart), { size: 18 }, null, _parent));
				_push(`В корзине — ${ssrInterpolate(unref(cart).length)}</span><button${includeBooleanAttr(!unref(cart).length) ? " disabled" : ""} data-v-624b7a43>Очистить</button></div></div>`);
			} else if (__props.year === 1999) {
				_push(`<div class="inside press" data-v-624b7a43><b data-v-624b7a43>Сетевые вести</b><div class="ears" data-v-624b7a43><!--[-->`);
				ssrRenderList(teasers, (teaser) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(news) === teaser)} data-v-624b7a43><span aria-hidden="true" data-v-624b7a43>${ssrInterpolate(teaser.symbol)}</span>${ssrInterpolate(teaser.label)}</button>`);
				});
				_push(`<!--]--></div><p role="status" data-v-624b7a43><strong data-v-624b7a43>${ssrInterpolate(unref(news).year)} год</strong> ${ssrInterpolate(unref(news).text)}</p></div>`);
			} else {
				_push(`<div class="inside workshop" data-v-624b7a43><label data-v-624b7a43>Заголовок <input${ssrRenderAttr("value", unref(name))} type="text" maxlength="32" placeholder="Моя страничка" autocomplete="off" data-v-624b7a43></label><div class="choices" role="group" aria-label="Фон страницы" data-v-624b7a43><!--[-->`);
				ssrRenderList(themes, (item, i) => {
					_push(`<button${ssrRenderAttr("aria-pressed", i === unref(theme))} data-v-624b7a43>${ssrInterpolate(item)}</button>`);
				});
				_push(`<!--]--></div><div class="homepage"${ssrRenderAttr("data-theme", unref(theme))} data-v-624b7a43><b data-v-624b7a43>${ssrInterpolate(unref(name).trim() || "Моя страничка")}</b><p data-v-624b7a43>Добро пожаловать!</p><span data-v-624b7a43>Вы посетитель <samp data-v-624b7a43>000007</samp></span></div></div>`);
			}
			_push(`</div></div>`);
		};
	}
});
// app/components/museum/Desktop.vue
var _sfc_setup$1 = Desktop_vue_vue_type_script_setup_true_lang_default.setup;
Desktop_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/museum/Desktop.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var Desktop_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(Desktop_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-624b7a43"]]), { __name: "MuseumDesktop" });
// app/components/museum/history.ts
var history = [
	{
		year: 1990,
		title: "Письмо уходит по телефону",
		exhibit: "Почтовый узел",
		events: [{
			date: "Август",
			text: "В московском Курчатовском институте при участии кооператива «Демос» заработала сеть «Релком». Письма копились до сеанса связи. Компьютер звонил соседнему узлу по телефону и передавал сразу всю почту. В том же месяце Москва связалась с Хельсинки.",
			source: "Коммерсантъ",
			url: "https://www.kommersant.ru/doc/2308624"
		}, {
			date: "19 сентября",
			text: "У СССР появился домен .su. Эти две буквы можно было встретить в конце электронного адреса задолго до появления привычных сайтов в зоне .ru.",
			source: "Хроника Рунета",
			url: "https://runet.news/articles/699"
		}]
	},
	{
		year: 1991,
		title: "Новости идут по почте",
		exhibit: "Сетевая сводка",
		events: [{
			date: "Февраль",
			text: "Москва и Барнаул установили модемную связь по протоколам TCP/IP. С их помощью программы на двух компьютерах могли обмениваться данными прямо во время звонка.",
			source: "Хроника Рунета",
			url: "https://runet.news/articles/700"
		}, {
			date: "19–21 августа",
			text: "Во время августовского путча «Релком» продолжал работать. Очевидцы отправляли новости по почте. Некоторые документы приносили в «Демос» на бумаге, чтобы сотрудники перепечатали их для рассылки. 21 августа через канал с Финляндией прошло 13\xA0159 сообщений.",
			source: "Ларри Пресс, PDF",
			url: "https://www.demos.ru/upload/soviet_coup_1991.pdf#page=3"
		}]
	},
	{
		year: 1992,
		title: "Ещё один выход в Европу",
		exhibit: "Канал связи",
		events: [{
			date: "Лето",
			text: "«Релком» вошёл в европейское объединение сетей EUnet под именем EUnet/Relcom. Вдобавок к финскому маршруту появился канал через Амстердам. Пропускная способность связи с Западной Европой выросла примерно в четыре раза.",
			source: "Системный администратор",
			url: "https://samag.ru/archive/article/556"
		}, {
			date: "Сентябрь",
			text: "В США Вадим Маслов открыл русскоязычный сервер «СовИнформБюро». Там можно было найти обзор прессы из России и СНГ, разобраться с визами и узнать, как научить компьютер показывать русские буквы.",
			source: "Хроника Рунета",
			url: "https://runet.news/articles/717"
		}]
	},
	{
		year: 1993,
		title: "Как прочитать «рТЙЧЕФ»",
		exhibit: "Кодировка письма",
		events: [{
			date: "Июль",
			text: "Андрей Чернов из команды «Релкома» описал кодировку КОИ8-Р в документе RFC 1489. Таблица связывала числа в памяти компьютера с буквами. Если открыть письмо с другой таблицей, даже обычное «Привет» превращалось в абракадабру.",
			source: "RFC 1489",
			url: "https://www.rfc-editor.org/info/rfc1489/"
		}, {
			date: "4 декабря",
			text: "Российские провайдеры договорились, как управлять будущей доменной зоной .ru. До её появления в международном реестре оставалось четыре месяца.",
			source: "Хроника Рунета",
			url: "https://runet.news/articles/727"
		}]
	},
	{
		year: 1994,
		title: "У России появляется .ru",
		exhibit: "Доменные имена",
		events: [{
			date: "7 апреля",
			text: "Международный центр InterNIC зарегистрировал российский домен .ru. За его работу стал отвечать РосНИИРОС. Поэтому днём рождения Рунета часто называют 7 апреля, хотя к этому времени несколько лет ходила электронная почта.",
			source: "Координационный центр",
			url: "https://wiki.cctld.ru/domennye-imena/istoriya-domena-ru/"
		}, {
			date: "Конец года",
			text: "Максим Мошков выложил в сеть личную коллекцию текстов. С фантастикой братьев Стругацких соседствовали отчёты о походах и аккорды песен. Читатели стали присылать собственные подборки. Так росла библиотека Lib.ru.",
			source: "Интервью Мошкова",
			url: "https://www.peoples.ru/undertake/internet/maxim_moshkov/"
		}]
	},
	{
		year: 1995,
		title: "Свежие шутки каждый день",
		exhibit: "Анекдоты про модем",
		events: [{
			date: "8 ноября",
			text: "Дмитрий Вернер выпустил первую подборку «Анекдотов из России». За русскими анекдотами посетители заходили на сервер Университета Кентукки в США. Знакомый адрес anekdot.ru у проекта появится только в 1997 году.",
			source: "Дмитрий Вернер",
			url: "https://www.anekdot.ru/static/index_about.html"
		}, {
			date: "Ноябрь",
			text: "На московской телефонной станции М9 заработал первый узел MSK-IX. Его создали по соглашению семи провайдеров, которые хотели обмениваться трафиком напрямую. У данных появился короткий путь из одной сети в другую внутри города.",
			source: "MSK-IX",
			url: "https://www.msk-ix.ru/news/214/"
		}]
	},
	{
		year: 1996,
		title: "Где искать сайты",
		exhibit: "Каталог ссылок",
		events: [{
			date: "Осень",
			text: "В подмосковном Пущине команда компании «Стек» запустила поисковик Rambler. Его написал Дмитрий Крюков. Теперь, чтобы отыскать страницу, можно было ввести пару слов, даже если ты не знал её адреса.",
			source: "Хроника Рунета",
			url: "https://runet.news/articles/761"
		}, {
			date: "Декабрь",
			text: "Антон Носик начал выпускать «Вечерний Интернет». Каждый день он отбирал и комментировал находки в русской и зарубежной сети. У поисковой строки был соперник — человек с хорошей коллекцией закладок.",
			source: "Интервью Носика",
			url: "https://runet.news/articles/2910"
		}]
	},
	{
		year: 1997,
		title: "Один запрос, много окончаний",
		exhibit: "Поиск по словоформам",
		events: [{
			date: "Март",
			text: "«Анекдоты из России» вошли в новый рейтинг Rambler’s Top 100 и сразу заняли первое место по посещаемости. Почти полтора года за самой популярной страницей Рунета стоял составитель сборника шуток.",
			source: "История проекта",
			url: "https://www.anekdot.ru/static/index_about.html"
		}, {
			date: "23 сентября",
			text: "Компания CompTek объявила о запуске Яндекса. Поиск учитывал разные формы одного слова. Его робот каждую неделю обходил около пяти тысяч серверов, а копии одного текста в разных кодировках показывал в выдаче один раз.",
			source: "Анонс Яндекса",
			url: "https://yandex.ru/company/news/1997-09-23_00"
		}]
	},
	{
		year: 1998,
		title: "Книги в корзине, письма в браузере",
		exhibit: "Книжная лавка",
		events: [{
			date: "9 апреля",
			text: "Открылся интернет-магазин Ozon. Основатели выбирали между книгами и автозапчастями. Победили книги, во многом благодаря знакомству с издателем фантастики Николаем Ютановым. Первый заказ пришёл в день открытия.",
			source: "Инк.",
			url: "https://incrussia.ru/understand/ozon-business/"
		}, {
			date: "15 октября",
			text: "Заработала бесплатная почта Mail.ru. Завести ящик и прочитать письма можно было в браузере. Даже за чужим компьютером достаточно было вспомнить свой адрес и пароль.",
			source: "Коммерсантъ",
			url: "https://www.kommersant.ru/doc/1044542"
		}]
	},
	{
		year: 1999,
		title: "Зачем газете «ушки»",
		exhibit: "Первая полоса",
		events: [{
			date: "Начало года",
			text: "Для «Газеты.Ru» под редакцией Антона Носика студия Артемия Лебедева придумала «ушки». Над основным текстом ставили три маленьких анонса с картинками. У художника было всего 200 на 55 пикселей, чтобы зацепить читателя.",
			source: "Макет «Газеты.Ru»",
			url: "https://www.artlebedev.ru/gazeta.ru/site/"
		}, {
			date: "Сентябрь",
			text: "Часть той же команды выпустила «Ленту.ру». Редакция сделала ставку на короткие оперативные новости. А наверху посетителей встречали уже знакомые «ушки». В архиве студии сохранился первый вариант оформления.",
			source: "Макет «Ленты.ру»",
			url: "https://www.artlebedev.ru/lenta/site/"
		}]
	},
	{
		year: 2e3,
		title: "Своя страница в интернете",
		exhibit: "Мастерская домашней страницы",
		events: [{
			date: "Февраль",
			text: "На бесплатном хостинге «Народ.ру» можно было поселиться по собственному адресу. Имя сайта служило логином для входа в «Мастерскую». А дальше каждый решал сам, что выложить на страничке и каким будет фон.",
			source: "История «Народа»",
			url: "https://yandex.ru/company/news/2003-0311"
		}, {
			date: "26 июня",
			text: "Яндекс запустил бесплатную почту. Письма можно было забирать почтовой программой или читать прямо на сайте. Со временем логин со страницы на «Народе» стал именем почтового ящика на @yandex.ru.",
			source: "Анонс Яндекс.Почты",
			url: "https://yandex.ru/company/news/2000-06-26_00"
		}]
	}
];
// app/pages/museum/history.vue?vue&type=script&setup=true&lang.ts
var history_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "history",
	__ssrInlineRender: true,
	setup(__props) {
		const current = ref(history[0].year);
		const sectionId = (year) => "year-" + year;
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "shell chronicle" }, _attrs))} data-v-96650760>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/museum",
				class: "museum-back"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(ArrowLeft), { size: 17 }, null, _parent, _scopeId));
						_push(`Музей интернета`);
					} else return [createVNode(unref(ArrowLeft), { size: 17 }), createTextVNode("Музей интернета")];
				}),
				_: 1
			}, _parent));
			_push(`<header class="intro" data-v-96650760><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fmuseum_1990_default)} width="1182" height="663" alt="" fetchpriority="high" data-v-96650760><div data-v-96650760><span data-v-96650760>1990–2000</span><h1 data-v-96650760>История Рунета</h1><p data-v-96650760>Как за десять лет мы прошли путь от писем по модему до собственных сайтов. Выбери год и попробуй, как работала сеть.</p></div></header><nav class="timeline" aria-label="Перейти к году" data-v-96650760><!--[-->`);
			ssrRenderList(unref(history), (chapter) => {
				_push(`<button${ssrRenderAttr("aria-current", chapter.year === unref(current) ? "location" : void 0)}${ssrRenderAttr("aria-controls", sectionId(chapter.year))} data-v-96650760>${ssrInterpolate(chapter.year)}</button>`);
			});
			_push(`<!--]--></nav><!--[-->`);
			ssrRenderList(unref(history), (chapter) => {
				_push(`<article${ssrRenderAttr("id", sectionId(chapter.year))} tabindex="-1" class="chapter"${ssrRenderAttr("aria-labelledby", "heading-" + chapter.year)} data-v-96650760><div data-v-96650760><h2${ssrRenderAttr("id", "heading-" + chapter.year)} data-v-96650760><time${ssrRenderAttr("datetime", String(chapter.year))} data-v-96650760>${ssrInterpolate(chapter.year)}</time> ${ssrInterpolate(chapter.title)}</h2><!--[-->`);
				ssrRenderList(chapter.events, (event) => {
					_push(`<div class="event" data-v-96650760><div class="byline" data-v-96650760><h3 data-v-96650760>${ssrInterpolate(event.date)}</h3><a${ssrRenderAttr("href", event.url)} target="_blank" rel="noopener noreferrer" data-v-96650760><span class="sr-only" data-v-96650760>Источник — </span>${ssrInterpolate(event.source)} `);
					_push(ssrRenderComponent(unref(ArrowUpRight), { size: 15 }, null, _parent));
					_push(`</a></div><p data-v-96650760>${ssrInterpolate(event.text)}</p></div>`);
				});
				_push(`<!--]--></div><figure data-v-96650760>`);
				if (chapter.year <= 1993) _push(ssrRenderComponent(Terminal_default, { year: chapter.year }, null, _parent));
				else _push(ssrRenderComponent(Desktop_default, {
					year: chapter.year,
					title: chapter.exhibit
				}, null, _parent));
				_push(`<figcaption data-v-96650760>${ssrInterpolate(chapter.exhibit)} · Интерактивная реконструкция</figcaption></figure></article>`);
			});
			_push(`<!--]--><div class="outro" data-v-96650760><button class="btn secondary" data-v-96650760>`);
			_push(ssrRenderComponent(unref(ArrowUp), { size: 18 }, null, _parent));
			_push(`К началу</button>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/museum",
				class: "btn primary"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Экспонаты нулевых `);
						_push(ssrRenderComponent(unref(ArrowRight), { size: 18 }, null, _parent, _scopeId));
					} else return [createTextVNode("Экспонаты нулевых "), createVNode(unref(ArrowRight), { size: 18 })];
				}),
				_: 1
			}, _parent));
			_push(`</div></div>`);
		};
	}
});
// app/pages/museum/history.vue
var _sfc_setup = history_vue_vue_type_script_setup_true_lang_default.setup;
history_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/museum/history.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var history_default = /*#__PURE__*/ _plugin_vue_export_helper_default(history_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-96650760"]]);

export { history_default as default };
//# sourceMappingURL=history-FkwC7q-l.mjs.map

import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useRoute, c as createError, f as useRuntimeConfig, g as useSeoMeta } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch--jZZjO_i.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { S as ShopScene_default } from './ShopScene-B4gylH0J.mjs';
import { S as StyledAvatar_default, n as nickAttrs } from './StyledAvatar-B1e_2h1h.mjs';
import { A as AccountLevel_default, a as Achievements_default } from './Achievements-CySUaW0h.mjs';
import { Flag, Timer, Layers, ScanEye, MessagesSquare, Palette, FlaskConical, Film, BookOpen, ArrowLeft, Check, Copy } from '@lucide/vue';
import { p as playerName, a as playerPath } from './players-CfRbK2_I.mjs';
import { o as origin } from '../_/site.mjs';
import { f as formatTime, m as moveUnit, a as memoryTime } from './useMemory-UnUdCXQZ.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, y as withAsyncContext, w as ssrRenderAttrs, v as mergeProps, z as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, X as createTextVNode, x as ssrInterpolate, h as renderVNode, k as resolveDynamicComponent, K as ref, V as useSSRContext } from '../_/vue.mjs';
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
import '../_/visibility.mjs';
import 'fnv1a-64';
import 'object-identity';
import './asyncData-D6zU5DGs.mjs';

// app/pages/players/[publicId].vue?vue&type=script&setup=true&lang.ts
var _publicId__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[publicId]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const id = String(useRoute().params.publicId);
		if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) throw createError({ statusCode: 404 });
		const { data, error } = ([__temp, __restore] = withAsyncContext(() => useFetch("/progress/players/" + id, {
			baseURL: useRuntimeConfig().public.apiOrigin,
			credentials: "omit",
			retry: 0,
			timeout: 6e3
		}, "$aK7OviGBr-")), __temp = await __temp, __restore(), __temp);
		if (error.value?.statusCode === 404) throw createError({ statusCode: 404 });
		if (!data.value) throw createError({ statusCode: 503 });
		const player = data.value;
		const name = playerName(player);
		const { progress, stats } = player;
		const title = name + " — профиль игрока — GORA Labs";
		const description = "Уровень " + progress.level + " · " + progress.xp + " XP. Профиль игрока " + name + " в GORA Labs.";
		const image = origin + "/art/mountain.webp";
		useSeoMeta({
			title,
			description,
			robots: "noindex, follow",
			ogType: "profile",
			ogTitle: title,
			ogDescription: description,
			ogUrl: origin + playerPath(id),
			ogImage: image,
			ogImageAlt: "GORA Labs",
			twitterTitle: title,
			twitterDescription: description,
			twitterImage: image,
			twitterImageAlt: "GORA Labs"
		});
		const accuracy = (v) => v === null ? "—" : v.toLocaleString("ru-RU") + "%";
		const results = !stats ? [] : [
			{
				label: "Старт Формулы-1",
				icon: Flag,
				value: formatTime(stats.bestStart),
				note: "Успешных стартов — " + stats.starts
			},
			{
				label: "Формула-1 · среднее за 5",
				icon: Timer,
				value: formatTime(stats.bestStartAverage),
				note: stats.starts < 5 ? `Успешных стартов — ${stats.starts} из 5` : "Лучшая серия за всё время"
			},
			{
				label: "Пиксельная память",
				icon: Layers,
				value: stats.bestMoves && stats.bestTime ? stats.bestMoves + " " + moveUnit(stats.bestMoves) + " · " + memoryTime(stats.bestTime) : "—",
				note: "Побед — " + stats.wins
			},
			{
				label: "Угадай игру по интерфейсу",
				icon: ScanEye,
				value: "Угадано — " + (stats.interfaceWins ?? 0),
				note: "Первых попыток — " + (stats.interfacePlayed ?? 0)
			},
			{
				label: "Сложные выборы",
				icon: MessagesSquare,
				value: "Ответов — " + stats.votes,
				note: "Одобренных вопросов — " + stats.published
			},
			{
				label: "Угадай цвет",
				icon: Palette,
				value: accuracy(stats.heroAccuracy),
				note: "Разных персонажей — " + stats.heroes
			},
			{
				label: "Колба RGB",
				icon: FlaskConical,
				value: accuracy(stats.colorAccuracy),
				note: "Зачтённых оттенков — " + stats.colors
			},
			{
				label: "Кинодуэль",
				icon: Film,
				value: "Турниров — " + (stats.duels ?? 0),
				note: "Участников в крупнейшем турнире — " + (stats.largestDuel || "—")
			},
			{
				label: "Тесты",
				icon: BookOpen,
				value: "Пройдено — " + stats.tests,
				note: "Прохождений с XP — " + stats.quizzes
			}
		];
		const copied = ref(false);
		const copyFailed = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog public-profile" }, _attrs))} data-v-3414e9be>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				class: "back",
				to: "/leaderboard"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(ArrowLeft), { size: 17 }, null, _parent, _scopeId));
						_push(`Рейтинг игроков`);
					} else return [createVNode(unref(ArrowLeft), { size: 17 }), createTextVNode("Рейтинг игроков")];
				}),
				_: 1
			}, _parent));
			_push(`<div class="profile-banner" data-v-3414e9be>`);
			if (unref(player).outfit?.background) _push(ssrRenderComponent(ShopScene_default, {
				class: "outfit-cover",
				art: unref(player).outfit.background
			}, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="min-w-0" data-v-3414e9be><div class="identity-row" data-v-3414e9be>`);
			_push(ssrRenderComponent(StyledAvatar_default, {
				frame: unref(player).outfit?.frame,
				"level-frame": unref(player).outfit?.levelFrame,
				class: "player-icon",
				id: unref(player).avatarSeed ?? unref(player).publicId
			}, null, _parent));
			_push(`<div class="min-w-0" data-v-3414e9be><p data-v-3414e9be>Профиль игрока</p><h1${ssrRenderAttrs(unref(nickAttrs)(unref(player).outfit?.nickname))} data-v-3414e9be>${ssrInterpolate(unref(name))}</h1></div></div><button class="share" data-v-3414e9be>`);
			if (unref(copied)) _push(ssrRenderComponent(unref(Check), { size: 16 }, null, _parent));
			else _push(ssrRenderComponent(unref(Copy), { size: 16 }, null, _parent));
			_push(` ${ssrInterpolate(unref(copied) ? "Ссылка скопирована" : "Скопировать ссылку")}</button>`);
			if (unref(copyFailed)) _push(`<p class="mt-2 break-all text-sm text-muted" role="status" data-v-3414e9be>${ssrInterpolate(unref(origin) + unref(playerPath)(unref(id)))}</p>`);
			else _push(`<!---->`);
			_push(`</div>`);
			_push(ssrRenderComponent(AccountLevel_default, {
				progress: unref(progress),
				"public-view": ""
			}, null, _parent));
			_push(`</div>`);
			if (unref(stats)) {
				_push(`<section aria-labelledby="player-stats" class="stats" data-v-3414e9be><h2 id="player-stats" data-v-3414e9be>Статистика и рекорды</h2><ul data-v-3414e9be><!--[-->`);
				ssrRenderList(unref(results), (item) => {
					_push(`<li data-v-3414e9be><h3 data-v-3414e9be>`);
					renderVNode(_push, createVNode(resolveDynamicComponent(item.icon), { size: 18 }, null), _parent);
					_push(`${ssrInterpolate(item.label)}</h3><b data-v-3414e9be>${ssrInterpolate(item.value)}</b><p data-v-3414e9be>${ssrInterpolate(item.note)}</p></li>`);
				});
				_push(`<!--]--></ul></section>`);
			} else _push(`<!---->`);
			if (unref(progress).achievements.length) _push(ssrRenderComponent(Achievements_default, {
				progress: unref(progress),
				seed: unref(player).avatarSeed ?? unref(player).publicId
			}, null, _parent));
			else _push(`<!---->`);
			_push(`<p class="mt-6 text-sm text-muted" data-v-3414e9be> Только для просмотра на GORA. Дальнейшее распространение, сбор в сторонние базы и реклама запрещены. `);
			_push(ssrRenderNuxtLink(NuxtLink, {
				class: "text-accent",
				to: "/legal/publication"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Условия`);
					else return [createTextVNode("Условия")];
				}),
				_: 1
			}, _parent));
			_push(`</p></article>`);
		};
	}
});
// app/pages/players/[publicId].vue
var _sfc_setup = _publicId__vue_vue_type_script_setup_true_lang_default.setup;
_publicId__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/players/[publicId].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _publicId__default = /*#__PURE__*/ _plugin_vue_export_helper_default(_publicId__vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-3414e9be"]]);

export { _publicId__default as default };
//# sourceMappingURL=_publicId_-Bel2EYrI.mjs.map

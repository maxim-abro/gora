import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7YJ3QYA.mjs';
import { u as useRoute, c as createError, a as useRuntimeConfig, b as useSeoMeta } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-CjMmLPra.mjs';
import { s as ssrRenderList } from './render-list-CXZw3wBX.mjs';
import { S as ShopScene_default } from './ShopScene-BVySruYj.mjs';
import { S as StyledAvatar_default, n as nickStyle } from './StyledAvatar-B6VgXcH4.mjs';
import { A as AccountLevel_default, a as Achievements_default } from './Achievements-CTql7lMk.mjs';
import { Flag, Layers, MessagesSquare, Palette, FlaskConical, Film, BookOpen, ArrowLeft, Check, Copy } from '@lucide/vue';
import { p as playerName, a as playerPath } from './players-DZxb8T6m.mjs';
import { o as origin } from '../_/site.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, Z as withAsyncContext, v as ssrRenderAttrs, w as mergeProps, y as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, U as createTextVNode, _ as ssrRenderStyle, x as ssrInterpolate, h as renderVNode, k as resolveDynamicComponent, D as ref, R as useSSRContext } from '../_/vue.mjs';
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
import 'fnv1a-64';
import 'object-identity';

// app/composables/useMemory.ts
function memoryTime(ms, precise = true) {
	const minutes = Math.floor(ms / 6e4);
	const seconds = String(Math.floor(ms / 1e3) % 60).padStart(2, "0");
	const fraction = String(ms % 1e3).padStart(3, "0");
	return minutes + ":" + seconds + "," + (precise ? fraction : fraction[0]);
}
function moveUnit(count) {
	if (count % 100 >= 11 && count % 100 <= 14) return "ходов";
	if (count % 10 === 1) return "ход";
	return count % 10 >= 2 && count % 10 <= 4 ? "хода" : "ходов";
}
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
		const description = "Уровень " + progress.level + " · " + progress.xp + " XP. Достижения и рекорды игрока " + name + " в GORA Labs.";
		useSeoMeta({
			title,
			description,
			robots: "noindex, follow",
			ogTitle: title,
			ogDescription: description,
			ogUrl: origin + playerPath(id),
			ogImage: origin + "/art/mountain.webp"
		});
		const accuracy = (v) => v === null ? "—" : v.toLocaleString("ru-RU") + "%";
		const results = [
			{
				label: "Старт Формулы-1",
				icon: Flag,
				value: stats.bestStart ? stats.bestStart + " мс" : "—",
				note: "Успешных стартов — " + stats.starts
			},
			{
				label: "Пиксельная память",
				icon: Layers,
				value: stats.bestMoves && stats.bestTime ? stats.bestMoves + " " + moveUnit(stats.bestMoves) + " · " + memoryTime(stats.bestTime) : "—",
				note: "Побед — " + stats.wins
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
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog public-profile" }, _attrs))} data-v-2d2557f2>`);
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
			_push(`<div class="profile-banner" data-v-2d2557f2>`);
			if (unref(player).outfit?.background) _push(ssrRenderComponent(ShopScene_default, {
				class: "outfit-cover",
				art: unref(player).outfit.background
			}, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="min-w-0" data-v-2d2557f2><div class="identity-row" data-v-2d2557f2>`);
			_push(ssrRenderComponent(StyledAvatar_default, {
				frame: unref(player).outfit?.frame,
				class: "player-icon",
				id: unref(player).avatarSeed ?? unref(player).publicId
			}, null, _parent));
			_push(`<div class="min-w-0" data-v-2d2557f2><p data-v-2d2557f2>Профиль игрока</p><h1 style="${ssrRenderStyle(unref(nickStyle)(unref(player).outfit?.nickname))}" data-v-2d2557f2>${ssrInterpolate(unref(name))}</h1></div></div><button class="share" data-v-2d2557f2>`);
			if (unref(copied)) _push(ssrRenderComponent(unref(Check), { size: 16 }, null, _parent));
			else _push(ssrRenderComponent(unref(Copy), { size: 16 }, null, _parent));
			_push(` ${ssrInterpolate(unref(copied) ? "Ссылка скопирована" : "Скопировать ссылку")}</button>`);
			if (unref(copyFailed)) _push(`<p class="mt-2 break-all text-sm text-muted" role="status" data-v-2d2557f2>${ssrInterpolate(unref(origin) + unref(playerPath)(unref(id)))}</p>`);
			else _push(`<!---->`);
			_push(`</div>`);
			_push(ssrRenderComponent(AccountLevel_default, {
				progress: unref(progress),
				"public-view": ""
			}, null, _parent));
			_push(`</div><section aria-labelledby="player-stats" class="stats" data-v-2d2557f2><h2 id="player-stats" data-v-2d2557f2>Статистика и рекорды</h2><ul data-v-2d2557f2><!--[-->`);
			ssrRenderList(results, (item) => {
				_push(`<li data-v-2d2557f2><h3 data-v-2d2557f2>`);
				renderVNode(_push, createVNode(resolveDynamicComponent(item.icon), { size: 18 }, null), _parent);
				_push(`${ssrInterpolate(item.label)}</h3><b data-v-2d2557f2>${ssrInterpolate(item.value)}</b><p data-v-2d2557f2>${ssrInterpolate(item.note)}</p></li>`);
			});
			_push(`<!--]--></ul></section>`);
			_push(ssrRenderComponent(Achievements_default, { progress: unref(progress) }, null, _parent));
			_push(`</article>`);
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
var _publicId__default = /*#__PURE__*/ _plugin_vue_export_helper_default(_publicId__vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-2d2557f2"]]);

export { _publicId__default as default };
//# sourceMappingURL=_publicId_-B-Ao4_73.mjs.map

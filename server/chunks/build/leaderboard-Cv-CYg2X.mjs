import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7YJ3QYA.mjs';
import { u as useFetch } from './fetch-CjMmLPra.mjs';
import { f as useSession, a as useRuntimeConfig } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-CXZw3wBX.mjs';
import { S as StyledAvatar_default, n as nickStyle } from './StyledAvatar-B6VgXcH4.mjs';
import { Trophy, RefreshCw, Crown, Award, Zap, ArrowUpRight } from '@lucide/vue';
import { p as playerName, a as playerPath } from './players-DZxb8T6m.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, Z as withAsyncContext, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, Y as includeBooleanAttr, y as withCtx, U as createTextVNode, x as ssrInterpolate, _ as ssrRenderStyle, V as ssrRenderAttr, j as createVNode, a0 as openBlock, a1 as createBlock, N as createCommentVNode, $ as toDisplayString, E as computed, R as useSSRContext } from '../_/vue.mjs';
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
import 'fnv1a-64';
import 'object-identity';
import 'nostics';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'nostics/formatters/ansi';
import 'vue-router';
import '../_/site.mjs';
import 'unhead/utils';

// app/pages/leaderboard.vue?vue&type=script&setup=true&lang.ts
var leaderboard_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "leaderboard",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { account } = useSession();
		const { data, error, status, refresh } = ([__temp, __restore] = withAsyncContext(() => useFetch("/progress/leaderboard", {
			baseURL: useRuntimeConfig().public.apiOrigin,
			credentials: "omit",
			retry: 0,
			timeout: 6e3
		}, "$ynSK5obl0y")), __temp = await __temp, __restore(), __temp);
		const mine = computed(() => account.value?.publicId);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog ranking",
				"aria-labelledby": "ranking-title"
			}, _attrs))} data-v-61528165><div class="ranking-header" data-v-61528165><div data-v-61528165><h1 id="ranking-title" class="page-title" data-v-61528165>`);
			_push(ssrRenderComponent(unref(Trophy), null, null, _parent));
			_push(`Рейтинг игроков</h1><p data-v-61528165>Топ-10 по опыту за всё время. При равном XP игроки делят место.</p></div><button class="icon-btn" title="Обновить рейтинг" aria-label="Обновить рейтинг"${includeBooleanAttr(unref(status) === "pending") ? " disabled" : ""} data-v-61528165>`);
			_push(ssrRenderComponent(unref(RefreshCw), {
				size: 19,
				class: { "animate-spin": unref(status) === "pending" }
			}, null, _parent));
			_push(`</button></div>`);
			if (unref(error)) _push(`<div class="placeholder" role="alert" data-v-61528165> Рейтинг временно недоступен. <button class="btn secondary" data-v-61528165>Повторить</button></div>`);
			else if (!unref(data)) _push(`<div class="placeholder" role="status" data-v-61528165>Загружаем рейтинг…</div>`);
			else if (!unref(data).top.length) {
				_push(`<div class="placeholder" data-v-61528165>`);
				_push(ssrRenderComponent(unref(Trophy), {
					size: 36,
					class: "text-accent"
				}, null, _parent));
				_push(`<h2 data-v-61528165>Первое место пока свободно</h2><p data-v-61528165>Сыграй в мини-игру или пройди тест, чтобы получить XP.</p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "btn primary",
					to: "/games"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Выбрать игру`);
						else return [createTextVNode("Выбрать игру")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else {
				_push(`<div class="table-wrap" data-v-61528165><div class="row headings" aria-hidden="true" data-v-61528165><span data-v-61528165>Место</span><span data-v-61528165>Игрок</span><span data-v-61528165>Уровень</span><span data-v-61528165>Достижения</span><span data-v-61528165>Опыт</span></div><ol data-v-61528165><!--[-->`);
				ssrRenderList(unref(data).top, (entry) => {
					_push(`<li data-v-61528165>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						class: ["row player", { mine: entry.publicId === unref(mine) }],
						"data-rank": entry.rank,
						to: unref(playerPath)(entry.publicId)
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<span class="rank" data-v-61528165${_scopeId}>`);
								if (entry.rank === 1) _push(ssrRenderComponent(unref(Crown), {
									size: 16,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<span class="sr-only" data-v-61528165${_scopeId}>Место </span>${ssrInterpolate(entry.rank)}</span><span class="person" data-v-61528165${_scopeId}>`);
								_push(ssrRenderComponent(StyledAvatar_default, {
									frame: entry.outfit?.frame,
									class: "portrait",
									id: entry.avatarSeed ?? entry.publicId
								}, null, _parent, _scopeId));
								_push(`<span class="truncate" style="${ssrRenderStyle(unref(nickStyle)(entry.outfit?.nickname))}"${ssrRenderAttr("title", unref(playerName)(entry))} data-v-61528165${_scopeId}>${ssrInterpolate(unref(playerName)(entry))}</span>`);
								if (entry.publicId === unref(mine)) _push(`<small data-v-61528165${_scopeId}>ты</small>`);
								else _push(`<!---->`);
								_push(`</span><span class="metric" data-v-61528165${_scopeId}><span class="sr-only" data-v-61528165${_scopeId}>Уровень </span><span class="abbr" aria-hidden="true" data-v-61528165${_scopeId}>Ур. </span>${ssrInterpolate(entry.level)}</span><span class="metric" data-v-61528165${_scopeId}>`);
								_push(ssrRenderComponent(unref(Award), { size: 18 }, null, _parent, _scopeId));
								_push(`<span class="sr-only" data-v-61528165${_scopeId}>Достижений </span>${ssrInterpolate(entry.unlocked)}</span><strong data-v-61528165${_scopeId}>`);
								_push(ssrRenderComponent(unref(Zap), {
									size: 15,
									fill: "currentColor"
								}, null, _parent, _scopeId));
								_push(`${ssrInterpolate(entry.xp.toLocaleString("ru-RU"))} XP</strong>`);
								_push(ssrRenderComponent(unref(ArrowUpRight), {
									class: "arrow",
									size: 18
								}, null, _parent, _scopeId));
							} else return [
								createVNode("span", { class: "rank" }, [
									entry.rank === 1 ? (openBlock(), createBlock(unref(Crown), {
										key: 0,
										size: 16,
										"aria-hidden": "true"
									})) : createCommentVNode("", true),
									createVNode("span", { class: "sr-only" }, "Место "),
									createTextVNode(toDisplayString(entry.rank), 1)
								]),
								createVNode("span", { class: "person" }, [
									createVNode(StyledAvatar_default, {
										frame: entry.outfit?.frame,
										class: "portrait",
										id: entry.avatarSeed ?? entry.publicId
									}, null, 8, ["frame", "id"]),
									createVNode("span", {
										class: "truncate",
										style: unref(nickStyle)(entry.outfit?.nickname),
										title: unref(playerName)(entry)
									}, toDisplayString(unref(playerName)(entry)), 13, ["title"]),
									entry.publicId === unref(mine) ? (openBlock(), createBlock("small", { key: 0 }, "ты")) : createCommentVNode("", true)
								]),
								createVNode("span", { class: "metric" }, [
									createVNode("span", { class: "sr-only" }, "Уровень "),
									createVNode("span", {
										class: "abbr",
										"aria-hidden": "true"
									}, "Ур. "),
									createTextVNode(toDisplayString(entry.level), 1)
								]),
								createVNode("span", { class: "metric" }, [
									createVNode(unref(Award), { size: 18 }),
									createVNode("span", { class: "sr-only" }, "Достижений "),
									createTextVNode(toDisplayString(entry.unlocked), 1)
								]),
								createVNode("strong", null, [createVNode(unref(Zap), {
									size: 15,
									fill: "currentColor"
								}), createTextVNode(toDisplayString(entry.xp.toLocaleString("ru-RU")) + " XP", 1)]),
								createVNode(unref(ArrowUpRight), {
									class: "arrow",
									size: 18
								})
							];
						}),
						_: 2
					}, _parent));
					_push(`</li>`);
				});
				_push(`<!--]--></ol></div>`);
			}
			_push(`<div class="links" data-v-61528165>`);
			if (unref(mine)) _push(ssrRenderNuxtLink(NuxtLink, { to: unref(playerPath)(unref(mine)) }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Мой публичный профиль `);
						_push(ssrRenderComponent(unref(ArrowUpRight), { size: 17 }, null, _parent, _scopeId));
					} else return [createTextVNode("Мой публичный профиль "), createVNode(unref(ArrowUpRight), { size: 17 })];
				}),
				_: 1
			}, _parent));
			else _push(ssrRenderNuxtLink(NuxtLink, { to: "/login" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Войти и получать XP `);
						_push(ssrRenderComponent(unref(ArrowUpRight), { size: 17 }, null, _parent, _scopeId));
					} else return [createTextVNode("Войти и получать XP "), createVNode(unref(ArrowUpRight), { size: 17 })];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/games" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Мини-игры `);
						_push(ssrRenderComponent(unref(ArrowUpRight), { size: 17 }, null, _parent, _scopeId));
					} else return [createTextVNode("Мини-игры "), createVNode(unref(ArrowUpRight), { size: 17 })];
				}),
				_: 1
			}, _parent));
			_push(`</div></section>`);
		};
	}
});
// app/pages/leaderboard.vue
var _sfc_setup = leaderboard_vue_vue_type_script_setup_true_lang_default.setup;
leaderboard_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/leaderboard.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var leaderboard_default = /*#__PURE__*/ _plugin_vue_export_helper_default(leaderboard_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-61528165"]]);

export { leaderboard_default as default };
//# sourceMappingURL=leaderboard-Cv-CYg2X.mjs.map

import { u as useFetch } from './fetch-CXqU2cdZ.mjs';
import { a as useSession, d as useRuntimeConfig, b as useLegal } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DB4lmzmi.mjs';
import { S as StyledAvatar_default, n as nickAttrs } from './StyledAvatar-DoXerHwB.mjs';
import { Trophy, RefreshCw, Crown, Award, Zap, ArrowUpRight } from '@lucide/vue';
import { p as playerName, a as playerPath } from './players-CfRbK2_I.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, Z as withAsyncContext, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, Y as includeBooleanAttr, y as withCtx, U as createTextVNode, h as renderVNode, j as createVNode, x as ssrInterpolate, a1 as openBlock, a2 as createBlock, N as createCommentVNode, _ as toDisplayString, k as resolveDynamicComponent, E as computed, R as useSSRContext } from '../_/vue.mjs';
import 'fnv1a-64';
import 'object-identity';
import 'nostics';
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
		const { state: legal } = useLegal();
		const mine = computed(() => legal.value?.visibility.profile ? account.value?.publicId : void 0);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog ranking",
				"aria-labelledby": "ranking-title"
			}, _attrs))} data-v-383a7017><div class="ranking-header" data-v-383a7017><div data-v-383a7017><h1 id="ranking-title" class="page-title" data-v-383a7017>`);
			_push(ssrRenderComponent(unref(Trophy), null, null, _parent));
			_push(`Рейтинг игроков</h1><p data-v-383a7017>Топ-10 по опыту за всё время. При равном XP игроки делят место.</p></div><button class="icon-btn" title="Обновить рейтинг" aria-label="Обновить рейтинг"${includeBooleanAttr(unref(status) === "pending") ? " disabled" : ""} data-v-383a7017>`);
			_push(ssrRenderComponent(unref(RefreshCw), {
				size: 19,
				class: { "animate-spin": unref(status) === "pending" }
			}, null, _parent));
			_push(`</button></div>`);
			if (unref(error)) _push(`<div class="placeholder" role="alert" data-v-383a7017> Рейтинг временно недоступен. <button class="btn secondary" data-v-383a7017>Повторить</button></div>`);
			else if (!unref(data)) _push(`<div class="placeholder" role="status" data-v-383a7017>Загружаем рейтинг…</div>`);
			else if (!unref(data).top.length) {
				_push(`<div class="placeholder" data-v-383a7017>`);
				_push(ssrRenderComponent(unref(Trophy), {
					size: 36,
					class: "text-accent"
				}, null, _parent));
				_push(`<h2 data-v-383a7017>Первое место пока свободно</h2><p data-v-383a7017>Сыграй в мини-игру или пройди тест, чтобы получить XP.</p>`);
				_push(ssrRenderComponent(unref(NuxtLink), {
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
				_push(`<div class="table-wrap" data-v-383a7017><div class="row headings" aria-hidden="true" data-v-383a7017><span data-v-383a7017>Место</span><span data-v-383a7017>Игрок</span><span data-v-383a7017>Уровень</span><span data-v-383a7017>Достижения</span><span data-v-383a7017>Опыт</span></div><ol data-v-383a7017><!--[-->`);
				ssrRenderList(unref(data).top, (entry, i) => {
					_push(`<li data-v-383a7017>`);
					renderVNode(_push, createVNode(resolveDynamicComponent(entry.publicId ? unref(NuxtLink) : "div"), {
						class: ["row player", { mine: entry.publicId === unref(mine) }],
						"data-rank": entry.rank,
						to: entry.publicId ? unref(playerPath)(entry.publicId) : void 0
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<span class="rank" data-v-383a7017${_scopeId}>`);
								if (entry.rank === 1) _push(ssrRenderComponent(unref(Crown), {
									size: 16,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<span class="sr-only" data-v-383a7017${_scopeId}>Место </span>${ssrInterpolate(entry.rank)}</span><span class="person" data-v-383a7017${_scopeId}>`);
								if (entry.publicId) _push(ssrRenderComponent(StyledAvatar_default, {
									frame: entry.outfit?.frame,
									class: "portrait",
									id: entry.avatarSeed ?? entry.publicId
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<span${ssrRenderAttrs(mergeProps({ class: "truncate" }, { ref_for: true }, unref(nickAttrs)(entry.outfit?.nickname), { title: unref(playerName)(entry) }))} data-v-383a7017${_scopeId}>${ssrInterpolate(unref(playerName)(entry))}</span>`);
								if (entry.publicId === unref(mine)) _push(`<small data-v-383a7017${_scopeId}>ты</small>`);
								else _push(`<!---->`);
								_push(`</span><span class="metric" data-v-383a7017${_scopeId}><span class="sr-only" data-v-383a7017${_scopeId}>Уровень </span><span class="abbr" aria-hidden="true" data-v-383a7017${_scopeId}>Ур. </span>${ssrInterpolate(entry.level)}</span><span class="metric" data-v-383a7017${_scopeId}>`);
								_push(ssrRenderComponent(unref(Award), { size: 18 }, null, _parent, _scopeId));
								_push(`<span class="sr-only" data-v-383a7017${_scopeId}>Достижений </span>${ssrInterpolate(entry.unlocked ?? "—")}</span><strong data-v-383a7017${_scopeId}>`);
								_push(ssrRenderComponent(unref(Zap), {
									size: 15,
									fill: "currentColor"
								}, null, _parent, _scopeId));
								_push(`${ssrInterpolate(entry.xp.toLocaleString("ru-RU"))} XP</strong>`);
								if (entry.publicId) _push(ssrRenderComponent(unref(ArrowUpRight), {
									class: "arrow",
									size: 18
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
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
									entry.publicId ? (openBlock(), createBlock(StyledAvatar_default, {
										key: 0,
										frame: entry.outfit?.frame,
										class: "portrait",
										id: entry.avatarSeed ?? entry.publicId
									}, null, 8, ["frame", "id"])) : createCommentVNode("", true),
									createVNode("span", mergeProps({ class: "truncate" }, { ref_for: true }, unref(nickAttrs)(entry.outfit?.nickname), { title: unref(playerName)(entry) }), toDisplayString(unref(playerName)(entry)), 17, ["title"]),
									entry.publicId === unref(mine) ? (openBlock(), createBlock("small", { key: 1 }, "ты")) : createCommentVNode("", true)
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
									createTextVNode(toDisplayString(entry.unlocked ?? "—"), 1)
								]),
								createVNode("strong", null, [createVNode(unref(Zap), {
									size: 15,
									fill: "currentColor"
								}), createTextVNode(toDisplayString(entry.xp.toLocaleString("ru-RU")) + " XP", 1)]),
								entry.publicId ? (openBlock(), createBlock(unref(ArrowUpRight), {
									key: 0,
									class: "arrow",
									size: 18
								})) : createCommentVNode("", true)
							];
						}),
						_: 2
					}), _parent);
					_push(`</li>`);
				});
				_push(`<!--]--></ol></div>`);
			}
			_push(`<p class="mt-4 text-muted text-sm" data-v-383a7017>В топе XP участвуют игроки, разрешившие публикацию. `);
			_push(ssrRenderComponent(unref(NuxtLink), {
				to: "/legal/publication",
				class: "text-accent"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Ограничения на распространение`);
					else return [createTextVNode("Ограничения на распространение")];
				}),
				_: 1
			}, _parent));
			_push(`</p><div class="links" data-v-383a7017>`);
			if (unref(mine)) _push(ssrRenderComponent(unref(NuxtLink), { to: unref(playerPath)(unref(mine)) }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Мой публичный профиль `);
						_push(ssrRenderComponent(unref(ArrowUpRight), { size: 17 }, null, _parent, _scopeId));
					} else return [createTextVNode("Мой публичный профиль "), createVNode(unref(ArrowUpRight), { size: 17 })];
				}),
				_: 1
			}, _parent));
			else if (unref(account)) _push(ssrRenderComponent(unref(NuxtLink), { to: "/privacy-settings" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Настроить видимость`);
					else return [createTextVNode("Настроить видимость")];
				}),
				_: 1
			}, _parent));
			else _push(ssrRenderComponent(unref(NuxtLink), { to: "/login" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`Войти и получать XP `);
						_push(ssrRenderComponent(unref(ArrowUpRight), { size: 17 }, null, _parent, _scopeId));
					} else return [createTextVNode("Войти и получать XP "), createVNode(unref(ArrowUpRight), { size: 17 })];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(NuxtLink), { to: "/games" }, {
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
var leaderboard_default = /*#__PURE__*/ _plugin_vue_export_helper_default(leaderboard_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-383a7017"]]);

export { leaderboard_default as default };
//# sourceMappingURL=leaderboard-BLHj-XwV.mjs.map

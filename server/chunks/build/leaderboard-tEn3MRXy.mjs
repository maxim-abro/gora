import { d as useSession, u as useRoute, k as useAvailability, f as useRuntimeConfig, e as useLegal } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch--jZZjO_i.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { N as NuxtLink, s as ssrRenderNuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { S as StyledAvatar_default, n as nickAttrs } from './StyledAvatar-B1e_2h1h.mjs';
import { Trophy, RefreshCw, Crown, Award, Zap, ArrowUpRight, Flag } from '@lucide/vue';
import { p as playerName, a as playerPath } from './players-CfRbK2_I.mjs';
import { m as moveUnit, a as memoryTime, f as formatTime } from './useMemory-UnUdCXQZ.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, y as withAsyncContext, W as watch, w as ssrRenderAttrs, v as mergeProps, g as ssrRenderComponent, u as unref, _ as includeBooleanAttr, z as withCtx, x as ssrInterpolate, X as createTextVNode, Z as toDisplayString, h as renderVNode, j as createVNode, A as openBlock, B as createBlock, C as createCommentVNode, k as resolveDynamicComponent, D as computed, O as isRef, K as ref, ae as useModel, Y as ssrRenderAttr, a2 as ssrRenderClass, af as mergeModels, V as useSSRContext } from '../_/vue.mjs';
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
import 'fnv1a-64';
import 'object-identity';
import './asyncData-D6zU5DGs.mjs';

// app/components/GameLeaderboard.vue?vue&type=script&setup=true&lang.ts
var GameLeaderboard_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "GameLeaderboard",
	__ssrInlineRender: true,
	props: /*@__PURE__*/ mergeModels({
		board: {},
		memory: { type: Boolean },
		personal: { type: Boolean },
		loading: { type: Boolean },
		busy: { type: Boolean },
		unavailable: { type: Boolean }
	}, {
		"byAverage": {
			type: Boolean,
			default: false
		},
		"byAverageModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["refresh"], ["update:byAverage"]),
	setup(__props) {
		const props = __props;
		const byAverage = useModel(__props, "byAverage");
		const ranking = computed(() => {
			if (!byAverage.value) return props.board;
			return props.board && "average" in props.board ? props.board.average : void 0;
		});
		const starts = computed(() => {
			const me = props.board?.me;
			return me && "recent" in me ? me.recent.length : 0;
		});
		const failed = computed(() => props.unavailable || byAverage.value && !props.loading && !ranking.value);
		const id = (player) => "pilot" in player ? player.pilot : player.player;
		const isMine = (player) => !!ranking.value?.me && id(player) === id(ranking.value.me);
		const guestName = (player) => (props.memory ? "Игрок " : "Пилот ") + id(player).padStart(3, "0");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<aside${ssrRenderAttrs(mergeProps({
				class: ["board", { memory: __props.memory }],
				"aria-labelledby": "leaders-title"
			}, _attrs))} data-v-4e587a55><div class="board-head" data-v-4e587a55>`);
			_push(ssrRenderComponent(unref(Trophy), {
				size: 20,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`<h3 id="leaders-title" data-v-4e587a55>Топ-10</h3><button type="button" class="icon-btn"${includeBooleanAttr(__props.loading || __props.busy) ? " disabled" : ""} title="Обновить рейтинг" aria-label="Обновить рейтинг" data-v-4e587a55>`);
			_push(ssrRenderComponent(unref(RefreshCw), {
				size: 17,
				class: { "animate-spin": __props.loading }
			}, null, _parent));
			_push(`</button></div>`);
			if (!__props.memory) _push(`<div class="race-modes" role="group" aria-label="Рейтинг Формулы-1" data-v-4e587a55><button type="button"${ssrRenderAttr("aria-pressed", !byAverage.value)}${includeBooleanAttr(__props.busy || __props.loading) ? " disabled" : ""} data-v-4e587a55> Лучший старт </button><button type="button"${ssrRenderAttr("aria-pressed", byAverage.value)}${includeBooleanAttr(__props.busy || __props.loading) ? " disabled" : ""} data-v-4e587a55> Среднее за 5 </button></div>`);
			else _push(`<!---->`);
			if (__props.memory) _push(`<p class="board-note" data-v-4e587a55>При равенстве ходов решает время</p>`);
			else _push(`<p class="board-note" aria-live="polite" data-v-4e587a55>${ssrInterpolate(byAverage.value ? "Лучшее среднее за 5 успешных стартов подряд" : "Лучшее время каждого пилота")}</p>`);
			if (unref(ranking)?.me) _push(`<div class="my-place" role="status" data-v-4e587a55><span data-v-4e587a55>Твоё место</span><strong data-v-4e587a55>${ssrInterpolate(unref(ranking).me.rank)} <small data-v-4e587a55>из ${ssrInterpolate(unref(ranking).players)}</small></strong></div>`);
			else if (byAverage.value && __props.personal && !unref(failed) && !__props.loading) _push(`<div class="my-place" role="status" data-v-4e587a55><span data-v-4e587a55>Стартов для зачёта</span><strong data-v-4e587a55>${ssrInterpolate(unref(starts))} <small data-v-4e587a55>из 5</small></strong></div>`);
			else _push(`<!---->`);
			if (unref(ranking)?.me && typeof unref(ranking).me.best !== "number") _push(`<div class="best" data-v-4e587a55><span data-v-4e587a55>Личный рекорд</span><b data-v-4e587a55>${ssrInterpolate(unref(ranking).me.best.moves)} ${ssrInterpolate(unref(moveUnit)(unref(ranking).me.best.moves))} · ${ssrInterpolate(unref(memoryTime)(unref(ranking).me.best.ms))}</b></div>`);
			else if (byAverage.value && typeof unref(ranking)?.me?.best === "number") _push(`<div class="best" data-v-4e587a55><span data-v-4e587a55>Твоё лучшее среднее</span><b data-v-4e587a55>${ssrInterpolate(unref(formatTime)(unref(ranking).me.best))}</b></div>`);
			else _push(`<!---->`);
			if (unref(failed)) _push(`<p class="board-error" role="status" data-v-4e587a55>Рейтинг недоступен. Попробуй обновить позже.</p>`);
			else _push(`<!---->`);
			if (__props.memory && unref(ranking)?.top.length) _push(`<div class="columns" aria-hidden="true" data-v-4e587a55><span data-v-4e587a55>№</span><span data-v-4e587a55>Игрок</span><span data-v-4e587a55>Ходы</span><span data-v-4e587a55>Время</span></div>`);
			else _push(`<!---->`);
			if (unref(ranking)?.top.length) {
				_push(`<ol class="leader-list" data-v-4e587a55><!--[-->`);
				ssrRenderList(unref(ranking).top, (entry) => {
					_push(`<li class="${ssrRenderClass({ mine: isMine(entry) })}" data-v-4e587a55><span class="position"${ssrRenderAttr("data-rank", entry.rank)} data-v-4e587a55>${ssrInterpolate(entry.rank)}</span><span class="pilot-name" data-v-4e587a55>`);
					if (entry.publicId) _push(ssrRenderNuxtLink(NuxtLink, {
						class: "profile-link",
						to: unref(playerPath)(entry.publicId),
						title: "Профиль игрока · " + (entry.nickname || guestName(entry))
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(StyledAvatar_default, {
									frame: entry.outfit?.frame,
									"level-frame": entry.outfit?.levelFrame,
									class: "ranking-avatar",
									id: entry.avatarSeed ?? entry.publicId
								}, null, _parent, _scopeId));
								_push(`<span${ssrRenderAttrs(mergeProps({ class: "truncate" }, { ref_for: true }, unref(nickAttrs)(entry.outfit?.nickname)))} data-v-4e587a55${_scopeId}>${ssrInterpolate(entry.nickname || guestName(entry))}</span>`);
							} else return [createVNode(StyledAvatar_default, {
								frame: entry.outfit?.frame,
								"level-frame": entry.outfit?.levelFrame,
								class: "ranking-avatar",
								id: entry.avatarSeed ?? entry.publicId
							}, null, 8, [
								"frame",
								"level-frame",
								"id"
							]), createVNode("span", mergeProps({ class: "truncate" }, { ref_for: true }, unref(nickAttrs)(entry.outfit?.nickname)), toDisplayString(entry.nickname || guestName(entry)), 17)];
						}),
						_: 2
					}, _parent));
					else _push(`<span class="truncate" data-v-4e587a55>${ssrInterpolate(entry.nickname || guestName(entry))}</span>`);
					if (isMine(entry)) _push(`<small data-v-4e587a55>ты</small>`);
					else _push(`<!---->`);
					_push(`</span>`);
					if ("moves" in entry) _push(`<!--[--><b data-v-4e587a55>${ssrInterpolate(entry.moves)}<span class="sr-only" data-v-4e587a55>${ssrInterpolate(unref(moveUnit)(entry.moves))}</span></b><b data-v-4e587a55>${ssrInterpolate(unref(memoryTime)(entry.ms))}</b><!--]-->`);
					else _push(`<b data-v-4e587a55>${ssrInterpolate(unref(formatTime)(entry.ms))}</b>`);
					_push(`</li>`);
				});
				_push(`<!--]--></ol>`);
			} else if (!unref(failed)) {
				_push(`<div class="no-scores" data-v-4e587a55>`);
				_push(ssrRenderComponent(unref(Flag), {
					size: 32,
					"aria-hidden": "true"
				}, null, _parent));
				if (__props.loading) _push(`<p data-v-4e587a55>Загружаем результаты…</p>`);
				else {
					_push(`<!--[--><strong data-v-4e587a55>Пока нет результатов</strong>`);
					if (byAverage.value) _push(`<p data-v-4e587a55>Сделай 5 успешных стартов, чтобы попасть в рейтинг.</p>`);
					else _push(`<p data-v-4e587a55>${ssrInterpolate(__props.memory ? "Собери все пары, чтобы попасть в рейтинг." : "Дождись, пока погаснут огни, и займи первое место.")}</p>`);
					_push(`<!--]-->`);
				}
				_push(`</div>`);
			} else _push(`<!---->`);
			if (unref(ranking)?.top.some((p) => p.nickname || p.publicId)) _push(ssrRenderNuxtLink(NuxtLink, {
				class: "mt-2 inline-flex items-center gap-1 text-xs text-muted",
				to: "/legal/publication",
				target: "_blank"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Данные игроков только для просмотра `);
						_push(ssrRenderComponent(unref(ArrowUpRight), {
							size: 14,
							"aria-hidden": "true"
						}, null, _parent, _scopeId));
					} else return [createTextVNode(" Данные игроков только для просмотра "), createVNode(unref(ArrowUpRight), {
						size: 14,
						"aria-hidden": "true"
					})];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</aside>`);
		};
	}
});
// app/components/GameLeaderboard.vue
var _sfc_setup$2 = GameLeaderboard_vue_vue_type_script_setup_true_lang_default.setup;
GameLeaderboard_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/GameLeaderboard.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var GameLeaderboard_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(GameLeaderboard_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-4e587a55"]]), { __name: "GameLeaderboard" });
// app/components/PublicGameBoard.vue?vue&type=script&setup=true&lang.ts
var PublicGameBoard_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PublicGameBoard",
	__ssrInlineRender: true,
	props: { game: {} },
	async setup(__props) {
		let __temp, __restore;
		const { admin } = useAvailability();
		const byAverage = ref(false);
		const endpoint = computed(() => __props.game === "memory" ? "/memory/leaderboard" : "/reaction/leaderboard" + (byAverage.value ? "?include=average" : ""));
		const { data, error, status, refresh } = ([__temp, __restore] = withAsyncContext(() => useFetch(endpoint, {
			baseURL: useRuntimeConfig().public.apiOrigin,
			credentials: admin.value ? "include" : "omit",
			headers: admin.value ? { "X-Gora-Client": "web" } : void 0,
			retry: 0,
			timeout: 6e3
		}, "$wfsiUXLUcb")), __temp = await __temp, __restore(), __temp);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "game-board" }, _attrs))} data-v-e8d0ab81>`);
			_push(ssrRenderComponent(GameLeaderboard_default, {
				"by-average": unref(byAverage),
				"onUpdate:byAverage": ($event) => isRef(byAverage) ? byAverage.value = $event : null,
				board: unref(data) ?? void 0,
				memory: __props.game === "memory",
				busy: false,
				loading: unref(status) === "pending",
				unavailable: !!unref(error),
				onRefresh: ($event) => unref(refresh)()
			}, null, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, {
				class: "play",
				to: "/games/" + __props.game
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Играть в «${ssrInterpolate(__props.game === "start" ? "Старт Формулы-1" : "Пиксельную память")}» →`);
					else return [createTextVNode("Играть в «" + toDisplayString(__props.game === "start" ? "Старт Формулы-1" : "Пиксельную память") + "» →", 1)];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
		};
	}
});
// app/components/PublicGameBoard.vue
var _sfc_setup$1 = PublicGameBoard_vue_vue_type_script_setup_true_lang_default.setup;
PublicGameBoard_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PublicGameBoard.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var PublicGameBoard_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(PublicGameBoard_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-e8d0ab81"]]), { __name: "PublicGameBoard" });
// app/pages/leaderboard.vue?vue&type=script&setup=true&lang.ts
var leaderboard_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "leaderboard",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { account } = useSession();
		const route = useRoute();
		const categories = [
			{
				id: "xp",
				title: "Опыт",
				path: "/leaderboard"
			},
			{
				id: "start",
				title: "Формула-1",
				path: "/leaderboard?game=start"
			},
			{
				id: "memory",
				title: "Память",
				path: "/leaderboard?game=memory"
			}
		];
		const { allowed, admin, controls } = useAvailability();
		const boards = computed(() => categories.filter((c) => c.id === "xp" || allowed(c.id)));
		const game = computed(() => boards.value.find((item) => item.id === route.query.game)?.id ?? "xp");
		const { data, error, status, refresh } = ([__temp, __restore] = withAsyncContext(() => useFetch("/progress/leaderboard", {
			baseURL: useRuntimeConfig().public.apiOrigin,
			credentials: admin.value && controls.value.maintenance ? "include" : "omit",
			headers: admin.value && controls.value.maintenance ? { "X-Gora-Client": "web" } : void 0,
			retry: 0,
			timeout: 6e3,
			immediate: game.value === "xp"
		}, "$ynSK5obl0y")), __temp = await __temp, __restore(), __temp);
		watch(game, (tab) => {
			if (tab === "xp") refresh();
		});
		const { state: legal } = useLegal();
		const mine = computed(() => legal.value?.visibility.profile ? account.value?.publicId : void 0);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog ranking",
				"aria-labelledby": "ranking-title"
			}, _attrs))} data-v-afc3a1ad><div class="ranking-header" data-v-afc3a1ad><div data-v-afc3a1ad><h1 id="ranking-title" class="page-title" data-v-afc3a1ad>`);
			_push(ssrRenderComponent(unref(Trophy), null, null, _parent));
			_push(`Рейтинг игроков</h1><p data-v-afc3a1ad>Лучшие результаты за всё время. Смотреть можно без регистрации.</p></div>`);
			if (unref(game) === "xp") {
				_push(`<button class="icon-btn" title="Обновить рейтинг" aria-label="Обновить рейтинг"${includeBooleanAttr(unref(status) === "pending") ? " disabled" : ""} data-v-afc3a1ad>`);
				_push(ssrRenderComponent(unref(RefreshCw), {
					size: 19,
					class: { "animate-spin": unref(status) === "pending" }
				}, null, _parent));
				_push(`</button>`);
			} else _push(`<!---->`);
			_push(`</div><nav class="boards" aria-label="Выбери рейтинг" data-v-afc3a1ad><!--[-->`);
			ssrRenderList(unref(boards), (item) => {
				_push(ssrRenderComponent(unref(NuxtLink), {
					key: item.id,
					to: item.path,
					"aria-current-value": unref(game) === item.id ? "page" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(item.title)}`);
						else return [createTextVNode(toDisplayString(item.title), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav>`);
			if (unref(game) !== "xp") _push(ssrRenderComponent(PublicGameBoard_default, {
				key: unref(game),
				game: unref(game)
			}, null, _parent));
			else if (unref(error)) _push(`<div class="placeholder" role="alert" data-v-afc3a1ad> Рейтинг временно недоступен. <button class="btn secondary" data-v-afc3a1ad>Повторить</button></div>`);
			else if (!unref(data)) _push(`<div class="placeholder" role="status" data-v-afc3a1ad>Загружаем рейтинг…</div>`);
			else if (!unref(data).top.length) {
				_push(`<div class="placeholder" data-v-afc3a1ad>`);
				_push(ssrRenderComponent(unref(Trophy), {
					size: 36,
					class: "text-accent"
				}, null, _parent));
				_push(`<h2 data-v-afc3a1ad>Первое место пока свободно</h2><p data-v-afc3a1ad>Здесь появятся игроки, которые заработали XP и открыли свой результат.</p>`);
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
				_push(`<div class="table-wrap" data-v-afc3a1ad><div class="row headings" aria-hidden="true" data-v-afc3a1ad><span data-v-afc3a1ad>Место</span><span data-v-afc3a1ad>Игрок</span><span data-v-afc3a1ad>Уровень</span><span data-v-afc3a1ad>Достижения</span><span data-v-afc3a1ad>Опыт</span></div><ol data-v-afc3a1ad><!--[-->`);
				ssrRenderList(unref(data).top, (entry, i) => {
					_push(`<li data-v-afc3a1ad>`);
					renderVNode(_push, createVNode(resolveDynamicComponent(entry.publicId ? unref(NuxtLink) : "div"), {
						class: ["row player", { mine: entry.publicId === unref(mine) }],
						"data-rank": entry.rank,
						to: entry.publicId ? unref(playerPath)(entry.publicId) : void 0
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<span class="rank" data-v-afc3a1ad${_scopeId}>`);
								if (entry.rank === 1) _push(ssrRenderComponent(unref(Crown), {
									size: 16,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<span class="sr-only" data-v-afc3a1ad${_scopeId}>Место </span>${ssrInterpolate(entry.rank)}</span><span class="person" data-v-afc3a1ad${_scopeId}>`);
								if (entry.publicId) _push(ssrRenderComponent(StyledAvatar_default, {
									frame: entry.outfit?.frame,
									"level-frame": entry.outfit?.levelFrame,
									class: "portrait",
									id: entry.avatarSeed ?? entry.publicId
								}, null, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<span${ssrRenderAttrs(mergeProps({ class: "truncate" }, { ref_for: true }, unref(nickAttrs)(entry.outfit?.nickname), { title: unref(playerName)(entry) }))} data-v-afc3a1ad${_scopeId}>${ssrInterpolate(unref(playerName)(entry))}</span>`);
								if (entry.publicId === unref(mine)) _push(`<small data-v-afc3a1ad${_scopeId}>ты</small>`);
								else _push(`<!---->`);
								_push(`</span><span class="metric" data-v-afc3a1ad${_scopeId}><span class="sr-only" data-v-afc3a1ad${_scopeId}>Уровень </span><span class="abbr" aria-hidden="true" data-v-afc3a1ad${_scopeId}>Ур. </span>${ssrInterpolate(entry.level)}</span><span class="metric" data-v-afc3a1ad${_scopeId}>`);
								_push(ssrRenderComponent(unref(Award), { size: 18 }, null, _parent, _scopeId));
								_push(`<span class="sr-only" data-v-afc3a1ad${_scopeId}>Достижений </span>${ssrInterpolate(entry.unlocked ?? "—")}</span><strong data-v-afc3a1ad${_scopeId}>`);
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
										"level-frame": entry.outfit?.levelFrame,
										class: "portrait",
										id: entry.avatarSeed ?? entry.publicId
									}, null, 8, [
										"frame",
										"level-frame",
										"id"
									])) : createCommentVNode("", true),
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
			if (unref(game) === "xp" && unref(data)?.top.length) {
				_push(`<p class="mt-4 text-muted text-sm" data-v-afc3a1ad> В топе XP участвуют игроки, у которых включён показ в рейтингах. При равном XP игроки делят место. `);
				_push(ssrRenderComponent(unref(NuxtLink), {
					to: "/legal/publication",
					class: "text-accent"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Как работает рейтинг`);
						else return [createTextVNode("Как работает рейтинг")];
					}),
					_: 1
				}, _parent));
				_push(`</p>`);
			} else _push(`<!---->`);
			_push(`<div class="links" data-v-afc3a1ad>`);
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
var leaderboard_default = /*#__PURE__*/ _plugin_vue_export_helper_default(leaderboard_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-afc3a1ad"]]);

export { leaderboard_default as default };
//# sourceMappingURL=leaderboard-tEn3MRXy.mjs.map

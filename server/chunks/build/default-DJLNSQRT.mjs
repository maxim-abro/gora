import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { u as useRoute, a as useSession, d as useRuntimeConfig, k as useFavorites, b as useLegal, C as ClientOnly } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DpRJaGLA.mjs';
import { _ as _virtual_public__2Fgora_default } from './_virtual_public-Dvrca2KE.mjs';
import { BellRing, Bell, X, CheckCheck, Heart, UserRound, Menu, SquareTerminal, ChevronRight } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { S as StyledAvatar_default } from './StyledAvatar-BwRXDJDX.mjs';
import { C as CrystalIcon_default } from './CrystalIcon-o8cW9N1o.mjs';
import { R as useSSRContext, q as defineComponent, ad as useModel, T as watch, v as ssrRenderAttrs, w as mergeProps, V as ssrRenderAttr, u as unref, h as renderVNode, j as createVNode, k as resolveDynamicComponent, x as ssrInterpolate, g as ssrRenderComponent, Y as includeBooleanAttr, ae as mergeModels, F as computed, E as ref, y as withCtx, W as ssrRenderClass, J as isRef, a1 as openBlock, a2 as createBlock, _ as toDisplayString, N as createCommentVNode, U as createTextVNode, af as ssrRenderSlot } from '../_/vue.mjs';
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
import '../_/site.mjs';
import 'unhead/utils';

// app/components/NotificationCenter.vue?vue&type=script&setup=true&lang.ts
var NotificationCenter_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "NotificationCenter",
	__ssrInlineRender: true,
	props: {
		"modelValue": {
			type: Boolean,
			required: true
		},
		"modelModifiers": {}
	},
	emits: /*@__PURE__*/ mergeModels(["open"], ["update:modelValue"]),
	setup(__props, { emit: __emit }) {
		const open = useModel(__props, "modelValue");
		useRoute();
		const emit = __emit;
		const { account, inbox, markRead, progress, progressFailed, syncProgress } = useSession();
		const unread = computed(() => inbox.value.filter((n) => !n.read));
		const root = ref();
		const trigger = ref();
		const pending = ref(false);
		const error = ref("");
		const format = new Intl.DateTimeFormat("ru-RU", {
			day: "numeric",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
		function dismiss() {
			open.value = false;
			trigger.value?.focus({ preventScroll: true });
		}
		watch(open, (shown, _, cleanup) => {
			if (!shown) return;
			emit("open");
			error.value = "";
			syncProgress();
			function outside(e) {
				if (e.target instanceof Node && !root.value?.contains(e.target)) open.value = false;
			}
			function escape(e) {
				if (e.key === "Escape") dismiss();
			}
			(void 0).addEventListener("pointerdown", outside);
			(void 0).addEventListener("focusin", outside);
			(void 0).addEventListener("keydown", escape);
			cleanup(() => {
				(void 0).removeEventListener("pointerdown", outside);
				(void 0).removeEventListener("focusin", outside);
				(void 0).removeEventListener("keydown", escape);
			});
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				ref_key: "root",
				ref: root,
				class: "notifications"
			}, _attrs))} data-v-79739cb1><button class="icon-btn bell"${ssrRenderAttr("aria-expanded", open.value)}${ssrRenderAttr("aria-label", unref(unread).length ? "Уведомления, непрочитанных " + unref(unread).length : "Уведомления")} aria-controls="notification-panel" title="Уведомления" data-v-79739cb1>`);
			renderVNode(_push, createVNode(resolveDynamicComponent(unref(unread).length ? unref(BellRing) : unref(Bell)), { size: 21 }, null), _parent);
			if (unref(unread).length) _push(`<span class="count" data-v-79739cb1>${ssrInterpolate(unref(unread).length > 99 ? "99+" : unref(unread).length)}</span>`);
			else _push(`<!---->`);
			_push(`</button>`);
			if (open.value) {
				_push(`<section id="notification-panel" aria-labelledby="notification-title" class="panel" data-v-79739cb1><div class="top" data-v-79739cb1><h2 id="notification-title" data-v-79739cb1>Уведомления</h2><button class="icon-btn" aria-label="Закрыть уведомления" data-v-79739cb1>`);
				_push(ssrRenderComponent(unref(X), { size: 19 }, null, _parent));
				_push(`</button></div>`);
				if (unref(error)) _push(`<p class="error" role="alert" data-v-79739cb1>${ssrInterpolate(unref(error))}</p>`);
				else _push(`<!---->`);
				if (unref(progressFailed)) _push(`<p class="error" role="alert" data-v-79739cb1> Не удалось обновить список. <button class="underline" data-v-79739cb1>Повторить</button></p>`);
				else if (!unref(progress)) _push(`<p class="empty" role="status" data-v-79739cb1>Загружаем уведомления…</p>`);
				else if (!unref(inbox).length) {
					_push(`<div class="empty" data-v-79739cb1>`);
					_push(ssrRenderComponent(unref(Bell), { size: 30 }, null, _parent));
					_push(`<b data-v-79739cb1>Уведомлений пока нет</b><p data-v-79739cb1>Здесь появятся достижения, новые уровни и новости о твоих вопросах.</p></div>`);
				} else _push(`<!---->`);
				if (unref(inbox).length) {
					_push(`<ul aria-label="История уведомлений" data-v-79739cb1><!--[-->`);
					ssrRenderList(unref(inbox), (item) => {
						_push(`<li data-v-79739cb1><button class="${ssrRenderClass([[item.tone, { unread: !item.read }], "item"])}"${includeBooleanAttr(!item.target) ? " disabled" : ""}${ssrRenderAttr("aria-disabled", unref(pending) || !item.target)} data-v-79739cb1><span class="medal" data-v-79739cb1>`);
						renderVNode(_push, createVNode(resolveDynamicComponent(item.icon), { size: 21 }, null), _parent);
						_push(`</span><span class="copy" data-v-79739cb1><small data-v-79739cb1>${ssrInterpolate(item.label)}</small><strong data-v-79739cb1>${ssrInterpolate(item.title)} `);
						if (item.bonus) _push(`<span data-v-79739cb1>+${ssrInterpolate(item.bonus)} XP</span>`);
						else _push(`<!---->`);
						_push(`</strong>`);
						if (item.createdAt) _push(`<time${ssrRenderAttr("datetime", item.createdAt)} data-v-79739cb1>${ssrInterpolate(unref(format).format(new Date(item.createdAt)))}</time>`);
						else _push(`<!---->`);
						_push(`</span>`);
						if (!item.read) _push(`<i aria-hidden="true" data-v-79739cb1></i>`);
						else if (item.target) _push(ssrRenderComponent(unref(ChevronRight), { size: 16 }, null, _parent));
						else _push(`<!---->`);
						_push(`</button></li>`);
					});
					_push(`<!--]--></ul>`);
				} else _push(`<!---->`);
				if (unref(inbox).length) {
					_push(`<div class="actions" data-v-79739cb1>`);
					if (unref(unread).length) {
						_push(`<button${includeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-79739cb1>`);
						_push(ssrRenderComponent(unref(CheckCheck), { size: 18 }, null, _parent));
						_push(` Прочитать все </button>`);
					} else {
						_push(`<span role="status" data-v-79739cb1>`);
						_push(ssrRenderComponent(unref(CheckCheck), { size: 18 }, null, _parent));
						_push(` Всё прочитано</span>`);
					}
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/NotificationCenter.vue
var _sfc_setup$2 = NotificationCenter_vue_vue_type_script_setup_true_lang_default.setup;
NotificationCenter_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/NotificationCenter.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var NotificationCenter_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(NotificationCenter_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-79739cb1"]]), { __name: "NotificationCenter" });
// package.json
var version = "0.42.0";
// app/components/SiteVersion.vue?vue&type=script&setup=true&lang.ts
var SiteVersion_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SiteVersion",
	__ssrInlineRender: true,
	setup(__props) {
		const build = useRuntimeConfig().public.buildNumber;
		const label = build ? `v${version}+${build}` : `v${version}`;
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${ssrRenderAttrs(mergeProps({
				class: "font-mono text-sm text-muted",
				title: "Версия сайта"
			}, _attrs))}>${ssrInterpolate(unref(label))}</span>`);
		};
	}
});
// app/components/SiteVersion.vue
var _sfc_setup$1 = SiteVersion_vue_vue_type_script_setup_true_lang_default.setup;
SiteVersion_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/SiteVersion.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var SiteVersion_default = Object.assign(SiteVersion_vue_vue_type_script_setup_true_lang_default, { __name: "SiteVersion" });
// app/layouts/default.vue?vue&type=script&setup=true&lang.ts
var default_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "default",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, progress, notificationsOpen } = useSession();
		const wallet = computed(() => progress.value?.wallet);
		const accountLabel = computed(() => {
			if (!account.value) return "Войти";
			return "Мой аккаунт" + (progress.value ? ", уровень " + progress.value.level : "") + (wallet.value ? ", кристаллов " + wallet.value.balance : "");
		});
		const { favorites } = useFavorites();
		const route = useRoute();
		const { state: legal} = useLegal();
		const menuOpen = ref(false);
		const aboutOpen = ref(false);
		const navigation = [
			{
				path: "/",
				title: "Главная"
			},
			{
				path: "/tests",
				title: "Тесты"
			},
			{
				path: "/games",
				title: "Мини-игры"
			},
			{
				path: "/leaderboard",
				title: "Рейтинг"
			},
			{
				path: "/shop",
				title: "Магазин"
			},
			{
				path: "/museum",
				title: "Музей интернета"
			}
		];
		watch(() => route.fullPath, () => {
			menuOpen.value = false;
			aboutOpen.value = false;
			notificationsOpen.value = false;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-dvh flex-col" }, _attrs))} data-v-41c5c4a9><a class="skip-link" href="#main" data-v-41c5c4a9>Перейти к содержимому</a><header class="site-header sticky top-0 z-30" data-v-41c5c4a9><div class="shell grid h-full grid-cols-[1fr_auto_1fr] items-center" data-v-41c5c4a9>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/",
				class: "justify-self-start",
				"aria-label": "Gora digital — главная",
				onClick: ($event) => menuOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<img class="brand"${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="Gora digital" width="184" height="29" data-v-41c5c4a9${_scopeId}>`);
					else return [createVNode("img", {
						class: "brand",
						src: _virtual_public__2Fgora_default,
						alt: "Gora digital",
						width: "184",
						height: "29"
					})];
				}),
				_: 1
			}, _parent));
			_push(`<nav class="${ssrRenderClass([{ "menu-open": unref(menuOpen) }, "main-nav"])}" aria-label="Навигация" id="nav" data-v-41c5c4a9><!--[-->`);
			ssrRenderList(navigation, (item) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: item.path,
					to: item.path,
					class: { "in-section": item.path === "/museum" && unref(route).path.startsWith("/museum/") },
					onClick: ($event) => menuOpen.value = false
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(item.title)}`);
						else return [createTextVNode(toDisplayString(item.title), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav><div class="tools col-start-3 flex items-center justify-self-end gap-2 sm:gap-4" data-v-41c5c4a9>`);
			if (unref(account) && !unref(account).mustChangePassword) _push(ssrRenderComponent(NotificationCenter_default, {
				key: unref(account).id,
				modelValue: unref(notificationsOpen),
				"onUpdate:modelValue": ($event) => isRef(notificationsOpen) ? notificationsOpen.value = $event : null,
				onOpen: ($event) => menuOpen.value = false
			}, null, _parent));
			else _push(`<!---->`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/favorites",
				class: "icon-btn",
				"active-class": "text-accent",
				"aria-label": "Избранное, проектов " + unref(favorites).length,
				title: "Избранное",
				onClick: ($event) => menuOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Heart), { size: 21 }, null, _parent, _scopeId));
						if (unref(favorites).length) _push(`<span class="favorite-count" data-v-41c5c4a9${_scopeId}>${ssrInterpolate(unref(favorites).length)}</span>`);
						else _push(`<!---->`);
					} else return [createVNode(unref(Heart), { size: 21 }), unref(favorites).length ? (openBlock(), createBlock("span", {
						key: 0,
						class: "favorite-count"
					}, toDisplayString(unref(favorites).length), 1)) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: unref(account) ? "/account" : "/login",
				class: "account-link",
				"aria-label": unref(accountLabel),
				onClick: ($event) => menuOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)) {
							_push(`<span class="account-portrait" data-v-41c5c4a9${_scopeId}>`);
							_push(ssrRenderComponent(StyledAvatar_default, {
								frame: unref(wallet)?.outfit?.frame,
								id: unref(wallet)?.avatarSeed ?? unref(account).avatarSeed ?? unref(account).publicId,
								class: "size-full"
							}, null, _parent, _scopeId));
							if (unref(progress)) _push(`<b class="level"${ssrRenderAttr("title", unref(progress).xp + " XP")} data-v-41c5c4a9${_scopeId}>${ssrInterpolate(unref(progress).level)}</b>`);
							else _push(`<!---->`);
							_push(`</span>`);
						} else _push(ssrRenderComponent(unref(UserRound), { size: 19 }, null, _parent, _scopeId));
						if (unref(wallet)) {
							_push(`<span class="account-label balance-label"${ssrRenderAttr("title", unref(wallet).balance.toLocaleString("ru-RU") + " кристаллов")} data-v-41c5c4a9${_scopeId}><span class="header-crystals" data-v-41c5c4a9${_scopeId}>`);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-[1.15rem]" }, null, _parent, _scopeId));
							_push(`${ssrInterpolate(unref(wallet).balance > 9999 ? "9999+" : unref(wallet).balance)}</span></span>`);
						} else _push(`<span class="account-label" data-v-41c5c4a9${_scopeId}>${ssrInterpolate(unref(account) ? "Профиль" : "Войти")}</span>`);
					} else return [unref(account) ? (openBlock(), createBlock("span", {
						key: 0,
						class: "account-portrait"
					}, [createVNode(StyledAvatar_default, {
						frame: unref(wallet)?.outfit?.frame,
						id: unref(wallet)?.avatarSeed ?? unref(account).avatarSeed ?? unref(account).publicId,
						class: "size-full"
					}, null, 8, ["frame", "id"]), unref(progress) ? (openBlock(), createBlock("b", {
						key: 0,
						class: "level",
						title: unref(progress).xp + " XP"
					}, toDisplayString(unref(progress).level), 9, ["title"])) : createCommentVNode("", true)])) : (openBlock(), createBlock(unref(UserRound), {
						key: 1,
						size: 19
					})), unref(wallet) ? (openBlock(), createBlock("span", {
						key: 2,
						class: "account-label balance-label",
						title: unref(wallet).balance.toLocaleString("ru-RU") + " кристаллов"
					}, [createVNode("span", { class: "header-crystals" }, [createVNode(CrystalIcon_default, { class: "size-[1.15rem]" }), createTextVNode(toDisplayString(unref(wallet).balance > 9999 ? "9999+" : unref(wallet).balance), 1)])], 8, ["title"])) : (openBlock(), createBlock("span", {
						key: 3,
						class: "account-label"
					}, toDisplayString(unref(account) ? "Профиль" : "Войти"), 1))];
				}),
				_: 1
			}, _parent));
			_push(`<button aria-controls="nav"${ssrRenderAttr("aria-label", unref(menuOpen) ? "Закрыть меню" : "Открыть меню")}${ssrRenderAttr("aria-expanded", unref(menuOpen))} class="icon-btn nav-toggle" data-v-41c5c4a9>`);
			if (unref(menuOpen)) _push(ssrRenderComponent(unref(X), null, null, _parent));
			else _push(ssrRenderComponent(unref(Menu), null, null, _parent));
			_push(`</button></div></div></header><main id="main" tabindex="-1" class="${ssrRenderClass([{ "account-main": unref(route).meta.layout === "auth" }, "flex-1"])}" data-v-41c5c4a9>`);
			if (unref(account) && unref(legal) && !unref(legal).terms && !unref(account).mustChangePassword && unref(route).path !== "/privacy-settings") {
				_push(`<div class="bg-panel border-b border-line" data-v-41c5c4a9><p class="shell py-4 text-sm" data-v-41c5c4a9>Чтобы сохранять прогресс и пользоваться аккаунтом, `);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "text-accent underline",
					to: "/privacy-settings"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`ознакомься с условиями GORA`);
						else return [createTextVNode("ознакомься с условиями GORA")];
					}),
					_: 1
				}, _parent));
				_push(`. Играть без входа можно как гость.</p></div>`);
			} else _push(`<!---->`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</main><footer data-v-41c5c4a9><div class="shell flex flex-wrap items-center justify-between gap-5 py-8" data-v-41c5c4a9><div class="flex items-center gap-3" data-v-41c5c4a9><span data-v-41c5c4a9>© Gora digital</span>`);
			_push(ssrRenderComponent(SiteVersion_default, null, null, _parent));
			_push(`</div><div class="flex flex-wrap gap-6" data-v-41c5c4a9><button data-v-41c5c4a9>О лаборатории</button><a class="flex items-center gap-2" href="https://github.com/maxim-abro/gora/tree/master" target="_blank" rel="noopener" data-v-41c5c4a9>`);
			_push(ssrRenderComponent(unref(SquareTerminal), { size: 16 }, null, _parent));
			_push(` GitHub </a></div></div><nav class="shell flex flex-wrap gap-x-6 gap-y-3 pb-8 text-sm" aria-label="Правовая информация" data-v-41c5c4a9>`);
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/terms" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Соглашение`);
					else return [createTextVNode("Соглашение")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/privacy" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Персональные данные`);
					else return [createTextVNode("Персональные данные")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/cookies" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Cookies`);
					else return [createTextVNode("Cookies")];
				}),
				_: 1
			}, _parent));
			_push(`<button data-v-41c5c4a9>Настройки cookies</button>`);
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/rights" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Правообладателям`);
					else return [createTextVNode("Правообладателям")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/contacts" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Контакты`);
					else return [createTextVNode("Контакты")];
				}),
				_: 1
			}, _parent));
			_push(`</nav></footer>`);
			_push(ssrRenderComponent(ClientOnly, null, null, _parent));
			_push(`</div>`);
		};
	}
});
// app/layouts/default.vue
var _sfc_setup = default_vue_vue_type_script_setup_true_lang_default.setup;
default_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var default_default = /*#__PURE__*/ _plugin_vue_export_helper_default(default_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-41c5c4a9"]]);

export { default_default as default };
//# sourceMappingURL=default-DJLNSQRT.mjs.map

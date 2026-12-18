import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-4I551y51.mjs';
import { b as useRuntimeConfig, u as useSession, h as useFavorites, a as useRoute } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-3s_hfJ0t.mjs';
import { p as publicAssetsURL } from '../routes/renderer.mjs';
import { C as ClientOnly } from './client-only-patLb_t3.mjs';
import { Heart, ShieldCheck, UserRound, X, Menu, SquareTerminal } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { P as useSSRContext, q as defineComponent, v as ssrRenderAttrs, w as mergeProps, x as ssrInterpolate, u as unref, Q as watch, y as withCtx, T as ssrRenderAttr, j as createVNode, U as ssrRenderClass, g as ssrRenderComponent, _ as openBlock, $ as createBlock, Z as toDisplayString, L as createCommentVNode, h as renderVNode, k as resolveDynamicComponent, ae as ssrRenderSlot, D as ref, W as createTextVNode } from '../_/vue.mjs';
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

// \0virtual:public?%2Fgora.svg
var _virtual_public__2Fgora_default = publicAssetsURL("/gora.svg");
// package.json
var version = "0.17.0";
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
		const { account, progress } = useSession();
		const { favorites } = useFavorites();
		const route = useRoute();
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
				path: "/museum",
				title: "Музей интернета"
			}
		];
		watch(() => route.fullPath, () => {
			menuOpen.value = false;
			aboutOpen.value = false;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-dvh flex-col" }, _attrs))} data-v-2f998f78><header class="site-header sticky top-0 z-30" data-v-2f998f78><div class="shell grid h-full grid-cols-[1fr_auto_1fr] items-center" data-v-2f998f78>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/",
				class: "justify-self-start",
				"aria-label": "Gora digital — главная",
				onClick: ($event) => menuOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<img class="brand"${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="Gora digital" width="184" height="29" data-v-2f998f78${_scopeId}>`);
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
			_push(`<nav class="${ssrRenderClass([{ "menu-open": unref(menuOpen) }, "main-nav"])}" aria-label="Навигация" id="nav" data-v-2f998f78><!--[-->`);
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
			_push(`<!--]--></nav><div class="col-start-3 flex items-center justify-self-end gap-2 sm:gap-4" data-v-2f998f78>`);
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
						if (unref(favorites).length) _push(`<span class="favorite-count" data-v-2f998f78${_scopeId}>${ssrInterpolate(unref(favorites).length)}</span>`);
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
				"aria-label": unref(progress) ? "Мой аккаунт, уровень " + unref(progress).level : unref(account) ? "Мой аккаунт" : "Войти",
				onClick: ($event) => menuOpen.value = false
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(progress)) _push(`<b class="level"${ssrRenderAttr("title", unref(progress).xp + " XP")} data-v-2f998f78${_scopeId}>${ssrInterpolate(unref(progress).level)}</b>`);
						else renderVNode(_push, createVNode(resolveDynamicComponent(unref(account)?.role === "admin" ? unref(ShieldCheck) : unref(UserRound)), { size: 19 }, null), _parent, _scopeId);
						_push(`<span data-v-2f998f78${_scopeId}>${ssrInterpolate(unref(account) ? "Профиль" : "Войти")}</span>`);
					} else return [unref(progress) ? (openBlock(), createBlock("b", {
						key: 0,
						class: "level",
						title: unref(progress).xp + " XP"
					}, toDisplayString(unref(progress).level), 9, ["title"])) : (openBlock(), createBlock(resolveDynamicComponent(unref(account)?.role === "admin" ? unref(ShieldCheck) : unref(UserRound)), {
						key: 1,
						size: 19
					})), createVNode("span", null, toDisplayString(unref(account) ? "Профиль" : "Войти"), 1)];
				}),
				_: 1
			}, _parent));
			_push(`<button aria-controls="nav"${ssrRenderAttr("aria-label", unref(menuOpen) ? "Закрыть меню" : "Открыть меню")}${ssrRenderAttr("aria-expanded", unref(menuOpen))} class="icon-btn nav-toggle" data-v-2f998f78>`);
			if (unref(menuOpen)) _push(ssrRenderComponent(unref(X), null, null, _parent));
			else _push(ssrRenderComponent(unref(Menu), null, null, _parent));
			_push(`</button></div></div></header><main class="${ssrRenderClass([{ "account-main": unref(route).meta.layout === "auth" }, "flex-1"])}" data-v-2f998f78>`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</main><footer data-v-2f998f78><div class="shell flex flex-wrap items-center justify-between gap-5 py-8" data-v-2f998f78><div class="flex items-center gap-3" data-v-2f998f78><span data-v-2f998f78>© Gora digital</span>`);
			_push(ssrRenderComponent(SiteVersion_default, null, null, _parent));
			_push(`</div><div class="flex flex-wrap gap-6" data-v-2f998f78><button data-v-2f998f78>О лаборатории</button><a class="flex items-center gap-2" href="https://github.com/maxim-abro/gora/tree/master" target="_blank" rel="noopener" data-v-2f998f78>`);
			_push(ssrRenderComponent(unref(SquareTerminal), { size: 16 }, null, _parent));
			_push(` GitHub </a></div></div></footer>`);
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
var default_default = /*#__PURE__*/ _plugin_vue_export_helper_default(default_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-2f998f78"]]);

export { default_default as default };
//# sourceMappingURL=default-B4TklY-a.mjs.map

import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BUxnpfRx.mjs';
import { P as Panel_default } from './Panel-BefbKLto.mjs';
import { BadgeCheck, ShieldCheck, KeyRound } from '@lucide/vue';
import { u as useSession } from '../virtual/entry.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, g as ssrRenderComponent, y as withCtx, u as unref, x as ssrInterpolate, j as createVNode, W as createTextVNode, Y as openBlock, Z as createBlock, O as Fragment, X as toDisplayString, L as createCommentVNode, w as mergeProps, P as useSSRContext } from '../_/vue.mjs';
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

// app/pages/(auth)/account.vue?vue&type=script&setup=true&lang.ts
var account_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "account",
	__ssrInlineRender: true,
	setup(__props) {
		const { account } = useSession();
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Panel_default, mergeProps({
				title: unref(authPages).account,
				logout: ""
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)) {
							_push(`<!--[--><div class="identity"${_scopeId}><span class="initial" aria-hidden="true"${_scopeId}>${ssrInterpolate(unref(account).email[0].toUpperCase())}</span><div class="min-w-0"${_scopeId}><strong class="break-anywhere"${_scopeId}>${ssrInterpolate(unref(account).email)}</strong><div class="mt-1 flex items-center gap-1.5 text-sm text-muted"${_scopeId}>`);
							_push(ssrRenderComponent(unref(BadgeCheck), {
								class: "text-accent",
								size: 17
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(account).role === "admin" ? "Администратор" : "Пользователь")}</div></div></div><div class="grid gap-3"${_scopeId}>`);
							if (unref(account).role === "admin") _push(ssrRenderNuxtLink(NuxtLink, {
								class: "btn primary",
								to: "/admin"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(ShieldCheck), { size: 20 }, null, _parent, _scopeId));
										_push(`Панель администратора `);
									} else return [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")];
								}),
								_: 1
							}, _parent, _scopeId));
							else _push(`<!---->`);
							_push(ssrRenderNuxtLink(NuxtLink, {
								class: "btn secondary",
								to: "/change-password"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(KeyRound), { size: 18 }, null, _parent, _scopeId));
										_push(`Сменить пароль`);
									} else return [createVNode(unref(KeyRound), { size: 18 }), createTextVNode("Сменить пароль")];
								}),
								_: 1
							}, _parent, _scopeId));
							_push(`</div><!--]-->`);
						} else _push(`<!---->`);
					} else return [unref(account) ? (openBlock(), createBlock(Fragment, { key: 0 }, [createVNode("div", { class: "identity" }, [createVNode("span", {
						class: "initial",
						"aria-hidden": "true"
					}, toDisplayString(unref(account).email[0].toUpperCase()), 1), createVNode("div", { class: "min-w-0" }, [createVNode("strong", { class: "break-anywhere" }, toDisplayString(unref(account).email), 1), createVNode("div", { class: "mt-1 flex items-center gap-1.5 text-sm text-muted" }, [createVNode(unref(BadgeCheck), {
						class: "text-accent",
						size: 17
					}), createTextVNode(" " + toDisplayString(unref(account).role === "admin" ? "Администратор" : "Пользователь"), 1)])])]), createVNode("div", { class: "grid gap-3" }, [unref(account).role === "admin" ? (openBlock(), createBlock(NuxtLink, {
						key: 0,
						class: "btn primary",
						to: "/admin"
					}, {
						default: withCtx(() => [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")]),
						_: 1
					})) : createCommentVNode("", true), createVNode(NuxtLink, {
						class: "btn secondary",
						to: "/change-password"
					}, {
						default: withCtx(() => [createVNode(unref(KeyRound), { size: 18 }), createTextVNode("Сменить пароль")]),
						_: 1
					})])], 64)) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/pages/(auth)/account.vue
var _sfc_setup = account_vue_vue_type_script_setup_true_lang_default.setup;
account_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/account.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var account_default = account_vue_vue_type_script_setup_true_lang_default;

export { account_default as default };
//# sourceMappingURL=account-C6nJ931U.mjs.map

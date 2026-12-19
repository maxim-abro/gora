import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-pW2oYSUE.mjs';
import { u as useSession, D as nuxt_layout_default } from '../virtual/entry.mjs';
import { ArrowLeft, Users, Split } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { R as useSSRContext, q as defineComponent, g as ssrRenderComponent, y as withCtx, u as unref, j as createVNode, Y as createTextVNode, ae as ssrRenderSlot, a0 as openBlock, a1 as createBlock, af as renderSlot, w as mergeProps } from '../_/vue.mjs';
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

// app/layouts/admin.vue?vue&type=script&setup=true&lang.ts
var admin_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "admin",
	__ssrInlineRender: true,
	setup(__props) {
		const { account } = useSession();
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(nuxt_layout_default, mergeProps({ name: "default" }, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)?.role === "admin" && !unref(account).mustChangePassword) {
							_push(`<div class="shell catalog" data-v-af5791a2${_scopeId}>`);
							_push(ssrRenderNuxtLink(NuxtLink, {
								to: "/account",
								class: "mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-white"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(ArrowLeft), { size: 16 }, null, _parent, _scopeId));
										_push(`Мой аккаунт `);
									} else return [createVNode(unref(ArrowLeft), { size: 16 }), createTextVNode("Мой аккаунт ")];
								}),
								_: 1
							}, _parent, _scopeId));
							_push(`<nav class="admin-nav" aria-label="Панель администратора" data-v-af5791a2${_scopeId}>`);
							_push(ssrRenderNuxtLink(NuxtLink, { to: "/admin" }, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(Users), { size: 18 }, null, _parent, _scopeId));
										_push(`Пользователи`);
									} else return [createVNode(unref(Users), { size: 18 }), createTextVNode("Пользователи")];
								}),
								_: 1
							}, _parent, _scopeId));
							_push(ssrRenderNuxtLink(NuxtLink, { to: "/admin/choices" }, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(Split), { size: 18 }, null, _parent, _scopeId));
										_push(`Сложные выборы`);
									} else return [createVNode(unref(Split), { size: 18 }), createTextVNode("Сложные выборы")];
								}),
								_: 1
							}, _parent, _scopeId));
							_push(`</nav>`);
							ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, _scopeId);
							_push(`</div>`);
						} else _push(`<section class="shell catalog" data-v-af5791a2${_scopeId}><h1 class="page-title" data-v-af5791a2${_scopeId}>Панель администратора</h1><p class="mt-4 text-muted" data-v-af5791a2${_scopeId}>Проверяем доступ…</p></section>`);
					} else return [unref(account)?.role === "admin" && !unref(account).mustChangePassword ? (openBlock(), createBlock("div", {
						key: unref(account).id,
						class: "shell catalog"
					}, [
						createVNode(NuxtLink, {
							to: "/account",
							class: "mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-white"
						}, {
							default: withCtx(() => [createVNode(unref(ArrowLeft), { size: 16 }), createTextVNode("Мой аккаунт ")]),
							_: 1
						}),
						createVNode("nav", {
							class: "admin-nav",
							"aria-label": "Панель администратора"
						}, [createVNode(NuxtLink, { to: "/admin" }, {
							default: withCtx(() => [createVNode(unref(Users), { size: 18 }), createTextVNode("Пользователи")]),
							_: 1
						}), createVNode(NuxtLink, { to: "/admin/choices" }, {
							default: withCtx(() => [createVNode(unref(Split), { size: 18 }), createTextVNode("Сложные выборы")]),
							_: 1
						})]),
						renderSlot(_ctx.$slots, "default", {}, void 0, true)
					])) : (openBlock(), createBlock("section", {
						key: 1,
						class: "shell catalog"
					}, [createVNode("h1", { class: "page-title" }, "Панель администратора"), createVNode("p", { class: "mt-4 text-muted" }, "Проверяем доступ…")]))];
				}),
				_: 3
			}, _parent));
		};
	}
});
// app/layouts/admin.vue
var _sfc_setup = admin_vue_vue_type_script_setup_true_lang_default.setup;
admin_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/admin.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = /*#__PURE__*/ _plugin_vue_export_helper_default(admin_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-af5791a2"]]);

export { admin_default as default };
//# sourceMappingURL=admin-Pq4gcog8.mjs.map

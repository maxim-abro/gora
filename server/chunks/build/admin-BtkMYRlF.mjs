import { u as useSession, s as ssrRenderNuxtLink, N as NuxtLink, p as page_default } from '../virtual/entry.mjs';
import { ArrowLeft, Users, Split } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Z as useSSRContext, q as defineComponent, u as unref, v as ssrRenderAttrs, w as mergeProps, z as withCtx, g as ssrRenderComponent, j as createVNode, _ as createTextVNode } from '../_/vue.mjs';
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

// app/pages/admin.vue?vue&type=script&setup=true&lang.ts
var admin_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "admin",
	__ssrInlineRender: true,
	setup(__props) {
		const { account } = useSession();
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(account)?.role === "admin" && !unref(account).mustChangePassword) {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: "shell catalog" }, _attrs))} data-v-efb83f0e>`);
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
				}, _parent));
				_push(`<nav class="admin-nav" aria-label="Панель администратора" data-v-efb83f0e>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/admin" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Users), { size: 18 }, null, _parent, _scopeId));
							_push(`Пользователи`);
						} else return [createVNode(unref(Users), { size: 18 }), createTextVNode("Пользователи")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/admin/choices" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Split), { size: 18 }, null, _parent, _scopeId));
							_push(`Сложные выборы`);
						} else return [createVNode(unref(Split), { size: 18 }), createTextVNode("Сложные выборы")];
					}),
					_: 1
				}, _parent));
				_push(`</nav>`);
				_push(ssrRenderComponent(page_default, { key: unref(account).id }, null, _parent));
				_push(`</div>`);
			} else _push(`<section${ssrRenderAttrs(mergeProps({ class: "shell catalog" }, _attrs))} data-v-efb83f0e><h1 class="page-title" data-v-efb83f0e>Панель администратора</h1><p class="mt-4 text-muted" data-v-efb83f0e>Проверяем доступ…</p></section>`);
		};
	}
});
// app/pages/admin.vue
var _sfc_setup = admin_vue_vue_type_script_setup_true_lang_default.setup;
admin_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = /*#__PURE__*/ _plugin_vue_export_helper_default(admin_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-efb83f0e"]]);

export { admin_default as default };
//# sourceMappingURL=admin-BtkMYRlF.mjs.map

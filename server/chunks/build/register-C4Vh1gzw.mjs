import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7YJ3QYA.mjs';
import { F as Form_default } from './Form-D6DJhnJF.mjs';
import { f as useSession } from '../virtual/entry.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, g as ssrRenderComponent, y as withCtx, U as createTextVNode, j as createVNode, w as mergeProps, u as unref, R as useSSRContext } from '../_/vue.mjs';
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
import './Nickname-DpNFRj50.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import '@lucide/vue';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'nostics';
import 'devalue';
import 'nostics/formatters/ansi';
import 'vue-router';
import 'unhead/utils';

// app/pages/(auth)/register.vue?vue&type=script&setup=true&lang.ts
var register_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "register",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, emailHint } = useSession();
		async function register({ email, nickname, password }) {
			await api("/auth/register", {
				email,
				nickname: nickname || void 0,
				password
			});
			return "verify";
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Form_default, mergeProps({
				title: unref(authPages).register,
				"submit-title": "Создать аккаунт",
				action: register,
				"email-field": "",
				"nickname-field": "",
				"new-label": "Придумай пароль"
			}, _attrs), {
				after: withCtx(({ email }, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="auth-switch"${_scopeId}> Уже есть аккаунт? `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "auth-link",
							to: "/login",
							onClick: ($event) => emailHint.value = email
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Войти`);
								else return [createTextVNode("Войти")];
							}),
							_: 2
						}, _parent, _scopeId));
						_push(`</div>`);
					} else return [createVNode("div", { class: "auth-switch" }, [createTextVNode(" Уже есть аккаунт? "), createVNode(NuxtLink, {
						class: "auth-link",
						to: "/login",
						onClick: ($event) => emailHint.value = email
					}, {
						default: withCtx(() => [createTextVNode("Войти")]),
						_: 1
					}, 8, ["onClick"])])];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/pages/(auth)/register.vue
var _sfc_setup = register_vue_vue_type_script_setup_true_lang_default.setup;
register_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/register.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var register_default = register_vue_vue_type_script_setup_true_lang_default;

export { register_default as default };
//# sourceMappingURL=register-C4Vh1gzw.mjs.map

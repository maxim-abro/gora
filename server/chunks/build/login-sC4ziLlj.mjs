import { s as ssrRenderNuxtLink } from './nuxt-link-ssr-render-0SzKfmrs.mjs';
import { F as Form_default } from './Form-Y2O04vWt.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { a as useSession } from '../virtual/entry.mjs';
import { q as defineComponent, g as ssrRenderComponent, y as withCtx, U as createTextVNode, j as createVNode, w as mergeProps, R as useSSRContext } from '../_/vue.mjs';
import './Nickname-BDa_j_qC.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import '@lucide/vue';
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

// app/pages/(auth)/login.vue?vue&type=script&setup=true&lang.ts
var login_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "login",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, setAccount, emailHint } = useSession();
		async function login({ email, current }) {
			const { user } = await api("/auth/login", {
				email,
				password: current
			});
			if (!user) throw new Error("Login failed");
			setAccount(user);
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Form_default, mergeProps({
				title: "Вход в GORA Labs",
				"submit-title": "Войти",
				action: login,
				"email-field": "",
				"current-label": "Пароль",
				recover: ""
			}, _attrs), {
				after: withCtx(({ email }, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="auth-switch"${_scopeId}> Ещё нет аккаунта? `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "auth-link",
							to: "/register",
							onClick: ($event) => emailHint.value = email
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Зарегистрироваться`);
								else return [createTextVNode("Зарегистрироваться")];
							}),
							_: 2
						}, _parent, _scopeId));
						_push(`</div>`);
					} else return [createVNode("div", { class: "auth-switch" }, [createTextVNode(" Ещё нет аккаунта? "), createVNode(NuxtLink, {
						class: "auth-link",
						to: "/register",
						onClick: ($event) => emailHint.value = email
					}, {
						default: withCtx(() => [createTextVNode("Зарегистрироваться")]),
						_: 1
					}, 8, ["onClick"])])];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/pages/(auth)/login.vue
var _sfc_setup = login_vue_vue_type_script_setup_true_lang_default.setup;
login_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/login.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var login_default = login_vue_vue_type_script_setup_true_lang_default;

export { login_default as default };
//# sourceMappingURL=login-sC4ziLlj.mjs.map

import { a as useSession, f as useRouter, A as ApiError, h as errorText } from '../virtual/entry.mjs';
import { F as Form_default } from './Form-Y2O04vWt.mjs';
import { R as RequestLink_default } from './RequestLink-BrfCqSTB.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, u as unref, g as ssrRenderComponent, y as withCtx, j as createVNode, w as mergeProps, R as useSSRContext } from '../_/vue.mjs';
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
import '@lucide/vue';
import 'unhead/utils';
import './nuxt-link-ssr-render-0SzKfmrs.mjs';
import './Nickname-BDa_j_qC.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import './nuxt-link-CCiTlEr_.mjs';

// app/pages/(auth)/verify-email.vue?vue&type=script&setup=true&lang.ts
var verify_email_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "verify-email",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, linkToken, notice, account } = useSession();
		const router = useRouter();
		function verificationError(error) {
			if (error instanceof ApiError && error.code === "INVALID_OR_EXPIRED_LINK") return "Проверь пароль. Если он верный, запроси новую ссылку.";
			return errorText(error);
		}
		async function verifyEmail({ current }) {
			const token = linkToken.value;
			await api("/auth/verify-email", {
				token,
				password: current
			});
			if (linkToken.value !== token) return;
			notice.value = "Почта подтверждена. Можно войти в аккаунт.";
			await router.replace(account.value ? "/account" : "/login");
		}
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(linkToken)) _push(ssrRenderComponent(Form_default, mergeProps({
				title: unref(authPages)["verify-email"],
				"submit-title": "Подтвердить почту",
				action: verifyEmail,
				"format-error": verificationError,
				"current-label": "Пароль",
				back: ""
			}, _attrs), {
				after: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<button class="auth-link mt-5" type="button"${_scopeId}>Запросить новую ссылку</button>`);
					else return [createVNode("button", {
						class: "auth-link mt-5",
						type: "button",
						onClick: ($event) => linkToken.value = ""
					}, "Запросить новую ссылку", 8, ["onClick"])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<p class="auth-desc"${_scopeId}>Введи пароль, который указал при регистрации.</p>`);
					else return [createVNode("p", { class: "auth-desc" }, "Введи пароль, который указал при регистрации.")];
				}),
				_: 1
			}, _parent));
			else _push(ssrRenderComponent(RequestLink_default, mergeProps({ type: "verify" }, _attrs), null, _parent));
		};
	}
});
// app/pages/(auth)/verify-email.vue
var _sfc_setup = verify_email_vue_vue_type_script_setup_true_lang_default.setup;
verify_email_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/verify-email.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var verify_email_default = verify_email_vue_vue_type_script_setup_true_lang_default;

export { verify_email_default as default };
//# sourceMappingURL=verify-email-CXPoDZVC.mjs.map

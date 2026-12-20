import { a as useSession, f as useRouter } from '../virtual/entry.mjs';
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

// app/pages/(auth)/reset-password.vue?vue&type=script&setup=true&lang.ts
var reset_password_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "reset-password",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, linkToken, restore, notice, account } = useSession();
		const router = useRouter();
		async function resetPassword({ password }) {
			const token = linkToken.value;
			await api("/auth/reset-password", {
				token,
				newPassword: password
			});
			await restore();
			if (linkToken.value !== token) return;
			notice.value = "Пароль изменён. Теперь можно войти с новым паролем.";
			await router.replace(account.value ? "/account" : "/login");
		}
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(linkToken)) _push(ssrRenderComponent(Form_default, mergeProps({
				title: unref(authPages)["reset-password"],
				"submit-title": "Сохранить пароль",
				action: resetPassword,
				"new-label": "Новый пароль",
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
				_: 1
			}, _parent));
			else _push(ssrRenderComponent(RequestLink_default, mergeProps({ type: "reset" }, _attrs), null, _parent));
		};
	}
});
// app/pages/(auth)/reset-password.vue
var _sfc_setup = reset_password_vue_vue_type_script_setup_true_lang_default.setup;
reset_password_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/reset-password.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var reset_password_default = reset_password_vue_vue_type_script_setup_true_lang_default;

export { reset_password_default as default };
//# sourceMappingURL=reset-password-BNWDTtBf.mjs.map

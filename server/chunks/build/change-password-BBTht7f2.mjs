import { F as Form_default } from './Form-Y2O04vWt.mjs';
import { a as useSession } from '../virtual/entry.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, g as ssrRenderComponent, y as withCtx, x as ssrInterpolate, u as unref, j as createVNode, _ as toDisplayString, w as mergeProps, R as useSSRContext } from '../_/vue.mjs';
import './nuxt-link-ssr-render-0SzKfmrs.mjs';
import './Nickname-BDa_j_qC.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import './nuxt-link-CCiTlEr_.mjs';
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
import '@lucide/vue';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'nostics';
import 'devalue';
import 'nostics/formatters/ansi';
import 'vue-router';
import 'unhead/utils';

// app/pages/(auth)/change-password.vue?vue&type=script&setup=true&lang.ts
var change_password_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "change-password",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, api, emailHint, notice, setAccount } = useSession();
		async function changePassword({ current, password }) {
			await api("/auth/change-password", {
				currentPassword: current,
				newPassword: password
			});
			emailHint.value = account.value?.email ?? "";
			notice.value = "Пароль изменён. Войди заново с новым паролем.";
			setAccount(null);
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Form_default, mergeProps({
				title: unref(authPages)["change-password"],
				"submit-title": "Сохранить пароль",
				action: changePassword,
				"current-label": "Текущий пароль",
				"new-label": "Новый пароль",
				recover: "",
				back: "",
				logout: unref(account)?.mustChangePassword
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<p class="auth-desc"${_scopeId}>${ssrInterpolate(unref(account)?.mustChangePassword ? "Замени временный пароль, чтобы получить полный доступ." : "После смены пароля нужно будет войти заново на всех устройствах.")}</p>`);
					else return [createVNode("p", { class: "auth-desc" }, toDisplayString(unref(account)?.mustChangePassword ? "Замени временный пароль, чтобы получить полный доступ." : "После смены пароля нужно будет войти заново на всех устройствах."), 1)];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/pages/(auth)/change-password.vue
var _sfc_setup = change_password_vue_vue_type_script_setup_true_lang_default.setup;
change_password_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/change-password.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var change_password_default = change_password_vue_vue_type_script_setup_true_lang_default;

export { change_password_default as default };
//# sourceMappingURL=change-password-BBTht7f2.mjs.map

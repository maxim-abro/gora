import { F as Form_default } from './Form-BAniSKWD.mjs';
import { a as useSession } from '../virtual/entry.mjs';
import { d as authPages } from '../_/site.mjs';
import { q as defineComponent, g as ssrRenderComponent, z as withCtx, x as ssrInterpolate, j as createVNode, a0 as toDisplayString, v as mergeProps, u as unref, V as useSSRContext } from '../_/vue.mjs';

// app/components/auth/RequestLink.vue?vue&type=script&setup=true&lang.ts
var RequestLink_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "RequestLink",
	__ssrInlineRender: true,
	props: { type: {} },
	setup(__props) {
		const props = __props;
		const verify = props.type === "verify";
		const { api } = useSession();
		async function requestLink({ email }) {
			await api(verify ? "/auth/resend-verification" : "/auth/forgot-password", { email });
			return props.type;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Form_default, mergeProps({
				title: verify ? unref(authPages)["verify-email"] : unref(authPages)["forgot-password"],
				"submit-title": "Отправить ссылку",
				action: requestLink,
				"email-field": "",
				back: ""
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<p class="auth-desc"${_scopeId}>${ssrInterpolate(verify ? "Укажи почту, которую использовал при регистрации." : "Введи почту от аккаунта. На неё придёт ссылка для смены пароля.")}</p>`);
					else return [createVNode("p", { class: "auth-desc" }, toDisplayString(verify ? "Укажи почту, которую использовал при регистрации." : "Введи почту от аккаунта. На неё придёт ссылка для смены пароля."), 1)];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/components/auth/RequestLink.vue
var _sfc_setup = RequestLink_vue_vue_type_script_setup_true_lang_default.setup;
RequestLink_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/auth/RequestLink.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var RequestLink_default = Object.assign(RequestLink_vue_vue_type_script_setup_true_lang_default, { __name: "AuthRequestLink" });

export { RequestLink_default as R };
//# sourceMappingURL=RequestLink-CaYKIorS.mjs.map

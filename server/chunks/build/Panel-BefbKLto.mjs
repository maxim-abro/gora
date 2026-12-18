import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BUxnpfRx.mjs';
import { ArrowLeft, MailCheck, LogOut } from '@lucide/vue';
import { u as useSession } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, u as unref, y as withCtx, g as ssrRenderComponent, x as ssrInterpolate, j as createVNode, W as createTextVNode, X as toDisplayString, a5 as ssrRenderSlot, R as includeBooleanAttr, D as ref, P as useSSRContext } from '../_/vue.mjs';

// app/components/auth/Panel.vue?vue&type=script&setup=true&lang.ts
var Panel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Panel",
	__ssrInlineRender: true,
	props: {
		title: {},
		sent: { type: Boolean },
		back: { type: Boolean },
		logout: { type: Boolean }
	},
	setup(__props) {
		const { account, api, emailHint, notice, restore, setAccount, unavailable } = useSession();
		const info = notice.value;
		notice.value = "";
		const pending = ref(false);
		const error = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			if (__props.back && !unref(account)?.mustChangePassword) _push(ssrRenderNuxtLink(NuxtLink, {
				class: "back-link",
				to: unref(account) ? "/account" : "/login"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(ArrowLeft), { size: 17 }, null, _parent, _scopeId));
						_push(` ${ssrInterpolate(unref(account) ? "К профилю" : "Ко входу")}`);
					} else return [createVNode(unref(ArrowLeft), { size: 17 }), createTextVNode(" " + toDisplayString(unref(account) ? "К профилю" : "Ко входу"), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`<h1 class="page-title" id="account-head">`);
			if (__props.sent) _push(ssrRenderComponent(unref(MailCheck), null, null, _parent));
			else _push(`<span class="alien" aria-hidden="true"></span>`);
			_push(` ${ssrInterpolate(__props.sent ? "Проверь почту" : __props.title)}</h1>`);
			if (unref(info)) _push(`<p role="status" class="auth-info">${ssrInterpolate(unref(info))}</p>`);
			else _push(`<!---->`);
			if (unref(unavailable)) _push(`<p class="auth-desc" role="status"> Не удалось проверить сеанс. <button class="auth-link">Повторить</button></p>`);
			else _push(`<!---->`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			if (unref(error)) _push(`<p class="auth-error" role="alert">${ssrInterpolate(unref(error))}</p>`);
			else _push(`<!---->`);
			if (unref(account) && __props.logout) {
				_push(`<button class="back-link mt-6"${includeBooleanAttr(unref(pending)) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(LogOut), { size: 17 }, null, _parent));
				_push(`Выйти из аккаунта </button>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/auth/Panel.vue
var _sfc_setup = Panel_vue_vue_type_script_setup_true_lang_default.setup;
Panel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/auth/Panel.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Panel_default = Object.assign(Panel_vue_vue_type_script_setup_true_lang_default, { __name: "AuthPanel" });

export { Panel_default as P };
//# sourceMappingURL=Panel-BefbKLto.mjs.map

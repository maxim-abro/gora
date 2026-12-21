import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { a as useSession, b as useLegal } from '../virtual/entry.mjs';
import { F as Form_default } from './Form-DW0U6oaw.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, T as watch, g as ssrRenderComponent, y as withCtx, U as createTextVNode, j as createVNode, X as ssrRenderDynamicModel, u as unref, Y as includeBooleanAttr, x as ssrInterpolate, ag as withDirectives, J as isRef, ai as vModelCheckbox, a1 as openBlock, a2 as createBlock, _ as toDisplayString, N as createCommentVNode, w as mergeProps, D as ref, R as useSSRContext } from '../_/vue.mjs';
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
import './Nickname-GrXDhErS.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';

// app/pages/(auth)/register.vue?vue&type=script&setup=true&lang.ts
var register_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "register",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, emailHint } = useSession();
		const { state, error, refresh } = useLegal();
		const accepted = ref(false);
		watch(() => state.value?.versions.terms, () => {
			accepted.value = false;
		});
		async function register({ email, nickname, password }) {
			if (!accepted.value || !state.value) throw new Error();
			await api("/auth/register", {
				email,
				nickname: nickname || void 0,
				password,
				termsVersion: state.value.versions.terms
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
				disabled: !unref(state),
				"new-label": "Придумай пароль"
			}, _attrs), {
				legal: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="grid gap-3 text-sm leading-relaxed"${_scopeId}><label class="flex items-start gap-3"${_scopeId}><input${ssrRenderDynamicModel("checkbox", unref(accepted), void 0)} type="checkbox" required${includeBooleanAttr(!unref(state)) ? " disabled" : ""} class="mt-1 accent-accent size-4 shrink-0"${_scopeId}><span${_scopeId}>Принимаю `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "auth-link",
							target: "_blank",
							to: "/legal/terms"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`пользовательское соглашение`);
								else return [createTextVNode("пользовательское соглашение")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</span></label>`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "auth-link justify-self-start",
							target: "_blank",
							to: "/legal/privacy"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Политика обработки персональных данных`);
								else return [createTextVNode("Политика обработки персональных данных")];
							}),
							_: 1
						}, _parent, _scopeId));
						if (unref(error)) _push(`<p role="alert"${_scopeId}>${ssrInterpolate(unref(error))} <button type="button" class="auth-link"${_scopeId}>Обновить</button></p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else return [createVNode("div", { class: "grid gap-3 text-sm leading-relaxed" }, [
						createVNode("label", { class: "flex items-start gap-3" }, [withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => isRef(accepted) ? accepted.value = $event : null,
							type: "checkbox",
							required: "",
							disabled: !unref(state),
							class: "mt-1 accent-accent size-4 shrink-0"
						}, null, 8, ["onUpdate:modelValue", "disabled"]), [[vModelCheckbox, unref(accepted)]]), createVNode("span", null, [createTextVNode("Принимаю "), createVNode(NuxtLink, {
							class: "auth-link",
							target: "_blank",
							to: "/legal/terms"
						}, {
							default: withCtx(() => [createTextVNode("пользовательское соглашение")]),
							_: 1
						})])]),
						createVNode(NuxtLink, {
							class: "auth-link justify-self-start",
							target: "_blank",
							to: "/legal/privacy"
						}, {
							default: withCtx(() => [createTextVNode("Политика обработки персональных данных")]),
							_: 1
						}),
						unref(error) ? (openBlock(), createBlock("p", {
							key: 0,
							role: "alert"
						}, [createTextVNode(toDisplayString(unref(error)) + " ", 1), createVNode("button", {
							type: "button",
							class: "auth-link",
							onClick: ($event) => unref(refresh)()
						}, "Обновить", 8, ["onClick"])])) : createCommentVNode("", true)
					])];
				}),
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
//# sourceMappingURL=register-ULFevJyC.mjs.map

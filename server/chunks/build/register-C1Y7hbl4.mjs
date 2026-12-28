import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-CvAhJYSe.mjs';
import { a as useSession, b as useLegal } from '../virtual/entry.mjs';
import { s as ssrRenderList, r as renderList } from './render-list-NcOEXFVf.mjs';
import { F as Form_default } from './Form-BAniSKWD.mjs';
import { Globe, LockKeyhole } from '@lucide/vue';
import { d as authPages } from '../_/site.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, W as watch, g as ssrRenderComponent, z as withCtx, X as createTextVNode, j as createVNode, u as unref, $ as includeBooleanAttr, Y as ssrRenderAttr, h as renderVNode, k as resolveDynamicComponent, x as ssrInterpolate, _ as ssrRenderDynamicModel, A as openBlock, B as createBlock, U as Fragment, a0 as toDisplayString, C as createCommentVNode, ai as withDirectives, O as isRef, ak as vModelCheckbox, v as mergeProps, K as ref, D as computed, V as useSSRContext } from '../_/vue.mjs';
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
import 'unhead/utils';
import '../_/visibility.mjs';
import './Nickname-La2f4c17.mjs';

// app/pages/(auth)/register.vue?vue&type=script&setup=true&lang.ts
var register_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "register",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, emailHint } = useSession();
		const { state, error, refresh } = useLegal();
		const accepted = ref(false);
		const selection = ref();
		const publicProfile = computed(() => state.value ? selection.value ?? state.value.defaultPublicProfile : true);
		const modes = [{
			open: true,
			label: "Открытый",
			icon: Globe
		}, {
			open: false,
			label: "Закрытый",
			icon: LockKeyhole
		}];
		const submitTitle = computed(() => {
			if (publicProfile.value === void 0) return "Создать аккаунт";
			return publicProfile.value ? "Создать открытый профиль" : "Создать закрытый профиль";
		});
		watch(() => state.value?.versions.terms, () => {
			accepted.value = false;
		});
		async function register({ email, nickname, password }) {
			if (!accepted.value || !state.value) throw new Error();
			await api("/auth/register", {
				email,
				nickname: nickname || void 0,
				password,
				termsVersion: state.value.versions.terms,
				publicProfile: publicProfile.value
			});
			return "verify";
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Form_default, mergeProps({
				title: unref(authPages).register,
				"submit-title": unref(submitTitle),
				action: register,
				"email-field": "",
				"nickname-field": "",
				disabled: !unref(state),
				"new-label": "Придумай пароль"
			}, _attrs), {
				legal: withCtx(({ pending }, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="grid gap-3 text-sm leading-relaxed" data-v-116c8c95${_scopeId}>`);
						if (unref(publicProfile) !== void 0) {
							_push(`<fieldset${includeBooleanAttr(!unref(state) || pending) ? " disabled" : ""} aria-describedby="profile-note" data-v-116c8c95${_scopeId}><legend class="mb-2 font-semibold" data-v-116c8c95${_scopeId}>Профиль</legend><div class="modes" data-v-116c8c95${_scopeId}><!--[-->`);
							ssrRenderList(modes, (mode) => {
								_push(`<label data-v-116c8c95${_scopeId}><input type="radio" name="profile" class="sr-only"${ssrRenderAttr("value", mode.open)}${includeBooleanAttr(unref(publicProfile) === mode.open) ? " checked" : ""} data-v-116c8c95${_scopeId}><span data-v-116c8c95${_scopeId}>`);
								renderVNode(_push, createVNode(resolveDynamicComponent(mode.icon), {
									"aria-hidden": "true",
									size: 16
								}, null), _parent, _scopeId);
								_push(`${ssrInterpolate(mode.label)}</span></label>`);
							});
							_push(`<!--]--></div><p id="profile-note" class="mt-2 text-muted text-[.82rem]" aria-live="polite" data-v-116c8c95${_scopeId}>`);
							if (unref(publicProfile)) _push(`<!--[-->После подтверждения почты все увидят твой ник, аватар, уровень, XP, достижения, статистику и рекорды. Ты участвуешь в рейтингах. Профиль можно закрыть в настройках.<!--]-->`);
							else _push(`<!--[-->Профиль виден только тебе. В Ф1 и памяти останутся номер игрока, место и результат без ника. В топе XP тебя не будет.<!--]-->`);
							_push(`</p></fieldset>`);
						} else _push(`<!---->`);
						_push(`<label class="flex items-start gap-3" data-v-116c8c95${_scopeId}><input${ssrRenderDynamicModel("checkbox", unref(accepted), void 0)} type="checkbox" required${includeBooleanAttr(!unref(state) || pending) ? " disabled" : ""} class="mt-1 accent-accent size-4 shrink-0" data-v-116c8c95${_scopeId}><span data-v-116c8c95${_scopeId}>Принимаю `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "auth-link",
							target: "_blank",
							to: "/legal/terms"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`пользовательское соглашение`);
								else return [createTextVNode("пользовательское соглашение")];
							}),
							_: 2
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
							_: 2
						}, _parent, _scopeId));
						if (unref(error)) _push(`<p role="alert" data-v-116c8c95${_scopeId}>${ssrInterpolate(unref(error))} <button type="button" class="auth-link" data-v-116c8c95${_scopeId}>Обновить</button></p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else return [createVNode("div", { class: "grid gap-3 text-sm leading-relaxed" }, [
						unref(publicProfile) !== void 0 ? (openBlock(), createBlock("fieldset", {
							key: 0,
							disabled: !unref(state) || pending,
							"aria-describedby": "profile-note"
						}, [
							createVNode("legend", { class: "mb-2 font-semibold" }, "Профиль"),
							createVNode("div", { class: "modes" }, [(openBlock(), createBlock(Fragment, null, renderList(modes, (mode) => {
								return createVNode("label", { key: mode.label }, [createVNode("input", {
									type: "radio",
									name: "profile",
									class: "sr-only",
									value: mode.open,
									checked: unref(publicProfile) === mode.open,
									onChange: ($event) => selection.value = mode.open
								}, null, 40, [
									"value",
									"checked",
									"onChange"
								]), createVNode("span", null, [(openBlock(), createBlock(resolveDynamicComponent(mode.icon), {
									"aria-hidden": "true",
									size: 16
								})), createTextVNode(toDisplayString(mode.label), 1)])]);
							}), 64))]),
							createVNode("p", {
								id: "profile-note",
								class: "mt-2 text-muted text-[.82rem]",
								"aria-live": "polite"
							}, [unref(publicProfile) ? (openBlock(), createBlock(Fragment, { key: 0 }, [createTextVNode("После подтверждения почты все увидят твой ник, аватар, уровень, XP, достижения, статистику и рекорды. Ты участвуешь в рейтингах. Профиль можно закрыть в настройках.")], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [createTextVNode("Профиль виден только тебе. В Ф1 и памяти останутся номер игрока, место и результат без ника. В топе XP тебя не будет.")], 64))])
						], 8, ["disabled"])) : createCommentVNode("", true),
						createVNode("label", { class: "flex items-start gap-3" }, [withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => isRef(accepted) ? accepted.value = $event : null,
							type: "checkbox",
							required: "",
							disabled: !unref(state) || pending,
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
							key: 1,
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
						_push(`<div class="auth-switch" data-v-116c8c95${_scopeId}> Уже есть аккаунт? `);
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
var register_default = /*#__PURE__*/ _plugin_vue_export_helper_default(register_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-116c8c95"]]);

export { register_default as default };
//# sourceMappingURL=register-C1Y7hbl4.mjs.map

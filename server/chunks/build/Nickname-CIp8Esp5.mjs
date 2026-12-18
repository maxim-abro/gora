import { A as ApiError, e as errorText, u as useSession } from '../virtual/entry.mjs';
import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BUxnpfRx.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { UserRound, ArrowLeft, MailCheck, LogOut } from '@lucide/vue';
import { q as defineComponent, a7 as useModel, Q as watch, v as ssrRenderAttrs, w as mergeProps, U as ssrRenderClass, u as unref, g as ssrRenderComponent, T as ssrRenderAttr, x as ssrInterpolate, a8 as mergeModels, D as ref, E as computed, y as withCtx, j as createVNode, W as createTextVNode, X as toDisplayString, a9 as ssrRenderSlot, R as includeBooleanAttr, P as useSSRContext } from '../_/vue.mjs';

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
var _sfc_setup$1 = Panel_vue_vue_type_script_setup_true_lang_default.setup;
Panel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/auth/Panel.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var Panel_default = Object.assign(Panel_vue_vue_type_script_setup_true_lang_default, { __name: "AuthPanel" });
// app/components/auth/Nickname.vue?vue&type=script&setup=true&lang.ts
var Nickname_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Nickname",
	__ssrInlineRender: true,
	props: /*@__PURE__*/ mergeModels({ editing: { type: Boolean } }, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props, { expose: __expose }) {
		const props = __props;
		const value = useModel(__props, "modelValue");
		const input = ref();
		const taken = ref("");
		const hint = computed(() => props.editing ? "Никнейм виден в рейтинге Ф1. Оставь поле пустым, чтобы вернуть номер пилота." : "Виден в рейтинге Ф1. От 3 до 20 символов.");
		const problem = computed(() => {
			const name = value.value.trim();
			if (!name) return "";
			if (!/^[A-Za-zА-Яа-яЁё0-9._-]+$/.test(name)) return "Используй русские или латинские буквы, цифры, точку, дефис и подчёркивание.";
			if (name.length < 3 || name.length > 20) return "Никнейм должен содержать от 3 до 20 символов.";
			if (!/[A-Za-zА-Яа-яЁё0-9]/.test(name)) return "Добавь хотя бы одну букву или цифру.";
			return taken.value;
		});
		watch(value, () => {
			taken.value = "";
		});
		function validate() {
			if (!problem.value) return true;
			input.value?.focus();
			return false;
		}
		function showConflict(error) {
			if (!(error instanceof ApiError) || error.code !== "NICKNAME_TAKEN") return false;
			taken.value = errorText(error);
			input.value?.focus();
			return true;
		}
		__expose({
			validate,
			showConflict
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-field" }, _attrs))} data-v-d4d29442><label for="nickname" data-v-d4d29442>Никнейм `);
			if (!__props.editing) _push(`<small data-v-d4d29442>· необязательно</small>`);
			else _push(`<!---->`);
			_push(`</label><div class="${ssrRenderClass([{ invalid: unref(problem) }, "input-box"])}" data-v-d4d29442>`);
			_push(ssrRenderComponent(unref(UserRound), {
				size: 19,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`<input id="nickname"${ssrRenderAttr("value", value.value)} name="nickname" type="text" autocomplete="nickname" autocapitalize="none"${ssrRenderAttr("spellcheck", false)} maxlength="20" placeholder="Например, turbo.77"${ssrRenderAttr("aria-invalid", !!unref(problem))} aria-describedby="nickname-hint" data-v-d4d29442></div><small id="nickname-hint" aria-live="polite" class="${ssrRenderClass({ problem: unref(problem) })}" data-v-d4d29442>${ssrInterpolate(unref(problem) || unref(hint))}</small></div>`);
		};
	}
});
// app/components/auth/Nickname.vue
var _sfc_setup = Nickname_vue_vue_type_script_setup_true_lang_default.setup;
Nickname_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/auth/Nickname.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Nickname_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(Nickname_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-d4d29442"]]), { __name: "AuthNickname" });

export { Nickname_default as N, Panel_default as P };
//# sourceMappingURL=Nickname-CIp8Esp5.mjs.map

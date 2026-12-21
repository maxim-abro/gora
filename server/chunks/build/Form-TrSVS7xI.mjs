import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { N as Nickname_default, P as Panel_default } from './Nickname-LsEnFZjf.mjs';
import { Mail, LoaderCircle, ArrowRight, LockKeyhole, EyeOff, Eye } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { a as useSession, A as ApiError, h as errorText } from '../virtual/entry.mjs';
import { q as defineComponent, D as ref, g as ssrRenderComponent, y as withCtx, u as unref, x as ssrInterpolate, Y as includeBooleanAttr, af as ssrRenderSlot, V as ssrRenderAttr, J as isRef, U as createTextVNode, a1 as openBlock, a2 as createBlock, _ as toDisplayString, N as createCommentVNode, j as createVNode, Q as Fragment, ag as renderSlot, a4 as withModifiers, ah as withDirectives, ai as vModelText, w as mergeProps, ad as useModel, v as ssrRenderAttrs, X as ssrRenderDynamicModel, h as renderVNode, k as resolveDynamicComponent, W as ssrRenderClass, ae as mergeModels, E as computed, R as useSSRContext } from '../_/vue.mjs';

// app/password.ts
var passwordHint = "От 8 до 128 символов, строчная и заглавная буквы, цифра и спецсимвол.";
function passwordProblem(value) {
	const problems = [];
	if ([...value.trim()].length < 8) problems.push("Минимум 8 символов.");
	if ([...value].length > 128) problems.push("Максимум 128 символов.");
	const missing = [];
	if (!/\p{Ll}/u.test(value)) missing.push("строчную букву");
	if (!/\p{Lu}/u.test(value)) missing.push("заглавную букву");
	if (!/\p{Nd}/u.test(value)) missing.push("цифру");
	if (!/[\p{P}\p{S}]/u.test(value)) missing.push("спецсимвол (!, #, %)");
	if (missing.length) problems.push("Добавь " + missing.join(", ") + ".");
	return problems.join(" ");
}
// app/components/PasswordInput.vue?vue&type=script&setup=true&lang.ts
var PasswordInput_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PasswordInput",
	__ssrInlineRender: true,
	props: /*@__PURE__*/ mergeModels({
		id: {},
		label: {},
		fresh: { type: Boolean },
		match: {}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const props = __props;
		const value = useModel(__props, "modelValue");
		const visible = ref(false);
		const problem = computed(() => {
			if (!props.fresh || !value.value) return "";
			if (props.match === void 0) return passwordProblem(value.value);
			return props.match === value.value ? "" : "Пароли не совпадают.";
		});
		const hint = computed(() => {
			if (problem.value) return problem.value;
			if (props.match !== void 0) return value.value ? "Пароли совпадают." : "";
			return value.value ? "Пароль подходит." : passwordHint;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-field" }, _attrs))} data-v-9b1fd8bb><label${ssrRenderAttr("for", __props.id)} data-v-9b1fd8bb>${ssrInterpolate(__props.label)}</label><div class="input-box" data-v-9b1fd8bb>`);
			_push(ssrRenderComponent(unref(LockKeyhole), {
				"aria-hidden": "true",
				size: 19
			}, null, _parent));
			_push(`<input${ssrRenderAttr("id", __props.id)}${ssrRenderAttr("name", __props.id)}${ssrRenderDynamicModel(visible.value ? "text" : "password", value.value, void 0)}${ssrRenderAttr("type", visible.value ? "text" : "password")}${ssrRenderAttr("autocomplete", __props.fresh ? "new-password" : "current-password")} required maxlength="128"${ssrRenderAttr("minlength", __props.fresh ? 8 : 1)}${ssrRenderAttr("aria-invalid", !!problem.value)}${ssrRenderAttr("aria-describedby", __props.fresh ? __props.id + "-hint" : void 0)} data-v-9b1fd8bb><button class="icon-btn" type="button"${ssrRenderAttr("aria-controls", __props.id)}${ssrRenderAttr("aria-pressed", visible.value)}${ssrRenderAttr("aria-label", (visible.value ? "Скрыть" : "Показать") + " пароль")} data-v-9b1fd8bb>`);
			renderVNode(_push, createVNode(resolveDynamicComponent(visible.value ? unref(EyeOff) : unref(Eye)), { size: 19 }, null), _parent);
			_push(`</button></div>`);
			if (__props.fresh) _push(`<small${ssrRenderAttr("id", __props.id + "-hint")} aria-live="polite" class="${ssrRenderClass({
				problem: problem.value,
				valid: value.value && !problem.value
			})}" data-v-9b1fd8bb>${ssrInterpolate(hint.value)}</small>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/PasswordInput.vue
var _sfc_setup$1 = PasswordInput_vue_vue_type_script_setup_true_lang_default.setup;
PasswordInput_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PasswordInput.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var PasswordInput_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(PasswordInput_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-9b1fd8bb"]]), { __name: "PasswordInput" });
// app/components/auth/Form.vue?vue&type=script&setup=true&lang.ts
var Form_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Form",
	__ssrInlineRender: true,
	props: {
		disabled: { type: Boolean },
		title: {},
		submitTitle: {},
		emailField: { type: Boolean },
		nicknameField: { type: Boolean },
		currentLabel: {},
		newLabel: {},
		recover: { type: Boolean },
		back: { type: Boolean },
		logout: { type: Boolean },
		formatError: { type: Function },
		action: { type: Function }
	},
	setup(__props) {
		const props = __props;
		const { account, api, emailHint } = useSession();
		const email = ref(emailHint.value);
		const nickname = ref("");
		const nicknameInput = ref();
		const current = ref("");
		const password = ref("");
		const repeat = ref("");
		const pending = ref(false);
		const error = ref("");
		const info = ref("");
		const waiting = ref(null);
		const remaining = ref(0);
		let timer;
		function showSent(type, cooldown = true) {
			waiting.value = type;
			current.value = password.value = repeat.value = "";
			if (!cooldown) return;
			const until = Date.now() + 6e4;
			remaining.value = 60;
			(void 0).clearInterval(timer);
			timer = (void 0).setInterval(() => {
				remaining.value = Math.max(0, Math.ceil((until - Date.now()) / 1e3));
				if (!remaining.value) (void 0).clearInterval(timer);
			}, 1e3);
		}
		async function submit() {
			if (pending.value) return;
			pending.value = true;
			error.value = info.value = "";
			const address = email.value.trim();
			if (address) emailHint.value = address;
			try {
				if (waiting.value) {
					const path = waiting.value === "reset" ? "forgot-password" : "resend-verification";
					await api("/auth/" + path, { email: address });
					showSent(waiting.value);
					info.value = "Запрос отправлен. Используй ссылку из последнего письма.";
					return;
				}
				if (nicknameInput.value && !nicknameInput.value.validate()) return;
				if (props.newLabel) {
					const problem = passwordProblem(password.value);
					if (problem || password.value !== repeat.value) {
						(void 0).getElementById(problem ? "new" : "repeat")?.focus();
						return;
					}
				}
				const sent = await props.action({
					email: address,
					nickname: nickname.value.trim(),
					current: current.value,
					password: password.value
				});
				if (sent) showSent(sent);
			} catch (e) {
				if (nicknameInput.value?.showConflict(e)) return;
				if (e instanceof ApiError && e.code === "EMAIL_NOT_VERIFIED") {
					showSent("verify", false);
					info.value = "Чтобы войти, сначала подтверди адрес электронной почты.";
				} else error.value = (props.formatError ?? errorText)(e);
			} finally {
				pending.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(Panel_default, mergeProps({
				title: __props.title,
				back: __props.back || !!unref(waiting),
				sent: !!unref(waiting),
				logout: __props.logout
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(info)) _push(`<p role="status" class="auth-info"${_scopeId}>${ssrInterpolate(unref(info))}</p>`);
						else _push(`<!---->`);
						if (unref(waiting)) {
							_push(`<div aria-live="polite"${_scopeId}><p class="auth-desc"${_scopeId}>`);
							if (unref(waiting) === "verify") _push(`<!--[-->Если адрес <b${_scopeId}>${ssrInterpolate(unref(email))}</b> ещё не подтверждён, письмо со ссылкой придёт на него. Ссылка действует 24 часа.<!--]-->`);
							else _push(`<!--[-->Если у <b${_scopeId}>${ssrInterpolate(unref(email))}</b> есть подтверждённый аккаунт, на эту почту придёт ссылка для сброса пароля. Она действует 30 минут.<!--]-->`);
							_push(`</p><p class="auth-desc"${_scopeId}>Письма нет? Проверь папку «Спам» или запроси его ещё раз.</p><button type="button" class="btn secondary mt-6 w-full"${includeBooleanAttr(unref(pending) || unref(remaining) > 0) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(unref(remaining) ? "Повторить через " + unref(remaining) + " с" : "Отправить ещё раз")}</button><button class="auth-link mt-5"${includeBooleanAttr(unref(pending)) ? " disabled" : ""}${_scopeId}>${ssrInterpolate(__props.recover && __props.emailField ? "Вернуться ко входу" : "Изменить почту")}</button></div>`);
						} else {
							_push(`<!--[-->`);
							ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, _scopeId);
							_push(`<form class="auth-form" method="post"${ssrRenderAttr("aria-busy", unref(pending))}${_scopeId}>`);
							if (__props.emailField) {
								_push(`<div class="auth-field"${_scopeId}><label for="email"${_scopeId}>Электронная почта</label><div class="input-box"${_scopeId}>`);
								_push(ssrRenderComponent(unref(Mail), {
									size: 19,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								_push(`<input${ssrRenderAttr("value", unref(email))} id="email" name="email" type="email" autocomplete="username" maxlength="254" placeholder="name@example.com" required autocapitalize="none"${ssrRenderAttr("spellcheck", false)}${_scopeId}></div></div>`);
							} else if (__props.currentLabel && unref(account)) _push(`<input hidden readonly type="text" autocomplete="username"${ssrRenderAttr("value", unref(account)?.email)}${_scopeId}>`);
							else _push(`<!---->`);
							if (__props.nicknameField) _push(ssrRenderComponent(Nickname_default, {
								modelValue: unref(nickname),
								"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
								ref_key: "nicknameInput",
								ref: nicknameInput
							}, null, _parent, _scopeId));
							else _push(`<!---->`);
							if (__props.currentLabel) {
								_push(`<div class="relative"${_scopeId}>`);
								_push(ssrRenderComponent(PasswordInput_default, {
									id: "current",
									modelValue: unref(current),
									"onUpdate:modelValue": ($event) => isRef(current) ? current.value = $event : null,
									label: __props.currentLabel
								}, null, _parent, _scopeId));
								if (__props.recover) _push(ssrRenderNuxtLink(NuxtLink, {
									to: "/forgot-password",
									class: "forgot-link auth-link",
									onClick: ($event) => emailHint.value = unref(email) || unref(account)?.email || ""
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`Забыл пароль?`);
										else return [createTextVNode("Забыл пароль?")];
									}),
									_: 1
								}, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`</div>`);
							} else _push(`<!---->`);
							if (__props.newLabel) {
								_push(`<!--[-->`);
								_push(ssrRenderComponent(PasswordInput_default, {
									id: "new",
									modelValue: unref(password),
									"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
									label: __props.newLabel,
									fresh: ""
								}, null, _parent, _scopeId));
								_push(ssrRenderComponent(PasswordInput_default, {
									id: "repeat",
									modelValue: unref(repeat),
									"onUpdate:modelValue": ($event) => isRef(repeat) ? repeat.value = $event : null,
									label: "Повтори пароль",
									fresh: "",
									match: unref(password)
								}, null, _parent, _scopeId));
								_push(`<!--]-->`);
							} else _push(`<!---->`);
							ssrRenderSlot(_ctx.$slots, "legal", { pending: unref(pending) }, null, _push, _parent, _scopeId);
							_push(`<button class="btn primary mt-1 w-full"${includeBooleanAttr(unref(pending) || __props.disabled) ? " disabled" : ""} type="submit"${_scopeId}>${ssrInterpolate(__props.submitTitle)}`);
							if (unref(pending)) _push(ssrRenderComponent(unref(LoaderCircle), {
								class: "animate-spin",
								size: 19
							}, null, _parent, _scopeId));
							else _push(ssrRenderComponent(unref(ArrowRight), { size: 19 }, null, _parent, _scopeId));
							_push(`</button></form><!--]-->`);
						}
						if (unref(error)) _push(`<p class="auth-error" role="alert"${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
						else _push(`<!---->`);
						if (!unref(waiting)) ssrRenderSlot(_ctx.$slots, "after", { email: unref(email) }, null, _push, _parent, _scopeId);
						else _push(`<!---->`);
					} else return [
						unref(info) ? (openBlock(), createBlock("p", {
							key: 0,
							role: "status",
							class: "auth-info"
						}, toDisplayString(unref(info)), 1)) : createCommentVNode("", true),
						unref(waiting) ? (openBlock(), createBlock("div", {
							key: 1,
							"aria-live": "polite"
						}, [
							createVNode("p", { class: "auth-desc" }, [unref(waiting) === "verify" ? (openBlock(), createBlock(Fragment, { key: 0 }, [
								createTextVNode("Если адрес "),
								createVNode("b", null, toDisplayString(unref(email)), 1),
								createTextVNode(" ещё не подтверждён, письмо со ссылкой придёт на него. Ссылка действует 24 часа.")
							], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [
								createTextVNode("Если у "),
								createVNode("b", null, toDisplayString(unref(email)), 1),
								createTextVNode(" есть подтверждённый аккаунт, на эту почту придёт ссылка для сброса пароля. Она действует 30 минут.")
							], 64))]),
							createVNode("p", { class: "auth-desc" }, "Письма нет? Проверь папку «Спам» или запроси его ещё раз."),
							createVNode("button", {
								type: "button",
								class: "btn secondary mt-6 w-full",
								disabled: unref(pending) || unref(remaining) > 0,
								onClick: submit
							}, toDisplayString(unref(remaining) ? "Повторить через " + unref(remaining) + " с" : "Отправить ещё раз"), 9, ["disabled"]),
							createVNode("button", {
								class: "auth-link mt-5",
								onClick: ($event) => {
									waiting.value = null;
									info.value = error.value = "";
								},
								disabled: unref(pending)
							}, toDisplayString(__props.recover && __props.emailField ? "Вернуться ко входу" : "Изменить почту"), 9, ["onClick", "disabled"])
						])) : (openBlock(), createBlock(Fragment, { key: 2 }, [renderSlot(_ctx.$slots, "default"), createVNode("form", {
							class: "auth-form",
							onSubmit: withModifiers(submit, ["prevent"]),
							method: "post",
							"aria-busy": unref(pending)
						}, [
							__props.emailField ? (openBlock(), createBlock("div", {
								key: 0,
								class: "auth-field"
							}, [createVNode("label", { for: "email" }, "Электронная почта"), createVNode("div", { class: "input-box" }, [createVNode(unref(Mail), {
								size: 19,
								"aria-hidden": "true"
							}), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => isRef(email) ? email.value = $event : null,
								id: "email",
								name: "email",
								type: "email",
								autocomplete: "username",
								maxlength: "254",
								placeholder: "name@example.com",
								required: "",
								autocapitalize: "none",
								spellcheck: false
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(email)]])])])) : __props.currentLabel && unref(account) ? (openBlock(), createBlock("input", {
								key: 1,
								hidden: "",
								readonly: "",
								type: "text",
								autocomplete: "username",
								value: unref(account)?.email
							}, null, 8, ["value"])) : createCommentVNode("", true),
							__props.nicknameField ? (openBlock(), createBlock(Nickname_default, {
								key: 2,
								modelValue: unref(nickname),
								"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
								ref_key: "nicknameInput",
								ref: nicknameInput
							}, null, 8, ["modelValue", "onUpdate:modelValue"])) : createCommentVNode("", true),
							__props.currentLabel ? (openBlock(), createBlock("div", {
								key: 3,
								class: "relative"
							}, [createVNode(PasswordInput_default, {
								id: "current",
								modelValue: unref(current),
								"onUpdate:modelValue": ($event) => isRef(current) ? current.value = $event : null,
								label: __props.currentLabel
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"label"
							]), __props.recover ? (openBlock(), createBlock(NuxtLink, {
								key: 0,
								to: "/forgot-password",
								class: "forgot-link auth-link",
								onClick: ($event) => emailHint.value = unref(email) || unref(account)?.email || ""
							}, {
								default: withCtx(() => [createTextVNode("Забыл пароль?")]),
								_: 1
							}, 8, ["onClick"])) : createCommentVNode("", true)])) : createCommentVNode("", true),
							__props.newLabel ? (openBlock(), createBlock(Fragment, { key: 4 }, [createVNode(PasswordInput_default, {
								id: "new",
								modelValue: unref(password),
								"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
								label: __props.newLabel,
								fresh: ""
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"label"
							]), createVNode(PasswordInput_default, {
								id: "repeat",
								modelValue: unref(repeat),
								"onUpdate:modelValue": ($event) => isRef(repeat) ? repeat.value = $event : null,
								label: "Повтори пароль",
								fresh: "",
								match: unref(password)
							}, null, 8, [
								"modelValue",
								"onUpdate:modelValue",
								"match"
							])], 64)) : createCommentVNode("", true),
							renderSlot(_ctx.$slots, "legal", { pending: unref(pending) }),
							createVNode("button", {
								class: "btn primary mt-1 w-full",
								disabled: unref(pending) || __props.disabled,
								type: "submit"
							}, [createTextVNode(toDisplayString(__props.submitTitle), 1), unref(pending) ? (openBlock(), createBlock(unref(LoaderCircle), {
								key: 0,
								class: "animate-spin",
								size: 19
							})) : (openBlock(), createBlock(unref(ArrowRight), {
								key: 1,
								size: 19
							}))], 8, ["disabled"])
						], 40, ["aria-busy"])], 64)),
						unref(error) ? (openBlock(), createBlock("p", {
							key: 3,
							class: "auth-error",
							role: "alert"
						}, toDisplayString(unref(error)), 1)) : createCommentVNode("", true),
						!unref(waiting) ? renderSlot(_ctx.$slots, "after", { email: unref(email) }, void 0, void 0, 4) : createCommentVNode("", true)
					];
				}),
				_: 3
			}, _parent));
		};
	}
});
// app/components/auth/Form.vue
var _sfc_setup = Form_vue_vue_type_script_setup_true_lang_default.setup;
Form_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/auth/Form.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Form_default = Object.assign(Form_vue_vue_type_script_setup_true_lang_default, { __name: "AuthForm" });

export { Form_default as F };
//# sourceMappingURL=Form-TrSVS7xI.mjs.map

import { u as useSession, b as useRoute, c as useRouter, s as ssrRenderNuxtLink, N as NuxtLink } from '../virtual/entry.mjs';
import { ArrowLeft, MailCheck, BadgeCheck, ShieldCheck, KeyRound, Mail, LoaderCircle, ArrowRight, LogOut, LockKeyhole, EyeOff, Eye } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, G as ref, v as ssrRenderAttrs, w as mergeProps, u as unref, z as withCtx, g as ssrRenderComponent, x as ssrInterpolate, j as createVNode, _ as createTextVNode, E as toDisplayString, $ as includeBooleanAttr, A as ssrRenderAttr, V as computed, a3 as useModel, a4 as ssrRenderDynamicModel, h as renderVNode, k as resolveDynamicComponent, B as ssrRenderClass, a5 as mergeModels, Z as useSSRContext } from '../_/vue.mjs';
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
// app/views/AuthPage.vue?vue&type=script&setup=true&lang.ts
var AuthPage_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AuthPage",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, api, emailHint, notice, restore, setAccount, unavailable, linkToken } = useSession();
		const route = useRoute();
		useRouter();
		const page = String(route.name);
		const login = page === "login";
		const register = page === "register";
		const change = page === "change-password";
		const verify = page === "verify-email";
		const reset = page === "reset-password";
		const forgot = page === "forgot-password";
		const requestLink = computed(() => forgot || (reset || verify) && !linkToken.value);
		const email = ref(emailHint.value);
		const current = ref("");
		const password = ref("");
		const repeat = ref("");
		const pending = ref(false);
		const error = ref("");
		const info = ref(notice.value);
		notice.value = "";
		const waiting = ref(null);
		const remaining = ref(0);
		const heading = computed(() => {
			if (waiting.value) return "Проверь почту";
			if (login) return "Вход в GORA Labs";
			if (requestLink.value) return verify ? "Подтверждение почты" : "Восстановление пароля";
			return String(route.meta.title);
		});
		const submitTitle = computed(() => {
			if (login) return "Войти";
			if (register) return "Создать аккаунт";
			if (requestLink.value) return "Отправить ссылку";
			if (verify) return "Подтвердить почту";
			return "Сохранить пароль";
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "account-scene",
				"aria-labelledby": "account-head"
			}, _attrs))}><div class="shell"><div class="auth-content">`);
			if (!login && unref(page) !== "account" && !unref(account)?.mustChangePassword && !(register && !waiting.value)) _push(ssrRenderNuxtLink(NuxtLink, {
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
			if (waiting.value) _push(ssrRenderComponent(unref(MailCheck), null, null, _parent));
			else _push(`<span class="alien" aria-hidden="true"></span>`);
			_push(` ${ssrInterpolate(heading.value)}</h1>`);
			if (info.value) _push(`<p role="status" class="auth-info">${ssrInterpolate(info.value)}</p>`);
			else _push(`<!---->`);
			if (unref(unavailable)) _push(`<p class="auth-desc" role="status"> Не удалось проверить сеанс. <button class="auth-link">Повторить</button></p>`);
			else _push(`<!---->`);
			if (unref(page) === "account" && unref(account)) {
				_push(`<!--[--><div class="identity"><span class="initial" aria-hidden="true">${ssrInterpolate(unref(account).email[0].toUpperCase())}</span><div class="min-w-0"><strong class="break-anywhere">${ssrInterpolate(unref(account).email)}</strong><div class="mt-1 flex items-center gap-1.5 text-sm text-muted">`);
				_push(ssrRenderComponent(unref(BadgeCheck), {
					class: "text-accent",
					size: 17
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(account).role === "admin" ? "Администратор" : "Пользователь")}</div></div></div><div class="grid gap-3">`);
				if (unref(account).role === "admin") _push(ssrRenderNuxtLink(NuxtLink, {
					class: "btn primary",
					to: "/admin"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(ShieldCheck), { size: 20 }, null, _parent, _scopeId));
							_push(`Панель администратора `);
						} else return [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "btn secondary",
					to: "/change-password"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(KeyRound), { size: 18 }, null, _parent, _scopeId));
							_push(`Сменить пароль`);
						} else return [createVNode(unref(KeyRound), { size: 18 }), createTextVNode("Сменить пароль")];
					}),
					_: 1
				}, _parent));
				_push(`</div><!--]-->`);
			} else if (waiting.value) {
				_push(`<div aria-live="polite"><p class="auth-desc">`);
				if (waiting.value === "verify") _push(`<!--[-->Если адрес <b>${ssrInterpolate(email.value)}</b> ещё не подтверждён, письмо со ссылкой придёт на него. Ссылка действует 24 часа.<!--]-->`);
				else _push(`<!--[-->Если у <b>${ssrInterpolate(email.value)}</b> есть подтверждённый аккаунт, на эту почту придёт ссылка для сброса пароля. Она действует 30 минут.<!--]-->`);
				_push(`</p><p class="auth-desc">Письма нет? Проверь папку «Спам» или запроси его ещё раз.</p><button type="button" class="btn secondary mt-6 w-full"${includeBooleanAttr(pending.value || remaining.value > 0) ? " disabled" : ""}>${ssrInterpolate(remaining.value ? "Повторить через " + remaining.value + " с" : "Отправить ещё раз")}</button><button class="auth-link mt-5"${includeBooleanAttr(pending.value) ? " disabled" : ""}>${ssrInterpolate(login ? "Вернуться ко входу" : "Изменить почту")}</button></div>`);
			} else if (unref(page) !== "account") {
				_push(`<!--[-->`);
				if (requestLink.value) _push(`<p class="auth-desc">${ssrInterpolate(verify ? "Укажи почту, которую использовал при регистрации." : "Введи почту от аккаунта. На неё придёт ссылка для смены пароля.")}</p>`);
				else if (verify) _push(`<p class="auth-desc">Введи пароль, который указал при регистрации.</p>`);
				else if (change) _push(`<p class="auth-desc">${ssrInterpolate(unref(account)?.mustChangePassword ? "Замени временный пароль, чтобы получить полный доступ." : "После смены пароля нужно будет войти заново на всех устройствах.")}</p>`);
				else _push(`<!---->`);
				_push(`<form class="auth-form" method="post"${ssrRenderAttr("aria-busy", pending.value)}>`);
				if (login || register || requestLink.value) {
					_push(`<div class="auth-field"><label for="email">Электронная почта</label><div class="input-box">`);
					_push(ssrRenderComponent(unref(Mail), {
						size: 19,
						"aria-hidden": "true"
					}, null, _parent));
					_push(`<input${ssrRenderAttr("value", email.value)} id="email" name="email" type="email" autocomplete="username" maxlength="254" placeholder="name@example.com" required autocapitalize="none"${ssrRenderAttr("spellcheck", false)}></div></div>`);
				} else if (change) _push(`<input hidden readonly type="text" autocomplete="username"${ssrRenderAttr("value", unref(account)?.email)}>`);
				else _push(`<!---->`);
				if (login || verify && !requestLink.value || change) {
					_push(`<div class="relative">`);
					_push(ssrRenderComponent(PasswordInput_default, {
						id: "current",
						modelValue: current.value,
						"onUpdate:modelValue": ($event) => current.value = $event,
						label: change ? "Текущий пароль" : "Пароль"
					}, null, _parent));
					if (login || change) _push(ssrRenderNuxtLink(NuxtLink, {
						to: "/forgot-password",
						class: "forgot-link auth-link",
						onClick: ($event) => emailHint.value = email.value || unref(account)?.email || ""
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Забыл пароль?`);
							else return [createTextVNode("Забыл пароль?")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<!---->`);
				if (register || change || reset && !requestLink.value) {
					_push(`<!--[-->`);
					_push(ssrRenderComponent(PasswordInput_default, {
						id: "new",
						modelValue: password.value,
						"onUpdate:modelValue": ($event) => password.value = $event,
						label: register ? "Придумай пароль" : "Новый пароль",
						fresh: ""
					}, null, _parent));
					_push(ssrRenderComponent(PasswordInput_default, {
						id: "repeat",
						modelValue: repeat.value,
						"onUpdate:modelValue": ($event) => repeat.value = $event,
						label: "Повтори пароль",
						fresh: "",
						match: password.value
					}, null, _parent));
					_push(`<!--]-->`);
				} else _push(`<!---->`);
				_push(`<button class="btn primary mt-1 w-full"${includeBooleanAttr(pending.value) ? " disabled" : ""} type="submit">${ssrInterpolate(submitTitle.value)}`);
				if (pending.value) _push(ssrRenderComponent(unref(LoaderCircle), {
					class: "animate-spin",
					size: 19
				}, null, _parent));
				else _push(ssrRenderComponent(unref(ArrowRight), { size: 19 }, null, _parent));
				_push(`</button></form><!--]-->`);
			} else _push(`<!---->`);
			if (error.value) _push(`<p class="auth-error" role="alert">${ssrInterpolate(error.value)}</p>`);
			else _push(`<!---->`);
			if (!waiting.value && (login || register)) {
				_push(`<div class="auth-switch">${ssrInterpolate(login ? "Ещё нет аккаунта?" : "Уже есть аккаунт?")} `);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "auth-link",
					to: login ? "/register" : "/login",
					onClick: ($event) => emailHint.value = email.value
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(login ? "Зарегистрироваться" : "Войти")}`);
						else return [createTextVNode(toDisplayString(login ? "Зарегистрироваться" : "Войти"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			if (!waiting.value && (verify || reset) && !requestLink.value) _push(`<button class="auth-link mt-5" type="button">Запросить новую ссылку</button>`);
			else _push(`<!---->`);
			if (unref(account) && (unref(page) === "account" || change && unref(account).mustChangePassword)) {
				_push(`<button class="back-link mt-6"${includeBooleanAttr(pending.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(LogOut), { size: 17 }, null, _parent));
				_push(`Выйти из аккаунта </button>`);
			} else _push(`<!---->`);
			_push(`</div></div></section>`);
		};
	}
});
// app/views/AuthPage.vue
var _sfc_setup = AuthPage_vue_vue_type_script_setup_true_lang_default.setup;
AuthPage_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("views/AuthPage.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var AuthPage_default = AuthPage_vue_vue_type_script_setup_true_lang_default;

export { AuthPage_default as default };
//# sourceMappingURL=AuthPage-Dri8TRzx.mjs.map

import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { a as useSession, b as useLegal } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DB4lmzmi.mjs';
import { ArrowLeft, ShieldCheck, Eye, ArrowUpRight, Check, Trash2, Cookie } from '@lucide/vue';
import { a as playerPath } from './players-CfRbK2_I.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, T as watch, v as ssrRenderAttrs, w as mergeProps, y as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, U as createTextVNode, x as ssrInterpolate, X as ssrRenderDynamicModel, Y as includeBooleanAttr, V as ssrRenderAttr, D as ref, E as computed, R as useSSRContext } from '../_/vue.mjs';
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

// app/pages/privacy-settings.vue?vue&type=script&setup=true&lang.ts
var privacy_settings_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "privacy-settings",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, ready, account, setAccount } = useSession();
		const { state, error} = useLegal();
		const hidden = () => ({
			profile: false,
			ranking: false,
			badges: false,
			stats: false
		});
		const fields = ref(hidden());
		const signed = ref(false), signer = ref(""), terms = ref(false);
		const busy = ref(false), result = ref(""), failure = ref(""), section = ref("");
		const password = ref(""), confirm = ref(""), removing = ref(false);
		const controls = [
			{
				id: "profile",
				title: "Публичный профиль",
				note: "Никнейм, аватар, оформление, уровень и XP"
			},
			{
				id: "badges",
				title: "Показывать достижения"
			},
			{
				id: "stats",
				title: "Показывать статистику и рекорды"
			},
			{
				id: "ranking",
				title: "Никнейм в рейтингах",
				note: "Участие в топе XP и подпись к результатам Ф1 и памяти"
			}
		];
		const changed = computed(() => controls.some(({ id }) => fields.value[id] !== state.value?.visibility[id]));
		const needsSignature = computed(() => controls.some(({ id }) => fields.value[id] && !state.value?.visibility[id]));
		const visible = computed(() => state.value?.visibility.profile || state.value?.visibility.ranking);
		watch(() => [
			account.value?.id,
			state.value?.versions.terms,
			state.value?.versions.publication,
			state.value?.terms,
			JSON.stringify(state.value?.visibility)
		].join("|"), () => {
			fields.value = { ...state.value?.visibility ?? hidden() };
			signed.value = terms.value = false;
			signer.value = "";
		}, { immediate: true });
		watch(() => account.value?.id, () => {
			password.value = confirm.value = "";
			removing.value = false;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog privacy" }, _attrs))} data-v-054bf772>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				class: "inline-flex items-center gap-2 text-sm",
				to: "/account"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(ArrowLeft), { size: 16 }, null, _parent, _scopeId));
						_push(`Мой аккаунт`);
					} else return [createVNode(unref(ArrowLeft), { size: 16 }), createTextVNode("Мой аккаунт")];
				}),
				_: 1
			}, _parent));
			_push(`<h1 class="page-title mt-5" data-v-054bf772>Приватность и данные</h1>`);
			if (unref(error)) _push(`<p role="alert" data-v-054bf772>${ssrInterpolate(unref(error))} <button class="text-accent" data-v-054bf772>Повторить запрос</button></p>`);
			else if (!unref(ready) || !unref(state)) _push(`<p data-v-054bf772>Загружаем настройки…</p>`);
			else if (!unref(account)) {
				_push(`<p data-v-054bf772>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/login?next=privacy-settings" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Войди`);
						else return [createTextVNode("Войди")];
					}),
					_: 1
				}, _parent));
				_push(`, чтобы управлять данными аккаунта. </p>`);
			} else if (unref(account).mustChangePassword) {
				_push(`<p data-v-054bf772>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/change-password" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Смени временный пароль`);
						else return [createTextVNode("Смени временный пароль")];
					}),
					_: 1
				}, _parent));
				_push(` для доступа к настройкам. </p>`);
			} else {
				_push(`<!--[-->`);
				if (!unref(state).terms) {
					_push(`<section data-v-054bf772><h2 data-v-054bf772>`);
					_push(ssrRenderComponent(unref(ShieldCheck), null, null, _parent));
					_push(`Условия использования</h2><p data-v-054bf772>Чтобы сохранять новые результаты, прими условия GORA. Ранее выбранные настройки публикации снова вступят в силу.</p><form data-v-054bf772><label data-v-054bf772><input type="checkbox" required${ssrRenderDynamicModel("checkbox", unref(terms), void 0)} data-v-054bf772><span data-v-054bf772>Принимаю `);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/legal/terms",
						target: "_blank"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`пользовательское соглашение`);
							else return [createTextVNode("пользовательское соглашение")];
						}),
						_: 1
					}, _parent));
					_push(`</span></label><button class="btn primary"${includeBooleanAttr(unref(busy) || !unref(terms)) ? " disabled" : ""} data-v-054bf772>Принять условия</button></form><button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772>Отозвать разрешение на публикацию</button>`);
					if (unref(section) === "terms" || unref(section) === "sharing") _push(`<p role="status" data-v-054bf772>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else {
					_push(`<section data-v-054bf772><div class="visibility-head" data-v-054bf772><h2 data-v-054bf772>`);
					_push(ssrRenderComponent(unref(Eye), null, null, _parent));
					_push(`Видимость</h2>`);
					if (unref(state).visibility.profile) _push(ssrRenderNuxtLink(NuxtLink, {
						class: "inline-flex items-center gap-1",
						to: unref(playerPath)(unref(account).publicId)
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`Мой профиль `);
								_push(ssrRenderComponent(unref(ArrowUpRight), { size: 16 }, null, _parent, _scopeId));
							} else return [createTextVNode("Мой профиль "), createVNode(unref(ArrowUpRight), { size: 16 })];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
					if (unref(state).expired.includes("publication")) _push(`<p data-v-054bf772> Условия публикации обновились. Чтобы открыть данные, подтверди выбор заново. </p>`);
					else _push(`<!---->`);
					_push(`<form data-v-054bf772><div class="switches" data-v-054bf772><!--[-->`);
					ssrRenderList(controls, (item) => {
						_push(`<button type="button" class="setting" role="switch"${ssrRenderAttr("aria-checked", unref(fields)[item.id])}${ssrRenderAttr("aria-label", item.title)}${includeBooleanAttr(unref(busy) || (item.id === "badges" || item.id === "stats") && !unref(fields).profile) ? " disabled" : ""} data-v-054bf772><span data-v-054bf772>${ssrInterpolate(item.title)} `);
						if ("note" in item) _push(`<small data-v-054bf772>${ssrInterpolate(item.note)}</small>`);
						else _push(`<!---->`);
						_push(`</span><span class="switch" aria-hidden="true" data-v-054bf772><span data-v-054bf772>`);
						if (unref(fields)[item.id]) _push(ssrRenderComponent(unref(Check), { size: 13 }, null, _parent));
						else _push(`<!---->`);
						_push(`</span></span></button>`);
					});
					_push(`<!--]--></div>`);
					if (unref(needsSignature)) {
						_push(`<div class="permission" data-v-054bf772><label class="stack" data-v-054bf772>Фамилия, имя и отчество при наличии <input${ssrRenderAttr("value", unref(signer))} autocomplete="name" maxlength="150" required${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772></label><p data-v-054bf772>ФИО и почта останутся скрытыми.</p><label data-v-054bf772><input type="checkbox" required${ssrRenderDynamicModel("checkbox", unref(signed), void 0)}${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772><span data-v-054bf772>Даю `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: "/legal/publication",
							target: "_blank"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`согласие на распространение`);
								else return [createTextVNode("согласие на распространение")];
							}),
							_: 1
						}, _parent));
						_push(` выбранных данных на GORA.</span></label></div>`);
					} else _push(`<!---->`);
					if (unref(changed)) _push(`<div class="actions" data-v-054bf772><button class="btn primary"${includeBooleanAttr(unref(busy) || unref(needsSignature) && !unref(signed)) ? " disabled" : ""} data-v-054bf772>${ssrInterpolate(unref(needsSignature) ? "Опубликовать" : "Сохранить")}</button><button class="btn secondary" type="button"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772>Отмена</button></div>`);
					else if (!unref(fields).ranking) _push(`<p data-v-054bf772>В Ф1 и памяти видны только игровой номер и результат. В топе XP тебя нет.</p>`);
					else _push(`<!---->`);
					_push(`</form>`);
					if (unref(visible) || unref(state).expired.includes("publication")) _push(`<button class="text-link"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772>Скрыть всё и отозвать согласие</button>`);
					else _push(`<!---->`);
					if (unref(section) === "sharing") _push(`<p role="status" data-v-054bf772>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				}
				_push(`<section data-v-054bf772><h2 data-v-054bf772>`);
				_push(ssrRenderComponent(unref(Trash2), null, null, _parent));
				_push(`Удаление аккаунта</h2>`);
				if (unref(removing)) _push(`<p data-v-054bf772> Все сеансы завершатся. Профиль, результаты аккаунта, гемы и инвентарь будут удалены без возможности восстановления. Опубликованные вопросы без авторства и общие итоги голосований останутся. Для обращений и резервных копий действуют отдельные сроки. </p>`);
				else _push(`<!---->`);
				if (!unref(removing)) _push(`<button class="btn secondary" data-v-054bf772>Удалить аккаунт</button>`);
				else _push(`<form method="post" data-v-054bf772><label class="stack" data-v-054bf772>Текущий пароль<input${ssrRenderAttr("value", unref(password))} type="password" required autocomplete="current-password" data-v-054bf772></label><label class="stack" data-v-054bf772>Введи УДАЛИТЬ для подтверждения<input${ssrRenderAttr("value", unref(confirm))} required autocomplete="off" data-v-054bf772></label><div class="flex flex-wrap gap-3" data-v-054bf772><button class="btn bg-red-800"${includeBooleanAttr(unref(busy) || unref(confirm) !== "УДАЛИТЬ" || !unref(password)) ? " disabled" : ""} data-v-054bf772> Удалить навсегда </button><button type="button" class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-054bf772> Отмена </button></div></form>`);
				if (unref(section) === "delete") _push(`<p role="alert" data-v-054bf772>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section><!--]-->`);
			}
			_push(`<section data-v-054bf772><h2 data-v-054bf772>`);
			_push(ssrRenderComponent(unref(Cookie), null, null, _parent));
			_push(`Cookies и аналитика</h2><p data-v-054bf772> Аналитика в этом браузере ${ssrInterpolate(unref(state)?.analytics ? "включена" : "выключена")}. Изменить выбор можно без входа. </p><button class="btn secondary" data-v-054bf772>Настройки cookies</button></section><div class="actions links" data-v-054bf772>`);
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/privacy" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Политика обработки данных`);
					else return [createTextVNode("Политика обработки данных")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/terms" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Соглашение`);
					else return [createTextVNode("Соглашение")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/contacts" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Связаться с владельцем`);
					else return [createTextVNode("Связаться с владельцем")];
				}),
				_: 1
			}, _parent));
			_push(`</div></article>`);
		};
	}
});
// app/pages/privacy-settings.vue
var _sfc_setup = privacy_settings_vue_vue_type_script_setup_true_lang_default.setup;
privacy_settings_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/privacy-settings.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var privacy_settings_default = /*#__PURE__*/ _plugin_vue_export_helper_default(privacy_settings_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-054bf772"]]);

export { privacy_settings_default as default };
//# sourceMappingURL=privacy-settings-ChFUXZIQ.mjs.map

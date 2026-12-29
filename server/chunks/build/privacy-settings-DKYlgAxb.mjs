import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { d as useSession, e as useLegal } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { ArrowLeft, ShieldCheck, Eye, ArrowUpRight, Check, Trash2, Cookie } from '@lucide/vue';
import { a as playerPath } from './players-CfRbK2_I.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, W as watch, w as ssrRenderAttrs, v as mergeProps, z as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, X as createTextVNode, x as ssrInterpolate, a1 as ssrRenderDynamicModel, _ as includeBooleanAttr, Y as ssrRenderAttr, K as ref, D as computed, V as useSSRContext } from '../_/vue.mjs';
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
import '../_/site.mjs';
import '../_/visibility.mjs';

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
		const terms = ref(false);
		const busy = ref(false), result = ref(""), failure = ref(""), section = ref("");
		const password = ref(""), confirm = ref(""), removing = ref(false);
		const controls = [
			{
				id: "profile",
				title: "Публичный профиль",
				note: "Никнейм, аватар, оформление, уровень и XP видны всем, включая гостей"
			},
			{
				id: "badges",
				title: "Достижения"
			},
			{
				id: "stats",
				title: "Статистика и рекорды",
				note: "На странице игрока. Для рейтингов есть отдельная настройка."
			},
			{
				id: "ranking",
				title: "Никнейм в рейтингах",
				note: "Участие в топе XP и подпись к результатам Ф1 и памяти"
			}
		];
		const changed = computed(() => controls.some(({ id }) => fields.value[id] !== state.value?.visibility[id]));
		const pendingItems = computed(() => controls.filter(({ id }) => state.value?.pendingVisibility?.[id]).map(({ title }) => title.toLowerCase()));
		watch(() => [
			account.value?.id,
			state.value?.versions.terms,
			state.value?.versions.publication,
			state.value?.visibilityRevision,
			state.value?.terms,
			JSON.stringify(state.value?.visibility)
		].join("|"), () => {
			fields.value = { ...state.value?.visibility ?? hidden() };
			terms.value = false;
		}, { immediate: true });
		watch(() => account.value?.id, () => {
			password.value = confirm.value = "";
			removing.value = false;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog privacy" }, _attrs))} data-v-028ce67c>`);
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
			_push(`<h1 class="page-title mt-5" data-v-028ce67c>Приватность и данные</h1>`);
			if (unref(error)) _push(`<p role="alert" data-v-028ce67c>${ssrInterpolate(unref(error))} <button class="text-accent" data-v-028ce67c>Повторить запрос</button></p>`);
			else if (!unref(ready) || !unref(state)) _push(`<p data-v-028ce67c>Загружаем настройки…</p>`);
			else if (!unref(account)) {
				_push(`<p data-v-028ce67c>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/login?next=privacy-settings" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Войди`);
						else return [createTextVNode("Войди")];
					}),
					_: 1
				}, _parent));
				_push(`, чтобы управлять данными аккаунта. </p>`);
			} else if (unref(account).mustChangePassword) {
				_push(`<p data-v-028ce67c>`);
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
					_push(`<section data-v-028ce67c><h2 data-v-028ce67c>`);
					_push(ssrRenderComponent(unref(ShieldCheck), null, null, _parent));
					_push(`Условия использования</h2><p data-v-028ce67c>Чтобы сохранять новые результаты, прими условия GORA.</p>`);
					if (unref(pendingItems).length) {
						_push(`<p data-v-028ce67c> После принятия соглашения вернутся прежние настройки видимости. <!--[-->`);
						ssrRenderList(unref(pendingItems), (name) => {
							_push(`<span class="block" data-v-028ce67c>· ${ssrInterpolate(name)}</span>`);
						});
						_push(`<!--]--></p>`);
					} else _push(`<p data-v-028ce67c>После принятия соглашения профиль останется закрытым.</p>`);
					_push(`<form data-v-028ce67c><label data-v-028ce67c><input type="checkbox" required${ssrRenderDynamicModel("checkbox", unref(terms), void 0)} data-v-028ce67c><span data-v-028ce67c>Принимаю `);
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
					_push(`</span></label><button class="btn primary"${includeBooleanAttr(unref(busy) || !unref(terms)) ? " disabled" : ""} data-v-028ce67c>Принять условия</button></form>`);
					if (unref(pendingItems).length) _push(`<button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-028ce67c> Оставить профиль закрытым </button>`);
					else _push(`<!---->`);
					if (unref(section) === "terms" || unref(section) === "sharing") _push(`<p role="status" data-v-028ce67c>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else {
					_push(`<section data-v-028ce67c><div class="visibility-head" data-v-028ce67c><h2 data-v-028ce67c>`);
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
					if (unref(state).expired.includes("publication")) _push(`<p data-v-028ce67c> Условия показа обновились. Чтобы открыть профиль, выбери настройки заново. </p>`);
					else if (!unref(fields).profile && unref(fields).ranking) _push(`<p data-v-028ce67c> По прежним настройкам твой никнейм виден в рейтингах. Нажми «Закрыть профиль», чтобы скрыть его. </p>`);
					else _push(`<!---->`);
					_push(`<form data-v-028ce67c><div class="switches" data-v-028ce67c><!--[-->`);
					ssrRenderList(controls, (item) => {
						_push(`<button type="button" class="setting" role="switch"${ssrRenderAttr("aria-checked", unref(fields)[item.id])}${ssrRenderAttr("aria-label", item.title)}${includeBooleanAttr(unref(busy) || item.id !== "profile" && !unref(fields).profile) ? " disabled" : ""} data-v-028ce67c><span data-v-028ce67c>${ssrInterpolate(item.title)} `);
						if ("note" in item) _push(`<small data-v-028ce67c>${ssrInterpolate(item.note)}</small>`);
						else _push(`<!---->`);
						_push(`</span><span class="switch" aria-hidden="true" data-v-028ce67c><span data-v-028ce67c>`);
						if (unref(fields)[item.id]) _push(ssrRenderComponent(unref(Check), { size: 13 }, null, _parent));
						else _push(`<!---->`);
						_push(`</span></span></button>`);
					});
					_push(`<!--]--></div>`);
					if (!unref(fields).ranking) _push(`<p data-v-028ce67c> В Ф1 и памяти видны только игровой номер, место и результат. В топе XP тебя нет. </p>`);
					else _push(`<!---->`);
					if (unref(changed)) _push(`<div class="actions" data-v-028ce67c><button class="btn primary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-028ce67c>${ssrInterpolate(unref(fields).profile ? "Сохранить" : "Закрыть профиль")}</button><button class="btn secondary" type="button"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-028ce67c>Отмена</button></div>`);
					else _push(`<!---->`);
					_push(`</form><div class="actions" data-v-028ce67c>`);
					if (!unref(changed) && (unref(state).visibility.profile || unref(state).visibility.ranking)) _push(`<button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-028ce67c>Закрыть профиль</button>`);
					else _push(`<!---->`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						class: "text-sm",
						to: "/legal/publication"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Что видят другие игроки`);
							else return [createTextVNode("Что видят другие игроки")];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
					if (unref(section) === "sharing") _push(`<p role="status" data-v-028ce67c>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				}
				_push(`<section data-v-028ce67c><h2 data-v-028ce67c>`);
				_push(ssrRenderComponent(unref(Trash2), null, null, _parent));
				_push(`Удаление аккаунта</h2>`);
				if (unref(removing)) _push(`<p data-v-028ce67c> Все сеансы завершатся. Профиль, результаты аккаунта, гемы и инвентарь будут удалены без возможности восстановления. Опубликованные вопросы без авторства и общие итоги голосований останутся. Для обращений и резервных копий действуют отдельные сроки. </p>`);
				else _push(`<!---->`);
				if (!unref(removing)) _push(`<button class="btn secondary" data-v-028ce67c>Удалить аккаунт</button>`);
				else _push(`<form method="post" data-v-028ce67c><label class="stack" data-v-028ce67c>Текущий пароль<input${ssrRenderAttr("value", unref(password))} type="password" required autocomplete="current-password" data-v-028ce67c></label><label class="stack" data-v-028ce67c>Введи УДАЛИТЬ для подтверждения<input${ssrRenderAttr("value", unref(confirm))} required autocomplete="off" data-v-028ce67c></label><div class="flex flex-wrap gap-3" data-v-028ce67c><button class="btn bg-red-800"${includeBooleanAttr(unref(busy) || unref(confirm) !== "УДАЛИТЬ" || !unref(password)) ? " disabled" : ""} data-v-028ce67c> Удалить навсегда </button><button type="button" class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-028ce67c> Отмена </button></div></form>`);
				if (unref(section) === "delete") _push(`<p role="alert" data-v-028ce67c>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section><!--]-->`);
			}
			_push(`<section data-v-028ce67c><h2 data-v-028ce67c>`);
			_push(ssrRenderComponent(unref(Cookie), null, null, _parent));
			_push(`Cookies и аналитика</h2><p data-v-028ce67c> Аналитика в этом браузере ${ssrInterpolate(unref(state)?.analytics ? "включена" : "выключена")}. Изменить выбор можно без входа. </p><button class="btn secondary" data-v-028ce67c>Настройки cookies</button></section><div class="actions links" data-v-028ce67c>`);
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
var privacy_settings_default = /*#__PURE__*/ _plugin_vue_export_helper_default(privacy_settings_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-028ce67c"]]);

export { privacy_settings_default as default };
//# sourceMappingURL=privacy-settings-DKYlgAxb.mjs.map

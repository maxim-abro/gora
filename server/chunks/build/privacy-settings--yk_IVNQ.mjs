import { s as ssrRenderNuxtLink } from './nuxt-link-ssr-render-0SzKfmrs.mjs';
import { a as useSession, b as useLegal } from '../virtual/entry.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { ArrowLeft, ShieldCheck, Eye, Gamepad2, Trash2, Cookie } from '@lucide/vue';
import { a as playerPath } from './players-CfRbK2_I.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, T as watch, v as ssrRenderAttrs, w as mergeProps, y as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, U as createTextVNode, x as ssrInterpolate, _ as toDisplayString, X as ssrRenderDynamicModel, Y as includeBooleanAttr, V as ssrRenderAttr, $ as ssrLooseContain, a0 as ssrLooseEqual, D as ref, E as computed, R as useSSRContext } from '../_/vue.mjs';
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
		const { api, ready, account, setAccount, syncProgress } = useSession();
		const { state, error} = useLegal();
		const hidden = () => ({
			profile: false,
			ranking: false,
			badges: false,
			stats: false
		});
		const fields = ref(hidden());
		const signed = ref(false), signer = ref(""), terms = ref(false), transfer = ref(false);
		const busy = ref(false), result = ref(""), failure = ref(""), section = ref("");
		const password = ref(""), confirm = ref(""), removing = ref(false);
		const emailAnswer = ref(""), cookieAnswer = ref("");
		const publishing = computed(() => fields.value.profile || fields.value.ranking);
		const visible = computed(() => state.value?.visibility.profile || state.value?.visibility.ranking);
		watch(() => [
			account.value?.id,
			state.value?.versions.terms,
			state.value?.versions.consent,
			state.value?.versions.publication,
			state.value?.terms,
			state.value?.transfer,
			JSON.stringify(state.value?.visibility)
		].join("|"), () => {
			fields.value = { ...state.value?.visibility ?? hidden() };
			signed.value = terms.value = transfer.value = false;
			signer.value = "";
		}, { immediate: true });
		watch(() => account.value?.id, () => {
			password.value = confirm.value = "";
			removing.value = false;
		});
		watch(fields, () => {
			if (!fields.value.profile) fields.value.badges = fields.value.stats = false;
			signed.value = false;
		}, { deep: true });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog privacy" }, _attrs))} data-v-3b2ad5f2>`);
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
			_push(`<h1 class="page-title mt-5" data-v-3b2ad5f2>Приватность и данные</h1>`);
			if (unref(error)) _push(`<p role="alert" data-v-3b2ad5f2>${ssrInterpolate(unref(error))} <button class="text-accent" data-v-3b2ad5f2>Повторить запрос</button></p>`);
			else if (!unref(ready) || !unref(state)) _push(`<p data-v-3b2ad5f2>Загружаем настройки…</p>`);
			else if (!unref(account)) {
				_push(`<p data-v-3b2ad5f2>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/login?next=privacy-settings" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Войди`);
						else return [createTextVNode("Войди")];
					}),
					_: 1
				}, _parent));
				_push(`, чтобы управлять данными аккаунта. </p>`);
			} else if (unref(account).mustChangePassword) {
				_push(`<p data-v-3b2ad5f2>`);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/change-password" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Смени временный пароль`);
						else return [createTextVNode("Смени временный пароль")];
					}),
					_: 1
				}, _parent));
				_push(` для доступа к настройкам. </p>`);
			} else {
				_push(`<!--[--><section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>`);
				_push(ssrRenderComponent(unref(ShieldCheck), null, null, _parent));
				_push(`Условия использования</h2><p data-v-3b2ad5f2>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/legal/terms",
					target: "_blank"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Пользовательское соглашение № ${ssrInterpolate(unref(state).versions.terms)}`);
						else return [createTextVNode("Пользовательское соглашение № " + toDisplayString(unref(state).versions.terms), 1)];
					}),
					_: 1
				}, _parent));
				_push(` · `);
				_push(ssrRenderNuxtLink(NuxtLink, {
					target: "_blank",
					to: "/legal/privacy"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Политика обработки данных`);
						else return [createTextVNode("Политика обработки данных")];
					}),
					_: 1
				}, _parent));
				_push(`</p>`);
				if (unref(state).terms) _push(`<p data-v-3b2ad5f2> Условия приняты. Аккаунт можно использовать с закрытым профилем и без аналитики. </p>`);
				else _push(`<form data-v-3b2ad5f2><p data-v-3b2ad5f2> Для сохранения прогресса требуется принять условия. Действующие разрешения на перенос и публикацию возобновятся после принятия. Их можно отозвать ниже в любой момент. </p><label data-v-3b2ad5f2><input type="checkbox" required${ssrRenderDynamicModel("checkbox", unref(terms), void 0)} data-v-3b2ad5f2>Принимаю пользовательское соглашение</label><button class="btn primary"${includeBooleanAttr(unref(busy) || !unref(terms)) ? " disabled" : ""} data-v-3b2ad5f2>Принять условия</button></form>`);
				if (unref(section) === "terms") _push(`<p role="status" data-v-3b2ad5f2>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section><section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>`);
				_push(ssrRenderComponent(unref(Eye), null, null, _parent));
				_push(`Видимость профиля</h2><p data-v-3b2ad5f2>${ssrInterpolate(unref(visible) ? "Открыто для других игроков" : "Данные закрыты")}`);
				if (unref(state).visibility.profile) {
					_push(`<!--[--> · `);
					_push(ssrRenderNuxtLink(NuxtLink, { to: unref(playerPath)(unref(account).publicId) }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Посмотреть профиль ↗`);
							else return [createTextVNode("Посмотреть профиль ↗")];
						}),
						_: 1
					}, _parent));
					_push(`<!--]-->`);
				} else _push(`<!---->`);
				_push(`</p>`);
				if (unref(state).expired.includes("publication")) _push(`<p data-v-3b2ad5f2> Условия публикации обновились. Чтобы снова открыть данные, выбери их и дай новое согласие. </p>`);
				else _push(`<!---->`);
				if (unref(state).terms) {
					_push(`<form data-v-3b2ad5f2><label data-v-3b2ad5f2><input${ssrRenderDynamicModel("checkbox", unref(fields).profile, void 0)} type="checkbox" data-v-3b2ad5f2>Публичный профиль с никнеймом, идентификатором, оформлением, аватаркой, XP и уровнем</label>`);
					if (unref(fields).profile) _push(`<div class="pl-7 grid gap-3" data-v-3b2ad5f2><label data-v-3b2ad5f2><input type="checkbox"${ssrRenderDynamicModel("checkbox", unref(fields).badges, void 0)} data-v-3b2ad5f2>Достижения</label><label data-v-3b2ad5f2><input type="checkbox"${ssrRenderDynamicModel("checkbox", unref(fields).stats, void 0)} data-v-3b2ad5f2>Игровая статистика и рекорды</label></div>`);
					else _push(`<!---->`);
					_push(`<label data-v-3b2ad5f2><input type="checkbox"${ssrRenderDynamicModel("checkbox", unref(fields).ranking, void 0)} data-v-3b2ad5f2>Никнейм и результат в рейтингах XP, Ф1 и памяти</label><p data-v-3b2ad5f2> Без разрешения в рейтингах Ф1 и памяти виден только игровой номер и результат. В общем топе XP закрытые участники не отображаются. </p>`);
					if (unref(publishing)) {
						_push(`<!--[--><label class="stack" data-v-3b2ad5f2>Фамилия, имя и отчество при наличии<input${ssrRenderAttr("value", unref(signer))} autocomplete="name" maxlength="150" required data-v-3b2ad5f2></label><p data-v-3b2ad5f2>ФИО и почта ${ssrInterpolate(unref(account).email)} нужны только для оформления согласия и останутся скрытыми.</p><label data-v-3b2ad5f2><input type="checkbox" required${ssrRenderDynamicModel("checkbox", unref(signed), void 0)} data-v-3b2ad5f2><span data-v-3b2ad5f2>Даю `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							to: "/legal/publication",
							target: "_blank"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`согласие на распространение № ${ssrInterpolate(unref(state).versions.publication)}`);
								else return [createTextVNode("согласие на распространение № " + toDisplayString(unref(state).versions.publication), 1)];
							}),
							_: 1
						}, _parent));
						_push(` выбранных выше данных на GORA с запретом дальнейшего распространения.</span></label><button class="btn primary"${includeBooleanAttr(unref(busy) || !unref(signed)) ? " disabled" : ""} data-v-3b2ad5f2>Опубликовать выбранное</button><!--]-->`);
					} else _push(`<!---->`);
					_push(`</form>`);
				} else _push(`<!---->`);
				if (unref(visible) || !unref(state).terms || unref(state).expired.includes("publication")) _push(`<button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-3b2ad5f2> Отозвать согласие и скрыть всё </button>`);
				else _push(`<!---->`);
				if (unref(section) === "sharing") _push(`<p role="status" data-v-3b2ad5f2>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section><section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>`);
				_push(ssrRenderComponent(unref(Gamepad2), null, null, _parent));
				_push(`Гостевой прогресс</h2><p data-v-3b2ad5f2> При входе и игре можно переносить в аккаунт гостевые результаты Ф1, памяти и участие в голосованиях. На общем устройстве сюда могут попасть и чужие игры. Отзыв остановит будущий перенос. </p>`);
				if (unref(state).expired.includes("consent")) _push(`<p data-v-3b2ad5f2>Для возобновления переноса требуется новое согласие.</p>`);
				else _push(`<!---->`);
				if (unref(state).transfer || !unref(state).terms) _push(`<button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-3b2ad5f2> Отозвать согласие на перенос </button>`);
				else {
					_push(`<!--[--><label data-v-3b2ad5f2><input type="checkbox"${ssrRenderDynamicModel("checkbox", unref(transfer), void 0)} data-v-3b2ad5f2><span data-v-3b2ad5f2>Даю `);
					_push(ssrRenderNuxtLink(NuxtLink, {
						target: "_blank",
						to: "/legal/consent"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`согласие на обработку данных № ${ssrInterpolate(unref(state).versions.consent)}`);
							else return [createTextVNode("согласие на обработку данных № " + toDisplayString(unref(state).versions.consent), 1)];
						}),
						_: 1
					}, _parent));
					_push(` для переноса прогресса</span></label><button class="btn secondary"${includeBooleanAttr(unref(busy) || !unref(transfer)) ? " disabled" : ""} data-v-3b2ad5f2> Разрешить перенос </button><!--]-->`);
				}
				if (unref(section) === "transfer") _push(`<p role="status" data-v-3b2ad5f2>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section>`);
				if (unref(state).terms) {
					_push(`<section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>Проверка знаний о приватности</h2>`);
					if (unref(state).checked) _push(`<p data-v-3b2ad5f2> Пройдено · 5 XP за тест и достижение «Цифровая гигиена» за оба верных ответа. </p>`);
					else _push(`<form data-v-3b2ad5f2><p data-v-3b2ad5f2> Первое прохождение даёт 5 XP и 1 гем, достижение «Цифровая гигиена» добавляет 15 XP. Настройки на награды не влияют. </p><label class="stack" data-v-3b2ad5f2>Увидят ли игроки почту в открытом профиле?<select required data-v-3b2ad5f2><option disabled value="" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(emailAnswer)) ? ssrLooseContain(unref(emailAnswer), "") : ssrLooseEqual(unref(emailAnswer), "")) ? " selected" : ""}>Выбери ответ</option><option value="yes" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(emailAnswer)) ? ssrLooseContain(unref(emailAnswer), "yes") : ssrLooseEqual(unref(emailAnswer), "yes")) ? " selected" : ""}>Да</option><option value="private" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(emailAnswer)) ? ssrLooseContain(unref(emailAnswer), "private") : ssrLooseEqual(unref(emailAnswer), "private")) ? " selected" : ""}>Нет</option></select></label><label class="stack" data-v-3b2ad5f2>Где отключается аналитика?<select required data-v-3b2ad5f2><option disabled value="" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(cookieAnswer)) ? ssrLooseContain(unref(cookieAnswer), "") : ssrLooseEqual(unref(cookieAnswer), "")) ? " selected" : ""}>Выбери ответ</option><option value="settings" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(cookieAnswer)) ? ssrLooseContain(unref(cookieAnswer), "settings") : ssrLooseEqual(unref(cookieAnswer), "settings")) ? " selected" : ""}>В настройках cookies</option><option value="logout" data-v-3b2ad5f2${includeBooleanAttr(Array.isArray(unref(cookieAnswer)) ? ssrLooseContain(unref(cookieAnswer), "logout") : ssrLooseEqual(unref(cookieAnswer), "logout")) ? " selected" : ""}>Только при выходе</option></select></label><button class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-3b2ad5f2>Проверить ответы</button></form>`);
					if (unref(section) === "check") _push(`<p role="status" data-v-3b2ad5f2>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(`<section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>`);
				_push(ssrRenderComponent(unref(Trash2), null, null, _parent));
				_push(`Удаление аккаунта</h2><p data-v-3b2ad5f2> Все сеансы завершатся. Профиль, результаты аккаунта, гемы и инвентарь будут удалены без возможности восстановления. Опубликованные вопросы без авторства и общие итоги голосований останутся. Для обращений и резервных копий действуют отдельные сроки. </p>`);
				if (!unref(removing)) _push(`<button class="btn secondary" data-v-3b2ad5f2>Удалить аккаунт</button>`);
				else _push(`<form method="post" data-v-3b2ad5f2><label class="stack" data-v-3b2ad5f2>Текущий пароль<input${ssrRenderAttr("value", unref(password))} type="password" required autocomplete="current-password" data-v-3b2ad5f2></label><label class="stack" data-v-3b2ad5f2>Введи УДАЛИТЬ для подтверждения<input${ssrRenderAttr("value", unref(confirm))} required autocomplete="off" data-v-3b2ad5f2></label><div class="flex flex-wrap gap-3" data-v-3b2ad5f2><button class="btn bg-red-800"${includeBooleanAttr(unref(busy) || unref(confirm) !== "УДАЛИТЬ" || !unref(password)) ? " disabled" : ""} data-v-3b2ad5f2> Удалить навсегда </button><button type="button" class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-3b2ad5f2> Отмена </button></div></form>`);
				if (unref(section) === "delete") _push(`<p role="alert" data-v-3b2ad5f2>${ssrInterpolate(unref(failure) || unref(result))}</p>`);
				else _push(`<!---->`);
				_push(`</section><!--]-->`);
			}
			_push(`<section data-v-3b2ad5f2><h2 data-v-3b2ad5f2>`);
			_push(ssrRenderComponent(unref(Cookie), null, null, _parent));
			_push(`Cookies и аналитика</h2><p data-v-3b2ad5f2> Аналитика в этом браузере ${ssrInterpolate(unref(state)?.analytics ? "включена" : "выключена")}. Изменить выбор можно без входа. </p><button class="btn secondary" data-v-3b2ad5f2>Настройки cookies</button>`);
			_push(ssrRenderNuxtLink(NuxtLink, { to: "/legal/contacts" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Запросить копию данных или написать оператору →`);
					else return [createTextVNode("Запросить копию данных или написать оператору →")];
				}),
				_: 1
			}, _parent));
			_push(`</section></article>`);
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
var privacy_settings_default = /*#__PURE__*/ _plugin_vue_export_helper_default(privacy_settings_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-3b2ad5f2"]]);

export { privacy_settings_default as default };
//# sourceMappingURL=privacy-settings--yk_IVNQ.mjs.map

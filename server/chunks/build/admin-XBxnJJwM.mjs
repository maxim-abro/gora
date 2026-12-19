import { s as ssrRenderList } from './render-list-CXZw3wBX.mjs';
import { P as PlayerAvatar_default } from './PlayerAvatar-CaK_rzme.mjs';
import { Users, RefreshCw, Search, Check, LoaderCircle, ShieldCheck, SlidersHorizontal, ChevronLeft, ChevronRight, X, UserRound, KeyRound, LockOpen, Ban } from '@lucide/vue';
import { u as useSession, e as errorText } from '../virtual/entry.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, T as watch, u as unref, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, U as includeBooleanAttr, V as ssrRenderAttr, a5 as ssrLooseContain, a4 as ssrLooseEqual, x as ssrInterpolate, W as ssrRenderClass, h as renderVNode, j as createVNode, k as resolveDynamicComponent, D as ref, E as computed, R as useSSRContext } from '../_/vue.mjs';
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

// app/pages/admin/index.vue?vue&type=script&setup=true&lang.ts
var limit = 12;
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, api } = useSession();
		const search = ref("");
		const role = ref("");
		const status = ref("");
		const page = ref(1);
		const data = ref({
			items: [],
			total: 0
		});
		const totalPages = computed(() => Math.max(1, Math.ceil(data.value.total / limit)));
		const loading = ref(false);
		const saving = ref(false);
		const error = ref("");
		const feedback = ref("");
		const dialog = ref();
		const selected = ref();
		const action = ref();
		const issue = ref("");
		const dates = new Intl.DateTimeFormat("ru-RU", {
			day: "numeric",
			month: "short",
			year: "numeric"
		});
		const statusText = (m) => m.blocked ? "Заблокирован" : m.emailVerified ? "Активен" : "Ждёт подтверждения";
		const roleText = (m) => m.role === "admin" ? "Администратор" : "Пользователь";
		const confirmation = computed(() => {
			if (action.value === "role") return selected.value?.role === "admin" ? [
				"Снять права администратора",
				"У пользователя больше не будет доступа к управлению аккаунтами.",
				"Снять права"
			] : [
				"Назначить администратором",
				"Пользователь сможет менять роли, блокировать аккаунты и завершать чужие сеансы.",
				"Назначить"
			];
			if (action.value === "revoke") return [
				"Завершить все сеансы",
				"Пользователю нужно будет войти снова на всех устройствах.",
				"Завершить"
			];
			return selected.value?.blocked ? [
				"Разблокировать аккаунт",
				"Пользователь снова сможет войти. Его роль сохранится.",
				"Разблокировать"
			] : [
				"Заблокировать аккаунт",
				"Пользователь потеряет доступ к аккаунту до разблокировки.",
				"Заблокировать"
			];
		});
		let controller;
		let debounce;
		async function load() {
			(void 0).clearTimeout(debounce);
			controller?.abort();
			const request = new AbortController();
			controller = request;
			loading.value = true;
			error.value = "";
			try {
				const result = await api("/admin/users/search", {
					search: search.value.trim(),
					role: role.value || void 0,
					status: status.value || void 0,
					limit,
					offset: (page.value - 1) * limit
				}, "POST", AbortSignal.any([request.signal, AbortSignal.timeout(15e3)]));
				if (request.signal.aborted) return;
				data.value = result;
				if (page.value > totalPages.value) {
					page.value = totalPages.value;
					load();
				}
			} catch (e) {
				if (!request.signal.aborted) error.value = errorText(e);
			} finally {
				if (controller === request) loading.value = false;
			}
		}
		watch([
			search,
			role,
			status
		], (values, previous) => {
			page.value = 1;
			feedback.value = "";
			controller?.abort();
			loading.value = true;
			(void 0).clearTimeout(debounce);
			debounce = (void 0).setTimeout(load, values[0] === previous[0] ? 0 : 280);
		});
		watch(() => account.value?.id, () => {
			dialog.value?.close();
			data.value = {
				items: [],
				total: 0
			};
			if (account.value?.role === "admin") load();
		});
		load();
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(account)?.role === "admin" && !unref(account).mustChangePassword) {
				_push(`<section${ssrRenderAttrs(mergeProps({
					class: "admin-page",
					"aria-labelledby": "users-title"
				}, _attrs))} data-v-f4524092><div class="catalog-header" data-v-f4524092><h1 id="users-title" class="page-title" data-v-f4524092>`);
				_push(ssrRenderComponent(unref(Users), null, null, _parent));
				_push(` Пользователи</h1><button class="refresh-users"${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-f4524092>`);
				_push(ssrRenderComponent(unref(RefreshCw), {
					size: 16,
					class: { "animate-spin": loading.value }
				}, null, _parent));
				_push(` Обновить </button></div><div class="member-filters" data-v-f4524092><label class="search-box" data-v-f4524092>`);
				_push(ssrRenderComponent(unref(Search), {
					size: 19,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`<input${ssrRenderAttr("value", search.value)} placeholder="Почта или никнейм" type="search" aria-label="Почта или никнейм" maxlength="254" autocomplete="off" data-v-f4524092></label><select aria-label="Роль" data-v-f4524092><option value="" data-v-f4524092${includeBooleanAttr(Array.isArray(role.value) ? ssrLooseContain(role.value, "") : ssrLooseEqual(role.value, "")) ? " selected" : ""}>Все роли</option><option value="admin" data-v-f4524092${includeBooleanAttr(Array.isArray(role.value) ? ssrLooseContain(role.value, "admin") : ssrLooseEqual(role.value, "admin")) ? " selected" : ""}>Администраторы</option><option value="user" data-v-f4524092${includeBooleanAttr(Array.isArray(role.value) ? ssrLooseContain(role.value, "user") : ssrLooseEqual(role.value, "user")) ? " selected" : ""}>Пользователи</option></select><select aria-label="Статус" data-v-f4524092><option value="" data-v-f4524092${includeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "") : ssrLooseEqual(status.value, "")) ? " selected" : ""}>Все статусы</option><option value="active" data-v-f4524092${includeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "active") : ssrLooseEqual(status.value, "active")) ? " selected" : ""}>Активные</option><option value="pending" data-v-f4524092${includeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "pending") : ssrLooseEqual(status.value, "pending")) ? " selected" : ""}>Ждут подтверждения</option><option value="blocked" data-v-f4524092${includeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "blocked") : ssrLooseEqual(status.value, "blocked")) ? " selected" : ""}>Заблокированные</option></select></div>`);
				if (feedback.value) {
					_push(`<p role="status" class="mb-5 flex items-center gap-2 text-sm text-accent [overflow-wrap:anywhere]" data-v-f4524092>`);
					_push(ssrRenderComponent(unref(Check), { size: 18 }, null, _parent));
					_push(`${ssrInterpolate(feedback.value)}</p>`);
				} else _push(`<!---->`);
				_push(`<div class="members"${ssrRenderAttr("aria-busy", loading.value)} data-v-f4524092>`);
				if (error.value) _push(`<p role="alert" class="p-8 text-center text-red-300" data-v-f4524092>${ssrInterpolate(error.value)} <button class="underline" data-v-f4524092>Повторить</button></p>`);
				else if (!data.value.items.length) {
					_push(`<div class="grid justify-items-center gap-4 px-4 py-14 text-center" data-v-f4524092>`);
					if (loading.value) _push(ssrRenderComponent(unref(LoaderCircle), { class: "animate-spin text-accent" }, null, _parent));
					else {
						_push(`<!--[-->`);
						_push(ssrRenderComponent(unref(Search), {
							size: 28,
							class: "text-muted"
						}, null, _parent));
						_push(`<h2 class="card-title" data-v-f4524092>Пользователей не найдено</h2>`);
						if (search.value || role.value || status.value) _push(`<button class="btn secondary" data-v-f4524092>Сбросить фильтры</button>`);
						else _push(`<!---->`);
						_push(`<!--]-->`);
					}
					_push(`</div>`);
				} else {
					_push(`<table aria-label="Пользователи GORA Labs" data-v-f4524092><thead data-v-f4524092><tr data-v-f4524092><th data-v-f4524092>Аккаунт</th><th data-v-f4524092>Роль</th><th data-v-f4524092>Статус</th><th data-v-f4524092>Регистрация</th><th data-v-f4524092><span class="sr-only" data-v-f4524092>Управление</span></th></tr></thead><tbody data-v-f4524092><!--[-->`);
					ssrRenderList(data.value.items, (user) => {
						_push(`<tr data-v-f4524092><td class="member-name" data-v-f4524092><div class="flex min-w-0 items-center gap-3" data-v-f4524092>`);
						_push(ssrRenderComponent(PlayerAvatar_default, {
							class: "member-avatar",
							id: user.avatarSeed ?? user.publicId
						}, null, _parent));
						_push(`<div class="min-w-0 font-semibold [overflow-wrap:anywhere]" data-v-f4524092>`);
						if (user.nickname) _push(`<div data-v-f4524092>${ssrInterpolate(user.nickname)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="${ssrRenderClass({ "text-sm font-medium text-muted": user.nickname })}" data-v-f4524092>${ssrInterpolate(user.email)}</div>`);
						if (user.id === unref(account).id) _push(`<div class="mt-1 text-xs font-medium text-muted" data-v-f4524092>Твой аккаунт</div>`);
						else _push(`<!---->`);
						_push(`</div></div></td><td data-label="Роль" data-v-f4524092><span class="flex items-center gap-2" data-v-f4524092>`);
						if (user.role === "admin") _push(ssrRenderComponent(unref(ShieldCheck), {
							class: "text-accent",
							size: 17
						}, null, _parent));
						else _push(`<!---->`);
						_push(`${ssrInterpolate(roleText(user))}</span></td><td data-label="Статус" data-v-f4524092><span class="${ssrRenderClass([{
							blocked: user.blocked,
							waiting: !user.emailVerified
						}, "member-state"])}" data-v-f4524092>${ssrInterpolate(statusText(user))}</span></td><td data-label="Регистрация" class="text-muted" data-v-f4524092>${ssrInterpolate(unref(dates).format(new Date(user.createdAt)))}</td><td class="actions" data-v-f4524092>`);
						if (user.id !== unref(account).id && user.emailVerified) {
							_push(`<button class="manage"${ssrRenderAttr("aria-label", "Управлять аккаунтом " + user.email)}${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-f4524092>`);
							_push(ssrRenderComponent(unref(SlidersHorizontal), { size: 17 }, null, _parent));
							_push(` <span data-v-f4524092>Управлять</span></button>`);
						} else _push(`<!---->`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table>`);
				}
				if (!error.value && data.value.total) {
					_push(`<div class="flex items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted sm:px-6" data-v-f4524092><span aria-live="polite" data-v-f4524092>Найдено ${ssrInterpolate(data.value.total)}</span>`);
					if (totalPages.value > 1) {
						_push(`<div class="flex items-center gap-2" data-v-f4524092><button class="icon-btn" aria-label="Предыдущая страница"${includeBooleanAttr(page.value === 1 || loading.value) ? " disabled" : ""} data-v-f4524092>`);
						_push(ssrRenderComponent(unref(ChevronLeft), { size: 18 }, null, _parent));
						_push(`</button> ${ssrInterpolate(page.value)} / ${ssrInterpolate(totalPages.value)} <button class="icon-btn" aria-label="Следующая страница"${includeBooleanAttr(page.value === totalPages.value || loading.value) ? " disabled" : ""} data-v-f4524092>`);
						_push(ssrRenderComponent(unref(ChevronRight), { size: 18 }, null, _parent));
						_push(`</button></div>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</div><dialog aria-labelledby="manage-title" class="manage-dialog" data-v-f4524092>`);
				if (selected.value) {
					_push(`<!--[--><div class="flex items-start justify-between gap-3" data-v-f4524092><h2 id="manage-title" data-v-f4524092>${ssrInterpolate(action.value ? confirmation.value[0] : "Управление аккаунтом")}</h2><button class="icon-btn -mr-2 -mt-1" aria-label="Закрыть"${includeBooleanAttr(saving.value) ? " disabled" : ""} data-v-f4524092>`);
					_push(ssrRenderComponent(unref(X), { size: 21 }, null, _parent));
					_push(`</button></div><p class="my-4 font-semibold [overflow-wrap:anywhere]" data-v-f4524092>${ssrInterpolate(selected.value.email)}</p>`);
					if (action.value) {
						_push(`<!--[--><p class="text-sm leading-relaxed text-muted" data-v-f4524092>${ssrInterpolate(confirmation.value[1])} `);
						if (action.value !== "revoke" && !selected.value.blocked) _push(`<!--[-->Все активные сеансы завершатся.<!--]-->`);
						else _push(`<!---->`);
						_push(`</p><div class="mt-6 flex flex-wrap justify-end gap-2" data-v-f4524092><button class="btn secondary"${includeBooleanAttr(saving.value) ? " disabled" : ""} data-v-f4524092>Отмена</button><button class="${ssrRenderClass([action.value === "block" && !selected.value.blocked ? "bg-red-400 text-black" : "primary", "btn"])}"${includeBooleanAttr(saving.value) ? " disabled" : ""} data-v-f4524092>`);
						if (saving.value) _push(ssrRenderComponent(unref(LoaderCircle), {
							size: 18,
							class: "animate-spin"
						}, null, _parent));
						else _push(`<!---->`);
						_push(`${ssrInterpolate(confirmation.value[2])}</button></div><!--]-->`);
					} else {
						_push(`<!--[--><p class="mb-6 text-sm text-muted" data-v-f4524092>${ssrInterpolate(roleText(selected.value))} · ${ssrInterpolate(statusText(selected.value))}</p><div class="grid gap-2" data-v-f4524092>`);
						if (!selected.value.blocked) {
							_push(`<button class="manage-action" data-v-f4524092>`);
							renderVNode(_push, createVNode(resolveDynamicComponent(selected.value.role === "admin" ? unref(UserRound) : unref(ShieldCheck)), { size: 19 }, null), _parent);
							_push(` ${ssrInterpolate(selected.value.role === "admin" ? "Снять права администратора" : "Назначить администратором")}</button>`);
						} else _push(`<!---->`);
						if (!selected.value.blocked) {
							_push(`<button class="manage-action"${includeBooleanAttr(!selected.value.sessions) ? " disabled" : ""} data-v-f4524092>`);
							_push(ssrRenderComponent(unref(KeyRound), { size: 19 }, null, _parent));
							_push(` ${ssrInterpolate(selected.value.sessions ? "Завершить сеансы (" + selected.value.sessions + ")" : "Нет активных сеансов")}</button>`);
						} else _push(`<!---->`);
						_push(`<button class="${ssrRenderClass([selected.value.blocked ? "text-accent" : "text-red-300", "manage-action"])}" data-v-f4524092>`);
						renderVNode(_push, createVNode(resolveDynamicComponent(selected.value.blocked ? unref(LockOpen) : unref(Ban)), { size: 19 }, null), _parent);
						_push(` ${ssrInterpolate(selected.value.blocked ? "Разблокировать" : "Заблокировать")}</button></div><!--]-->`);
					}
					if (issue.value) _push(`<p class="mt-4 text-sm text-red-300" role="alert" data-v-f4524092>${ssrInterpolate(issue.value)}</p>`);
					else _push(`<!---->`);
					_push(`<!--]-->`);
				} else _push(`<!---->`);
				_push(`</dialog></section>`);
			} else _push(`<!---->`);
		};
	}
});
// app/pages/admin/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = /*#__PURE__*/ _plugin_vue_export_helper_default(index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-f4524092"]]);

export { admin_default as default };
//# sourceMappingURL=admin-XBxnJJwM.mjs.map

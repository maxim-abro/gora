import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7YJ3QYA.mjs';
import { u as useGameReward, A as AccountLevel_default, a as Achievements_default } from './Achievements-GA4jRG9y.mjs';
import { N as Nickname_default, P as Panel_default } from './Nickname-DpsHL3HR.mjs';
import { P as PlayerAvatar_default, d as downloadAvatar } from './PlayerAvatar-CaK_rzme.mjs';
import { s as ssrRenderList } from './render-list-CXZw3wBX.mjs';
import { Download, BadgeCheck, Pencil, ShieldCheck, UserRound, KeyRound, Zap, ChevronsUp, Trophy } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { a as playerPath } from './players-DZxb8T6m.mjs';
import { u as useSession, A as ApiError, e as errorText } from '../virtual/entry.mjs';
import { c as authPages } from '../_/site.mjs';
import { q as defineComponent, T as watch, g as ssrRenderComponent, y as withCtx, u as unref, x as ssrInterpolate, V as ssrRenderAttr, J as isRef, U as includeBooleanAttr, j as createVNode, Y as createTextVNode, a0 as openBlock, a1 as createBlock, Q as Fragment, $ as toDisplayString, N as createCommentVNode, a2 as withKeys, a3 as withModifiers, D as ref, E as computed, P as nextTick, v as ssrRenderAttrs, w as mergeProps, R as useSSRContext } from '../_/vue.mjs';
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

// app/components/GameReward.vue?vue&type=script&setup=true&lang.ts
var GameReward_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "GameReward",
	__ssrInlineRender: true,
	props: { reward: {} },
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.reward) {
				_push(`<div${ssrRenderAttrs(mergeProps({
					class: "game-reward",
					role: "status",
					"aria-atomic": "true"
				}, _attrs))} data-v-f63d18e4>`);
				if (__props.reward.state === "guest") {
					_push(`<!--[-->`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						class: "text-accent",
						to: "/login"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Войди в аккаунт`);
							else return [createTextVNode("Войди в аккаунт")];
						}),
						_: 1
					}, _parent));
					_push(` для получения XP в следующих раундах <!--]-->`);
				} else if (__props.reward.state === "saving") _push(`<!--[-->Обновляем опыт…<!--]-->`);
				else if (__props.reward.state === "failed") _push(`<!--[--> Не удалось обновить XP <button class="text-accent underline" data-v-f63d18e4>Повторить</button><!--]-->`);
				else if (__props.reward.state === "saved") {
					_push(`<!--[-->`);
					if (__props.reward.xp) {
						_push(`<span class="points" data-v-f63d18e4>`);
						_push(ssrRenderComponent(unref(Zap), {
							size: 14,
							fill: "currentColor"
						}, null, _parent));
						_push(`+${ssrInterpolate(__props.reward.xp)} XP</span>`);
					} else _push(`<!--[-->${ssrInterpolate(__props.reward.daily && __props.reward.xp === 0 ? "Сегодня XP уже получен" : "Прогресс учтён")}<!--]-->`);
					if (__props.reward.level) {
						_push(`<span class="upgrade" data-v-f63d18e4>`);
						_push(ssrRenderComponent(unref(ChevronsUp), { size: 18 }, null, _parent));
						_push(`Уровень ${ssrInterpolate(__props.reward.level)}!</span>`);
					} else _push(`<!---->`);
					_push(`<!--[-->`);
					ssrRenderList(__props.reward.badges, (title) => {
						_push(`<span class="medal" data-v-f63d18e4>`);
						_push(ssrRenderComponent(unref(Trophy), { size: 15 }, null, _parent));
						_push(`${ssrInterpolate(title)}</span>`);
					});
					_push(`<!--]--><!--]-->`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
		};
	}
});
// app/components/GameReward.vue
var _sfc_setup$1 = GameReward_vue_vue_type_script_setup_true_lang_default.setup;
GameReward_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/GameReward.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var GameReward_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(GameReward_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-f63d18e4"]]), { __name: "GameReward" });
// app/pages/(auth)/account.vue?vue&type=script&setup=true&lang.ts
var account_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "account",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, api, setAccount, restore, progress, progressFailed, syncProgress } = useSession();
		const { record, reward, clearReward } = useGameReward();
		const avatarError = ref(false);
		const downloaded = computed(() => progress.value?.achievements.some((a) => a.id === "avatar" && a.unlocked));
		function saveAvatar() {
			if (!account.value) return;
			avatarError.value = false;
			try {
				downloadAvatar(account.value.publicId);
			} catch {
				avatarError.value = true;
				return;
			}
			if (downloaded.value) clearReward();
			else if (reward.value?.state !== "saving") record({
				type: "avatar",
				action: "download"
			});
		}
		const editing = ref(false);
		const pending = ref(false);
		const error = ref("");
		const nickname = ref("");
		const field = ref();
		const available = computed(() => Date.parse(account.value?.nicknameChangeAvailableAt || ""));
		const now = ref(Date.now());
		const locked = computed(() => available.value > now.value);
		const nextDate = computed(() => new Date(available.value).toLocaleString("ru-RU", {
			day: "numeric",
			month: "long",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit"
		}));
		watch(available, (until, _, onCleanup) => {
			now.value = Date.now();
			if (until > now.value) {
				editing.value = false;
				const tick = () => {
					now.value = Date.now();
					if (until > now.value) timer = (void 0).setTimeout(tick, Math.min(864e5, until - now.value));
				};
				let timer;
				tick();
				onCleanup(() => (void 0).clearTimeout(timer));
			}
		}, { immediate: true });
		async function edit() {
			nickname.value = account.value?.nickname || "";
			editing.value = true;
			error.value = "";
			await nextTick();
			(void 0).getElementById("nickname")?.focus();
		}
		async function save() {
			if (locked.value || pending.value || !field.value?.validate()) return;
			const id = account.value?.id;
			error.value = "";
			pending.value = true;
			try {
				const { user } = await api("/auth/nickname", { nickname: nickname.value.trim() }, "PATCH");
				if (account.value?.id === id && user.id === id) {
					setAccount(user);
					editing.value = false;
				}
			} catch (e) {
				if (e instanceof ApiError && e.code === "NICKNAME_COOLDOWN") await restore();
				if (!field.value?.showConflict(e)) error.value = errorText(e);
			} finally {
				pending.value = false;
			}
		}
		watch(() => account.value?.id, () => {
			editing.value = false;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[--><div class="profile-top" data-v-48d121f0>`);
			_push(ssrRenderComponent(Panel_default, {
				title: unref(authPages).account,
				logout: ""
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)) {
							_push(`<!--[--><div class="identity" data-v-48d121f0${_scopeId}><button type="button" class="avatar-download" aria-label="Скачать аватар в PNG" title="Скачать аватар в PNG" data-v-48d121f0${_scopeId}>`);
							_push(ssrRenderComponent(PlayerAvatar_default, {
								id: unref(account).publicId,
								class: "size-[4.5rem]"
							}, null, _parent, _scopeId));
							_push(`<span data-v-48d121f0${_scopeId}>`);
							_push(ssrRenderComponent(unref(Download), {
								size: 14,
								"aria-hidden": "true"
							}, null, _parent, _scopeId));
							_push(`Скачать</span></button><div class="min-w-0" data-v-48d121f0${_scopeId}><strong class="break-anywhere" data-v-48d121f0${_scopeId}>${ssrInterpolate(unref(account).nickname || unref(account).email)}</strong>`);
							if (unref(account).nickname) _push(`<div class="break-anywhere text-sm text-muted" data-v-48d121f0${_scopeId}>${ssrInterpolate(unref(account).email)}</div>`);
							else _push(`<!---->`);
							_push(`<div class="mt-1 flex items-center gap-1.5 text-sm text-muted" data-v-48d121f0${_scopeId}>`);
							_push(ssrRenderComponent(unref(BadgeCheck), {
								class: "text-accent",
								size: 17
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(account).role === "admin" ? "Администратор" : "Пользователь")}</div>`);
							if (unref(locked)) _push(`<p role="status" class="mt-2 text-sm text-muted" data-v-48d121f0${_scopeId}> Никнейм можно изменить с <time${ssrRenderAttr("datetime", unref(account).nicknameChangeAvailableAt || void 0)} data-v-48d121f0${_scopeId}>${ssrInterpolate(unref(nextDate))}</time></p>`);
							else if (!unref(editing)) {
								_push(`<button class="auth-link mt-2 inline-flex items-center gap-1.5" data-v-48d121f0${_scopeId}>`);
								_push(ssrRenderComponent(unref(Pencil), {
									size: 15,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								_push(`${ssrInterpolate(unref(account).nickname ? "Изменить никнейм" : "Добавить никнейм")}</button>`);
							} else _push(`<!---->`);
							_push(`</div></div>`);
							if (unref(avatarError)) _push(`<p role="alert" class="auth-error mb-5" data-v-48d121f0${_scopeId}>Не удалось создать PNG. Попробуй ещё раз.</p>`);
							else if (unref(reward)) _push(ssrRenderComponent(GameReward_default, {
								class: "mb-5",
								reward: unref(reward)
							}, null, _parent, _scopeId));
							else _push(`<!---->`);
							if (unref(editing)) {
								_push(`<form class="mb-7 grid gap-4" data-v-48d121f0${_scopeId}>`);
								_push(ssrRenderComponent(Nickname_default, {
									modelValue: unref(nickname),
									"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
									ref_key: "field",
									ref: field,
									editing: ""
								}, null, _parent, _scopeId));
								if (unref(error)) _push(`<p class="auth-error" role="alert" data-v-48d121f0${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
								else _push(`<!---->`);
								_push(`<div class="grid grid-cols-2 gap-3" data-v-48d121f0${_scopeId}><button class="btn primary" type="submit"${includeBooleanAttr(unref(pending) || unref(nickname).trim() === (unref(account).nickname || "")) ? " disabled" : ""} data-v-48d121f0${_scopeId}>Сохранить</button><button class="btn secondary" type="button"${includeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-48d121f0${_scopeId}>Отмена</button></div></form>`);
							} else _push(`<!---->`);
							_push(`<div class="grid gap-3" data-v-48d121f0${_scopeId}>`);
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
							}, _parent, _scopeId));
							else _push(`<!---->`);
							if (unref(account).publicId) _push(ssrRenderNuxtLink(NuxtLink, {
								class: "btn secondary",
								to: unref(playerPath)(unref(account).publicId)
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(UserRound), { size: 18 }, null, _parent, _scopeId));
										_push(`Публичный профиль `);
									} else return [createVNode(unref(UserRound), { size: 18 }), createTextVNode("Публичный профиль ")];
								}),
								_: 1
							}, _parent, _scopeId));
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
							}, _parent, _scopeId));
							_push(`</div><!--]-->`);
						} else _push(`<!---->`);
					} else return [unref(account) ? (openBlock(), createBlock(Fragment, { key: 0 }, [
						createVNode("div", { class: "identity" }, [createVNode("button", {
							type: "button",
							class: "avatar-download",
							"aria-label": "Скачать аватар в PNG",
							title: "Скачать аватар в PNG",
							onClick: saveAvatar
						}, [createVNode(PlayerAvatar_default, {
							id: unref(account).publicId,
							class: "size-[4.5rem]"
						}, null, 8, ["id"]), createVNode("span", null, [createVNode(unref(Download), {
							size: 14,
							"aria-hidden": "true"
						}), createTextVNode("Скачать")])]), createVNode("div", { class: "min-w-0" }, [
							createVNode("strong", { class: "break-anywhere" }, toDisplayString(unref(account).nickname || unref(account).email), 1),
							unref(account).nickname ? (openBlock(), createBlock("div", {
								key: 0,
								class: "break-anywhere text-sm text-muted"
							}, toDisplayString(unref(account).email), 1)) : createCommentVNode("", true),
							createVNode("div", { class: "mt-1 flex items-center gap-1.5 text-sm text-muted" }, [createVNode(unref(BadgeCheck), {
								class: "text-accent",
								size: 17
							}), createTextVNode(" " + toDisplayString(unref(account).role === "admin" ? "Администратор" : "Пользователь"), 1)]),
							unref(locked) ? (openBlock(), createBlock("p", {
								key: 1,
								role: "status",
								class: "mt-2 text-sm text-muted"
							}, [createTextVNode(" Никнейм можно изменить с "), createVNode("time", { datetime: unref(account).nicknameChangeAvailableAt || void 0 }, toDisplayString(unref(nextDate)), 9, ["datetime"])])) : !unref(editing) ? (openBlock(), createBlock("button", {
								key: 2,
								class: "auth-link mt-2 inline-flex items-center gap-1.5",
								onClick: edit
							}, [createVNode(unref(Pencil), {
								size: 15,
								"aria-hidden": "true"
							}), createTextVNode(toDisplayString(unref(account).nickname ? "Изменить никнейм" : "Добавить никнейм"), 1)])) : createCommentVNode("", true)
						])]),
						unref(avatarError) ? (openBlock(), createBlock("p", {
							key: 0,
							role: "alert",
							class: "auth-error mb-5"
						}, "Не удалось создать PNG. Попробуй ещё раз.")) : unref(reward) ? (openBlock(), createBlock(GameReward_default, {
							key: 1,
							class: "mb-5",
							reward: unref(reward)
						}, null, 8, ["reward"])) : createCommentVNode("", true),
						unref(editing) ? (openBlock(), createBlock("form", {
							key: 2,
							class: "mb-7 grid gap-4",
							onSubmit: withModifiers(save, ["prevent"]),
							onKeydown: withKeys(($event) => editing.value = false, ["esc"])
						}, [
							createVNode(Nickname_default, {
								modelValue: unref(nickname),
								"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
								ref_key: "field",
								ref: field,
								editing: ""
							}, null, 8, ["modelValue", "onUpdate:modelValue"]),
							unref(error) ? (openBlock(), createBlock("p", {
								key: 0,
								class: "auth-error",
								role: "alert"
							}, toDisplayString(unref(error)), 1)) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("button", {
								class: "btn primary",
								type: "submit",
								disabled: unref(pending) || unref(nickname).trim() === (unref(account).nickname || "")
							}, "Сохранить", 8, ["disabled"]), createVNode("button", {
								class: "btn secondary",
								type: "button",
								disabled: unref(pending),
								onClick: ($event) => editing.value = false
							}, "Отмена", 8, ["disabled", "onClick"])])
						], 40, ["onKeydown"])) : createCommentVNode("", true),
						createVNode("div", { class: "grid gap-3" }, [
							unref(account).role === "admin" ? (openBlock(), createBlock(NuxtLink, {
								key: 0,
								class: "btn primary",
								to: "/admin"
							}, {
								default: withCtx(() => [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")]),
								_: 1
							})) : createCommentVNode("", true),
							unref(account).publicId ? (openBlock(), createBlock(NuxtLink, {
								key: 1,
								class: "btn secondary",
								to: unref(playerPath)(unref(account).publicId)
							}, {
								default: withCtx(() => [createVNode(unref(UserRound), { size: 18 }), createTextVNode("Публичный профиль ")]),
								_: 1
							}, 8, ["to"])) : createCommentVNode("", true),
							createVNode(NuxtLink, {
								class: "btn secondary",
								to: "/change-password"
							}, {
								default: withCtx(() => [createVNode(unref(KeyRound), { size: 18 }), createTextVNode("Сменить пароль")]),
								_: 1
							})
						])
					], 64)) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
			if (unref(account)) {
				_push(`<div class="min-w-0" data-v-48d121f0>`);
				if (unref(progress)) _push(ssrRenderComponent(AccountLevel_default, { progress: unref(progress) }, null, _parent));
				else _push(`<!---->`);
				if (unref(progressFailed)) _push(`<p class="auth-desc" role="status" data-v-48d121f0> Не удалось обновить прогресс. <button class="auth-link" data-v-48d121f0>Повторить</button></p>`);
				else if (!unref(progress)) _push(`<p class="auth-desc" role="status" data-v-48d121f0>Загружаем прогресс…</p>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (unref(progress)) _push(ssrRenderComponent(Achievements_default, { progress: unref(progress) }, null, _parent));
			else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
});
// app/pages/(auth)/account.vue
var _sfc_setup = account_vue_vue_type_script_setup_true_lang_default.setup;
account_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/(auth)/account.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var account_default = /*#__PURE__*/ _plugin_vue_export_helper_default(account_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-48d121f0"]]);

export { account_default as default };
//# sourceMappingURL=account-B9InGCXV.mjs.map

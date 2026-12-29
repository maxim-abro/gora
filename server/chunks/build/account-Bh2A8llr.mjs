import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { f as useRuntimeConfig, e as useLegal, d as useSession, A as ApiError, j as errorText } from '../virtual/entry.mjs';
import { N as Nickname_default, P as Panel_default } from './Nickname-l5WuNtbE.mjs';
import { S as ShopScene_default } from './ShopScene-B4gylH0J.mjs';
import { S as StyledAvatar_default, n as nickAttrs, d as downloadAvatar, P as PlayerAvatar_default } from './StyledAvatar-B1e_2h1h.mjs';
import { A as AccountLevel_default, a as Achievements_default } from './Achievements-CySUaW0h.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { C as CrystalIcon_default } from './CrystalIcon-o8cW9N1o.mjs';
import { Download, BadgeCheck, Pencil, ShieldCheck, UserRound, KeyRound, Shuffle, X, Check, ArrowRight } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { a as playerPath } from './players-CfRbK2_I.mjs';
import { d as authPages } from '../_/site.mjs';
import { q as defineComponent, W as watch, g as ssrRenderComponent, z as withCtx, u as unref, a2 as ssrRenderClass, w as ssrRenderAttrs, v as mergeProps, x as ssrInterpolate, Y as ssrRenderAttr, O as isRef, _ as includeBooleanAttr, j as createVNode, X as createTextVNode, A as openBlock, B as createBlock, U as Fragment, C as createCommentVNode, Z as toDisplayString, a3 as withKeys, a4 as withModifiers, D as computed, K as ref, S as nextTick, a0 as ssrLooseEqual, V as useSSRContext } from '../_/vue.mjs';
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

// app/components/CrystalWallet.vue?vue&type=script&setup=true&lang.ts
var CrystalWallet_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CrystalWallet",
	__ssrInlineRender: true,
	props: { wallet: {} },
	setup(__props) {
		const { syncProgress } = useSession();
		const dialog = ref();
		const selected = ref("");
		const busy = ref(false);
		const message = ref("");
		const error = ref("");
		const missing = computed(() => Math.max(0, __props.wallet.avatarPrice - __props.wallet.balance));
		const amount = (n) => n.toLocaleString("ru-RU");
		const crystalWord = new Intl.PluralRules("ru");
		function crystals(n) {
			const form = crystalWord.select(n);
			return amount(n) + (form === "one" ? " кристалл" : form === "few" ? " кристалла" : " кристаллов");
		}
		watch(() => __props.wallet.avatarSeed, () => {
			if (!busy.value && dialog.value?.open) {
				selected.value = "";
				error.value = "Аватар уже изменён в другой вкладке. Выбери новый вариант.";
			}
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "wallet",
				"aria-labelledby": "wallet-title"
			}, _attrs))} data-v-1706629b><div class="wallet-row" data-v-1706629b><div class="flex items-center gap-3" data-v-1706629b>`);
			_push(ssrRenderComponent(CrystalIcon_default, { class: "gem" }, null, _parent));
			_push(`<div data-v-1706629b><h2 id="wallet-title" data-v-1706629b>Кристаллы</h2><strong class="balance" data-v-1706629b>${ssrInterpolate(amount(__props.wallet.balance))}</strong></div></div><button type="button" class="change" aria-haspopup="dialog" data-v-1706629b>`);
			_push(ssrRenderComponent(unref(Shuffle), {
				size: 17,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`Сменить аватар <span data-v-1706629b>`);
			_push(ssrRenderComponent(CrystalIcon_default, { class: "size-[1.15rem]" }, null, _parent));
			_push(`${ssrInterpolate(__props.wallet.avatarPrice)}<span class="sr-only" data-v-1706629b> кристаллов</span></span></button></div><p data-v-1706629b>Каждые ${ssrInterpolate(__props.wallet.xpPerCrystal)} XP за игры, тесты и одобренные вопросы дают 1 кристалл. Бонусы за достижения не учитываются.</p>`);
			if (unref(message)) _push(`<p class="success" role="status" data-v-1706629b>${ssrInterpolate(unref(message))}</p>`);
			else _push(`<!---->`);
			_push(`<dialog aria-labelledby="avatar-title" aria-describedby="avatar-hint" class="picker m-auto overscroll-contain border border-white/15 bg-panel text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm" data-v-1706629b><header class="flex items-center justify-between gap-2" data-v-1706629b><h2 id="avatar-title" data-v-1706629b>Новый аватар</h2><button type="button" class="icon-btn -mr-2"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} aria-label="Закрыть" data-v-1706629b>`);
			_push(ssrRenderComponent(unref(X), { size: 20 }, null, _parent));
			_push(`</button></header><p id="avatar-hint" data-v-1706629b>Выбери один из трёх портретов. Новый набор появится после смены аватара.</p><fieldset${includeBooleanAttr(unref(busy)) ? " disabled" : ""} class="portraits" data-v-1706629b><legend class="sr-only" data-v-1706629b>Выбери аватар</legend><!--[-->`);
			ssrRenderList(__props.wallet.avatarOptions, (seed, i) => {
				_push(`<label class="${ssrRenderClass({ active: unref(selected) === seed })}" data-v-1706629b><input${includeBooleanAttr(ssrLooseEqual(unref(selected), seed)) ? " checked" : ""} type="radio" name="avatar"${ssrRenderAttr("value", seed)} class="sr-only"${ssrRenderAttr("aria-label", "Вариант " + (i + 1))} data-v-1706629b>`);
				_push(ssrRenderComponent(PlayerAvatar_default, {
					id: seed,
					class: "w-full"
				}, null, _parent));
				if (unref(selected) === seed) {
					_push(`<span class="check" data-v-1706629b>`);
					_push(ssrRenderComponent(unref(Check), {
						size: 15,
						"stroke-width": 3.5
					}, null, _parent));
					_push(`</span>`);
				} else _push(`<!---->`);
				_push(`</label>`);
			});
			_push(`<!--]--></fieldset><div class="cost" data-v-1706629b><span data-v-1706629b>Баланс</span><strong class="flex items-center gap-2" data-v-1706629b>`);
			_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
			_push(`${ssrInterpolate(amount(__props.wallet.balance))} `);
			if (!unref(missing)) {
				_push(`<!--[-->`);
				_push(ssrRenderComponent(unref(ArrowRight), { size: 16 }, null, _parent));
				_push(`<span data-v-1706629b>${ssrInterpolate(amount(__props.wallet.balance - __props.wallet.avatarPrice))}</span><!--]-->`);
			} else _push(`<!---->`);
			_push(`</strong></div>`);
			if (unref(error)) _push(`<p class="error" role="alert" data-v-1706629b>${ssrInterpolate(unref(error))}</p>`);
			else if (unref(missing)) {
				_push(`<p role="status" data-v-1706629b>Нужно ещё ${ssrInterpolate(crystals(unref(missing)))}. Заработай их в `);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "text-accent underline",
					to: "/games"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`мини-играх`);
						else return [createTextVNode("мини-играх")];
					}),
					_: 1
				}, _parent));
				_push(` или `);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "text-accent underline",
					to: "/tests"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`тестах`);
						else return [createTextVNode("тестах")];
					}),
					_: 1
				}, _parent));
				_push(`.</p>`);
			} else _push(`<p data-v-1706629b>Вернуть прежний аватар после замены нельзя. XP и уровень сохранятся.</p>`);
			_push(`<div class="actions" data-v-1706629b><button type="button" class="btn secondary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-1706629b>Отмена</button><button type="button" class="btn primary"${includeBooleanAttr(unref(busy) || !!unref(missing) || !unref(selected)) ? " disabled" : ""} data-v-1706629b>`);
			if (unref(busy)) _push(`<!--[-->Сохраняем…<!--]-->`);
			else {
				_push(`<!--[-->Сменить за ${ssrInterpolate(__props.wallet.avatarPrice)} `);
				_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
				_push(`<span class="sr-only" data-v-1706629b>кристаллов</span><!--]-->`);
			}
			_push(`</button></div></dialog></section>`);
		};
	}
});
// app/components/CrystalWallet.vue
var _sfc_setup$1 = CrystalWallet_vue_vue_type_script_setup_true_lang_default.setup;
CrystalWallet_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/CrystalWallet.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var CrystalWallet_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CrystalWallet_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1706629b"]]), { __name: "CrystalWallet" });
// app/pages/(auth)/account.vue?vue&type=script&setup=true&lang.ts
var account_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "account",
	__ssrInlineRender: true,
	setup(__props) {
		const { adminOrigin } = useRuntimeConfig().public;
		const { state: legal } = useLegal();
		const { account, api, setAccount, restore, progress, progressFailed, syncProgress } = useSession();
		const avatarSeed = computed(() => progress.value?.wallet?.avatarSeed ?? account.value?.avatarSeed ?? account.value?.publicId);
		const avatarError = ref(false);
		function saveAvatar() {
			if (!avatarSeed.value) return;
			avatarError.value = false;
			try {
				downloadAvatar(avatarSeed.value);
			} catch {
				avatarError.value = true;
			}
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
			_push(`<!--[--><div class="profile-top" data-v-e422387e>`);
			_push(ssrRenderComponent(Panel_default, {
				title: unref(authPages).account,
				logout: ""
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)) {
							_push(`<!--[--><div class="${ssrRenderClass([{ decorated: unref(progress)?.wallet?.outfit?.background }, "identity"])}" data-v-e422387e${_scopeId}>`);
							if (unref(progress)?.wallet?.outfit?.background) _push(ssrRenderComponent(ShopScene_default, {
								class: "identity-background",
								art: unref(progress).wallet.outfit.background
							}, null, _parent, _scopeId));
							else _push(`<!---->`);
							_push(`<button type="button" class="avatar-download" aria-label="Скачать аватар в PNG" title="Скачать аватар в PNG" data-v-e422387e${_scopeId}>`);
							_push(ssrRenderComponent(StyledAvatar_default, {
								frame: unref(progress)?.wallet?.outfit?.frame,
								"level-frame": unref(progress)?.wallet?.outfit?.levelFrame,
								id: unref(avatarSeed) ?? unref(account).publicId,
								class: "size-[4.5rem]"
							}, null, _parent, _scopeId));
							_push(`<span data-v-e422387e${_scopeId}>`);
							_push(ssrRenderComponent(unref(Download), {
								size: 14,
								"aria-hidden": "true"
							}, null, _parent, _scopeId));
							_push(`Скачать</span></button><div class="min-w-0" data-v-e422387e${_scopeId}><strong${ssrRenderAttrs(mergeProps({ class: "break-anywhere" }, unref(nickAttrs)(unref(account).nickname ? unref(progress)?.wallet?.outfit?.nickname : void 0)))} data-v-e422387e${_scopeId}>${ssrInterpolate(unref(account).nickname || unref(account).email)}</strong>`);
							if (unref(account).nickname) _push(`<div class="break-anywhere text-sm text-muted" data-v-e422387e${_scopeId}>${ssrInterpolate(unref(account).email)}</div>`);
							else _push(`<!---->`);
							_push(`<div class="mt-1 flex items-center gap-1.5 text-sm text-muted" data-v-e422387e${_scopeId}>`);
							_push(ssrRenderComponent(unref(BadgeCheck), {
								class: "text-accent",
								size: 17
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(account).role === "admin" ? "Администратор" : "Пользователь")}</div>`);
							if (unref(locked)) _push(`<p role="status" class="mt-2 text-sm text-muted" data-v-e422387e${_scopeId}> Никнейм можно изменить с <time${ssrRenderAttr("datetime", unref(account).nicknameChangeAvailableAt || void 0)} data-v-e422387e${_scopeId}>${ssrInterpolate(unref(nextDate))}</time></p>`);
							else if (!unref(editing)) {
								_push(`<button class="auth-link mt-2 inline-flex items-center gap-1.5" data-v-e422387e${_scopeId}>`);
								_push(ssrRenderComponent(unref(Pencil), {
									size: 15,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								_push(`${ssrInterpolate(unref(account).nickname ? "Изменить никнейм" : "Добавить никнейм")}</button>`);
							} else _push(`<!---->`);
							_push(`</div></div>`);
							if (unref(avatarError)) _push(`<p role="alert" class="auth-error mb-5" data-v-e422387e${_scopeId}> Не удалось создать PNG. Попробуй ещё раз. </p>`);
							else _push(`<!---->`);
							if (unref(editing)) {
								_push(`<form class="mb-7 grid gap-4" data-v-e422387e${_scopeId}>`);
								_push(ssrRenderComponent(Nickname_default, {
									modelValue: unref(nickname),
									"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
									ref_key: "field",
									ref: field,
									editing: ""
								}, null, _parent, _scopeId));
								if (unref(error)) _push(`<p class="auth-error" role="alert" data-v-e422387e${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
								else _push(`<!---->`);
								_push(`<div class="grid grid-cols-2 gap-3" data-v-e422387e${_scopeId}><button class="btn primary" type="submit"${includeBooleanAttr(unref(pending) || unref(nickname).trim() === (unref(account).nickname || "")) ? " disabled" : ""} data-v-e422387e${_scopeId}> Сохранить </button><button class="btn secondary" type="button"${includeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-e422387e${_scopeId}> Отмена </button></div></form>`);
							} else _push(`<!---->`);
							_push(`<div class="grid gap-3" data-v-e422387e${_scopeId}>`);
							if (unref(account).role === "admin") {
								_push(`<a class="btn primary"${ssrRenderAttr("href", unref(adminOrigin))} data-v-e422387e${_scopeId}>`);
								_push(ssrRenderComponent(unref(ShieldCheck), { size: 20 }, null, _parent, _scopeId));
								_push(`Панель администратора </a>`);
							} else _push(`<!---->`);
							_push(ssrRenderNuxtLink(NuxtLink, {
								class: "btn secondary",
								to: "/privacy-settings"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(ShieldCheck), { size: 18 }, null, _parent, _scopeId));
										_push(`Приватность и данные`);
									} else return [createVNode(unref(ShieldCheck), { size: 18 }), createTextVNode("Приватность и данные")];
								}),
								_: 1
							}, _parent, _scopeId));
							if (unref(account).publicId && unref(legal)?.visibility.profile) _push(ssrRenderNuxtLink(NuxtLink, {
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
						createVNode("div", { class: ["identity", { decorated: unref(progress)?.wallet?.outfit?.background }] }, [
							unref(progress)?.wallet?.outfit?.background ? (openBlock(), createBlock(ShopScene_default, {
								key: 0,
								class: "identity-background",
								art: unref(progress).wallet.outfit.background
							}, null, 8, ["art"])) : createCommentVNode("", true),
							createVNode("button", {
								type: "button",
								class: "avatar-download",
								"aria-label": "Скачать аватар в PNG",
								title: "Скачать аватар в PNG",
								onClick: saveAvatar
							}, [createVNode(StyledAvatar_default, {
								frame: unref(progress)?.wallet?.outfit?.frame,
								"level-frame": unref(progress)?.wallet?.outfit?.levelFrame,
								id: unref(avatarSeed) ?? unref(account).publicId,
								class: "size-[4.5rem]"
							}, null, 8, [
								"frame",
								"level-frame",
								"id"
							]), createVNode("span", null, [createVNode(unref(Download), {
								size: 14,
								"aria-hidden": "true"
							}), createTextVNode("Скачать")])]),
							createVNode("div", { class: "min-w-0" }, [
								createVNode("strong", mergeProps({ class: "break-anywhere" }, unref(nickAttrs)(unref(account).nickname ? unref(progress)?.wallet?.outfit?.nickname : void 0)), toDisplayString(unref(account).nickname || unref(account).email), 17),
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
							])
						], 2),
						unref(avatarError) ? (openBlock(), createBlock("p", {
							key: 0,
							role: "alert",
							class: "auth-error mb-5"
						}, " Не удалось создать PNG. Попробуй ещё раз. ")) : createCommentVNode("", true),
						unref(editing) ? (openBlock(), createBlock("form", {
							key: 1,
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
							}, " Сохранить ", 8, ["disabled"]), createVNode("button", {
								class: "btn secondary",
								type: "button",
								disabled: unref(pending),
								onClick: ($event) => editing.value = false
							}, " Отмена ", 8, ["disabled", "onClick"])])
						], 40, ["onKeydown"])) : createCommentVNode("", true),
						createVNode("div", { class: "grid gap-3" }, [
							unref(account).role === "admin" ? (openBlock(), createBlock("a", {
								key: 0,
								class: "btn primary",
								href: unref(adminOrigin)
							}, [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")], 8, ["href"])) : createCommentVNode("", true),
							createVNode(NuxtLink, {
								class: "btn secondary",
								to: "/privacy-settings"
							}, {
								default: withCtx(() => [createVNode(unref(ShieldCheck), { size: 18 }), createTextVNode("Приватность и данные")]),
								_: 1
							}),
							unref(account).publicId && unref(legal)?.visibility.profile ? (openBlock(), createBlock(NuxtLink, {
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
				_push(`<div class="min-w-0" data-v-e422387e>`);
				if (unref(progress)) _push(ssrRenderComponent(AccountLevel_default, {
					progress: unref(progress),
					"free-packs": unref(progress).wallet?.freePacks
				}, null, _parent));
				else _push(`<!---->`);
				_push(`<div class="grid grid-cols-2 gap-3 mt-4" data-v-e422387e>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/shop",
					class: "btn secondary px-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Магазин`);
						else return [createTextVNode("Магазин")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/inventory",
					class: "btn secondary px-2"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Инвентарь`);
						else return [createTextVNode("Инвентарь")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
				if (unref(progress)?.wallet) _push(ssrRenderComponent(CrystalWallet_default, {
					key: unref(account).id,
					wallet: unref(progress).wallet
				}, null, _parent));
				else _push(`<!---->`);
				if (unref(progressFailed)) _push(`<p class="auth-desc" role="status" data-v-e422387e> Не удалось обновить прогресс. <button class="auth-link" data-v-e422387e>Повторить</button></p>`);
				else if (!unref(progress)) _push(`<p class="auth-desc" role="status" data-v-e422387e>Загружаем прогресс…</p>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (unref(progress)) _push(ssrRenderComponent(Achievements_default, {
				progress: unref(progress),
				seed: unref(avatarSeed)
			}, null, _parent));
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
var account_default = /*#__PURE__*/ _plugin_vue_export_helper_default(account_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-e422387e"]]);

export { account_default as default };
//# sourceMappingURL=account-Bh2A8llr.mjs.map

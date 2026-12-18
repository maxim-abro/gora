import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BUxnpfRx.mjs';
import { N as Nickname_default, P as Panel_default } from './Nickname-Bkg-AHbd.mjs';
import { s as ssrRenderList } from './render-list-BZ8wC4DY.mjs';
import { BadgeCheck, Pencil, ShieldCheck, KeyRound, Zap, ChevronDown, Gamepad2, Sparkles, Layers, Gauge, FlaskConical, Target, ScanEye, Palette, GraduationCap, Swords, Clapperboard, PenLine, Flag, MessagesSquare, Footprints, Trophy, Check, LockKeyhole, ArrowUpRight } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { c as authPages, a as projects, b as projectPath } from '../_/site.mjs';
import { u as useSession, A as ApiError, e as errorText } from '../virtual/entry.mjs';
import { q as defineComponent, Q as watch, g as ssrRenderComponent, y as withCtx, u as unref, x as ssrInterpolate, T as ssrRenderAttr, H as isRef, R as includeBooleanAttr, j as createVNode, W as createTextVNode, Y as openBlock, Z as createBlock, O as Fragment, X as toDisplayString, L as createCommentVNode, _ as withKeys, $ as withModifiers, D as ref, E as computed, N as nextTick, v as ssrRenderAttrs, w as mergeProps, V as ssrRenderStyle, h as renderVNode, k as resolveDynamicComponent, P as useSSRContext } from '../_/vue.mjs';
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

// app/components/AccountLevel.vue?vue&type=script&setup=true&lang.ts
var AccountLevel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AccountLevel",
	__ssrInlineRender: true,
	props: { progress: {} },
	setup(__props) {
		const percent = computed(() => (__props.progress.xp - __props.progress.floor) / (__props.progress.next - __props.progress.floor) * 100);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "level-panel",
				"aria-labelledby": "level-title"
			}, _attrs))} data-v-c146d9ee><div class="flex items-center gap-4 sm:gap-5" data-v-c146d9ee><svg class="crest" viewBox="0 0 80 86" fill="none" aria-hidden="true" data-v-c146d9ee><path d="M40 2 77 22V64L40 84 3 64V22Z" fill="#152c27" stroke="#80ed45" stroke-width="2" data-v-c146d9ee></path><path d="M40 9 71 26V60L40 77 9 60V26Z" fill="#0b191a" stroke="#80ed4540" data-v-c146d9ee></path><g fill="#80ed45" data-v-c146d9ee><path d="M37 30h6v5h5v7h5v7h5v7h5v5H17v-5h5v-7h5v-7h5v-7h5z" data-v-c146d9ee></path><path d="M38 17h14v7H41v7h-3z" data-v-c146d9ee></path></g><path d="M27 56v-5h5v-6h5v4h5v-7h4v8h5v6z" fill="#152c27" data-v-c146d9ee></path><path d="M19 31h3v3h-3zm39 5h3v3h-3zM39 66h3v3h-3z" fill="white" data-v-c146d9ee></path></svg><div data-v-c146d9ee><h2 id="level-title" data-v-c146d9ee>Уровень ${ssrInterpolate(__props.progress.level)}</h2><p class="mt-1 inline-flex items-center gap-1.5 font-bold text-accent" data-v-c146d9ee>`);
			_push(ssrRenderComponent(unref(Zap), {
				size: 17,
				fill: "currentColor"
			}, null, _parent));
			_push(`${ssrInterpolate(__props.progress.xp.toLocaleString("ru-RU"))} XP </p></div></div><div class="mt-6 flex flex-wrap justify-between gap-1 text-sm" data-v-c146d9ee><span data-v-c146d9ee>До уровня ${ssrInterpolate(__props.progress.level + 1)}</span><strong data-v-c146d9ee>${ssrInterpolate(__props.progress.next - __props.progress.xp)} XP</strong></div><div class="meter" role="progressbar" aria-label="Опыт до следующего уровня"${ssrRenderAttr("aria-valuemin", __props.progress.floor)}${ssrRenderAttr("aria-valuemax", __props.progress.next)}${ssrRenderAttr("aria-valuenow", __props.progress.xp)} data-v-c146d9ee><div style="${ssrRenderStyle({ width: unref(percent) + "%" })}" data-v-c146d9ee></div></div><details data-v-c146d9ee><summary data-v-c146d9ee>Как получать XP `);
			_push(ssrRenderComponent(unref(ChevronDown), { size: 18 }, null, _parent));
			_push(`</summary><ul data-v-c146d9ee><!--[-->`);
			ssrRenderList(__props.progress.sources, (source) => {
				_push(`<li data-v-c146d9ee><span data-v-c146d9ee>${ssrInterpolate(source.label)} `);
				if (source.count) _push(`<small data-v-c146d9ee>× ${ssrInterpolate(source.count)}</small>`);
				else _push(`<!---->`);
				_push(`</span><b data-v-c146d9ee>+${ssrInterpolate(source.xp)} XP</b></li>`);
			});
			_push(`<!--]--><li data-v-c146d9ee><span data-v-c146d9ee>Бонусы за открытые достижения</span><b data-v-c146d9ee>${ssrInterpolate(__props.progress.bonus)} XP</b></li></ul><p data-v-c146d9ee>Каждый тест и каждый герой дают XP раз в день. В «Колбе RGB» учитываются первые ${ssrInterpolate(__props.progress.colorLimit)} разных оттенков за день. Счётчик обновляется в 00:00 UTC.</p><p data-v-c146d9ee>В «Сложных выборах» засчитывается первый ответ на каждый вопрос. За каждое достижение бонус начисляется один раз.</p></details></section>`);
		};
	}
});
// app/components/AccountLevel.vue
var _sfc_setup$2 = AccountLevel_vue_vue_type_script_setup_true_lang_default.setup;
AccountLevel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AccountLevel.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var AccountLevel_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(AccountLevel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-c146d9ee"]]), { __name: "AccountLevel" });
// app/components/Achievements.vue?vue&type=script&setup=true&lang.ts
var Achievements_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Achievements",
	__ssrInlineRender: true,
	props: { progress: {} },
	setup(__props) {
		const icons = {
			first: Footprints,
			choice: MessagesSquare,
			decisive: Flag,
			author: PenLine,
			cinema: Clapperboard,
			raid: Swords,
			tests: GraduationCap,
			heroes: Palette,
			portrait: ScanEye,
			color: Target,
			mix: FlaskConical,
			reaction: Zap,
			racer: Gauge,
			memory: Layers,
			sharp: Sparkles,
			explorer: Gamepad2
		};
		const filters = [
			"Все",
			"Открытые",
			"Закрытые"
		];
		const filter = ref(0);
		const unlocked = computed(() => __props.progress.achievements.filter((a) => a.unlocked).length);
		const visible = computed(() => __props.progress.achievements.filter((a) => !filter.value || a.unlocked === (filter.value === 1)).sort((a, b) => Number(b.unlocked) - Number(a.unlocked)));
		function target(item) {
			const project = projects.find((p) => p.id === item.project);
			return project ? {
				path: projectPath(project),
				query: item.id === "author" ? { suggest: "1" } : {},
				state: { openedFromList: true }
			} : item.project === "tests" ? "/tests" : "/games";
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ "aria-labelledby": "badges-title" }, _attrs))} data-v-5a6f2a8c><div class="toolbar" data-v-5a6f2a8c><h2 id="badges-title" data-v-5a6f2a8c> Достижения <span data-v-5a6f2a8c>${ssrInterpolate(unref(unlocked))} / ${ssrInterpolate(__props.progress.achievements.length)}</span></h2><div class="tabs" role="group" aria-label="Фильтр достижений" data-v-5a6f2a8c><!--[-->`);
			ssrRenderList(filters, (name, i) => {
				_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === i)} data-v-5a6f2a8c>${ssrInterpolate(name)}</button>`);
			});
			_push(`<!--]--></div></div><ul class="shelf" data-v-5a6f2a8c><!--[-->`);
			ssrRenderList(unref(visible), (item) => {
				_push(`<li data-v-5a6f2a8c>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: target(item),
					class: [{ unlocked: item.unlocked }, "badge"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="medallion" data-v-5a6f2a8c${_scopeId}>`);
							renderVNode(_push, createVNode(resolveDynamicComponent(icons[item.id] ?? unref(Trophy)), { size: 24 }, null), _parent, _scopeId);
							_push(`<div class="state" data-v-5a6f2a8c${_scopeId}>`);
							if (item.unlocked) _push(ssrRenderComponent(unref(Check), {
								size: 13,
								"stroke-width": 3.5
							}, null, _parent, _scopeId));
							else _push(ssrRenderComponent(unref(LockKeyhole), { size: 11 }, null, _parent, _scopeId));
							_push(`</div></div><div class="min-w-0" data-v-5a6f2a8c${_scopeId}><div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1" data-v-5a6f2a8c${_scopeId}><h3 data-v-5a6f2a8c${_scopeId}>${ssrInterpolate(item.title)}</h3><span class="xp" data-v-5a6f2a8c${_scopeId}>+${ssrInterpolate(item.bonus)} XP</span></div><p data-v-5a6f2a8c${_scopeId}>${ssrInterpolate(item.description)}</p></div><div class="status" data-v-5a6f2a8c${_scopeId}>`);
							if (item.unlocked) _push(`<strong data-v-5a6f2a8c${_scopeId}>Открыто</strong>`);
							else if (item.target > 1) _push(`<!--[--><span class="track" data-v-5a6f2a8c${_scopeId}><i style="${ssrRenderStyle({ width: item.value / item.target * 100 + "%" })}" data-v-5a6f2a8c${_scopeId}></i></span> ${ssrInterpolate(item.value)} / ${ssrInterpolate(item.target)}<!--]-->`);
							else _push(`<!--[-->Не открыто<!--]-->`);
							_push(ssrRenderComponent(unref(ArrowUpRight), {
								size: 17,
								class: "ml-auto"
							}, null, _parent, _scopeId));
							_push(`</div>`);
						} else return [
							createVNode("div", { class: "medallion" }, [(openBlock(), createBlock(resolveDynamicComponent(icons[item.id] ?? unref(Trophy)), { size: 24 })), createVNode("div", { class: "state" }, [item.unlocked ? (openBlock(), createBlock(unref(Check), {
								key: 0,
								size: 13,
								"stroke-width": 3.5
							})) : (openBlock(), createBlock(unref(LockKeyhole), {
								key: 1,
								size: 11
							}))])]),
							createVNode("div", { class: "min-w-0" }, [createVNode("div", { class: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1" }, [createVNode("h3", null, toDisplayString(item.title), 1), createVNode("span", { class: "xp" }, "+" + toDisplayString(item.bonus) + " XP", 1)]), createVNode("p", null, toDisplayString(item.description), 1)]),
							createVNode("div", { class: "status" }, [item.unlocked ? (openBlock(), createBlock("strong", { key: 0 }, "Открыто")) : item.target > 1 ? (openBlock(), createBlock(Fragment, { key: 1 }, [createVNode("span", { class: "track" }, [createVNode("i", { style: { width: item.value / item.target * 100 + "%" } }, null, 4)]), createTextVNode(" " + toDisplayString(item.value) + " / " + toDisplayString(item.target), 1)], 64)) : (openBlock(), createBlock(Fragment, { key: 2 }, [createTextVNode("Не открыто")], 64)), createVNode(unref(ArrowUpRight), {
								size: 17,
								class: "ml-auto"
							})])
						];
					}),
					_: 2
				}, _parent));
				_push(`</li>`);
			});
			_push(`<!--]--></ul>`);
			if (!unref(visible).length) _push(`<p class="empty" role="status" data-v-5a6f2a8c>${ssrInterpolate(unref(unlocked) ? "Все достижения открыты!" : "Пройди тест или сыграй в мини-игру, чтобы открыть первое достижение.")}</p>`);
			else _push(`<!---->`);
			_push(`</section>`);
		};
	}
});
// app/components/Achievements.vue
var _sfc_setup$1 = Achievements_vue_vue_type_script_setup_true_lang_default.setup;
Achievements_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Achievements.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var Achievements_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(Achievements_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-5a6f2a8c"]]), { __name: "Achievements" });
// app/pages/(auth)/account.vue?vue&type=script&setup=true&lang.ts
var account_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "account",
	__ssrInlineRender: true,
	setup(__props) {
		const { account, api, setAccount, restore, progress, progressFailed, syncProgress } = useSession();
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
			_push(`<!--[--><div class="profile-top" data-v-24575669>`);
			_push(ssrRenderComponent(Panel_default, {
				title: unref(authPages).account,
				logout: ""
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (unref(account)) {
							_push(`<!--[--><div class="identity" data-v-24575669${_scopeId}><span class="initial" aria-hidden="true" data-v-24575669${_scopeId}>${ssrInterpolate((unref(account).nickname || unref(account).email)[0].toUpperCase())}</span><div class="min-w-0" data-v-24575669${_scopeId}><strong class="break-anywhere" data-v-24575669${_scopeId}>${ssrInterpolate(unref(account).nickname || unref(account).email)}</strong>`);
							if (unref(account).nickname) _push(`<div class="break-anywhere text-sm text-muted" data-v-24575669${_scopeId}>${ssrInterpolate(unref(account).email)}</div>`);
							else _push(`<!---->`);
							_push(`<div class="mt-1 flex items-center gap-1.5 text-sm text-muted" data-v-24575669${_scopeId}>`);
							_push(ssrRenderComponent(unref(BadgeCheck), {
								class: "text-accent",
								size: 17
							}, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(unref(account).role === "admin" ? "Администратор" : "Пользователь")}</div>`);
							if (unref(locked)) _push(`<p role="status" class="mt-2 text-sm text-muted" data-v-24575669${_scopeId}> Никнейм можно изменить с <time${ssrRenderAttr("datetime", unref(account).nicknameChangeAvailableAt || void 0)} data-v-24575669${_scopeId}>${ssrInterpolate(unref(nextDate))}</time></p>`);
							else if (!unref(editing)) {
								_push(`<button class="auth-link mt-2 inline-flex items-center gap-1.5" data-v-24575669${_scopeId}>`);
								_push(ssrRenderComponent(unref(Pencil), {
									size: 15,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								_push(`${ssrInterpolate(unref(account).nickname ? "Изменить никнейм" : "Добавить никнейм")}</button>`);
							} else _push(`<!---->`);
							_push(`</div></div>`);
							if (unref(editing)) {
								_push(`<form class="mb-7 grid gap-4" data-v-24575669${_scopeId}>`);
								_push(ssrRenderComponent(Nickname_default, {
									modelValue: unref(nickname),
									"onUpdate:modelValue": ($event) => isRef(nickname) ? nickname.value = $event : null,
									ref_key: "field",
									ref: field,
									editing: ""
								}, null, _parent, _scopeId));
								if (unref(error)) _push(`<p class="auth-error" role="alert" data-v-24575669${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
								else _push(`<!---->`);
								_push(`<div class="grid grid-cols-2 gap-3" data-v-24575669${_scopeId}><button class="btn primary" type="submit"${includeBooleanAttr(unref(pending) || unref(nickname).trim() === (unref(account).nickname || "")) ? " disabled" : ""} data-v-24575669${_scopeId}>Сохранить</button><button class="btn secondary" type="button"${includeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-24575669${_scopeId}>Отмена</button></div></form>`);
							} else _push(`<!---->`);
							_push(`<div class="grid gap-3" data-v-24575669${_scopeId}>`);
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
						createVNode("div", { class: "identity" }, [createVNode("span", {
							class: "initial",
							"aria-hidden": "true"
						}, toDisplayString((unref(account).nickname || unref(account).email)[0].toUpperCase()), 1), createVNode("div", { class: "min-w-0" }, [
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
						unref(editing) ? (openBlock(), createBlock("form", {
							key: 0,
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
						createVNode("div", { class: "grid gap-3" }, [unref(account).role === "admin" ? (openBlock(), createBlock(NuxtLink, {
							key: 0,
							class: "btn primary",
							to: "/admin"
						}, {
							default: withCtx(() => [createVNode(unref(ShieldCheck), { size: 20 }), createTextVNode("Панель администратора ")]),
							_: 1
						})) : createCommentVNode("", true), createVNode(NuxtLink, {
							class: "btn secondary",
							to: "/change-password"
						}, {
							default: withCtx(() => [createVNode(unref(KeyRound), { size: 18 }), createTextVNode("Сменить пароль")]),
							_: 1
						})])
					], 64)) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
			if (unref(account)) {
				_push(`<div class="min-w-0" data-v-24575669>`);
				if (unref(progress)) _push(ssrRenderComponent(AccountLevel_default, { progress: unref(progress) }, null, _parent));
				else _push(`<!---->`);
				if (unref(progressFailed)) _push(`<p class="auth-desc" role="status" data-v-24575669> Не удалось обновить прогресс. <button class="auth-link" data-v-24575669>Повторить</button></p>`);
				else if (!unref(progress)) _push(`<p class="auth-desc" role="status" data-v-24575669>Загружаем прогресс…</p>`);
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
var account_default = /*#__PURE__*/ _plugin_vue_export_helper_default(account_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-24575669"]]);

export { account_default as default };
//# sourceMappingURL=account-BDpIk3SM.mjs.map

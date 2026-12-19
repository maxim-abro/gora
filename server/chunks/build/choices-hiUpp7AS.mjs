import { u as useSession, a as useRoute, b as useRouter, e as errorText } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-BVJ81uLV.mjs';
import { Split, RefreshCw, Plus, Search, Check, LoaderCircle, X, Pencil, Trash2, ChevronLeft, ChevronRight } from '@lucide/vue';
import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-DShV0ILV.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, T as watch, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, U as includeBooleanAttr, V as ssrRenderAttr, x as ssrInterpolate, W as ssrRenderClass, X as ssrRenderStyle, D as ref, E as computed, P as nextTick, y as withCtx, Y as createTextVNode, R as useSSRContext } from '../_/vue.mjs';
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

// app/components/choices/questions.ts
function percentages(left, right) {
	if (!left && !right) return [0, 0];
	const percent = Math.round(100 * left / (left + right));
	return [percent, 100 - percent];
}
// app/components/choices/QuestionDialog.vue?vue&type=script&setup=true&lang.ts
var QuestionDialog_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "QuestionDialog",
	__ssrInlineRender: true,
	props: {
		action: {},
		item: {},
		highlight: {}
	},
	emits: ["close", "saved"],
	setup(__props, { emit: __emit }) {
		const { account, api, progress, questionHost } = useSession();
		const props = __props;
		const dialog = ref();
		const busy = ref(false);
		const sent = ref("");
		const issue = ref("");
		const left = ref(props.item?.left ?? "");
		const right = ref(props.item?.right ?? "");
		const suggesting = props.action === "suggest";
		const destructive = props.action === "delete" || props.action === "reject";
		const [heading, confirm, note] = {
			suggest: [
				"Предложить вопрос",
				"Отправить на проверку",
				"Придумай два варианта. После одобрения пара появится в игре без твоего имени."
			],
			create: [
				"Новый вопрос",
				"Опубликовать",
				"Оба варианта сразу появятся в игре."
			],
			edit: [
				"Изменить вопрос",
				"Сохранить",
				"Голоса сохранятся за своими сторонами. Для другой пары создай новый вопрос."
			],
			delete: [
				"Удалить вопрос?",
				"Удалить",
				"Вопрос исчезнет из игры и списка. Голоса останутся в базе."
			],
			approve: [
				"Одобрить вопрос",
				"Одобрить и опубликовать",
				"Можно исправить формулировки перед публикацией."
			],
			reject: [
				"Отклонить вопрос?",
				"Отклонить",
				"Пара не попадёт в игру. Автор получит уведомление об отклонении."
			]
		}[props.action];
		const history = ref([]);
		const reviewed = computed(() => history.value.map((q) => {
			if (q.status !== "pending") return q;
			const notice = progress.value?.notifications.find((n) => (n.kind === "approved" || n.kind === "rejected") && n.questionId === q.id);
			if (notice?.kind !== "approved" && notice?.kind !== "rejected") return q;
			return {
				...q,
				status: notice.status,
				left: notice.left,
				right: notice.right
			};
		}));
		const latest = computed(() => reviewed.value.find((q) => q.id === sent.value)?.status);
		const historyError = ref("");
		const labels = {
			pending: "На проверке",
			published: "Опубликован",
			rejected: "Отклонён",
			deleted: "Снят с публикации"
		};
		const normalize = (value) => value.trim().replace(/\s+/gu, " ").normalize("NFC");
		const identical = computed(() => !!left.value.trim() && normalize(left.value).toLowerCase() === normalize(right.value).toLowerCase());
		async function loadMine() {
			const id = account.value?.id;
			if (!suggesting || !id) return;
			historyError.value = "";
			try {
				const data = await api("/choices/suggestions");
				if (id !== account.value?.id) return;
				history.value = data.items;
				if (!props.highlight || sent.value) return;
				if (!data.items.some((q) => q.id === props.highlight)) {
					const entry = progress.value?.notifications.find((n) => (n.kind === "approved" || n.kind === "rejected") && n.questionId === props.highlight);
					if (entry?.kind === "approved" || entry?.kind === "rejected") history.value = [{
						id: entry.questionId,
						left: entry.left,
						right: entry.right,
						status: entry.status,
						createdAt: entry.createdAt ?? ""
					}, ...data.items];
				}
				await nextTick();
				dialog.value?.querySelector("[data-highlight]")?.scrollIntoView({ block: "center" });
			} catch (e) {
				historyError.value = errorText(e);
			}
		}
		watch(() => account.value?.id, () => {
			history.value = [];
			if (!account.value || !suggesting) dialog.value?.close();
			else loadMine();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<dialog${ssrRenderAttrs(mergeProps({
				ref_key: "dialog",
				ref: dialog,
				class: "pair-dialog",
				"aria-labelledby": "pair-heading"
			}, _attrs))} data-v-14cee5e7><header class="flex items-center justify-between gap-2" data-v-14cee5e7><h2 id="pair-heading" class="text-xl font-bold tracking-tight sm:text-2xl" data-v-14cee5e7>${ssrInterpolate(unref(heading))}</h2><button class="icon-btn -mr-2" aria-label="Закрыть форму"${includeBooleanAttr(busy.value) ? " disabled" : ""} data-v-14cee5e7>`);
			_push(ssrRenderComponent(unref(X), { size: 21 }, null, _parent));
			_push(`</button></header>`);
			if (suggesting && !unref(account)) {
				_push(`<!--[--><p class="my-5 text-muted" data-v-14cee5e7>Войди в аккаунт, чтобы отправить свою пару и следить за её статусом.</p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "btn primary w-full",
					to: "/login?next=choices"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Войти и предложить вопрос`);
						else return [createTextVNode("Войти и предложить вопрос")];
					}),
					_: 1
				}, _parent));
				_push(`<!--]-->`);
			} else {
				_push(`<!--[-->`);
				if (sent.value) {
					_push(`<div class="mt-4" data-v-14cee5e7><p role="status" class="${ssrRenderClass([latest.value === "rejected" ? "text-red-300" : "text-accent", "flex items-center gap-2"])}" data-v-14cee5e7>`);
					if (latest.value === "rejected") _push(ssrRenderComponent(unref(X), { size: 20 }, null, _parent));
					else _push(ssrRenderComponent(unref(Check), { size: 20 }, null, _parent));
					_push(` ${ssrInterpolate(latest.value === "published" ? "Вопрос одобрен" : latest.value === "rejected" ? "Вопрос отклонён" : "Вопрос отправлен на проверку")}</p><button class="btn secondary mt-5 w-full" data-v-14cee5e7>Предложить ещё</button></div>`);
				} else {
					_push(`<form data-v-14cee5e7><p class="my-4 text-sm leading-relaxed text-muted" data-v-14cee5e7>${ssrInterpolate(unref(note))}</p>`);
					if (unref(destructive)) _push(`<div class="pair-summary" data-v-14cee5e7><b data-v-14cee5e7>${ssrInterpolate(left.value)}</b> или <b data-v-14cee5e7>${ssrInterpolate(right.value)}</b></div>`);
					else {
						_push(`<!--[--><label class="red" data-v-14cee5e7>Левый вариант <span data-v-14cee5e7>${ssrInterpolate(left.value.length)}/120</span><textarea maxlength="120" rows="2" required placeholder="Например, уметь летать"${includeBooleanAttr(busy.value) ? " disabled" : ""} data-v-14cee5e7>${ssrInterpolate(left.value)}</textarea></label><label class="blue" data-v-14cee5e7>Правый вариант <span data-v-14cee5e7>${ssrInterpolate(right.value.length)}/120</span><textarea maxlength="120" rows="2" required placeholder="Например, читать мысли"${includeBooleanAttr(busy.value) ? " disabled" : ""} data-v-14cee5e7>${ssrInterpolate(right.value)}</textarea></label>`);
						if (identical.value) _push(`<p role="alert" class="mt-3 text-sm text-red-300" data-v-14cee5e7>Варианты должны отличаться.</p>`);
						else _push(`<!---->`);
						_push(`<!--]-->`);
					}
					if (issue.value) _push(`<p role="alert" class="mt-4 text-sm text-red-300" data-v-14cee5e7>${ssrInterpolate(issue.value)}</p>`);
					else _push(`<!---->`);
					_push(`<div class="mt-6 flex flex-wrap justify-end gap-2" data-v-14cee5e7><button class="btn secondary" type="button"${includeBooleanAttr(busy.value) ? " disabled" : ""} data-v-14cee5e7>Отмена</button><button class="${ssrRenderClass([unref(destructive) ? "bg-red-400 text-black" : "primary", "btn"])}"${includeBooleanAttr(busy.value || !left.value.trim() || !right.value.trim() || identical.value) ? " disabled" : ""} data-v-14cee5e7>`);
					if (busy.value) _push(ssrRenderComponent(unref(LoaderCircle), {
						class: "animate-spin",
						size: 17
					}, null, _parent));
					else _push(`<!---->`);
					_push(`${ssrInterpolate(unref(confirm))}</button></div></form>`);
				}
				if (historyError.value) _push(`<p class="mt-4 text-sm text-red-300" data-v-14cee5e7>${ssrInterpolate(historyError.value)}</p>`);
				else _push(`<!---->`);
				if (suggesting && history.value.length) {
					_push(`<details class="mt-6 border-t border-line pt-4"${includeBooleanAttr(!!sent.value || !!__props.highlight) ? " open" : ""} data-v-14cee5e7><summary class="cursor-pointer text-sm font-semibold" data-v-14cee5e7>Мои предложения</summary><!--[-->`);
					ssrRenderList(reviewed.value, (q) => {
						_push(`<div class="pair-summary mt-3"${ssrRenderAttr("data-highlight", q.id === __props.highlight || void 0)} data-v-14cee5e7><span class="${ssrRenderClass([q.status === "published" ? "text-accent" : q.status === "pending" ? "text-amber-300" : "text-muted", "mb-1 block text-xs font-semibold"])}" data-v-14cee5e7>${ssrInterpolate(labels[q.status])}</span> ${ssrInterpolate(q.left)} или ${ssrInterpolate(q.right)}</div>`);
					});
					_push(`<!--]--></details>`);
				} else _push(`<!---->`);
				_push(`<!--]-->`);
			}
			_push(`<div class="contents" data-v-14cee5e7></div></dialog>`);
		};
	}
});
// app/components/choices/QuestionDialog.vue
var _sfc_setup$1 = QuestionDialog_vue_vue_type_script_setup_true_lang_default.setup;
QuestionDialog_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/choices/QuestionDialog.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var QuestionDialog_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(QuestionDialog_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-14cee5e7"]]), { __name: "ChoicesQuestionDialog" });
// app/pages/admin/choices.vue?vue&type=script&setup=true&lang.ts
var limit = 12;
var choices_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "choices",
	__ssrInlineRender: true,
	setup(__props) {
		const { api, progress, syncProgress } = useSession();
		const route = useRoute();
		const router = useRouter();
		const highlight = ref("");
		const items = ref([]);
		const pending = ref(false);
		const search = ref("");
		const page = ref(1);
		const loading = ref(false);
		const error = ref("");
		const feedback = ref("");
		const action = ref();
		const selected = ref();
		const published = computed(() => items.value.filter((q) => q.status === "published"));
		const queue = computed(() => items.value.filter((q) => q.status === "pending"));
		const filtered = computed(() => {
			const query = search.value.trim().toLowerCase();
			return (pending.value ? queue.value : published.value).filter((q) => [
				q.left,
				q.right,
				q.author
			].some((text) => text?.toLowerCase().includes(query)));
		});
		const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / limit)));
		const visible = computed(() => filtered.value.slice((page.value - 1) * limit, page.value * limit).map((q) => ({
			...q,
			total: q.leftVotes + q.rightVotes,
			percent: percentages(q.leftVotes, q.rightVotes)
		})));
		const dates = new Intl.DateTimeFormat("ru-RU", {
			day: "numeric",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
		const list = ref();
		let controller;
		async function load() {
			controller?.abort();
			const request = controller = new AbortController();
			loading.value = true;
			error.value = "";
			try {
				const result = await api("/admin/choices", void 0, "GET", AbortSignal.any([request.signal, AbortSignal.timeout(15e3)]));
				if (request.signal.aborted) return;
				items.value = result.items;
				const review = route.query.review;
				if (typeof review === "string" && review) {
					const index = queue.value.findIndex((q) => q.id === review);
					switchTab(true);
					highlight.value = index >= 0 ? review : "";
					feedback.value = index >= 0 ? "" : "Этот вопрос уже проверен.";
					page.value = index >= 0 ? Math.floor(index / limit) + 1 : 1;
					await router.replace({ path: route.path });
					await nextTick();
					const target = list.value?.parentElement?.querySelector("[data-highlight]") ?? list.value;
					target?.focus({ preventScroll: true });
					target?.scrollIntoView({ block: "center" });
				} else page.value = Math.min(page.value, totalPages.value);
			} catch (e) {
				if (!request.signal.aborted) error.value = errorText(e);
			} finally {
				if (request === controller) loading.value = false;
			}
		}
		watch(() => route.query.review, (review, previous) => {
			if (review || !previous) load();
		}, { immediate: true });
		watch(() => progress.value?.notifications.map((n) => n.kind === "suggested" ? n.id + n.status : "").filter(Boolean).join(","), (value, previous) => {
			if (value !== void 0 && previous !== void 0 && !loading.value) load();
		});
		watch([pending, search], () => {
			page.value = 1;
			feedback.value = "";
		}, { flush: "sync" });
		function switchTab(value) {
			pending.value = value;
			search.value = "";
		}
		function saved() {
			const op = action.value;
			if (!op) return;
			if (op === "create") {
				switchTab(false);
				page.value = 1;
			}
			if (op === "edit") search.value = "";
			if (op === "approve" || op === "reject") syncProgress();
			feedback.value = {
				create: "Вопрос опубликован",
				edit: "Изменения сохранены",
				delete: "Вопрос удалён",
				approve: "Предложение одобрено и опубликовано",
				reject: "Предложение отклонено",
				suggest: ""
			}[op];
			load();
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ "aria-labelledby": "questions-title" }, _attrs))} data-v-bc9c31a9><div class="catalog-header" data-v-bc9c31a9><h1 id="questions-title" class="page-title" data-v-bc9c31a9>`);
			_push(ssrRenderComponent(unref(Split), null, null, _parent));
			_push(` Сложные выборы</h1><div class="flex items-center gap-3" data-v-bc9c31a9><button class="icon-btn text-muted" title="Обновить" aria-label="Обновить"${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-bc9c31a9>`);
			_push(ssrRenderComponent(unref(RefreshCw), {
				size: 19,
				class: { "animate-spin": loading.value }
			}, null, _parent));
			_push(`</button><button class="btn primary" data-v-bc9c31a9>`);
			_push(ssrRenderComponent(unref(Plus), { size: 19 }, null, _parent));
			_push(`Добавить вопрос</button></div></div><div tabindex="-1" class="filters" data-v-bc9c31a9><div class="tabs" data-v-bc9c31a9><button${ssrRenderAttr("aria-pressed", !pending.value)} data-v-bc9c31a9>В игре <span data-v-bc9c31a9>${ssrInterpolate(published.value.length)}</span></button><button${ssrRenderAttr("aria-pressed", pending.value)} data-v-bc9c31a9>Предложения <span class="${ssrRenderClass({ "text-accent": queue.value.length })}" data-v-bc9c31a9>${ssrInterpolate(queue.value.length)}</span></button></div><label class="search" data-v-bc9c31a9>`);
			_push(ssrRenderComponent(unref(Search), { size: 19 }, null, _parent));
			_push(`<input${ssrRenderAttr("value", search.value)} type="search" aria-label="Поиск вопросов" placeholder="Текст или автор" data-v-bc9c31a9></label></div>`);
			if (feedback.value) {
				_push(`<p role="status" class="mb-4 flex items-center gap-2 text-sm text-accent" data-v-bc9c31a9>`);
				_push(ssrRenderComponent(unref(Check), { size: 17 }, null, _parent));
				_push(`${ssrInterpolate(feedback.value)}</p>`);
			} else _push(`<!---->`);
			_push(`<div class="questions"${ssrRenderAttr("aria-busy", loading.value)} data-v-bc9c31a9>`);
			if (error.value) _push(`<p class="p-8 text-center text-red-300" role="alert" data-v-bc9c31a9>${ssrInterpolate(error.value)} <button class="underline" data-v-bc9c31a9>Повторить</button></p>`);
			else if (!visible.value.length) {
				_push(`<div class="grid place-items-center gap-4 px-5 py-12 text-center text-muted" data-v-bc9c31a9>`);
				if (loading.value) _push(ssrRenderComponent(unref(LoaderCircle), { class: "animate-spin text-accent" }, null, _parent));
				else {
					_push(`<!--[--><p data-v-bc9c31a9>${ssrInterpolate(search.value ? "Ничего не найдено" : pending.value ? "Нет предложений на проверке" : "В игре пока нет вопросов")}</p>`);
					if (search.value) _push(`<button class="btn secondary" data-v-bc9c31a9>Сбросить поиск</button>`);
					else _push(`<!---->`);
					_push(`<!--]-->`);
				}
				_push(`</div>`);
			} else {
				_push(`<!--[-->`);
				ssrRenderList(visible.value, (q) => {
					_push(`<article${ssrRenderAttr("data-highlight", q.id === highlight.value || void 0)} tabindex="-1" data-v-bc9c31a9><div class="pair" data-v-bc9c31a9><div class="option red" data-v-bc9c31a9><h2 data-v-bc9c31a9>${ssrInterpolate(q.left)}</h2>`);
					if (!pending.value) _push(`<span data-v-bc9c31a9>${ssrInterpolate(q.leftVotes.toLocaleString("ru-RU"))} <b data-v-bc9c31a9>${ssrInterpolate(q.percent[0])}%</b></span>`);
					else _push(`<!---->`);
					_push(`</div><div class="option blue" data-v-bc9c31a9><h2 data-v-bc9c31a9>${ssrInterpolate(q.right)}</h2>`);
					if (!pending.value) _push(`<span data-v-bc9c31a9>${ssrInterpolate(q.rightVotes.toLocaleString("ru-RU"))} <b data-v-bc9c31a9>${ssrInterpolate(q.percent[1])}%</b></span>`);
					else _push(`<!---->`);
					_push(`</div>`);
					if (!pending.value) _push(`<div class="${ssrRenderClass([{ voted: q.total }, "distribution"])}" aria-hidden="true" data-v-bc9c31a9><div style="${ssrRenderStyle({ width: q.percent[0] + "%" })}" data-v-bc9c31a9></div></div>`);
					else _push(`<p class="mt-1 text-xs text-muted" data-v-bc9c31a9>${ssrInterpolate(q.author || "Пользователь")} · ${ssrInterpolate(unref(dates).format(new Date(q.createdAt)))}</p>`);
					_push(`</div>`);
					if (pending.value) {
						_push(`<div class="controls" data-v-bc9c31a9><button class="review accept"${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-bc9c31a9>`);
						_push(ssrRenderComponent(unref(Check), { size: 17 }, null, _parent));
						_push(` Одобрить</button><button class="review reject"${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-bc9c31a9>`);
						_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
						_push(` Отклонить</button></div>`);
					} else {
						_push(`<div class="controls" data-v-bc9c31a9><div class="total" data-v-bc9c31a9>Всего голосов <strong data-v-bc9c31a9>${ssrInterpolate(q.total.toLocaleString("ru-RU"))}</strong></div><button class="icon-btn" title="Изменить"${ssrRenderAttr("aria-label", "Изменить вопрос " + q.left)}${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-bc9c31a9>`);
						_push(ssrRenderComponent(unref(Pencil), { size: 18 }, null, _parent));
						_push(`</button><button class="icon-btn remove" title="Удалить"${ssrRenderAttr("aria-label", "Удалить вопрос " + q.left)}${includeBooleanAttr(loading.value) ? " disabled" : ""} data-v-bc9c31a9>`);
						_push(ssrRenderComponent(unref(Trash2), { size: 18 }, null, _parent));
						_push(`</button></div>`);
					}
					_push(`</article>`);
				});
				_push(`<!--]-->`);
			}
			if (totalPages.value > 1 && !error.value) {
				_push(`<div class="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted" data-v-bc9c31a9><span data-v-bc9c31a9>Найдено ${ssrInterpolate(filtered.value.length)}</span><div class="flex items-center gap-2" data-v-bc9c31a9><button class="icon-btn" aria-label="Назад"${includeBooleanAttr(page.value === 1) ? " disabled" : ""} data-v-bc9c31a9>`);
				_push(ssrRenderComponent(unref(ChevronLeft), { size: 19 }, null, _parent));
				_push(`</button> ${ssrInterpolate(page.value)} / ${ssrInterpolate(totalPages.value)} <button class="icon-btn" aria-label="Вперёд"${includeBooleanAttr(page.value === totalPages.value) ? " disabled" : ""} data-v-bc9c31a9>`);
				_push(ssrRenderComponent(unref(ChevronRight), { size: 19 }, null, _parent));
				_push(`</button></div></div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (action.value) _push(ssrRenderComponent(QuestionDialog_default, {
				action: action.value,
				item: selected.value,
				onSaved: saved,
				onClose: ($event) => action.value = void 0
			}, null, _parent));
			else _push(`<!---->`);
			_push(`</section>`);
		};
	}
});
// app/pages/admin/choices.vue
var _sfc_setup = choices_vue_vue_type_script_setup_true_lang_default.setup;
choices_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/choices.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var choices_default = /*#__PURE__*/ _plugin_vue_export_helper_default(choices_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-bc9c31a9"]]);

export { choices_default as default };
//# sourceMappingURL=choices-hiUpp7AS.mjs.map

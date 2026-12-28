import { u as useRoute, j as useAvailability, k as achievementIcon } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-NcOEXFVf.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { N as NuxtLink } from './nuxt-link-CvAhJYSe.mjs';
import { i as isCollectionAchievement } from './StyledAvatar-DbhKWD5W.mjs';
import { Zap, ChevronDown, Check, LockKeyhole, ArrowUpRight } from '@lucide/vue';
import { a as projects, b as projectPath } from '../_/site.mjs';
import { q as defineComponent, W as watch, w as ssrRenderAttrs, v as mergeProps, u as unref, x as ssrInterpolate, g as ssrRenderComponent, Y as ssrRenderAttr, a5 as ssrRenderStyle, D as computed, K as ref, h as renderVNode, j as createVNode, z as withCtx, k as resolveDynamicComponent, A as openBlock, B as createBlock, a0 as toDisplayString, U as Fragment, X as createTextVNode, C as createCommentVNode, S as nextTick, V as useSSRContext } from '../_/vue.mjs';

// app/components/AccountLevel.vue?vue&type=script&setup=true&lang.ts
var AccountLevel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "AccountLevel",
	__ssrInlineRender: true,
	props: {
		progress: {},
		publicView: { type: Boolean }
	},
	setup(__props) {
		const percent = computed(() => (__props.progress.xp - __props.progress.floor) / (__props.progress.next - __props.progress.floor) * 100);
		const route = useRoute();
		const selected = computed(() => route.name === "account" ? route.query.level : void 0);
		const panel = ref();
		function reveal() {
			if (!selected.value) return;
			panel.value?.focus({ preventScroll: true });
			panel.value?.scrollIntoView({ block: "center" });
		}
		watch(selected, reveal, { flush: "post" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				ref_key: "panel",
				ref: panel,
				tabindex: unref(selected) ? -1 : void 0,
				class: [{ selected: unref(selected) }, "level-panel"],
				"aria-labelledby": "level-title"
			}, _attrs))} data-v-65dd84fc><div class="flex items-center gap-4 sm:gap-5" data-v-65dd84fc><svg class="crest" viewBox="0 0 80 86" fill="none" aria-hidden="true" data-v-65dd84fc><path d="M40 2 77 22V64L40 84 3 64V22Z" fill="#152c27" stroke="#80ed45" stroke-width="2" data-v-65dd84fc></path><path d="M40 9 71 26V60L40 77 9 60V26Z" fill="#0b191a" stroke="#80ed4540" data-v-65dd84fc></path><g fill="#80ed45" data-v-65dd84fc><path d="M37 30h6v5h5v7h5v7h5v7h5v5H17v-5h5v-7h5v-7h5v-7h5z" data-v-65dd84fc></path><path d="M38 17h14v7H41v7h-3z" data-v-65dd84fc></path></g><path d="M27 56v-5h5v-6h5v4h5v-7h4v8h5v6z" fill="#152c27" data-v-65dd84fc></path><path d="M19 31h3v3h-3zm39 5h3v3h-3zM39 66h3v3h-3z" fill="white" data-v-65dd84fc></path></svg><div data-v-65dd84fc><h2 id="level-title" data-v-65dd84fc>Уровень ${ssrInterpolate(__props.progress.level)}</h2><p class="mt-1 inline-flex items-center gap-1.5 font-bold text-accent" data-v-65dd84fc>`);
			_push(ssrRenderComponent(unref(Zap), {
				size: 17,
				fill: "currentColor"
			}, null, _parent));
			_push(`${ssrInterpolate(__props.progress.xp.toLocaleString("ru-RU"))} XP </p></div></div><div class="mt-6 flex flex-wrap justify-between gap-1 text-sm" data-v-65dd84fc><span data-v-65dd84fc>До уровня ${ssrInterpolate(__props.progress.level + 1)}</span><strong data-v-65dd84fc>${ssrInterpolate(__props.progress.next - __props.progress.xp)} XP</strong></div><div class="meter" role="progressbar" aria-label="Опыт до следующего уровня"${ssrRenderAttr("aria-valuemin", __props.progress.floor)}${ssrRenderAttr("aria-valuemax", __props.progress.next)}${ssrRenderAttr("aria-valuenow", __props.progress.xp)} data-v-65dd84fc><div style="${ssrRenderStyle({ width: unref(percent) + "%" })}" data-v-65dd84fc></div></div>`);
			if (!__props.publicView) {
				_push(`<details data-v-65dd84fc><summary data-v-65dd84fc>Как получать XP `);
				_push(ssrRenderComponent(unref(ChevronDown), { size: 18 }, null, _parent));
				_push(`</summary><ul data-v-65dd84fc><!--[-->`);
				ssrRenderList(__props.progress.sources, (source) => {
					_push(`<li data-v-65dd84fc><span data-v-65dd84fc>${ssrInterpolate(source.label)} `);
					if (source.count) _push(`<small data-v-65dd84fc>× ${ssrInterpolate(source.count)}</small>`);
					else _push(`<!---->`);
					_push(`</span><b data-v-65dd84fc>+${ssrInterpolate(source.xp)} XP</b></li>`);
				});
				_push(`<!--]--><li data-v-65dd84fc><span data-v-65dd84fc>Бонусы за открытые достижения</span><b data-v-65dd84fc>${ssrInterpolate(__props.progress.bonus)} XP</b></li></ul><p data-v-65dd84fc>Каждый тест и каждый герой дают XP раз в день. В «Колбе RGB» учитываются первые ${ssrInterpolate(__props.progress.colorLimit)} разных оттенков за день. Счётчик обновляется в 00:00 UTC.</p><p data-v-65dd84fc>В «Кинодуэли» доиграй турнир до конца. Каждая из трёх подборок даёт XP раз в день. Переигрывание той же сетки повторно не засчитывается.</p><p data-v-65dd84fc>В «Сложных выборах» засчитывается первый ответ на каждый вопрос. За каждое достижение бонус начисляется один раз.</p></details>`);
			} else _push(`<!---->`);
			_push(`</section>`);
		};
	}
});
// app/components/AccountLevel.vue
var _sfc_setup$1 = AccountLevel_vue_vue_type_script_setup_true_lang_default.setup;
AccountLevel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AccountLevel.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var AccountLevel_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(AccountLevel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-65dd84fc"]]), { __name: "AccountLevel" });
// app/components/Achievements.vue?vue&type=script&setup=true&lang.ts
var Achievements_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Achievements",
	__ssrInlineRender: true,
	props: { progress: {} },
	setup(__props) {
		const { allowed } = useAvailability();
		const filters = {
			all: "Все",
			unlocked: "Открытые",
			locked: "Закрытые",
			collections: "Коллекции"
		};
		const filter = ref("all");
		const group = computed(() => {
			return (filter.value === "collections" ? __props.progress.achievements.filter(isCollectionAchievement) : __props.progress.achievements).map((item) => ({
				item,
				to: target(item)
			})).filter(({ item, to }) => item.unlocked || to);
		});
		const unlocked = computed(() => group.value.filter(({ item }) => item.unlocked).length);
		const visible = computed(() => group.value.filter(({ item }) => filter.value === "unlocked" ? item.unlocked : filter.value === "locked" ? !item.unlocked : true).sort((a, b) => Number(b.item.unlocked) - Number(a.item.unlocked)));
		const route = useRoute();
		const selected = computed(() => route.name === "account" ? route.query.achievement : void 0);
		const fromInventory = computed(() => route.name === "account" && route.query.achievements === "collections");
		const toolbar = ref();
		const shelf = ref();
		async function reveal() {
			const id = selected.value;
			if (fromInventory.value && !id) {
				filter.value = "collections";
				await nextTick();
				toolbar.value?.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
				toolbar.value?.scrollIntoView({ block: "start" });
				return;
			}
			if (typeof id !== "string" || !__props.progress.achievements.some((b) => b.id === id && b.unlocked)) return;
			filter.value = "all";
			await nextTick();
			const card = shelf.value?.querySelector("[data-selected] .badge");
			card?.focus({ preventScroll: true });
			card?.scrollIntoView({ block: "center" });
		}
		watch([selected, fromInventory], reveal, { flush: "post" });
		function target(item) {
			if (item.id === "craft") return "/inventory?tab=craft";
			if (item.id.startsWith("series-")) return {
				path: "/inventory",
				query: {
					tab: "collections",
					theme: item.id.slice(7)
				}
			};
			if (item.id === "series") return "/inventory?tab=collections";
			if (item.project === "privacy-settings" || item.project === "shop" || item.project === "inventory") return "/" + item.project;
			const project = projects.find((p) => p.id === item.project);
			if (project && !allowed(project.id)) return void 0;
			return project ? {
				path: projectPath(project),
				query: item.id === "author" ? { suggest: "1" } : {},
				state: { openedFromList: true }
			} : item.project === "tests" ? "/tests" : "/games";
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ "aria-labelledby": "badges-title" }, _attrs))} data-v-cfa45146><div class="toolbar" data-v-cfa45146><h2 id="badges-title" data-v-cfa45146> Достижения <span data-v-cfa45146>${ssrInterpolate(unref(unlocked))} / ${ssrInterpolate(unref(group).length)}</span></h2><div class="tabs" role="group" aria-label="Фильтр достижений" data-v-cfa45146><!--[-->`);
			ssrRenderList(filters, (name, key) => {
				_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === key)} data-v-cfa45146>${ssrInterpolate(name)}</button>`);
			});
			_push(`<!--]--></div></div>`);
			if (unref(filter) === "collections") _push(`<p class="collection-note" data-v-cfa45146> Дизайн определяют серия, тип и редкость вещи. Копии с разными номерами тоже считаются за одну находку. </p>`);
			else _push(`<!---->`);
			_push(`<ul class="shelf" data-v-cfa45146><!--[-->`);
			ssrRenderList(unref(visible), ({ item, to }) => {
				_push(`<li${ssrRenderAttr("data-selected", unref(selected) === item.id || void 0)} data-v-cfa45146>`);
				renderVNode(_push, createVNode(resolveDynamicComponent(to ? unref(NuxtLink) : "div"), {
					to,
					tabindex: to ? void 0 : -1,
					class: [{ unlocked: item.unlocked }, "badge"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="medallion" data-v-cfa45146${_scopeId}>`);
							renderVNode(_push, createVNode(resolveDynamicComponent(unref(achievementIcon)(item.id)), { size: 24 }, null), _parent, _scopeId);
							_push(`<div class="state" data-v-cfa45146${_scopeId}>`);
							if (item.unlocked) _push(ssrRenderComponent(unref(Check), {
								size: 13,
								"stroke-width": 3.5
							}, null, _parent, _scopeId));
							else _push(ssrRenderComponent(unref(LockKeyhole), { size: 11 }, null, _parent, _scopeId));
							_push(`</div></div><div class="min-w-0" data-v-cfa45146${_scopeId}><div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1" data-v-cfa45146${_scopeId}><h3 data-v-cfa45146${_scopeId}>${ssrInterpolate(item.title)}</h3><span class="xp" data-v-cfa45146${_scopeId}>+${ssrInterpolate(item.bonus)} XP</span></div><p data-v-cfa45146${_scopeId}>${ssrInterpolate(item.description)}</p></div><div class="status" data-v-cfa45146${_scopeId}>`);
							if (item.unlocked) _push(`<strong data-v-cfa45146${_scopeId}>Открыто</strong>`);
							else if (item.target > 1) _push(`<!--[--><span class="track" data-v-cfa45146${_scopeId}><i style="${ssrRenderStyle({ width: item.value / item.target * 100 + "%" })}" data-v-cfa45146${_scopeId}></i></span> ${ssrInterpolate(item.value)} / ${ssrInterpolate(item.target)}<!--]-->`);
							else _push(`<!--[-->Не открыто<!--]-->`);
							if (to) _push(ssrRenderComponent(unref(ArrowUpRight), {
								size: 17,
								class: "ml-auto"
							}, null, _parent, _scopeId));
							else _push(`<!---->`);
							_push(`</div>`);
						} else return [
							createVNode("div", { class: "medallion" }, [(openBlock(), createBlock(resolveDynamicComponent(unref(achievementIcon)(item.id)), { size: 24 })), createVNode("div", { class: "state" }, [item.unlocked ? (openBlock(), createBlock(unref(Check), {
								key: 0,
								size: 13,
								"stroke-width": 3.5
							})) : (openBlock(), createBlock(unref(LockKeyhole), {
								key: 1,
								size: 11
							}))])]),
							createVNode("div", { class: "min-w-0" }, [createVNode("div", { class: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1" }, [createVNode("h3", null, toDisplayString(item.title), 1), createVNode("span", { class: "xp" }, "+" + toDisplayString(item.bonus) + " XP", 1)]), createVNode("p", null, toDisplayString(item.description), 1)]),
							createVNode("div", { class: "status" }, [item.unlocked ? (openBlock(), createBlock("strong", { key: 0 }, "Открыто")) : item.target > 1 ? (openBlock(), createBlock(Fragment, { key: 1 }, [createVNode("span", { class: "track" }, [createVNode("i", { style: { width: item.value / item.target * 100 + "%" } }, null, 4)]), createTextVNode(" " + toDisplayString(item.value) + " / " + toDisplayString(item.target), 1)], 64)) : (openBlock(), createBlock(Fragment, { key: 2 }, [createTextVNode("Не открыто")], 64)), to ? (openBlock(), createBlock(unref(ArrowUpRight), {
								key: 3,
								size: 17,
								class: "ml-auto"
							})) : createCommentVNode("", true)])
						];
					}),
					_: 2
				}), _parent);
				_push(`</li>`);
			});
			_push(`<!--]--></ul>`);
			if (!unref(visible).length) _push(`<p class="empty" role="status" data-v-cfa45146>${ssrInterpolate(unref(unlocked) ? "Все достижения открыты!" : "Пройди тест или сыграй в мини-игру, чтобы открыть первое достижение.")}</p>`);
			else _push(`<!---->`);
			_push(`</section>`);
		};
	}
});
// app/components/Achievements.vue
var _sfc_setup = Achievements_vue_vue_type_script_setup_true_lang_default.setup;
Achievements_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Achievements.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Achievements_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(Achievements_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-cfa45146"]]), { __name: "Achievements" });

export { AccountLevel_default as A, Achievements_default as a };
//# sourceMappingURL=Achievements-DRXFkrJF.mjs.map

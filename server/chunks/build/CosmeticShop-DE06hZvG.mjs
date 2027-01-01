import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useRoute, k as useAvailability, e as useLegal, d as useSession, j as errorText, A as ApiError } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { C as CrystalIcon_default } from './CrystalIcon-o8cW9N1o.mjs';
import { S as ShopScene_default } from './ShopScene-B4gylH0J.mjs';
import { _ as _virtual_public__2Fgora_default } from './_virtual_public-Dvrca2KE.mjs';
import { r as rarities, t as tiers, S as StyledAvatar_default, n as nickAttrs, s as slots, b as slotKeys, c as themes, e as itemName, f as collections, i as isCollectionAchievement, g as collectionAlbum, h as craftRecipes, j as craftExtras, k as stackInventory } from './StyledAvatar-B1e_2h1h.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Backpack, ShoppingBag, Gift, Layers, ChevronRight, Sparkles, Hammer, Trophy, Check, X, LockKeyhole, ArrowRight, PackageOpen, Minus, Plus, ShieldCheck, Ellipsis } from '@lucide/vue';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, z as withCtx, j as createVNode, X as createTextVNode, Z as toDisplayString, A as openBlock, B as createBlock, C as createCommentVNode, a5 as ssrRenderStyle, _ as includeBooleanAttr, Y as ssrRenderAttr, $ as ssrLooseContain, a0 as ssrLooseEqual, a2 as ssrRenderClass, D as computed, W as watch, L as shallowRef, K as ref, a1 as ssrRenderDynamicModel, ak as useTemplateRef, V as useSSRContext } from '../_/vue.mjs';

// app/components/ShopPack.vue?vue&type=script&setup=true&lang.ts
var ShopPack_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ShopPack",
	__ssrInlineRender: true,
	props: { opening: { type: Boolean } },
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				"aria-hidden": "true",
				class: ["pack", { opening: __props.opening }]
			}, _attrs))} data-v-1256e58b><div class="seal" data-v-1256e58b></div><div class="foil" data-v-1256e58b><div class="worlds" data-v-1256e58b><!--[-->`);
			ssrRenderList(unref(collections), (theme) => {
				_push(ssrRenderComponent(ShopScene_default, {
					key: theme,
					still: "",
					class: "strip",
					art: {
						theme,
						rarity: "legendary"
					}
				}, null, _parent));
			});
			_push(`<!--]--></div><div class="pack-brand" data-v-1256e58b><img${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="" width="184" height="29" data-v-1256e58b><svg viewBox="0 0 56 24" fill="currentColor" data-v-1256e58b><path d="M28 0 31 9 40 12 31 15 28 24 25 15 16 12 25 9Z M6 6 8 10 12 12 8 14 6 18 4 14 0 12 4 10Z M50 6 52 10 56 12 52 14 50 18 48 14 44 12 48 10Z" data-v-1256e58b></path></svg></div></div><div class="seal" data-v-1256e58b></div></div>`);
		};
	}
});
// app/components/ShopPack.vue
var _sfc_setup$7 = ShopPack_vue_vue_type_script_setup_true_lang_default.setup;
ShopPack_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopPack.vue");
	return _sfc_setup$7 ? _sfc_setup$7(props, ctx) : void 0;
};
var ShopPack_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopPack_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1256e58b"]]), { __name: "ShopPack" });
// app/components/ShopItem.vue?vue&type=script&setup=true&lang.ts
var ShopItem_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ShopItem",
	__ssrInlineRender: true,
	props: {
		item: {},
		count: { default: 1 },
		seed: {},
		name: {}
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				class: ["item", { legendary: __props.item.rarity === "legendary" }],
				style: { "--tier": unref(rarities)[__props.item.rarity].color }
			}, _attrs))} data-v-eb536ec0><div class="example" data-v-eb536ec0>`);
			if (__props.item.slot === "background") _push(ssrRenderComponent(ShopScene_default, {
				class: "absolute inset-0 size-full",
				art: __props.item
			}, null, _parent));
			else if (__props.item.slot === "frame") _push(ssrRenderComponent(StyledAvatar_default, {
				class: "size-14",
				id: __props.seed,
				frame: __props.item
			}, null, _parent));
			else _push(`<b${ssrRenderAttrs(mergeProps({ class: "truncate max-w-full px-2 text-lg" }, unref(nickAttrs)(__props.item)))} data-v-eb536ec0>${ssrInterpolate(__props.name)}</b>`);
			_push(`</div><div class="caption" data-v-eb536ec0><div class="details" data-v-eb536ec0><small data-v-eb536ec0>${ssrInterpolate(unref(slots)[__props.item.slot])}`);
			if (__props.item.serial && __props.count === 1) _push(`<!--[--> · №${ssrInterpolate(__props.item.serial)}<!--]-->`);
			else _push(`<!---->`);
			_push(`</small>`);
			if (__props.count > 1) _push(`<span class="quantity" data-v-eb536ec0><span class="sr-only" data-v-eb536ec0>Количество </span><span aria-hidden="true" data-v-eb536ec0>×</span>${ssrInterpolate(__props.count)}</span>`);
			else _push(`<!---->`);
			_push(`</div><strong data-v-eb536ec0>${ssrInterpolate(unref(itemName)(__props.item))}</strong><span class="quality" data-v-eb536ec0>${ssrInterpolate(unref(rarities)[__props.item.rarity].label)}</span></div></div>`);
		};
	}
});
// app/components/ShopItem.vue
var _sfc_setup$6 = ShopItem_vue_vue_type_script_setup_true_lang_default.setup;
ShopItem_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopItem.vue");
	return _sfc_setup$6 ? _sfc_setup$6(props, ctx) : void 0;
};
var ShopItem_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopItem_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-eb536ec0"]]), { __name: "ShopItem" });
// app/components/CollectionAlbum.vue?vue&type=script&setup=true&lang.ts
var CollectionAlbum_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CollectionAlbum",
	__ssrInlineRender: true,
	props: {
		collected: {},
		available: {},
		badges: {},
		seed: {},
		name: {}
	},
	setup(__props) {
		const route = useRoute();
		const missing = ref(false);
		const series = computed(() => collectionAlbum(__props.collected).filter((s) => !__props.available.length || __props.available.includes(s.theme) || s.count));
		const current = computed(() => series.value.find((s) => s.theme === route.query.theme) ?? series.value[0]);
		const badge = computed(() => __props.badges.find((a) => a.id === "series-" + current.value.theme));
		const discovery = computed(() => __props.badges.find((a) => a.id === current.value.theme));
		const visible = computed(() => current.value.designs.filter((d) => !missing.value || !d.found));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "album",
				"aria-label": "Коллекции"
			}, _attrs))} data-v-934655aa><p class="text-sm text-muted" data-v-934655aa>Здесь все твои находки, даже если вещи уже нет в инвентаре. Серые карточки ещё предстоит собрать.</p><nav class="covers" aria-label="Выбор коллекции" data-v-934655aa><!--[-->`);
			ssrRenderList(unref(series), ({ theme, designs, count }) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: theme,
					to: {
						path: "/inventory",
						query: {
							tab: "collections",
							theme
						}
					},
					replace: "",
					style: { "--ink": unref(themes)[theme].ink },
					class: { selected: unref(current).theme === theme },
					"aria-current": unref(current).theme === theme ? "true" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(ShopScene_default, {
								art: {
									theme,
									rarity: "legendary"
								},
								still: "",
								class: "absolute inset-0 size-full"
							}, null, _parent, _scopeId));
							_push(`<strong data-v-934655aa${_scopeId}>${ssrInterpolate(unref(themes)[theme].title)}</strong><span class="meter" data-v-934655aa${_scopeId}><span class="track" data-v-934655aa${_scopeId}><i style="${ssrRenderStyle({ width: count / designs.length * 100 + "%" })}" data-v-934655aa${_scopeId}></i></span>`);
							if (count === designs.length) _push(ssrRenderComponent(unref(Check), { size: 16 }, null, _parent, _scopeId));
							else _push(`<!---->`);
							_push(`${ssrInterpolate(count)} / ${ssrInterpolate(designs.length)}</span>`);
						} else return [
							createVNode(ShopScene_default, {
								art: {
									theme,
									rarity: "legendary"
								},
								still: "",
								class: "absolute inset-0 size-full"
							}, null, 8, ["art"]),
							createVNode("strong", null, toDisplayString(unref(themes)[theme].title), 1),
							createVNode("span", { class: "meter" }, [
								createVNode("span", { class: "track" }, [createVNode("i", { style: { width: count / designs.length * 100 + "%" } }, null, 4)]),
								count === designs.length ? (openBlock(), createBlock(unref(Check), {
									key: 0,
									size: 16
								})) : createCommentVNode("", true),
								createTextVNode(toDisplayString(count) + " / " + toDisplayString(designs.length), 1)
							])
						];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav><header data-v-934655aa><div data-v-934655aa><h2 data-v-934655aa>${ssrInterpolate(unref(themes)[unref(current).theme].title)}</h2>`);
			if (unref(discovery)) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/account?achievement=" + unref(discovery).id,
				class: ["reward", { earned: unref(discovery).unlocked }]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Trophy), { size: 16 }, null, _parent, _scopeId));
						_push(`<span data-v-934655aa${_scopeId}>${ssrInterpolate(unref(discovery).unlocked ? "Получено" : "За первую вещь")} · «${ssrInterpolate(unref(discovery).title)}» · +${ssrInterpolate(unref(discovery).bonus)} XP</span>`);
					} else return [createVNode(unref(Trophy), { size: 16 }), createVNode("span", null, toDisplayString(unref(discovery).unlocked ? "Получено" : "За первую вещь") + " · «" + toDisplayString(unref(discovery).title) + "» · +" + toDisplayString(unref(discovery).bonus) + "\xA0XP", 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			if (unref(badge)) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/account?achievements=collections",
				class: ["reward", { earned: unref(badge).unlocked }]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Trophy), { size: 16 }, null, _parent, _scopeId));
						_push(`<span data-v-934655aa${_scopeId}>${ssrInterpolate(unref(badge).unlocked ? "Получено" : "За полный набор")} · «${ssrInterpolate(unref(badge).title)}» · +${ssrInterpolate(unref(badge).bonus)} XP</span>`);
					} else return [createVNode(unref(Trophy), { size: 16 }), createVNode("span", null, toDisplayString(unref(badge).unlocked ? "Получено" : "За полный набор") + " · «" + toDisplayString(unref(badge).title) + "» · +" + toDisplayString(unref(badge).bonus) + "\xA0XP", 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div><label data-v-934655aa><input${ssrRenderDynamicModel("checkbox", unref(missing), void 0)} type="checkbox" data-v-934655aa> Только недостающие</label></header>`);
			if (unref(visible).length) {
				_push(`<ul class="designs" data-v-934655aa><!--[-->`);
				ssrRenderList(unref(visible), (design) => {
					_push(`<li class="${ssrRenderClass({ missing: !design.found })}" data-v-934655aa>`);
					_push(ssrRenderComponent(ShopItem_default, {
						item: design.item,
						seed: __props.seed,
						name: __props.name
					}, null, _parent));
					_push(`<span class="status" data-v-934655aa>`);
					if (design.found) _push(ssrRenderComponent(unref(Check), {
						size: 15,
						"stroke-width": 3
					}, null, _parent));
					else _push(ssrRenderComponent(unref(LockKeyhole), { size: 13 }, null, _parent));
					_push(`<span class="sr-only" data-v-934655aa>${ssrInterpolate(design.found ? "Собрано" : "Не собрано")}</span></span></li>`);
				});
				_push(`<!--]--></ul>`);
			} else _push(`<p role="status" class="py-10 text-center text-accent" data-v-934655aa>Коллекция собрана полностью!</p>`);
			_push(`</section>`);
		};
	}
});
// app/components/CollectionAlbum.vue
var _sfc_setup$5 = CollectionAlbum_vue_vue_type_script_setup_true_lang_default.setup;
CollectionAlbum_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/CollectionAlbum.vue");
	return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
var CollectionAlbum_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CollectionAlbum_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-934655aa"]]), { __name: "CollectionAlbum" });
// app/components/InventoryCraft.vue?vue&type=script&setup=true&lang.ts
var InventoryCraft_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "InventoryCraft",
	__ssrInlineRender: true,
	props: {
		items: {},
		rules: {},
		revision: {},
		seed: {},
		name: {},
		badge: {},
		busy: { type: Boolean },
		submit: { type: Function }
	},
	setup(__props) {
		const recipes = computed(() => craftRecipes(__props.items, __props.rules));
		const active = ref();
		const recipe = computed(() => recipes.value.find((r) => r.source === active.value) ?? recipes.value.find((r) => r.count >= __props.rules.count) ?? recipes.value.find((r) => r.count) ?? recipes.value[0]);
		const selected = ref([]);
		const full = computed(() => selected.value.length === __props.rules.count);
		const extras = computed(() => craftExtras(recipe.value?.groups ?? [], selected.value, __props.rules.count));
		const groups = computed(() => {
			const ids = new Set(selected.value.map((item) => item.id));
			return recipe.value?.groups.map((group) => {
				const chosen = group.available.filter((item) => ids.has(item.id));
				return {
					...group,
					chosen,
					next: group.available.find((item) => !ids.has(item.id))
				};
			}) ?? [];
		});
		const summary = computed(() => groups.value.filter((group) => group.chosen.length));
		const dialog = ref();
		const reviewing = ref(false);
		const result = shallowRef();
		const sending = ref(false);
		const error = ref("");
		watch(() => __props.revision, () => {
			if (sending.value || !selected.value.length) return;
			selected.value = [];
			dialog.value?.close();
			error.value = "Инвентарь изменился. Выбери вещи заново.";
		});
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(recipe)) {
				_push(`<section${ssrRenderAttrs(mergeProps({
					class: "craft",
					"aria-label": "Крафт предметов",
					style: {
						"--source": unref(rarities)[unref(recipe).source].color,
						"--target": unref(rarities)[unref(recipe).target].color
					}
				}, _attrs))} data-v-cb7a46ca><div class="heading" data-v-cb7a46ca><h2 data-v-cb7a46ca>Крафт предметов</h2>`);
				if (__props.badge) _push(ssrRenderNuxtLink(NuxtLink, {
					class: "reward",
					to: "/account?achievement=" + __props.badge.id
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Trophy), { size: 16 }, null, _parent, _scopeId));
							_push(`${ssrInterpolate(__props.badge.unlocked ? "Получено" : "Первый крафт")} · «${ssrInterpolate(__props.badge.title)}» · +${ssrInterpolate(__props.badge.bonus)} XP `);
						} else return [createVNode(unref(Trophy), { size: 16 }), createTextVNode(toDisplayString(__props.badge.unlocked ? "Получено" : "Первый крафт") + " · «" + toDisplayString(__props.badge.title) + "» · +" + toDisplayString(__props.badge.bonus) + " XP ", 1)];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</div><p data-v-cb7a46ca>Обменяй ${ssrInterpolate(__props.rules.count)} вещей одной редкости на одну уровнем выше. Легендарные вещи выпадают только из паков.</p><div class="recipes" role="group" aria-label="Выбери рецепт" data-v-cb7a46ca><!--[-->`);
				ssrRenderList(unref(recipes), (r) => {
					_push(`<button${ssrRenderAttr("aria-pressed", unref(recipe).source === r.source)}${includeBooleanAttr(__props.busy) ? " disabled" : ""} style="${ssrRenderStyle({ "--tone": unref(rarities)[r.source].color })}" data-v-cb7a46ca><span class="pair" data-v-cb7a46ca><span data-v-cb7a46ca>${ssrInterpolate(__props.rules.count)} × ${ssrInterpolate(unref(rarities)[r.source].label)}</span>`);
					_push(ssrRenderComponent(unref(ArrowRight), {
						size: 16,
						class: "text-muted",
						"aria-hidden": "true"
					}, null, _parent));
					_push(`<span style="${ssrRenderStyle({ color: unref(rarities)[r.target].color })}" data-v-cb7a46ca>1 × ${ssrInterpolate(unref(rarities)[r.target].label)}</span></span><span class="stock" data-v-cb7a46ca>Доступно ${ssrInterpolate(r.count)} `);
					if (r.count >= __props.rules.count) _push(ssrRenderComponent(unref(Check), {
						size: 16,
						class: "text-accent"
					}, null, _parent));
					else _push(`<!---->`);
					_push(`</span></button>`);
				});
				_push(`<!--]--></div><div class="workbench" data-v-cb7a46ca><div class="materials" data-v-cb7a46ca><div class="heading" data-v-cb7a46ca><h3 aria-live="polite" data-v-cb7a46ca>Выбрано ${ssrInterpolate(unref(selected).length)} из ${ssrInterpolate(__props.rules.count)}</h3><button class="clear"${includeBooleanAttr(!unref(selected).length || __props.busy) ? " disabled" : ""} data-v-cb7a46ca>Сбросить</button></div><ol class="sockets" data-v-cb7a46ca><!--[-->`);
				ssrRenderList(unref(selected), (item) => {
					_push(`<li data-v-cb7a46ca><button${includeBooleanAttr(__props.busy) ? " disabled" : ""}${ssrRenderAttr("aria-label", "Убрать " + unref(slots)[item.slot] + " «" + unref(itemName)(item) + "»")}${ssrRenderAttr("title", unref(slots)[item.slot] + " «" + unref(itemName)(item) + "»")} data-v-cb7a46ca>`);
					if (item.slot === "background") _push(ssrRenderComponent(ShopScene_default, {
						class: "absolute inset-0 size-full",
						art: item,
						still: ""
					}, null, _parent));
					else if (item.slot === "frame") _push(ssrRenderComponent(StyledAvatar_default, {
						id: __props.seed,
						frame: item,
						class: "size-3/4"
					}, null, _parent));
					else _push(`<b${ssrRenderAttrs(mergeProps({ ref_for: true }, unref(nickAttrs)(item), { class: "text-xl" }))} data-v-cb7a46ca>Aa</b>`);
					_push(ssrRenderComponent(unref(X), {
						class: "cross",
						size: 16
					}, null, _parent));
					_push(`</button></li>`);
				});
				_push(`<!--]--><!--[-->`);
				ssrRenderList(__props.rules.count - unref(selected).length, (n) => {
					_push(`<li aria-hidden="true" data-v-cb7a46ca>${ssrInterpolate(unref(selected).length + n)}</li>`);
				});
				_push(`<!--]--></ol><button class="btn secondary"${includeBooleanAttr(!unref(extras).length || __props.busy) ? " disabled" : ""} data-v-cb7a46ca>`);
				_push(ssrRenderComponent(unref(Layers), { size: 17 }, null, _parent));
				_push(`Добавить дубликаты`);
				if (unref(extras).length) _push(`<span data-v-cb7a46ca>+${ssrInterpolate(unref(extras).length)}</span>`);
				else _push(`<!---->`);
				_push(`</button><p data-v-cb7a46ca>Автоподбор оставит по одной копии каждого дизайна. Надетые вещи защищены.</p></div><div class="output" data-v-cb7a46ca>`);
				_push(ssrRenderComponent(unref(PackageOpen), {
					class: "box",
					size: 44,
					"stroke-width": 1.5
				}, null, _parent));
				_push(`<h3 data-v-cb7a46ca>${ssrInterpolate(unref(rarities)[unref(recipe).target].label)} предмет</h3><p data-v-cb7a46ca>Тип и коллекция случайны. Может выпасть дубликат.</p><button class="btn primary"${includeBooleanAttr(!unref(full) || __props.busy) ? " disabled" : ""} data-v-cb7a46ca>`);
				_push(ssrRenderComponent(unref(Hammer), { size: 18 }, null, _parent));
				_push(`${ssrInterpolate(unref(full) ? "Перейти к крафту" : "Осталось выбрать " + (__props.rules.count - unref(selected).length))}</button></div></div>`);
				if (unref(error) && !unref(reviewing)) _push(`<p class="error" role="alert" data-v-cb7a46ca>${ssrInterpolate(unref(error))}</p>`);
				else _push(`<!---->`);
				_push(`<div class="heading selection" data-v-cb7a46ca><h3 data-v-cb7a46ca>Вещи для крафта · ${ssrInterpolate(unref(recipe).count)}</h3>`);
				if (unref(full)) {
					_push(`<button class="ready"${includeBooleanAttr(__props.busy) ? " disabled" : ""} data-v-cb7a46ca>Проверить набор `);
					_push(ssrRenderComponent(unref(ArrowRight), { size: 16 }, null, _parent));
					_push(`</button>`);
				} else if (unref(selected).length) _push(`<span class="text-sm text-muted" data-v-cb7a46ca>Выбрано ${ssrInterpolate(unref(selected).length)} / ${ssrInterpolate(__props.rules.count)}</span>`);
				else _push(`<span class="text-sm text-muted" data-v-cb7a46ca>Можно смешивать коллекции и типы вещей</span>`);
				_push(`</div>`);
				if (unref(groups).length) {
					_push(`<ul class="cards" data-v-cb7a46ca><!--[-->`);
					ssrRenderList(unref(groups), (group) => {
						_push(`<li class="${ssrRenderClass({ picked: group.chosen.length })}" data-v-cb7a46ca>`);
						_push(ssrRenderComponent(ShopItem_default, {
							item: group.item,
							count: group.available.length,
							name: __props.name,
							seed: __props.seed
						}, null, _parent));
						_push(`<div class="stepper" data-v-cb7a46ca><button${includeBooleanAttr(!group.chosen.length || __props.busy) ? " disabled" : ""}${ssrRenderAttr("aria-label", "Убрать " + unref(slots)[group.item.slot] + " «" + unref(itemName)(group.item) + "»")} data-v-cb7a46ca>`);
						_push(ssrRenderComponent(unref(Minus), { size: 17 }, null, _parent));
						_push(`</button><span data-v-cb7a46ca>${ssrInterpolate(group.chosen.length)} / ${ssrInterpolate(group.available.length)}</span><button${includeBooleanAttr(!group.next || unref(full) || __props.busy) ? " disabled" : ""}${ssrRenderAttr("aria-label", "Добавить " + unref(slots)[group.item.slot] + " «" + unref(itemName)(group.item) + "»")} data-v-cb7a46ca>`);
						_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent));
						_push(`</button></div></li>`);
					});
					_push(`<!--]--></ul>`);
				} else {
					_push(`<p class="empty" data-v-cb7a46ca>Нет свободных вещей этой редкости. Выбери другой рецепт или `);
					_push(ssrRenderNuxtLink(NuxtLink, { to: "/shop" }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`открой пак`);
							else return [createTextVNode("открой пак")];
						}),
						_: 1
					}, _parent));
					_push(`.</p>`);
				}
				_push(`<dialog aria-labelledby="craft-title" data-v-cb7a46ca><h2 id="craft-title" tabindex="-1" data-v-cb7a46ca>${ssrInterpolate(unref(result) ? "Предмет создан!" : "Подтвердить крафт?")}</h2>`);
				if (unref(result)) {
					_push(`<!--[--><div class="prize" style="${ssrRenderStyle({ "--glow": unref(rarities)[unref(result).rarity].color })}" data-v-cb7a46ca>`);
					_push(ssrRenderComponent(ShopItem_default, {
						item: unref(result),
						name: __props.name,
						seed: __props.seed
					}, null, _parent));
					_push(`</div><p role="status" class="text-center" data-v-cb7a46ca>Коллекция «${ssrInterpolate(unref(themes)[unref(result).theme].title)}» · Вещь уже в инвентаре</p><div class="actions" data-v-cb7a46ca>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/inventory",
						class: "btn secondary"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Мои вещи`);
							else return [createTextVNode("Мои вещи")];
						}),
						_: 1
					}, _parent));
					_push(`<button class="btn primary" data-v-cb7a46ca>Крафтить ещё</button></div><!--]-->`);
				} else {
					_push(`<!--[--><p data-v-cb7a46ca>Эти ${ssrInterpolate(__props.rules.count)} вещей исчезнут навсегда. Взамен ты получишь один случайный предмет редкости «${ssrInterpolate(unref(rarities)[unref(recipe).target].label)}».</p><ul class="review" data-v-cb7a46ca><!--[-->`);
					ssrRenderList(unref(summary), (group) => {
						_push(`<li data-v-cb7a46ca><span data-v-cb7a46ca>${ssrInterpolate(unref(slots)[group.item.slot])} «${ssrInterpolate(unref(itemName)(group.item))}» `);
						if (group.chosen.length === group.total) _push(`<small data-v-cb7a46ca>Последняя копия</small>`);
						else _push(`<!---->`);
						_push(`</span><b data-v-cb7a46ca>×${ssrInterpolate(group.chosen.length)}</b></li>`);
					});
					_push(`<!--]--></ul><p data-v-cb7a46ca>Находки останутся в «Коллекциях». Кристаллы за обмен не списываются.</p>`);
					if (unref(error)) _push(`<p class="error" role="alert" data-v-cb7a46ca>${ssrInterpolate(unref(error))}</p>`);
					else _push(`<!---->`);
					_push(`<div class="actions" data-v-cb7a46ca><button class="btn secondary"${includeBooleanAttr(unref(sending)) ? " disabled" : ""} autofocus data-v-cb7a46ca>Отмена</button><button class="btn primary"${includeBooleanAttr(__props.busy || unref(sending)) ? " disabled" : ""} data-v-cb7a46ca>`);
					_push(ssrRenderComponent(unref(Hammer), { size: 18 }, null, _parent));
					_push(`${ssrInterpolate(unref(sending) ? "Создаём…" : "Создать предмет")}</button></div><!--]-->`);
				}
				_push(`</dialog></section>`);
			} else _push(`<!---->`);
		};
	}
});
// app/components/InventoryCraft.vue
var _sfc_setup$4 = InventoryCraft_vue_vue_type_script_setup_true_lang_default.setup;
InventoryCraft_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/InventoryCraft.vue");
	return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
var InventoryCraft_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(InventoryCraft_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-cb7a46ca"]]), { __name: "InventoryCraft" });
// app/components/LevelFrameWardrobe.vue?vue&type=script&setup=true&lang.ts
var LevelFrameWardrobe_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "LevelFrameWardrobe",
	__ssrInlineRender: true,
	props: {
		frames: {},
		seed: {},
		equipped: {},
		disabled: { type: Boolean }
	},
	emits: ["select"],
	setup(__props) {
		const route = useRoute();
		const selected = computed(() => Number(route.query.frame));
		const shelf = ref();
		function reveal() {
			if (!selected.value) return;
			const target = shelf.value?.querySelector("[data-selected]");
			target?.focus({ preventScroll: true });
			target?.scrollIntoView({ block: "center" });
		}
		watch(selected, reveal, { flush: "post" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				ref_key: "shelf",
				ref: shelf,
				class: "trophies",
				"aria-labelledby": "frames-title"
			}, _attrs))} data-v-1aa186e8><h2 id="frames-title" data-v-1aa186e8> Рамки за уровни <span data-v-1aa186e8>${ssrInterpolate(__props.frames.length)} / ${ssrInterpolate(__props.frames[0]?.tier?.steps)}</span></h2><p data-v-1aa186e8>`);
			_push(ssrRenderComponent(unref(ShieldCheck), { size: 16 }, null, _parent));
			_push(`Нельзя продать или использовать в крафте</p><div class="cases" data-v-1aa186e8><!--[-->`);
			ssrRenderList(__props.frames, (frame) => {
				_push(`<button${ssrRenderAttr("data-selected", frame.frameLevel === unref(selected) || void 0)}${includeBooleanAttr(__props.disabled) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", frame.frameLevel === __props.equipped)} data-v-1aa186e8><small data-v-1aa186e8>Уровень ${ssrInterpolate(frame.frameLevel)}</small>`);
				_push(ssrRenderComponent(StyledAvatar_default, {
					id: __props.seed,
					"level-frame": frame.frameLevel,
					class: "size-16"
				}, null, _parent));
				_push(`<strong data-v-1aa186e8>${ssrInterpolate(frame.title)}</strong><span data-v-1aa186e8>`);
				if (frame.frameLevel === __props.equipped) _push(ssrRenderComponent(unref(Check), { size: 15 }, null, _parent));
				else _push(`<!---->`);
				_push(`${ssrInterpolate(frame.frameLevel === __props.equipped ? "Снять" : "Надеть")}</span></button>`);
			});
			_push(`<!--]--></div></section>`);
		};
	}
});
// app/components/LevelFrameWardrobe.vue
var _sfc_setup$3 = LevelFrameWardrobe_vue_vue_type_script_setup_true_lang_default.setup;
LevelFrameWardrobe_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/LevelFrameWardrobe.vue");
	return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
var LevelFrameWardrobe_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(LevelFrameWardrobe_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1aa186e8"]]), { __name: "LevelFrameWardrobe" });
// app/components/InventoryActions.vue?vue&type=script&setup=true&lang.ts
var InventoryActions_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "InventoryActions",
	__ssrInlineRender: true,
	props: {
		keep: {},
		count: {},
		disabled: { type: Boolean }
	},
	emits: ["sell"],
	setup(__props, { emit: __emit }) {
		const root = ref();
		const open = ref(false);
		function outside(event) {
			if (!root.value?.contains(event.target)) open.value = false;
		}
		watch(open, (shown, _, cleanup) => {
			if (!shown) return;
			(void 0).addEventListener("pointerdown", outside);
			(void 0).addEventListener("focusin", outside);
			cleanup(() => {
				(void 0).removeEventListener("pointerdown", outside);
				(void 0).removeEventListener("focusin", outside);
			});
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				ref_key: "root",
				ref: root,
				class: "menu"
			}, _attrs))} data-v-61a1b351><button class="more"${ssrRenderAttr("aria-label", `Действия · ${unref(slots)[__props.keep.slot]} «${unref(itemName)(__props.keep)}»`)}${ssrRenderAttr("aria-expanded", unref(open))} data-v-61a1b351>`);
			_push(ssrRenderComponent(unref(Ellipsis), { size: 21 }, null, _parent));
			_push(`</button>`);
			if (unref(open)) {
				_push(`<div class="dropdown" data-v-61a1b351><button${includeBooleanAttr(__props.disabled || !__props.count) ? " disabled" : ""} data-v-61a1b351> Продать дубликаты `);
				if (__props.count) {
					_push(`<span class="reward" data-v-61a1b351>+${ssrInterpolate(__props.count)} `);
					_push(ssrRenderComponent(CrystalIcon_default, { class: "size-4" }, null, _parent));
					_push(`</span>`);
				} else _push(`<!---->`);
				_push(`</button>`);
				if (!__props.count) _push(`<p data-v-61a1b351>Нет дубликатов</p>`);
				else if (__props.keep.serial) _push(`<p data-v-61a1b351>Останется №${ssrInterpolate(__props.keep.serial)}${ssrInterpolate(__props.keep.equipped ? " · Надето" : "")}. Остальные номера сгорят.</p>`);
				else _push(`<p data-v-61a1b351>${ssrInterpolate(__props.keep.equipped ? "Надетая вещь останется" : "Останется 1 шт.")}</p>`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/InventoryActions.vue
var _sfc_setup$2 = InventoryActions_vue_vue_type_script_setup_true_lang_default.setup;
InventoryActions_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/InventoryActions.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var InventoryActions_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(InventoryActions_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-61a1b351"]]), { __name: "InventoryActions" });
// app/components/PackReveal.vue?vue&type=script&setup=true&lang.ts
var PackReveal_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PackReveal",
	__ssrInlineRender: true,
	props: { drops: {} },
	emits: ["done"],
	setup(__props, { emit: __emit }) {
		const backs = computed(() => __props.drops.length <= 3 ? __props.drops : Array.from({ length: 5 }, (_, i) => __props.drops.slice(i * 3, i * 3 + 3).reduce((a, b) => tiers.indexOf(a.rarity) >= tiers.indexOf(b.rarity) ? a : b)));
		useTemplateRef("cards");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "opening-stage" }, _attrs))} data-v-00139815><div class="${ssrRenderClass([{ bulk: unref(backs).length === 5 }, "stage"])}" aria-hidden="true" data-v-00139815><div class="burst" data-v-00139815></div><!--[-->`);
			ssrRenderList(unref(backs), (item, i) => {
				_push(`<div class="back" style="${ssrRenderStyle({
					"--glow": unref(rarities)[item.rarity].color,
					"--n": i - (unref(backs).length - 1) / 2
				})}" data-v-00139815><img${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="" data-v-00139815></div>`);
			});
			_push(`<!--]--><div class="pouch" data-v-00139815>`);
			_push(ssrRenderComponent(ShopPack_default, { opening: "" }, null, _parent));
			_push(`</div><!--[-->`);
			ssrRenderList(24, (n) => {
				_push(`<i style="${ssrRenderStyle({
					"--angle": n * 15 + "deg",
					"--distance": 8 + n % 3 * 2 + "rem"
				})}" data-v-00139815></i>`);
			});
			_push(`<!--]--></div><button class="btn secondary" data-v-00139815>Пропустить</button></div>`);
		};
	}
});
// app/components/PackReveal.vue
var _sfc_setup$1 = PackReveal_vue_vue_type_script_setup_true_lang_default.setup;
PackReveal_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PackReveal.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var PackReveal_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(PackReveal_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-00139815"]]), { __name: "PackReveal" });
// app/modules/inventory/useInventoryFilters.ts
function useInventoryFilters(items) {
	const filter = ref("all");
	const rarity = ref("all");
	const selectedCopies = ref({});
	const stacks = computed(() => stackInventory(items.value, selectedCopies.value));
	const keptSerials = computed(() => stacks.value.filter(({ copies, keep }) => copies.length > 1 && keep.serial).map(({ keep }) => `${slots[keep.slot].toLowerCase()} «${itemName(keep)}» №${keep.serial}`));
	const visible = computed(() => stacks.value.filter(({ item }) => (filter.value === "all" || item.slot === filter.value) && (rarity.value === "all" || item.rarity === rarity.value)));
	const equipped = computed(() => items.value.filter((item) => item.equipped));
	return {
		filter,
		rarity,
		selectedCopies,
		stacks,
		keptSerials,
		visible,
		equipped,
		outfit: computed(() => Object.fromEntries(equipped.value.map((i) => [i.slot, i])))
	};
}
// app/modules/inventory/useCrafting.ts
function useCrafting(state) {
	const { api, scheduleProgressRefresh } = useSession();
	const { inventory, busy, error, loadError, owner, sold, selectedCopies, load, begin, isCurrent } = state;
	async function craft(ingredients) {
		if (busy.value || !inventory.value?.craftRevision || !owner.value || loadError.value) return;
		const current = begin();
		busy.value = true;
		sold.value = void 0;
		error.value = "";
		try {
			const body = {
				ingredients,
				revision: inventory.value.craftRevision
			};
			const result = await api("/progress/inventory/craft", body);
			if (!isCurrent(current)) return;
			inventory.value = result;
			selectedCopies.value = {};
			scheduleProgressRefresh();
			return result.items.find((item) => item.id === result.crafted);
		} catch (e) {
			if (!isCurrent(current)) return;
			if (e instanceof ApiError && ["INVENTORY_CHANGED", "INVALID_CRAFT"].includes(e.code)) {
				busy.value = false;
				await load();
			}
			throw e;
		} finally {
			if (isCurrent(current)) busy.value = false;
		}
	}
	return { craft };
}
// app/modules/inventory/useSellDuplicates.ts
function useSellDuplicates(inventory, filters) {
	const { api } = useSession();
	const { stacks, selectedCopies } = filters;
	const selling = ref(false);
	const sold = ref();
	const sale = computed(() => inventory.value?.duplicateSale);
	async function sell(keeper) {
		if (!sale.value) return;
		selling.value = !keeper;
		const quote = sale.value.quote;
		const request = keeper ? {
			quote,
			keepId: keeper.id
		} : {
			quote,
			keep: stacks.value.map(({ keep }) => keep.id)
		};
		const result = await api((keeper ? "/progress/inventory/sell-stack" : "/progress/inventory/sell-duplicates") + "?view=stacks", request);
		return () => {
			inventory.value = result;
			sold.value = result.sold;
			if (keeper) {
				const stack = stacks.value.find(({ keep }) => keep.id === keeper.id);
				if (stack) delete selectedCopies.value[stack.key];
			} else selectedCopies.value = {};
		};
	}
	return {
		sale,
		selling,
		sold,
		sell
	};
}
// app/modules/shop/usePackOpening.ts
function usePackOpening(catalog, inventory, items) {
	const { api } = useSession();
	const active = ref();
	const revealing = ref(false);
	const tier = ref("rare");
	const waitSeconds = ref(0);
	let waitTimer;
	function waitForPack(seconds) {
		const until = Date.now() + seconds * 1e3;
		waitSeconds.value = seconds;
		waitTimer = (void 0).setInterval(() => {
			waitSeconds.value = Math.max(0, Math.ceil((until - Date.now()) / 1e3));
			if (!waitSeconds.value) (void 0).clearInterval(waitTimer);
		}, 1e3);
	}
	const order = ref();
	const freePacks = computed(() => inventory.value?.freePacks ?? 0);
	function priceFor(count) {
		return Math.max(0, count - freePacks.value) * (catalog.value?.price ?? 0);
	}
	const received = shallowRef([]);
	const byId = computed(() => new Map(items.value.map((item) => [item.id, item])));
	const drops = computed(() => received.value.map((item) => byId.value.get(item.id) ?? item));
	async function openPack(count) {
		if (!catalog.value || !inventory.value || catalog.value.pack !== "mixed" || count === 5 && catalog.value.bulkSize !== 5) return;
		order.value ??= {
			price: priceFor(count),
			...inventory.value.freePacks !== void 0 && { free: Math.min(freePacks.value, count) },
			...count === 5 && { count },
			opened: inventory.value.opened,
			order: crypto.randomUUID()
		};
		const result = await api("/progress/shop/open?view=stacks", order.value);
		return () => {
			inventory.value = result;
			received.value = (result.received ?? []).map((id) => byId.value.get(id)).filter((item) => !!item);
			revealing.value = drops.value.length === 3 * count && !(void 0).matchMedia("(prefers-reduced-motion: reduce)").matches;
			order.value = void 0;
		};
	}
	return {
		active,
		tier,
		revealing,
		waitSeconds,
		waitForPack,
		order,
		received,
		drops,
		bundles: computed(() => Array.from({ length: Math.ceil(drops.value.length / 3) }, (_, i) => drops.value.slice(i * 3, i * 3 + 3))),
		stock: computed(() => catalog.value?.editions.filter((e) => e.theme === active.value) ?? []),
		freePacks,
		priceFor,
		openPack
	};
}
// app/modules/inventory/useInventory.ts
function useInventory(wardrobe) {
	const { api, account, progress, ready, scheduleProgressRefresh } = useSession();
	const route = useRoute();
	const catalog = shallowRef();
	const packThemes = computed(() => {
		const data = catalog.value;
		return data ? collections.filter((theme) => data.editions.some((e) => e.theme === theme)) : collections;
	});
	const inventory = shallowRef();
	const dialog = ref();
	const loadError = ref("");
	const error = ref("");
	const busy = ref(false);
	const balance = computed(() => inventory.value?.balance ?? progress.value?.wallet?.balance);
	const seed = computed(() => progress.value?.wallet?.avatarSeed || account.value?.publicId || "gora-shop");
	const nickname = computed(() => account.value?.nickname || (account.value ? "Игрок " + account.value.publicId.slice(0, 6).toUpperCase() : "GORA"));
	const items = computed(() => inventory.value?.items ?? []);
	const badges = computed(() => progress.value?.achievements.filter(isCollectionAchievement) ?? []);
	const filters = useInventoryFilters(items);
	const { selectedCopies, outfit } = filters;
	const { sale, selling, sold, sell } = useSellDuplicates(inventory, filters);
	const { active, tier, revealing, waitSeconds, waitForPack, order, received, drops, bundles, stock, freePacks, priceFor, openPack } = usePackOpening(catalog, inventory, items);
	const owner = computed(() => ready.value ? account.value?.id : void 0);
	const short = computed(() => Math.max(0, priceFor(1) - (balance.value ?? 0)));
	const login = computed(() => account.value?.mustChangePassword ? "/change-password" : "/login?next=" + (wardrobe ? "inventory" : "shop"));
	let revision = 0;
	async function load() {
		const current = ++revision;
		loadError.value = "";
		try {
			const [data, closet] = await Promise.all([api("/progress/shop"), owner.value && !account.value?.mustChangePassword ? api(route.query.tab === "craft" ? "/progress/inventory" : "/progress/inventory?view=stacks") : void 0]);
			if (current !== revision) return;
			catalog.value = data;
			inventory.value = closet;
		} catch (e) {
			if (current === revision) loadError.value = errorText(e);
		}
	}
	watch([
		ready,
		owner,
		() => progress.value?.wallet?.resetVersion
	], () => {
		if (inventory.value) dialog.value?.close();
		received.value = [];
		revealing.value = false;
		inventory.value = void 0;
		selectedCopies.value = {};
		selling.value = false;
		sold.value = void 0;
		error.value = "";
		busy.value = false;
		order.value = void 0;
		if (ready.value) load();
	});
	watch(() => progress.value?.wallet, (wallet, old) => {
		if (!wallet || !old || busy.value || !owner.value || order.value) return;
		if (wallet.inventoryVersion !== old.inventoryVersion || wallet.balance !== inventory.value?.balance || wallet.freePacks !== inventory.value?.freePacks || wallet.outfit?.levelFrame !== inventory.value?.equippedLevelFrame || slotKeys.some((slot) => {
			const equipped = outfit.value[slot];
			const style = wallet.outfit?.[slot];
			return style?.theme !== equipped?.theme || style?.rarity !== equipped?.rarity;
		})) load();
	});
	function refreshStock() {
		const current = revision;
		api("/progress/shop").then((data) => {
			if (current === revision) catalog.value = data;
		}).catch(() => {});
	}
	function inspect() {
		if (catalog.value) refreshStock();
		active.value = collections[0];
		received.value = [];
		error.value = "";
		tier.value = "legendary";
		order.value = void 0;
		dialog.value?.showModal();
		if (dialog.value) dialog.value.scrollTop = 0;
	}
	function dismiss() {
		if (busy.value) return;
		dialog.value?.close();
	}
	function reset() {
		if (order.value) load();
		revealing.value = false;
		active.value = void 0;
		order.value = void 0;
		error.value = "";
		received.value = [];
	}
	const { craft } = useCrafting({
		inventory,
		busy,
		error,
		loadError,
		owner,
		sold,
		selectedCopies,
		load,
		begin: () => ++revision,
		isCurrent: (current) => current === revision
	});
	async function change(item, keeper) {
		if (busy.value || !inventory.value || !catalog.value || !owner.value) return;
		if (order.value && item !== (order.value.count ?? 1)) return;
		if (typeof item === "number" && (!active.value || waitSeconds.value)) return;
		const current = ++revision;
		error.value = "";
		sold.value = void 0;
		busy.value = true;
		try {
			if (item === "sell") {
				const apply = await sell(keeper);
				if (!apply || current !== revision) return;
				apply();
			} else if (typeof item === "number") {
				const apply = await openPack(item);
				if (!apply || current !== revision) return;
				apply();
				dialog.value?.scrollTo(0, 0);
				refreshStock();
			} else {
				const reward = "frameLevel" in item;
				const result = await api("/progress/inventory/" + (reward ? "level-frame" : "equip") + (wardrobe ? "?view=stacks" : ""), reward ? {
					frameLevel: item.frameLevel,
					equipped: inventory.value.equippedLevelFrame !== item.frameLevel
				} : {
					id: item.id,
					equipped: !item.equipped
				});
				if (current !== revision) return;
				inventory.value = result;
			}
			scheduleProgressRefresh();
		} catch (e) {
			if (current !== revision) return;
			if (e instanceof ApiError && e.code === "INVENTORY_CHANGED") {
				error.value = "Инвентарь изменился. Проверь состав и сумму перед продажей.";
				busy.value = selling.value = false;
				load();
			} else if (typeof item === "number" && e instanceof ApiError && e.status === 429) waitForPack(e.retryAfterSeconds ?? 5);
			else if (e instanceof ApiError && ["ORDER_CHANGED", "INSUFFICIENT_CRYSTALS"].includes(e.code)) {
				error.value = e.code === "ORDER_CHANGED" ? "Покупки или цена изменились. Проверь баланс и подтверди заново." : "Не хватает кристаллов.";
				order.value = void 0;
				busy.value = false;
				load();
			} else error.value = order.value ? "Не удалось подтвердить покупку. Повтори этот запрос без двойного списания." : errorText(e);
		} finally {
			if (current === revision) busy.value = selling.value = false;
		}
	}
	return {
		account,
		ready,
		inventory,
		catalog,
		packThemes,
		dialog,
		loadError,
		error,
		busy,
		balance,
		seed,
		nickname,
		items,
		badges,
		active,
		tier,
		revealing,
		waitSeconds,
		order,
		drops,
		bundles,
		stock,
		short,
		freePacks,
		priceFor,
		login,
		load,
		inspect,
		dismiss,
		reset,
		change,
		craft,
		sale,
		selling,
		sold,
		...filters
	};
}
// app/components/CosmeticShop.vue?vue&type=script&setup=true&lang.ts
var CosmeticShop_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CosmeticShop",
	__ssrInlineRender: true,
	props: { wardrobe: {
		type: Boolean,
		default: false
	} },
	setup(__props) {
		const route = useRoute();
		const album = computed(() => route.query.tab === "collections");
		const { allowed } = useAvailability();
		const crafting = computed(() => route.query.tab === "craft");
		const { state: legal } = useLegal();
		const { account, ready, inventory, catalog, packThemes, loadError, error, busy, balance, seed, nickname, items, badges, active, tier, revealing, waitSeconds, order, drops, bundles, stock, short, priceFor, freePacks, login, dismiss, change, craft, sale, selling, sold, filter, rarity, stacks, keptSerials, visible, equipped, outfit } = useInventory(__props.wardrobe);
		const total = computed(() => (inventory.value?.totalItems ?? items.value.length) + (inventory.value?.levelFrames?.length ?? 0));
		const { progress } = useSession();
		const earnedFrames = computed(() => (progress.value?.achievements ?? []).filter((a) => a.frameLevel && inventory.value?.levelFrames?.includes(a.frameLevel)));
		function count(key, copies) {
			return inventory.value?.stackSizes?.[key] ?? copies.length;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ class: "shell catalog cosmetics" }, _attrs))} data-v-fa3c195b><header class="shop-head" data-v-fa3c195b><h1 class="page-title" data-v-fa3c195b>`);
			if (__props.wardrobe) _push(ssrRenderComponent(unref(Backpack), null, null, _parent));
			else _push(ssrRenderComponent(unref(ShoppingBag), null, null, _parent));
			_push(`${ssrInterpolate(__props.wardrobe ? "Инвентарь" : "Магазин")}</h1><div class="flex flex-wrap items-center gap-4" data-v-fa3c195b>`);
			if (__props.wardrobe && unref(freePacks) && unref(allowed)("shop")) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/shop",
				class: "gifts"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Gift), { size: 18 }, null, _parent, _scopeId));
						_push(`Бесплатных паков · ${ssrInterpolate(unref(freePacks))}`);
					} else return [createVNode(unref(Gift), { size: 18 }), createTextVNode("Бесплатных паков · " + toDisplayString(unref(freePacks)), 1)];
				}),
				_: 1
			}, _parent));
			else if (!__props.wardrobe && unref(freePacks)) {
				_push(`<span class="gifts" data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(Gift), { size: 18 }, null, _parent));
				_push(`Бесплатных паков · ${ssrInterpolate(unref(freePacks))}</span>`);
			} else _push(`<!---->`);
			if (unref(balance) !== void 0) {
				_push(`<span class="funds" title="Баланс кристаллов" data-v-fa3c195b>`);
				_push(ssrRenderComponent(CrystalIcon_default, { class: "size-6" }, null, _parent));
				_push(`${ssrInterpolate(unref(balance).toLocaleString("ru-RU"))}</span>`);
			} else _push(`<!---->`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				class: "btn secondary",
				to: __props.wardrobe ? "/shop" : "/inventory"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (__props.wardrobe) _push(ssrRenderComponent(unref(ShoppingBag), { size: 18 }, null, _parent, _scopeId));
						else _push(ssrRenderComponent(unref(Backpack), { size: 18 }, null, _parent, _scopeId));
						_push(` ${ssrInterpolate(__props.wardrobe ? "Магазин" : "Инвентарь")}`);
						if (!__props.wardrobe && unref(total)) _push(`<span class="text-muted" data-v-fa3c195b${_scopeId}>${ssrInterpolate(unref(total))}</span>`);
						else _push(`<!---->`);
					} else return [
						__props.wardrobe ? (openBlock(), createBlock(unref(ShoppingBag), {
							key: 0,
							size: 18
						})) : (openBlock(), createBlock(unref(Backpack), {
							key: 1,
							size: 18
						})),
						createTextVNode(" " + toDisplayString(__props.wardrobe ? "Магазин" : "Инвентарь"), 1),
						!__props.wardrobe && unref(total) ? (openBlock(), createBlock("span", {
							key: 2,
							class: "text-muted"
						}, toDisplayString(unref(total)), 1)) : createCommentVNode("", true)
					];
				}),
				_: 1
			}, _parent));
			_push(`</div></header>`);
			if (unref(loadError)) _push(`<p role="alert" class="issue" data-v-fa3c195b>${ssrInterpolate(unref(loadError))} <button class="underline" data-v-fa3c195b>Повторить</button></p>`);
			else _push(`<!---->`);
			if (!__props.wardrobe) {
				_push(`<!--[--><article class="pack-hero" data-v-fa3c195b><div class="showcase" aria-hidden="true" data-v-fa3c195b><div class="orbit" data-v-fa3c195b></div><div class="featured-pack" data-v-fa3c195b>`);
				_push(ssrRenderComponent(ShopPack_default, null, null, _parent));
				_push(`</div></div><div class="copy" data-v-fa3c195b><small data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(Layers), { size: 16 }, null, _parent));
				_push(`${ssrInterpolate(unref(packThemes).length)} коллекций · 3 предмета</small><h2 data-v-fa3c195b>Универсальный пак</h2><p data-v-fa3c195b> Внутри рамка аватара, фон профиля и цвет ника. У каждой вещи своя случайная коллекция и редкость. </p><button class="btn primary" data-v-fa3c195b> Посмотреть пак `);
				if (unref(freePacks)) _push(`<span class="cost" data-v-fa3c195b>Бесплатно</span>`);
				else if (unref(catalog)) {
					_push(`<span class="cost" data-v-fa3c195b>`);
					_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
					_push(`${ssrInterpolate(unref(catalog).price)}</span>`);
				} else _push(`<!---->`);
				_push(ssrRenderComponent(unref(ChevronRight), { size: 18 }, null, _parent));
				_push(`</button></div></article><section class="info" data-v-fa3c195b><h2 data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Шансы выпадения</h2><ul class="chance-row" data-v-fa3c195b><!--[-->`);
				ssrRenderList(unref(tiers), (key) => {
					_push(`<li style="${ssrRenderStyle({ color: unref(rarities)[key].color })}" data-v-fa3c195b>${ssrInterpolate(unref(rarities)[key].label)} <b data-v-fa3c195b>${ssrInterpolate(unref(catalog) ? unref(catalog).chances[key] + "%" : "…")}</b></li>`);
				});
				_push(`<!--]--></ul><p data-v-fa3c195b> Для каждого предмета коллекция выбирается отдельно. Шанс каждой серии — 1 из ${ssrInterpolate(unref(packThemes).length)}. У каждого легендарного дизайна всего 50 экземпляров. Когда они закончатся, вместо легендарной вещи выпадет эпическая. </p></section><div class="notes" data-v-fa3c195b><p data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(Gift), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`За каждый новый уровень со второго получаешь бесплатный пак, за каждый пятый — сразу три. Сначала расходуются бесплатные паки. Если их меньше пяти, при открытии пяти ты платишь только за недостающие. </p><p data-v-fa3c195b>`);
				_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
				_push(`<span data-v-fa3c195b>За каждые 5 XP в играх и тестах ты получаешь 1 кристалл. `);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/games" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`К играм →`);
						else return [createTextVNode("К играм →")];
					}),
					_: 1
				}, _parent));
				_push(`</span></p><p data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Первый пак даёт 15 XP. За первую вещь из каждой коллекции, кроме «Полярной ночи», «Неон-сити» и «Затерянного храма», получишь по 20 XP. Собери все 15 вещей любой коллекции и получи её достижение и 100 XP. Надень вещи всех трёх типов и получи ещё 25 XP. За первое открытие пяти паков сразу получишь достижение «Дай пять!» и 25 XP. </p></div><!--]-->`);
			} else if (unref(inventory)) {
				_push(`<!--[--><nav class="inventory-tabs" aria-label="Разделы инвентаря" data-v-fa3c195b>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/inventory",
					class: { selected: !unref(album) && !unref(crafting) },
					"aria-current": !unref(album) && !unref(crafting) ? "page" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Backpack), { size: 17 }, null, _parent, _scopeId));
							_push(`Мои вещи `);
						} else return [createVNode(unref(Backpack), { size: 17 }), createTextVNode("Мои вещи ")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/inventory?tab=collections",
					class: { selected: unref(album) },
					"aria-current": unref(album) ? "page" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Layers), { size: 17 }, null, _parent, _scopeId));
							_push(`Коллекции `);
						} else return [createVNode(unref(Layers), { size: 17 }), createTextVNode("Коллекции ")];
					}),
					_: 1
				}, _parent));
				if (unref(allowed)("craft")) _push(ssrRenderNuxtLink(NuxtLink, {
					to: "/inventory?tab=craft",
					class: { selected: unref(crafting) },
					"aria-current": unref(crafting) ? "page" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Hammer), { size: 17 }, null, _parent, _scopeId));
							_push(`Крафт `);
						} else return [createVNode(unref(Hammer), { size: 17 }), createTextVNode("Крафт ")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</nav>`);
				if (unref(album)) _push(ssrRenderComponent(CollectionAlbum_default, {
					collected: unref(inventory).collected ?? unref(items),
					name: unref(nickname),
					seed: unref(seed),
					badges: unref(badges),
					available: unref(packThemes)
				}, null, _parent));
				else if (unref(crafting)) {
					_push(`<!--[-->`);
					if (unref(catalog)?.craft && unref(inventory).craftRevision) _push(ssrRenderComponent(InventoryCraft_default, {
						rules: unref(catalog).craft,
						items: unref(items),
						revision: unref(inventory).craftRevision,
						name: unref(nickname),
						seed: unref(seed),
						badge: unref(badges).find((b) => b.id === "craft"),
						busy: unref(busy) || !!unref(loadError),
						submit: unref(craft)
					}, null, _parent));
					else _push(`<p class="empty" data-v-fa3c195b> Крафт временно недоступен. <button class="underline" data-v-fa3c195b>Обновить</button></p>`);
					_push(`<!--]-->`);
				} else {
					_push(`<!--[--><div class="fitting" data-v-fa3c195b>`);
					if (unref(outfit).background) _push(ssrRenderComponent(ShopScene_default, {
						class: "scenery",
						art: unref(outfit).background
					}, null, _parent));
					else _push(`<!---->`);
					_push(ssrRenderComponent(StyledAvatar_default, {
						id: unref(seed),
						"level-frame": unref(inventory).equippedLevelFrame,
						frame: unref(outfit).frame,
						class: "size-20"
					}, null, _parent));
					_push(`<div class="min-w-0" data-v-fa3c195b><small data-v-fa3c195b>Твой профиль</small><strong${ssrRenderAttrs(mergeProps({ class: "break-anywhere block text-2xl" }, unref(nickAttrs)(unref(outfit).nickname)))} data-v-fa3c195b>${ssrInterpolate(unref(nickname))}</strong>`);
					if (unref(account) && unref(legal)?.visibility.profile) _push(ssrRenderNuxtLink(NuxtLink, { to: "/players/" + unref(account).publicId }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Посмотреть профиль ↗`);
							else return [createTextVNode("Посмотреть профиль ↗")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div></div>`);
					if (unref(earnedFrames).length) _push(ssrRenderComponent(LevelFrameWardrobe_default, {
						frames: unref(earnedFrames),
						seed: unref(seed),
						equipped: unref(inventory).equippedLevelFrame,
						disabled: unref(busy) || !!unref(loadError),
						onSelect: (level) => unref(change)({ frameLevel: level })
					}, null, _parent));
					else _push(`<!---->`);
					_push(`<div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm" data-v-fa3c195b><p role="status" class="text-muted" data-v-fa3c195b> Надето ${ssrInterpolate(unref(equipped).length + Number(!!unref(inventory).equippedLevelFrame))} из 3 · Вещей ${ssrInterpolate(unref(total))} · Дизайнов ${ssrInterpolate(unref(stacks).length + unref(earnedFrames).length)}</p>`);
					if (unref(badges).length) _push(ssrRenderNuxtLink(NuxtLink, {
						to: "/account?achievements=collections",
						class: "inline-flex items-center gap-1.5 py-1 font-semibold text-accent hover:underline"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(unref(Trophy), { size: 16 }, null, _parent, _scopeId));
								_push(`Достижения коллекций · ${ssrInterpolate(unref(badges).filter((b) => b.unlocked).length)} / ${ssrInterpolate(unref(badges).length)} `);
								_push(ssrRenderComponent(unref(ChevronRight), { size: 16 }, null, _parent, _scopeId));
							} else return [
								createVNode(unref(Trophy), { size: 16 }),
								createTextVNode("Достижения коллекций · " + toDisplayString(unref(badges).filter((b) => b.unlocked).length) + " / " + toDisplayString(unref(badges).length) + " ", 1),
								createVNode(unref(ChevronRight), { size: 16 })
							];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
					if (!unref(items).length) {
						_push(`<p class="empty" data-v-fa3c195b> Здесь появятся вещи из паков. `);
						_push(ssrRenderNuxtLink(NuxtLink, { to: "/shop" }, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`В магазин →`);
								else return [createTextVNode("В магазин →")];
							}),
							_: 1
						}, _parent));
						_push(`</p>`);
					} else {
						_push(`<!--[-->`);
						if (unref(sale)) {
							_push(`<div class="sale" data-v-fa3c195b><div data-v-fa3c195b><h2 class="flex items-center gap-2 font-bold" data-v-fa3c195b>`);
							_push(ssrRenderComponent(unref(Layers), {
								size: 18,
								class: "shrink-0 text-accent"
							}, null, _parent));
							_push(`Всего дубликатов · ${ssrInterpolate(unref(sale).count)}</h2><p data-v-fa3c195b>Каждая лишняя копия стоит 1 кристалл. Для продажи одного дизайна нажми «•••» на карточке.</p>`);
							if (unref(filter) !== "all" || unref(rarity) !== "all") _push(`<p data-v-fa3c195b>Продажа действует на весь инвентарь.</p>`);
							else _push(`<!---->`);
							if (unref(keptSerials).length) _push(`<p class="serials" data-v-fa3c195b> Сохраним ${ssrInterpolate(unref(keptSerials).join(", "))}. Номера проданных дубликатов сгорят навсегда. </p>`);
							else _push(`<!---->`);
							_push(`</div><button class="btn secondary"${includeBooleanAttr(unref(busy) || !!unref(loadError)) ? " disabled" : ""} data-v-fa3c195b>${ssrInterpolate(unref(selling) ? "Продаём…" : "Продать все дубликаты")} <span class="payout" data-v-fa3c195b>+${ssrInterpolate(unref(sale).count)} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
							_push(`</span></button></div>`);
						} else _push(`<!---->`);
						if (unref(sold) !== void 0) {
							_push(`<p class="sale-result" role="status" data-v-fa3c195b>`);
							_push(ssrRenderComponent(unref(Check), { size: 18 }, null, _parent));
							if (unref(sold)) {
								_push(`<!--[--> Продано дубликатов · ${ssrInterpolate(unref(sold))} <span class="price" data-v-fa3c195b>+${ssrInterpolate(unref(sold))} `);
								_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
								_push(`<span class="sr-only" data-v-fa3c195b>к балансу</span></span><!--]-->`);
							} else _push(`<!--[-->Эти дубликаты уже проданы.<!--]-->`);
							_push(`</p>`);
						} else _push(`<!---->`);
						if (unref(error)) _push(`<p role="alert" class="issue" data-v-fa3c195b>${ssrInterpolate(unref(error))}</p>`);
						else _push(`<!---->`);
						_push(`<div class="filters" data-v-fa3c195b><div class="pills" data-v-fa3c195b><!--[-->`);
						ssrRenderList(["all", ...unref(slotKeys)], (key) => {
							_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === key)} data-v-fa3c195b>${ssrInterpolate(key === "all" ? "Все" : unref(slots)[key])}</button>`);
						});
						_push(`<!--]--></div><select aria-label="Редкость" data-v-fa3c195b><option value="all" data-v-fa3c195b${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), "all") : ssrLooseEqual(unref(rarity), "all")) ? " selected" : ""}>Любая редкость</option><!--[-->`);
						ssrRenderList(unref(tiers), (key) => {
							_push(`<option${ssrRenderAttr("value", key)} data-v-fa3c195b${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), key) : ssrLooseEqual(unref(rarity), key)) ? " selected" : ""}>${ssrInterpolate(unref(rarities)[key].label)}</option>`);
						});
						_push(`<!--]--></select></div>`);
						if (!unref(visible).length) _push(`<p class="empty" data-v-fa3c195b>Таких предметов пока нет.</p>`);
						else _push(`<!---->`);
						_push(`<div class="grid-items" data-v-fa3c195b><!--[-->`);
						ssrRenderList(unref(visible), ({ key, item, copies, keep }) => {
							_push(`<article class="owned" data-v-fa3c195b>`);
							_push(ssrRenderComponent(InventoryActions_default, {
								keep,
								count: count(key, copies) - 1,
								disabled: unref(busy) || !unref(sale) || !!unref(loadError),
								onSell: ($event) => unref(change)("sell", keep)
							}, null, _parent));
							_push(ssrRenderComponent(ShopItem_default, {
								item,
								seed: unref(seed),
								name: unref(nickname),
								count: count(key, copies)
							}, null, _parent));
							_push(`<small data-v-fa3c195b>${ssrInterpolate(unref(themes)[item.theme].title)}</small>`);
							if (item.serial && copies.length > 1) {
								_push(`<select class="copy-picker"${ssrRenderAttr("aria-label", `Номер экземпляра · ${unref(slots)[item.slot]} «${unref(itemName)(item)}»`)}${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("value", item.id)} data-v-fa3c195b><!--[-->`);
								ssrRenderList(copies, (copy) => {
									_push(`<option${ssrRenderAttr("value", copy.id)} data-v-fa3c195b> №${ssrInterpolate(copy.serial)}${ssrInterpolate(copy.equipped ? " · Надето" : "")}</option>`);
								});
								_push(`<!--]--></select>`);
							} else _push(`<!---->`);
							_push(`<button${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-fa3c195b>`);
							if (item.equipped) _push(ssrRenderComponent(unref(Check), { size: 16 }, null, _parent));
							else _push(`<!---->`);
							_push(`${ssrInterpolate(item.equipped ? "Снять" : "Надеть")}</button></article>`);
						});
						_push(`<!--]--></div><!--]-->`);
					}
					_push(`<!--]-->`);
				}
				_push(`<!--]-->`);
			} else if (unref(ready) && (!unref(account) || unref(account).mustChangePassword)) {
				_push(`<div class="empty" data-v-fa3c195b><p data-v-fa3c195b>Войди в аккаунт, чтобы управлять своими вещами.</p>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "btn primary mt-4",
					to: unref(login)
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(unref(account) ? "Сменить пароль" : "Войти")}`);
						else return [createTextVNode(toDisplayString(unref(account) ? "Сменить пароль" : "Войти"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else if (!unref(loadError)) _push(`<p role="status" data-v-fa3c195b>Загрузка инвентаря…</p>`);
			else _push(`<!---->`);
			_push(`<dialog aria-labelledby="pack-title" data-v-fa3c195b>`);
			if (unref(active)) {
				_push(`<div class="pack-content" data-v-fa3c195b><header class="shop-head" data-v-fa3c195b><h2 id="pack-title" data-v-fa3c195b>${ssrInterpolate(unref(revealing) ? "Открываем…" : unref(drops).length ? "Твои вещи" : "Универсальный пак")}</h2><button aria-label="Закрыть" class="icon-btn"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-fa3c195b>`);
				_push(ssrRenderComponent(unref(X), null, null, _parent));
				_push(`</button></header>`);
				if (unref(revealing)) _push(ssrRenderComponent(PackReveal_default, {
					drops: unref(drops),
					onDone: ($event) => revealing.value = false
				}, null, _parent));
				else if (unref(drops).length) {
					_push(`<!--[--><p class="muted" role="status" data-v-fa3c195b>${ssrInterpolate(unref(bundles).length > 1 ? "Открыто 5 паков. Все 15 вещей в инвентаре." : "Пак открыт. Вещи уже в инвентаре.")}</p><!--[-->`);
					ssrRenderList(unref(bundles), (bundle, index) => {
						_push(`<section class="${ssrRenderClass([{ batch: unref(bundles).length > 1 }, "bundle"])}" data-v-fa3c195b>`);
						if (unref(bundles).length > 1) _push(`<h3 class="mt-4 font-bold" data-v-fa3c195b>Пак ${ssrInterpolate(index + 1)}</h3>`);
						else _push(`<!---->`);
						_push(`<div class="trio" data-v-fa3c195b><!--[-->`);
						ssrRenderList(bundle, (item) => {
							_push(`<article class="owned reveal" data-v-fa3c195b>`);
							_push(ssrRenderComponent(ShopItem_default, {
								item,
								seed: unref(seed),
								name: unref(nickname)
							}, null, _parent));
							_push(`<small data-v-fa3c195b>${ssrInterpolate(unref(themes)[item.theme].title)}</small><button${includeBooleanAttr(unref(busy) || !!unref(order)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-fa3c195b>`);
							if (item.equipped) _push(ssrRenderComponent(unref(Check), { size: 15 }, null, _parent));
							else _push(`<!---->`);
							_push(`${ssrInterpolate(item.equipped ? "Снять" : "Надеть")}</button></article>`);
						});
						_push(`<!--]--></div></section>`);
					});
					_push(`<!--]--><!--]-->`);
				} else if (unref(catalog)?.pack === "mixed") {
					_push(`<!--[--><p class="muted" data-v-fa3c195b> Выбери коллекцию и редкость для примерки. В паке они выпадут случайно для каждой вещи. </p><div class="pills odds" role="group" aria-label="Коллекция для просмотра" data-v-fa3c195b><!--[-->`);
					ssrRenderList(unref(packThemes), (theme) => {
						_push(`<button style="${ssrRenderStyle({ color: unref(themes)[theme].ink })}"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", unref(active) === theme)} data-v-fa3c195b>${ssrInterpolate(unref(themes)[theme].title)}</button>`);
					});
					_push(`<!--]--></div><div class="pills odds" role="group" aria-label="Редкость для просмотра" data-v-fa3c195b><!--[-->`);
					ssrRenderList(unref(tiers), (key) => {
						_push(`<button style="${ssrRenderStyle({ color: unref(rarities)[key].color })}"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", unref(tier) === key)} data-v-fa3c195b>${ssrInterpolate(unref(rarities)[key].label)} ${ssrInterpolate(unref(catalog).chances[key])}% </button>`);
					});
					_push(`<!--]--></div><div class="trio" data-v-fa3c195b><!--[-->`);
					ssrRenderList(unref(slotKeys), (slot) => {
						_push(ssrRenderComponent(ShopItem_default, {
							key: slot,
							item: {
								slot,
								theme: unref(active),
								rarity: unref(tier)
							},
							seed: unref(seed),
							name: unref(nickname)
						}, null, _parent));
					});
					_push(`<!--]--></div><div class="stock" data-v-fa3c195b><b data-v-fa3c195b>Легендарные вещи · ${ssrInterpolate(unref(themes)[unref(active)].title)}</b><div class="flex flex-wrap gap-x-4 gap-y-1" data-v-fa3c195b><!--[-->`);
					ssrRenderList(unref(stock), (edition) => {
						_push(`<span data-v-fa3c195b>${ssrInterpolate(unref(slots)[edition.slot])} · ${ssrInterpolate(edition.remaining)} из ${ssrInterpolate(edition.capacity)} `);
						if (edition.returned) _push(`<!--[--> (включая возвращённые — ${ssrInterpolate(edition.returned)})<!--]-->`);
						else _push(`<!---->`);
						_push(`</span>`);
					});
					_push(`<!--]--></div><p data-v-fa3c195b>Если тираж закончился, шанс 1% переходит к эпической вещи. Возможны повторы.</p></div>`);
					if (!unref(account) || unref(account).mustChangePassword) _push(ssrRenderNuxtLink(NuxtLink, {
						to: unref(login),
						class: "btn primary w-full"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(unref(account) ? "Сменить пароль" : "Войти для покупки")}`);
							else return [createTextVNode(toDisplayString(unref(account) ? "Сменить пароль" : "Войти для покупки"), 1)];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`<!--]-->`);
				} else if (unref(catalog) && !unref(loadError)) _push(`<p data-v-fa3c195b> Магазин обновляется. <button class="underline" data-v-fa3c195b>Обновить</button></p>`);
				else if (!unref(loadError)) _push(`<p data-v-fa3c195b>Загружаем коллекцию…</p>`);
				else _push(`<!---->`);
				if (!unref(revealing) && unref(catalog)?.pack === "mixed" && unref(inventory)) {
					_push(`<div class="actions" data-v-fa3c195b><div class="funds-row" data-v-fa3c195b>`);
					if (unref(freePacks)) {
						_push(`<span class="gifts" data-v-fa3c195b>`);
						_push(ssrRenderComponent(unref(Gift), { size: 18 }, null, _parent));
						_push(`Бесплатных паков · ${ssrInterpolate(unref(freePacks))}</span>`);
					} else _push(`<!---->`);
					_push(`<span class="funds" title="Баланс кристаллов" data-v-fa3c195b>`);
					_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
					_push(`${ssrInterpolate(unref(balance))}</span>`);
					if (unref(short) && !unref(order)) _push(ssrRenderNuxtLink(NuxtLink, {
						class: "text-accent",
						to: "/games"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Не хватает ${ssrInterpolate(unref(short))} · К играм →`);
							else return [createTextVNode("Не хватает " + toDisplayString(unref(short)) + " · К играм →", 1)];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					if (unref(drops).length) _push(ssrRenderNuxtLink(NuxtLink, {
						class: "text-accent",
						to: "/inventory",
						onClick: unref(dismiss)
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`В инвентарь →`);
							else return [createTextVNode("В инвентарь →")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
					if (unref(waitSeconds)) _push(`<button class="btn primary" disabled data-v-fa3c195b>Повторить через ${ssrInterpolate(unref(waitSeconds))} с</button>`);
					else if (unref(order)) {
						_push(`<button class="btn primary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-fa3c195b>`);
						if (unref(busy)) _push(`<!--[-->Открываем…<!--]-->`);
						else if (!unref(order).price) _push(`<!--[-->Повторить бесплатное открытие<!--]-->`);
						else {
							_push(`<!--[-->Повторить запрос · ${ssrInterpolate(unref(order).price)} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
							_push(`<!--]-->`);
						}
						_push(`</button>`);
					} else {
						_push(`<!--[--><button class="btn primary"${includeBooleanAttr(unref(busy) || !!unref(loadError) || !!unref(short)) ? " disabled" : ""} data-v-fa3c195b>${ssrInterpolate(unref(drops).length ? "Открыть ещё" : unref(freePacks) ? "Открыть" : "Купить и открыть")} `);
						if (unref(freePacks)) _push(`<span class="cost" data-v-fa3c195b>Бесплатно</span>`);
						else {
							_push(`<span class="cost" data-v-fa3c195b>${ssrInterpolate(unref(priceFor)(1))} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-4" }, null, _parent));
							_push(`</span>`);
						}
						_push(`</button>`);
						if (unref(catalog).bulkSize === 5) {
							_push(`<button class="btn secondary"${includeBooleanAttr(unref(busy) || !!unref(loadError) || unref(inventory).balance < unref(priceFor)(5)) ? " disabled" : ""} data-v-fa3c195b> Открыть 5 шт. `);
							if (!unref(priceFor)(5)) _push(`<span class="cost" data-v-fa3c195b>Бесплатно</span>`);
							else {
								_push(`<span class="cost" data-v-fa3c195b>${ssrInterpolate(unref(priceFor)(5))} `);
								_push(ssrRenderComponent(CrystalIcon_default, { class: "size-4" }, null, _parent));
								_push(`</span>`);
							}
							_push(`</button>`);
						} else _push(`<!---->`);
						_push(`<!--]-->`);
					}
					if (unref(error) || unref(loadError)) {
						_push(`<p role="alert" class="issue" data-v-fa3c195b>${ssrInterpolate(unref(error) || unref(loadError))} `);
						if (unref(loadError)) _push(`<button class="underline" data-v-fa3c195b>Повторить</button>`);
						else _push(`<!---->`);
						_push(`</p>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				} else if (unref(loadError)) _push(`<p role="alert" class="issue" data-v-fa3c195b>${ssrInterpolate(unref(loadError))} <button class="underline" data-v-fa3c195b>Повторить</button></p>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</dialog></section>`);
		};
	}
});
// app/components/CosmeticShop.vue
var _sfc_setup = CosmeticShop_vue_vue_type_script_setup_true_lang_default.setup;
CosmeticShop_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/CosmeticShop.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var CosmeticShop_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CosmeticShop_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-fa3c195b"]]), { __name: "CosmeticShop" });

export { CosmeticShop_default as C };
//# sourceMappingURL=CosmeticShop-DE06hZvG.mjs.map

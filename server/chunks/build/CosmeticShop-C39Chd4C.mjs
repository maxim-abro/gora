import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { a as useSession, u as useRoute, b as useLegal, h as errorText, A as ApiError } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DpRJaGLA.mjs';
import { C as CrystalIcon_default } from './CrystalIcon-o8cW9N1o.mjs';
import { S as ShopScene_default } from './ShopScene-SqeYIOEK.mjs';
import { _ as _virtual_public__2Fgora_default } from './_virtual_public-Dvrca2KE.mjs';
import { s as slotKeys, r as rarities, t as tiers, S as StyledAvatar_default, n as nickAttrs, b as slots, c as themes, e as itemName, f as collections, g as designColor, h as stackInventory, i as isCollectionAchievement, j as collectionAlbum } from './StyledAvatar-DJJBm2Iu.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Backpack, ShoppingBag, Flag, ChevronRight, Layers, Sparkles, Trophy, Check, X, LockKeyhole, Ellipsis } from '@lucide/vue';
import { q as defineComponent, T as watch, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, y as withCtx, a1 as openBlock, a2 as createBlock, U as createTextVNode, _ as toDisplayString, N as createCommentVNode, a5 as ssrRenderStyle, j as createVNode, Y as includeBooleanAttr, V as ssrRenderAttr, $ as ssrLooseContain, a0 as ssrLooseEqual, E as computed, F as shallowRef, D as ref, X as ssrRenderDynamicModel, W as ssrRenderClass, R as useSSRContext } from '../_/vue.mjs';

// app/components/ShopPack.vue?vue&type=script&setup=true&lang.ts
var ShopPack_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ShopPack",
	__ssrInlineRender: true,
	props: {
		opening: { type: Boolean },
		racing: { type: Boolean }
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				"aria-hidden": "true",
				class: ["pack", {
					opening: __props.opening,
					racing: __props.racing
				}]
			}, _attrs))} data-v-669ac001><div class="seal" data-v-669ac001></div><div class="foil" data-v-669ac001>`);
			if (__props.racing) {
				_push(`<!--[-->`);
				_push(ssrRenderComponent(ShopScene_default, {
					still: "",
					class: "track",
					art: {
						theme: "racing",
						rarity: "common"
					}
				}, null, _parent));
				_push(ssrRenderComponent(ShopScene_default, {
					still: "",
					class: "finish",
					art: {
						theme: "racing",
						rarity: "legendary"
					}
				}, null, _parent));
				_push(`<!--]-->`);
			} else {
				_push(`<div class="worlds" data-v-669ac001><!--[-->`);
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
				_push(`<!--]--></div>`);
			}
			_push(`<div class="pack-brand" data-v-669ac001><img${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="" data-v-669ac001>`);
			if (__props.racing) _push(`<strong data-v-669ac001>ГРАН-ПРИ</strong>`);
			else _push(`<svg viewBox="0 0 56 24" fill="currentColor" data-v-669ac001><path d="M28 0 31 9 40 12 31 15 28 24 25 15 16 12 25 9Z M6 6 8 10 12 12 8 14 6 18 4 14 0 12 4 10Z M50 6 52 10 56 12 52 14 50 18 48 14 44 12 48 10Z" data-v-669ac001></path></svg>`);
			_push(`</div></div><div class="seal" data-v-669ac001></div></div>`);
		};
	}
});
// app/components/ShopPack.vue
var _sfc_setup$5 = ShopPack_vue_vue_type_script_setup_true_lang_default.setup;
ShopPack_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopPack.vue");
	return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
var ShopPack_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopPack_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-669ac001"]]), { __name: "ShopPack" });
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
				class: ["item", {
					legendary: __props.item.rarity === "legendary",
					racing: __props.item.theme === "racing"
				}],
				style: { "--tier": unref(designColor)(__props.item) }
			}, _attrs))} data-v-84867447><div class="example" data-v-84867447>`);
			if (__props.item.slot === "background") _push(ssrRenderComponent(ShopScene_default, {
				class: "absolute inset-0 size-full",
				art: __props.item
			}, null, _parent));
			else if (__props.item.slot === "frame") _push(ssrRenderComponent(StyledAvatar_default, {
				class: "size-14",
				id: __props.seed,
				frame: __props.item
			}, null, _parent));
			else _push(`<b${ssrRenderAttrs(mergeProps({ class: "truncate max-w-full px-2 text-lg" }, unref(nickAttrs)(__props.item)))} data-v-84867447>${ssrInterpolate(__props.name)}</b>`);
			_push(`</div><div class="caption" data-v-84867447><div class="details" data-v-84867447><small data-v-84867447>${ssrInterpolate(unref(slots)[__props.item.slot])}`);
			if (__props.item.serial && __props.count === 1) _push(`<!--[--> · №${ssrInterpolate(__props.item.serial)}<!--]-->`);
			else _push(`<!---->`);
			_push(`</small>`);
			if (__props.count > 1) _push(`<span class="quantity" data-v-84867447><span class="sr-only" data-v-84867447>Количество </span><span aria-hidden="true" data-v-84867447>×</span>${ssrInterpolate(__props.count)}</span>`);
			else _push(`<!---->`);
			_push(`</div><strong data-v-84867447>${ssrInterpolate(unref(itemName)(__props.item))}</strong><span class="quality" data-v-84867447>${ssrInterpolate(unref(rarities)[__props.item.rarity].label)}</span></div></div>`);
		};
	}
});
// app/components/ShopItem.vue
var _sfc_setup$4 = ShopItem_vue_vue_type_script_setup_true_lang_default.setup;
ShopItem_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopItem.vue");
	return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
var ShopItem_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopItem_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-84867447"]]), { __name: "ShopItem" });
// app/components/CollectionAlbum.vue?vue&type=script&setup=true&lang.ts
var CollectionAlbum_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CollectionAlbum",
	__ssrInlineRender: true,
	props: {
		collected: {},
		badges: {},
		seed: {},
		name: {}
	},
	setup(__props) {
		const route = useRoute();
		const missing = ref(false);
		const series = computed(() => collectionAlbum(__props.collected));
		const current = computed(() => series.value.find((s) => s.theme === route.query.theme) ?? series.value[0]);
		const badge = computed(() => __props.badges.find((a) => a.id === "series-" + current.value.theme));
		const visible = computed(() => current.value.designs.filter((d) => !missing.value || !d.found));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "album",
				"aria-label": "Коллекции"
			}, _attrs))} data-v-7815e13c><p class="text-sm text-muted" data-v-7815e13c>Здесь все твои находки, даже если вещи уже нет в инвентаре. Серые карточки ещё предстоит собрать.</p><nav class="covers" aria-label="Выбор коллекции" data-v-7815e13c><!--[-->`);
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
							_push(`<strong data-v-7815e13c${_scopeId}>${ssrInterpolate(unref(themes)[theme].title)}</strong><span class="meter" data-v-7815e13c${_scopeId}><span class="track" data-v-7815e13c${_scopeId}><i style="${ssrRenderStyle({ width: count / designs.length * 100 + "%" })}" data-v-7815e13c${_scopeId}></i></span>`);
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
			_push(`<!--]--></nav><header data-v-7815e13c><div data-v-7815e13c><h2 data-v-7815e13c>${ssrInterpolate(unref(themes)[unref(current).theme].title)}</h2>`);
			if (unref(badge)) _push(ssrRenderNuxtLink(NuxtLink, {
				to: "/account?achievements=collections",
				class: ["reward", { earned: unref(badge).unlocked }]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Trophy), { size: 16 }, null, _parent, _scopeId));
						_push(`<span data-v-7815e13c${_scopeId}>${ssrInterpolate(unref(badge).unlocked ? "Получено" : "За полный набор")} · «${ssrInterpolate(unref(badge).title)}» · +${ssrInterpolate(unref(badge).bonus)} XP</span>`);
					} else return [createVNode(unref(Trophy), { size: 16 }), createVNode("span", null, toDisplayString(unref(badge).unlocked ? "Получено" : "За полный набор") + " · «" + toDisplayString(unref(badge).title) + "» · +" + toDisplayString(unref(badge).bonus) + "\xA0XP", 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div><label data-v-7815e13c><input${ssrRenderDynamicModel("checkbox", unref(missing), void 0)} type="checkbox" data-v-7815e13c> Только недостающие</label></header>`);
			if (unref(visible).length) {
				_push(`<ul class="designs" data-v-7815e13c><!--[-->`);
				ssrRenderList(unref(visible), (design) => {
					_push(`<li class="${ssrRenderClass({ missing: !design.found })}" data-v-7815e13c>`);
					_push(ssrRenderComponent(ShopItem_default, {
						item: design.item,
						seed: __props.seed,
						name: __props.name
					}, null, _parent));
					_push(`<span class="status" data-v-7815e13c>`);
					if (design.found) _push(ssrRenderComponent(unref(Check), {
						size: 15,
						"stroke-width": 3
					}, null, _parent));
					else _push(ssrRenderComponent(unref(LockKeyhole), { size: 13 }, null, _parent));
					_push(`<span class="sr-only" data-v-7815e13c>${ssrInterpolate(design.found ? "Собрано" : "Не собрано")}</span></span></li>`);
				});
				_push(`<!--]--></ul>`);
			} else _push(`<p role="status" class="py-10 text-center text-accent" data-v-7815e13c>Коллекция собрана полностью!</p>`);
			_push(`</section>`);
		};
	}
});
// app/components/CollectionAlbum.vue
var _sfc_setup$3 = CollectionAlbum_vue_vue_type_script_setup_true_lang_default.setup;
CollectionAlbum_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/CollectionAlbum.vue");
	return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
var CollectionAlbum_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CollectionAlbum_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-7815e13c"]]), { __name: "CollectionAlbum" });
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
	props: {
		drops: {},
		racing: { type: Boolean }
	},
	emits: ["done"],
	setup(__props, { emit: __emit }) {
		const backs = computed(() => __props.drops.length <= 3 ? __props.drops : Array.from({ length: 5 }, (_, i) => __props.drops.slice(i * 3, i * 3 + 3).reduce((a, b) => tiers.indexOf(a.rarity) >= tiers.indexOf(b.rarity) ? a : b)));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "opening-stage" }, _attrs))} data-v-8cdcdfdf><div class="${ssrRenderClass([{ bulk: unref(backs).length === 5 }, "stage"])}" aria-hidden="true" data-v-8cdcdfdf><div class="burst" data-v-8cdcdfdf></div><!--[-->`);
			ssrRenderList(unref(backs), (item, i) => {
				_push(`<div class="back" style="${ssrRenderStyle({
					"--glow": unref(designColor)(item),
					"--n": i - (unref(backs).length - 1) / 2
				})}" data-v-8cdcdfdf><img${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="" data-v-8cdcdfdf></div>`);
			});
			_push(`<!--]--><div class="pouch" data-v-8cdcdfdf>`);
			_push(ssrRenderComponent(ShopPack_default, {
				racing: __props.racing,
				opening: ""
			}, null, _parent));
			_push(`</div><!--[-->`);
			ssrRenderList(24, (n) => {
				_push(`<i style="${ssrRenderStyle({
					"--angle": n * 15 + "deg",
					"--distance": 8 + n % 3 * 2 + "rem"
				})}" data-v-8cdcdfdf></i>`);
			});
			_push(`<!--]--></div><button class="btn secondary" data-v-8cdcdfdf>Пропустить</button></div>`);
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
var PackReveal_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(PackReveal_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-8cdcdfdf"]]), { __name: "PackReveal" });
// app/components/CosmeticShop.vue?vue&type=script&setup=true&lang.ts
var CosmeticShop_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CosmeticShop",
	__ssrInlineRender: true,
	props: { wardrobe: {
		type: Boolean,
		default: false
	} },
	setup(__props) {
		const { api, account, progress, ready, scheduleProgressRefresh } = useSession();
		const route = useRoute();
		const album = computed(() => route.query.tab === "collections");
		const catalog = shallowRef();
		const inventory = shallowRef();
		const active = ref();
		const racing = ref(false);
		const canOpen = computed(() => catalog.value?.pack === "mixed" && (!racing.value || catalog.value.racing));
		const packName = computed(() => racing.value ? "Пак «Гран-при»" : "Универсальный пак");
		const revealing = ref(false);
		const tier = ref("rare");
		const filter = ref("all");
		const rarity = ref("all");
		const dialog = ref();
		const loadError = ref("");
		const error = ref("");
		const busy = ref(false);
		const selling = ref(false);
		const sold = ref();
		const waitSeconds = ref(0);
		const order = ref();
		const received = ref([]);
		const balance = computed(() => inventory.value?.balance ?? progress.value?.wallet?.balance);
		const { state: legal } = useLegal();
		const seed = computed(() => progress.value?.wallet?.avatarSeed || account.value?.publicId || "gora-shop");
		const nickname = computed(() => account.value?.nickname || (account.value ? "Игрок " + account.value.publicId.slice(0, 6).toUpperCase() : "GORA"));
		const items = computed(() => inventory.value?.items ?? []);
		const selectedCopies = ref({});
		const stacks = computed(() => stackInventory(items.value, selectedCopies.value));
		const badges = computed(() => progress.value?.achievements.filter(isCollectionAchievement) ?? []);
		const sale = computed(() => inventory.value?.duplicateSale);
		const keptSerials = computed(() => stacks.value.filter(({ copies, keep }) => copies.length > 1 && keep.serial).map(({ keep }) => `${slots[keep.slot].toLowerCase()} «${itemName(keep)}» №${keep.serial}`));
		const visible = computed(() => stacks.value.filter(({ item }) => (filter.value === "all" || item.slot === filter.value) && (rarity.value === "all" || item.rarity === rarity.value)));
		const equipped = computed(() => items.value.filter((item) => item.equipped));
		const outfit = computed(() => Object.fromEntries(equipped.value.map((i) => [i.slot, i])));
		const drops = computed(() => {
			if (!received.value.length) return [];
			const byId = new Map(items.value.map((item) => [item.id, item]));
			return received.value.map((id) => byId.get(id)).filter((item) => !!item);
		});
		const bundles = computed(() => Array.from({ length: Math.ceil(drops.value.length / 3) }, (_, i) => drops.value.slice(i * 3, i * 3 + 3)));
		const stock = computed(() => catalog.value?.editions.filter((e) => e.theme === active.value) ?? []);
		const owner = computed(() => ready.value ? account.value?.id : void 0);
		const short = computed(() => Math.max(0, (catalog.value?.price ?? 0) - (balance.value ?? 0)));
		const login = computed(() => account.value?.mustChangePassword ? "/change-password" : "/login?next=" + (__props.wardrobe ? "inventory" : "shop"));
		let revision = 0;
		async function load() {
			const current = ++revision;
			loadError.value = "";
			try {
				const [data, closet] = await Promise.all([api("/progress/shop"), owner.value && !account.value?.mustChangePassword ? api("/progress/inventory") : void 0]);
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
			if (wallet.inventoryVersion !== old.inventoryVersion || wallet.balance !== inventory.value?.balance || slotKeys.some((slot) => {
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
		function dismiss() {
			if (busy.value) return;
			dialog.value?.close();
		}
		async function change(item, keeper) {
			if (busy.value || !inventory.value || !catalog.value || !owner.value) return;
			if (order.value && item !== (order.value.count ?? 1)) return;
			const current = ++revision;
			error.value = "";
			sold.value = void 0;
			busy.value = true;
			try {
				if (item === "sell") {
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
					const result = await api(keeper ? "/progress/inventory/sell-stack" : "/progress/inventory/sell-duplicates", request);
					if (current !== revision) return;
					inventory.value = result;
					sold.value = result.sold;
					if (keeper) {
						const stack = stacks.value.find(({ keep }) => keep.id === keeper.id);
						if (stack) delete selectedCopies.value[stack.key];
					} else selectedCopies.value = {};
				}
				scheduleProgressRefresh();
			} catch (e) {
				if (current !== revision) return;
				if (e instanceof ApiError && e.code === "INVENTORY_CHANGED") {
					error.value = "Инвентарь изменился. Проверь состав и сумму перед продажей.";
					busy.value = selling.value = false;
					load();
				} else if (e instanceof ApiError && ["ORDER_CHANGED", "INSUFFICIENT_CRYSTALS"].includes(e.code)) {
					error.value = e.code === "ORDER_CHANGED" ? "Покупки или цена изменились. Проверь баланс и подтверди заново." : "Не хватает кристаллов.";
					order.value = void 0;
					busy.value = false;
					load();
				} else error.value = order.value ? "Не удалось подтвердить покупку. Повтори этот запрос без двойного списания." : errorText(e);
			} finally {
				if (current === revision) busy.value = selling.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ class: "shell catalog cosmetics" }, _attrs))} data-v-01c4465d><header class="shop-head" data-v-01c4465d><h1 class="page-title" data-v-01c4465d>`);
			if (__props.wardrobe) _push(ssrRenderComponent(unref(Backpack), null, null, _parent));
			else _push(ssrRenderComponent(unref(ShoppingBag), null, null, _parent));
			_push(`${ssrInterpolate(__props.wardrobe ? "Инвентарь" : "Магазин")}</h1><div class="flex flex-wrap items-center gap-4" data-v-01c4465d>`);
			if (unref(balance) !== void 0) {
				_push(`<span class="funds" title="Баланс кристаллов" data-v-01c4465d>`);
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
						if (!__props.wardrobe && unref(items).length) _push(`<span class="text-muted" data-v-01c4465d${_scopeId}>${ssrInterpolate(unref(items).length)}</span>`);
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
						!__props.wardrobe && unref(items).length ? (openBlock(), createBlock("span", {
							key: 2,
							class: "text-muted"
						}, toDisplayString(unref(items).length), 1)) : createCommentVNode("", true)
					];
				}),
				_: 1
			}, _parent));
			_push(`</div></header>`);
			if (unref(loadError)) _push(`<p role="alert" class="issue" data-v-01c4465d>${ssrInterpolate(unref(loadError))} <button class="underline" data-v-01c4465d>Повторить</button></p>`);
			else _push(`<!---->`);
			if (!__props.wardrobe) {
				_push(`<!--[--><div class="packs" data-v-01c4465d>`);
				if (!unref(catalog) || unref(catalog).racing) {
					_push(`<article class="pack-hero racing" data-v-01c4465d><div class="showcase" aria-hidden="true" data-v-01c4465d>`);
					_push(ssrRenderComponent(ShopScene_default, {
						still: "",
						class: "circuit",
						art: {
							theme: "racing",
							rarity: "legendary"
						}
					}, null, _parent));
					_push(`<div class="featured-pack" data-v-01c4465d>`);
					_push(ssrRenderComponent(ShopPack_default, { racing: "" }, null, _parent));
					_push(`</div></div><div class="copy" data-v-01c4465d><small data-v-01c4465d>`);
					_push(ssrRenderComponent(unref(Flag), { size: 16 }, null, _parent));
					_push(`Формула-1 · 3 предмета</small><h2 data-v-01c4465d>Пак «Гран-при»</h2><p data-v-01c4465d>От Монако до Спа. Внутри рамка, фон и цвет ника только из гоночной коллекции.</p><button class="btn primary" data-v-01c4465d> Посмотреть пак `);
					if (unref(catalog)) {
						_push(`<span class="cost" data-v-01c4465d>`);
						_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
						_push(`${ssrInterpolate(unref(catalog).price)}</span>`);
					} else _push(`<!---->`);
					_push(ssrRenderComponent(unref(ChevronRight), { size: 18 }, null, _parent));
					_push(`</button></div></article>`);
				} else _push(`<!---->`);
				_push(`<article class="pack-hero" data-v-01c4465d><div class="showcase" aria-hidden="true" data-v-01c4465d><div class="orbit" data-v-01c4465d></div><div class="featured-pack" data-v-01c4465d>`);
				_push(ssrRenderComponent(ShopPack_default, null, null, _parent));
				_push(`</div></div><div class="copy" data-v-01c4465d><small data-v-01c4465d>`);
				_push(ssrRenderComponent(unref(Layers), { size: 16 }, null, _parent));
				_push(`${ssrInterpolate(unref(catalog) && !unref(catalog).racing ? "4 коллекции" : "5 коллекций")} · 3 предмета</small><h2 data-v-01c4465d>Универсальный пак</h2><p data-v-01c4465d>Рамка, фон и цвет ника из случайных коллекций. В одном паке могут встретиться разные серии.</p><button class="btn primary" data-v-01c4465d> Посмотреть пак `);
				if (unref(catalog)) {
					_push(`<span class="cost" data-v-01c4465d>`);
					_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
					_push(`${ssrInterpolate(unref(catalog).price)}</span>`);
				} else _push(`<!---->`);
				_push(ssrRenderComponent(unref(ChevronRight), { size: 18 }, null, _parent));
				_push(`</button></div></article></div><section class="info" data-v-01c4465d><h2 data-v-01c4465d>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Шансы выпадения</h2><ul class="chance-row" data-v-01c4465d><!--[-->`);
				ssrRenderList(unref(tiers), (key) => {
					_push(`<li style="${ssrRenderStyle({ color: unref(rarities)[key].color })}" data-v-01c4465d>${ssrInterpolate(unref(rarities)[key].label)} <b data-v-01c4465d>${ssrInterpolate(unref(catalog) ? unref(catalog).chances[key] + "%" : "…")}</b></li>`);
				});
				_push(`<!--]--></ul><p data-v-01c4465d> В универсальном паке шанс каждой серии — ${ssrInterpolate(unref(catalog) && !unref(catalog).racing ? 25 : 20)}%. `);
				if (!unref(catalog) || unref(catalog).racing) _push(`<!--[-->В паке «Гран-при» все три вещи гоночные.<!--]-->`);
				else _push(`<!---->`);
				_push(` У каждого легендарного дизайна 50 экземпляров. Когда они закончатся, вместо легендарной вещи выпадет эпическая. </p></section><div class="notes" data-v-01c4465d><p data-v-01c4465d>`);
				_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
				_push(`<span data-v-01c4465d>За каждые 5 XP в играх и тестах ты получаешь 1 кристалл. `);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/games" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`К играм →`);
						else return [createTextVNode("К играм →")];
					}),
					_: 1
				}, _parent));
				_push(`</span></p><p data-v-01c4465d>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Первый пак даёт 15 XP. За первую вещь из серий «Гран-при» и «Зачарованный лес» получишь по 20 XP. Собери все 15 вещей «Гран-при» для достижения «Чемпион мира» и ещё 100 XP. За комплект из трёх надетых вещей начисляется 25 XP. За первое открытие пяти паков сразу получишь достижение «Дай пять!» и 25 XP. </p></div><!--]-->`);
			} else if (unref(inventory)) {
				_push(`<!--[--><nav class="inventory-tabs" aria-label="Разделы инвентаря" data-v-01c4465d>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/inventory",
					class: { selected: !unref(album) },
					"aria-current": !unref(album) ? "page" : "false"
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
				_push(`</nav>`);
				if (unref(album)) _push(ssrRenderComponent(CollectionAlbum_default, {
					collected: unref(inventory).collected ?? unref(items),
					name: unref(nickname),
					seed: unref(seed),
					badges: unref(badges)
				}, null, _parent));
				else {
					_push(`<!--[--><div class="fitting" data-v-01c4465d>`);
					if (unref(outfit).background) _push(ssrRenderComponent(ShopScene_default, {
						class: "scenery",
						art: unref(outfit).background
					}, null, _parent));
					else _push(`<!---->`);
					_push(ssrRenderComponent(StyledAvatar_default, {
						id: unref(seed),
						frame: unref(outfit).frame,
						class: "size-20"
					}, null, _parent));
					_push(`<div class="min-w-0" data-v-01c4465d><small data-v-01c4465d>Твой профиль</small><strong${ssrRenderAttrs(mergeProps({ class: "break-anywhere block text-2xl" }, unref(nickAttrs)(unref(outfit).nickname)))} data-v-01c4465d>${ssrInterpolate(unref(nickname))}</strong>`);
					if (unref(account) && unref(legal)?.visibility.profile) _push(ssrRenderNuxtLink(NuxtLink, { to: "/players/" + unref(account).publicId }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Посмотреть профиль ↗`);
							else return [createTextVNode("Посмотреть профиль ↗")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div></div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm" data-v-01c4465d><p role="status" class="text-muted" data-v-01c4465d> Надето ${ssrInterpolate(unref(equipped).length)} из 3 · Вещей ${ssrInterpolate(unref(items).length)} · Дизайнов ${ssrInterpolate(unref(stacks).length)}</p>`);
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
						_push(`<p class="empty" data-v-01c4465d> Здесь появятся вещи после открытия первого пака. `);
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
							_push(`<div class="sale" data-v-01c4465d><div data-v-01c4465d><h2 class="flex items-center gap-2 font-bold" data-v-01c4465d>`);
							_push(ssrRenderComponent(unref(Layers), {
								size: 18,
								class: "shrink-0 text-accent"
							}, null, _parent));
							_push(`Всего дубликатов · ${ssrInterpolate(unref(sale).count)}</h2><p data-v-01c4465d>Каждая лишняя копия стоит 1 кристалл. Для продажи одного дизайна нажми «•••» на карточке.</p>`);
							if (unref(filter) !== "all" || unref(rarity) !== "all") _push(`<p data-v-01c4465d>Продажа действует на весь инвентарь.</p>`);
							else _push(`<!---->`);
							if (unref(keptSerials).length) _push(`<p class="serials" data-v-01c4465d> Сохраним ${ssrInterpolate(unref(keptSerials).join(", "))}. Номера проданных дубликатов сгорят навсегда. </p>`);
							else _push(`<!---->`);
							_push(`</div><button class="btn secondary"${includeBooleanAttr(unref(busy) || !!unref(loadError)) ? " disabled" : ""} data-v-01c4465d>${ssrInterpolate(unref(selling) ? "Продаём…" : "Продать все дубликаты")} <span class="payout" data-v-01c4465d>+${ssrInterpolate(unref(sale).count)} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
							_push(`</span></button></div>`);
						} else _push(`<!---->`);
						if (unref(sold) !== void 0) {
							_push(`<p class="sale-result" role="status" data-v-01c4465d>`);
							_push(ssrRenderComponent(unref(Check), { size: 18 }, null, _parent));
							if (unref(sold)) {
								_push(`<!--[--> Продано дубликатов · ${ssrInterpolate(unref(sold))} <span class="price" data-v-01c4465d>+${ssrInterpolate(unref(sold))} `);
								_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
								_push(`<span class="sr-only" data-v-01c4465d>к балансу</span></span><!--]-->`);
							} else _push(`<!--[-->Эти дубликаты уже проданы.<!--]-->`);
							_push(`</p>`);
						} else _push(`<!---->`);
						if (unref(error)) _push(`<p role="alert" class="issue" data-v-01c4465d>${ssrInterpolate(unref(error))}</p>`);
						else _push(`<!---->`);
						_push(`<div class="filters" data-v-01c4465d><div class="pills" data-v-01c4465d><!--[-->`);
						ssrRenderList(["all", ...unref(slotKeys)], (key) => {
							_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === key)} data-v-01c4465d>${ssrInterpolate(key === "all" ? "Все" : unref(slots)[key])}</button>`);
						});
						_push(`<!--]--></div><select aria-label="Редкость" data-v-01c4465d><option value="all" data-v-01c4465d${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), "all") : ssrLooseEqual(unref(rarity), "all")) ? " selected" : ""}>Любая редкость</option><!--[-->`);
						ssrRenderList(unref(tiers), (key) => {
							_push(`<option${ssrRenderAttr("value", key)} data-v-01c4465d${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), key) : ssrLooseEqual(unref(rarity), key)) ? " selected" : ""}>${ssrInterpolate(unref(rarities)[key].label)}</option>`);
						});
						_push(`<!--]--></select></div>`);
						if (!unref(visible).length) _push(`<p class="empty" data-v-01c4465d>Таких предметов пока нет.</p>`);
						else _push(`<!---->`);
						_push(`<div class="grid-items" data-v-01c4465d><!--[-->`);
						ssrRenderList(unref(visible), ({ key, item, copies, keep }) => {
							_push(`<article class="owned" data-v-01c4465d>`);
							_push(ssrRenderComponent(InventoryActions_default, {
								keep,
								count: copies.length - 1,
								disabled: unref(busy) || !unref(sale) || !!unref(loadError),
								onSell: ($event) => change("sell", keep)
							}, null, _parent));
							_push(ssrRenderComponent(ShopItem_default, {
								item,
								seed: unref(seed),
								name: unref(nickname),
								count: copies.length
							}, null, _parent));
							_push(`<small data-v-01c4465d>${ssrInterpolate(unref(themes)[item.theme].title)}</small>`);
							if (item.serial && copies.length > 1) {
								_push(`<select class="copy-picker"${ssrRenderAttr("aria-label", `Номер экземпляра · ${unref(slots)[item.slot]} «${unref(itemName)(item)}»`)}${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("value", item.id)} data-v-01c4465d><!--[-->`);
								ssrRenderList(copies, (copy) => {
									_push(`<option${ssrRenderAttr("value", copy.id)} data-v-01c4465d> №${ssrInterpolate(copy.serial)}${ssrInterpolate(copy.equipped ? " · Надето" : "")}</option>`);
								});
								_push(`<!--]--></select>`);
							} else _push(`<!---->`);
							_push(`<button${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-01c4465d>`);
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
				_push(`<div class="empty" data-v-01c4465d><p data-v-01c4465d>Войди в аккаунт, чтобы управлять своими вещами.</p>`);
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
			} else if (!unref(loadError)) _push(`<p role="status" data-v-01c4465d>Загрузка инвентаря…</p>`);
			else _push(`<!---->`);
			_push(`<dialog aria-labelledby="pack-title" data-v-01c4465d>`);
			if (unref(active)) {
				_push(`<div class="pack-content" data-v-01c4465d><header class="shop-head" data-v-01c4465d><h2 id="pack-title" data-v-01c4465d>${ssrInterpolate(unref(revealing) ? "Открываем…" : unref(drops).length ? unref(racing) ? "Твои вещи · Гран-при" : "Твои вещи" : unref(packName))}</h2><button aria-label="Закрыть" class="icon-btn"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-01c4465d>`);
				_push(ssrRenderComponent(unref(X), null, null, _parent));
				_push(`</button></header>`);
				if (unref(revealing)) _push(ssrRenderComponent(PackReveal_default, {
					racing: unref(racing),
					drops: unref(drops),
					onDone: ($event) => revealing.value = false
				}, null, _parent));
				else if (unref(drops).length) {
					_push(`<!--[--><p class="muted" role="status" data-v-01c4465d>${ssrInterpolate(unref(bundles).length > 1 ? "Открыто 5 паков. Все 15 вещей в инвентаре." : "Пак открыт. Вещи уже в инвентаре.")}</p><!--[-->`);
					ssrRenderList(unref(bundles), (bundle, index) => {
						_push(`<section class="bundle" data-v-01c4465d>`);
						if (unref(bundles).length > 1) _push(`<h3 class="mt-4 font-bold" data-v-01c4465d>Пак ${ssrInterpolate(index + 1)}</h3>`);
						else _push(`<!---->`);
						_push(`<div class="trio" data-v-01c4465d><!--[-->`);
						ssrRenderList(bundle, (item) => {
							_push(`<article class="owned reveal" data-v-01c4465d>`);
							_push(ssrRenderComponent(ShopItem_default, {
								item,
								seed: unref(seed),
								name: unref(nickname)
							}, null, _parent));
							_push(`<small data-v-01c4465d>${ssrInterpolate(unref(themes)[item.theme].title)}</small><button${includeBooleanAttr(unref(busy) || !!unref(order)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-01c4465d>`);
							if (item.equipped) _push(ssrRenderComponent(unref(Check), { size: 15 }, null, _parent));
							else _push(`<!---->`);
							_push(`${ssrInterpolate(item.equipped ? "Снять" : "Надеть")}</button></article>`);
						});
						_push(`<!--]--></div></section>`);
					});
					_push(`<!--]--><!--]-->`);
				} else if (unref(canOpen) && unref(catalog)) {
					_push(`<!--[-->`);
					if (unref(racing)) _push(`<p class="muted" data-v-01c4465d>Все три вещи из «Гран-при». Выбери редкость для примерки. В паке она выпадет случайно для каждой вещи.</p>`);
					else _push(`<p class="muted" data-v-01c4465d>Здесь можно примерить вещи. В паке коллекция и редкость выпадут случайно.</p>`);
					if (!unref(racing)) {
						_push(`<div class="pills odds" role="group" aria-label="Коллекция для просмотра" data-v-01c4465d><!--[-->`);
						ssrRenderList(unref(collections).filter((key) => key !== "racing" || unref(catalog)?.racing), (theme) => {
							_push(`<button style="${ssrRenderStyle({ color: unref(themes)[theme].ink })}"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", unref(active) === theme)} data-v-01c4465d>${ssrInterpolate(unref(themes)[theme].title)}</button>`);
						});
						_push(`<!--]--></div>`);
					} else _push(`<!---->`);
					_push(`<div class="pills odds" role="group" aria-label="Редкость для просмотра" data-v-01c4465d><!--[-->`);
					ssrRenderList(unref(tiers), (key) => {
						_push(`<button style="${ssrRenderStyle({ color: unref(designColor)({
							theme: unref(active),
							rarity: key
						}) })}"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", unref(tier) === key)} data-v-01c4465d>${ssrInterpolate(unref(rarities)[key].label)} ${ssrInterpolate(unref(catalog).chances[key])}% </button>`);
					});
					_push(`<!--]--></div><div class="trio" data-v-01c4465d><!--[-->`);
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
					_push(`<!--]--></div><div class="stock" data-v-01c4465d><b style="${ssrRenderStyle(unref(active) === "racing" ? { color: unref(themes).racing.ink } : void 0)}" data-v-01c4465d>Легендарные вещи · ${ssrInterpolate(unref(themes)[unref(active)].title)}</b><div class="flex flex-wrap gap-x-4 gap-y-1" data-v-01c4465d><!--[-->`);
					ssrRenderList(unref(stock), (edition) => {
						_push(`<span data-v-01c4465d>${ssrInterpolate(unref(slots)[edition.slot])} · ${ssrInterpolate(edition.remaining)} из ${ssrInterpolate(edition.capacity)} `);
						if (edition.returned) _push(`<!--[--> (включая возвращённые — ${ssrInterpolate(edition.returned)})<!--]-->`);
						else _push(`<!---->`);
						_push(`</span>`);
					});
					_push(`<!--]--></div><p data-v-01c4465d>Если тираж закончился, шанс 1% переходит к эпической вещи. Возможны повторы.</p></div>`);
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
				} else if (unref(catalog) && !unref(loadError)) _push(`<p data-v-01c4465d> Магазин обновляется. <button class="underline" data-v-01c4465d>Обновить</button></p>`);
				else if (!unref(loadError)) _push(`<p data-v-01c4465d>Загружаем коллекцию…</p>`);
				else _push(`<!---->`);
				if (!unref(revealing) && unref(canOpen) && unref(catalog) && unref(inventory)) {
					_push(`<div class="actions" data-v-01c4465d><div class="funds-row" data-v-01c4465d><span class="funds" title="Баланс кристаллов" data-v-01c4465d>`);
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
						onClick: dismiss
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`В инвентарь →`);
							else return [createTextVNode("В инвентарь →")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
					if (unref(waitSeconds)) _push(`<button class="btn primary" disabled data-v-01c4465d>Повторить через ${ssrInterpolate(unref(waitSeconds))} с</button>`);
					else if (unref(order)) {
						_push(`<button class="btn primary"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-01c4465d>`);
						if (unref(busy)) _push(`<!--[-->Открываем…<!--]-->`);
						else {
							_push(`<!--[-->Повторить запрос · ${ssrInterpolate(unref(order).price)} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
							_push(`<!--]-->`);
						}
						_push(`</button>`);
					} else {
						_push(`<!--[--><button class="btn primary"${includeBooleanAttr(unref(busy) || !!unref(loadError) || !!unref(short)) ? " disabled" : ""} data-v-01c4465d>${ssrInterpolate(unref(drops).length ? "Открыть ещё" : "Купить и открыть")} <span class="cost" data-v-01c4465d>${ssrInterpolate(unref(catalog).price)} `);
						_push(ssrRenderComponent(CrystalIcon_default, { class: "size-4" }, null, _parent));
						_push(`</span></button>`);
						if (unref(catalog).bulkSize === 5) {
							_push(`<button class="btn secondary"${includeBooleanAttr(unref(busy) || !!unref(loadError) || unref(inventory).balance < unref(catalog).price * 5) ? " disabled" : ""} data-v-01c4465d> Открыть 5 шт. <span class="cost" data-v-01c4465d>${ssrInterpolate(unref(catalog).price * 5)} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-4" }, null, _parent));
							_push(`</span></button>`);
						} else _push(`<!---->`);
						_push(`<!--]-->`);
					}
					if (unref(error) || unref(loadError)) {
						_push(`<p role="alert" class="issue" data-v-01c4465d>${ssrInterpolate(unref(error) || unref(loadError))} `);
						if (unref(loadError)) _push(`<button class="underline" data-v-01c4465d>Повторить</button>`);
						else _push(`<!---->`);
						_push(`</p>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				} else if (unref(loadError)) _push(`<p role="alert" class="issue" data-v-01c4465d>${ssrInterpolate(unref(loadError))} <button class="underline" data-v-01c4465d>Повторить</button></p>`);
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
var CosmeticShop_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CosmeticShop_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-01c4465d"]]), { __name: "CosmeticShop" });

export { CosmeticShop_default as C };
//# sourceMappingURL=CosmeticShop-C39Chd4C.mjs.map

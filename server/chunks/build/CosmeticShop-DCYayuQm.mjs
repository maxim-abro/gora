import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-C7lyHbVu.mjs';
import { a as useSession, b as useLegal, h as errorText } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DpRJaGLA.mjs';
import { C as CrystalIcon_default } from './CrystalIcon-o8cW9N1o.mjs';
import { S as ShopScene_default } from './ShopScene-XZErl4TU.mjs';
import { s as slotKeys, t as themes, c as collections, r as rarities, b as tiers, S as StyledAvatar_default, n as nickAttrs, e as slots, i as itemName, f as stackInventory } from './StyledAvatar-BciL8IXi.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Backpack, ShoppingBag, ChevronRight, Sparkles, Layers, Check, X } from '@lucide/vue';
import { q as defineComponent, T as watch, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, y as withCtx, a1 as openBlock, a2 as createBlock, U as createTextVNode, _ as toDisplayString, N as createCommentVNode, a5 as ssrRenderStyle, V as ssrRenderAttr, Y as includeBooleanAttr, $ as ssrLooseContain, a0 as ssrLooseEqual, F as shallowRef, D as ref, E as computed, R as useSSRContext } from '../_/vue.mjs';

// app/components/ShopPack.vue?vue&type=script&setup=true&lang.ts
var ShopPack_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ShopPack",
	__ssrInlineRender: true,
	props: { theme: {} },
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				class: "showcase",
				style: {
					"--glow": unref(themes)[__props.theme].ink,
					"--shade": unref(themes)[__props.theme].deep
				},
				"aria-hidden": "true"
			}, _attrs))} data-v-63dbf808>`);
			_push(ssrRenderComponent(ShopScene_default, {
				still: "",
				class: "panorama",
				art: {
					theme: __props.theme,
					rarity: __props.theme === "frost" ? "rare" : __props.theme === "neon" ? "epic" : "legendary"
				}
			}, null, _parent));
			_push(`<div class="foil" data-v-63dbf808>`);
			_push(ssrRenderComponent(ShopScene_default, {
				still: "",
				class: "cover",
				art: {
					theme: __props.theme,
					rarity: "legendary"
				}
			}, null, _parent));
			_push(`<div class="insignia" data-v-63dbf808><svg viewBox="0 0 32 32" fill="currentColor" shape-rendering="crispEdges" data-v-63dbf808>`);
			if (__props.theme === "frost") _push(`<path d="M14 1h4v5h3V3h3v5h-3v2h-3v4h4v-3h2V8h5v3h-3v3h5v4h-5v3h3v3h-5v-3h-2v-3h-4v4h3v2h3v5h-3v-3h-3v5h-4v-5h-3v3H8v-5h3v-2h3v-4h-4v3H8v3H3v-3h3v-3H1v-4h5v-3H3V8h5v3h2v3h4v-4h-3V8H8V3h3v3h3z" data-v-63dbf808></path>`);
			else if (__props.theme === "neon") _push(`<path d="M16 1h11v3h-3v4h-3v4h-3v1h10v3h-4v3h-4v3h-4v3h-4v3H8v3H4v-3h3v-5h3v-5H3v-3h3v-4h3V8h3V4h4z" data-v-63dbf808></path>`);
			else _push(`<path fill-rule="evenodd" d="M14 0h4v5h-4zM14 27h4v5h-4zM0 14h5v4H0zm27 0h5v4h-5zM4 4h4v4H4zm20 0h4v4h-4zM4 24h4v4H4zm20 0h4v4h-4zM12 7h8v3h3v3h2v7h-3v3h-3v2h-7v-2H9v-3H7v-8h3v-2h2zm2 5v2h-2v4h2v2h4v-2h2v-4h-2v-2z" data-v-63dbf808></path>`);
			_push(`</svg></div><b data-v-63dbf808>GORA</b></div></div>`);
		};
	}
});
// app/components/ShopPack.vue
var _sfc_setup$2 = ShopPack_vue_vue_type_script_setup_true_lang_default.setup;
ShopPack_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopPack.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var ShopPack_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopPack_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-63dbf808"]]), { __name: "ShopPack" });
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
var _sfc_setup$1 = ShopItem_vue_vue_type_script_setup_true_lang_default.setup;
ShopItem_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopItem.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var ShopItem_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopItem_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-eb536ec0"]]), { __name: "ShopItem" });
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
		const catalog = shallowRef();
		const inventory = shallowRef();
		const active = ref();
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
		const sale = computed(() => inventory.value?.duplicateSale);
		const keptSerials = computed(() => stacks.value.filter(({ copies, keep }) => copies.length > 1 && keep.serial).map(({ keep }) => `${slots[keep.slot].toLowerCase()} «${itemName(keep)}» №${keep.serial}`));
		const visible = computed(() => stacks.value.filter(({ item }) => (filter.value === "all" || item.slot === filter.value) && (rarity.value === "all" || item.rarity === rarity.value)));
		const equipped = computed(() => items.value.filter((item) => item.equipped));
		const outfit = computed(() => Object.fromEntries(equipped.value.map((i) => [i.slot, i])));
		const drops = computed(() => items.value.filter((i) => received.value.includes(i.id)));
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
		watch([ready, owner], () => {
			if (inventory.value) dialog.value?.close();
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
			if (wallet.balance !== inventory.value?.balance || slotKeys.some((slot) => {
				const equipped = outfit.value[slot];
				const style = wallet.outfit?.[slot];
				return style?.theme !== equipped?.theme || style?.rarity !== equipped?.rarity;
			})) load();
		});
		function dismiss() {
			if (busy.value) return;
			dialog.value?.close();
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ class: "shell catalog cosmetics" }, _attrs))} data-v-b11c42be><header class="shop-head" data-v-b11c42be><h1 class="page-title" data-v-b11c42be>`);
			if (__props.wardrobe) _push(ssrRenderComponent(unref(Backpack), null, null, _parent));
			else _push(ssrRenderComponent(unref(ShoppingBag), null, null, _parent));
			_push(`${ssrInterpolate(__props.wardrobe ? "Инвентарь" : "Магазин")}</h1><div class="flex flex-wrap items-center gap-4" data-v-b11c42be>`);
			if (unref(balance) !== void 0) {
				_push(`<span class="funds" title="Баланс кристаллов" data-v-b11c42be>`);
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
						if (!__props.wardrobe && unref(items).length) _push(`<span class="text-muted" data-v-b11c42be${_scopeId}>${ssrInterpolate(unref(items).length)}</span>`);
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
			if (unref(loadError)) _push(`<p role="alert" class="issue" data-v-b11c42be>${ssrInterpolate(unref(loadError))} <button class="underline" data-v-b11c42be>Повторить</button></p>`);
			else _push(`<!---->`);
			if (!__props.wardrobe) {
				_push(`<!--[--><p class="intro" data-v-b11c42be>В каждом паке три вещи одной коллекции — рамка аватара, фон профиля и цвет никнейма.</p><div class="packs" data-v-b11c42be><!--[-->`);
				ssrRenderList(unref(collections), (theme, index) => {
					_push(`<article style="${ssrRenderStyle({ "--ink": unref(themes)[theme].ink })}" data-v-b11c42be>`);
					_push(ssrRenderComponent(ShopPack_default, { theme }, null, _parent));
					_push(`<div class="copy" data-v-b11c42be><small data-v-b11c42be>Серия 0${ssrInterpolate(index + 1)}</small><h2 data-v-b11c42be>${ssrInterpolate(unref(themes)[theme].title)}</h2><button class="view"${ssrRenderAttr("aria-label", "Посмотреть пак «" + unref(themes)[theme].title + "»" + (unref(catalog) ? " за " + unref(catalog).price + " кристаллов" : ""))} data-v-b11c42be> Посмотреть пак `);
					if (unref(catalog)) {
						_push(`<span class="price" data-v-b11c42be>`);
						_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
						_push(`${ssrInterpolate(unref(catalog).price)}</span>`);
					} else _push(ssrRenderComponent(unref(ChevronRight), { size: 19 }, null, _parent));
					_push(`</button></div></article>`);
				});
				_push(`<!--]--></div><section class="info" data-v-b11c42be><h2 data-v-b11c42be>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Шансы выпадения</h2><p data-v-b11c42be> Редкость определяется отдельно для каждой вещи. В инвентаре одинаковые вещи собраны на одной карточке с указанием количества. </p><ul class="chance-row" data-v-b11c42be><!--[-->`);
				ssrRenderList(unref(tiers), (key) => {
					_push(`<li style="${ssrRenderStyle({ color: unref(rarities)[key].color })}" data-v-b11c42be>${ssrInterpolate(unref(rarities)[key].label)} <b data-v-b11c42be>${ssrInterpolate(unref(catalog) ? unref(catalog).chances[key] + "%" : "…")}</b></li>`);
				});
				_push(`<!--]--></ul><p data-v-b11c42be> Тираж каждого легендарного дизайна ограничен. Когда экземпляры закончатся, вместо него выпадет эпическая вещь. </p></section><div class="notes" data-v-b11c42be><p data-v-b11c42be>`);
				_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
				_push(`<span data-v-b11c42be>За каждые 5 XP в играх и тестах ты получаешь 1 кристалл. `);
				_push(ssrRenderNuxtLink(NuxtLink, { to: "/games" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`К играм →`);
						else return [createTextVNode("К играм →")];
					}),
					_: 1
				}, _parent));
				_push(`</span></p><p data-v-b11c42be>`);
				_push(ssrRenderComponent(unref(Sparkles), {
					size: 19,
					class: "text-accent"
				}, null, _parent));
				_push(`Первый пак даёт 15 XP. Надень вещи всех трёх типов и получи ещё 25 XP. </p></div><!--]-->`);
			} else if (unref(inventory)) {
				_push(`<!--[--><div class="fitting" data-v-b11c42be>`);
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
				_push(`<div class="min-w-0" data-v-b11c42be><small data-v-b11c42be>Твой профиль</small><strong${ssrRenderAttrs(mergeProps({ class: "break-anywhere block text-2xl" }, unref(nickAttrs)(unref(outfit).nickname)))} data-v-b11c42be>${ssrInterpolate(unref(nickname))}</strong>`);
				if (unref(account) && unref(legal)?.visibility.profile) _push(ssrRenderNuxtLink(NuxtLink, { to: "/players/" + unref(account).publicId }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Посмотреть профиль ↗`);
						else return [createTextVNode("Посмотреть профиль ↗")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</div></div><p role="status" class="mt-3 text-muted text-sm" data-v-b11c42be> Надето ${ssrInterpolate(unref(equipped).length)} из 3 · Вещей ${ssrInterpolate(unref(items).length)} · Дизайнов ${ssrInterpolate(unref(stacks).length)}</p>`);
				if (!unref(items).length) {
					_push(`<p class="empty" data-v-b11c42be> Здесь появятся вещи после открытия первого пака. `);
					_push(ssrRenderNuxtLink(NuxtLink, { to: "/shop" }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Выбрать пак →`);
							else return [createTextVNode("Выбрать пак →")];
						}),
						_: 1
					}, _parent));
					_push(`</p>`);
				} else {
					_push(`<!--[-->`);
					if (unref(sale)) {
						_push(`<div class="sale" data-v-b11c42be><div data-v-b11c42be><h2 class="flex items-center gap-2 font-bold" data-v-b11c42be>`);
						_push(ssrRenderComponent(unref(Layers), {
							size: 18,
							class: "shrink-0 text-accent"
						}, null, _parent));
						_push(`Всего дубликатов · ${ssrInterpolate(unref(sale).count)}</h2><p data-v-b11c42be>За каждую копию получишь 1 кристалл. Останется по одной вещи каждого дизайна, включая надетые.</p>`);
						if (unref(filter) !== "all" || unref(rarity) !== "all") _push(`<p data-v-b11c42be>Продажа действует на весь инвентарь.</p>`);
						else _push(`<!---->`);
						if (unref(keptSerials).length) _push(`<p class="serials" data-v-b11c42be> Сохраним ${ssrInterpolate(unref(keptSerials).join(", "))}. </p>`);
						else _push(`<!---->`);
						_push(`</div><button class="btn primary"${includeBooleanAttr(unref(busy) || !!unref(loadError)) ? " disabled" : ""} data-v-b11c42be>${ssrInterpolate(unref(selling) ? "Продаём…" : "Продать дубликаты")} <span class="payout" data-v-b11c42be>+${ssrInterpolate(unref(sale).count)} `);
						_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
						_push(`</span></button></div>`);
					} else _push(`<!---->`);
					if (unref(sold) !== void 0) {
						_push(`<p class="sale-result" role="status" data-v-b11c42be>`);
						_push(ssrRenderComponent(unref(Check), { size: 18 }, null, _parent));
						if (unref(sold)) {
							_push(`<!--[--> Продано дубликатов · ${ssrInterpolate(unref(sold))} <span class="price" data-v-b11c42be>+${ssrInterpolate(unref(sold))} `);
							_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
							_push(`<span class="sr-only" data-v-b11c42be>к балансу</span></span><!--]-->`);
						} else _push(`<!--[-->Эти дубликаты уже проданы.<!--]-->`);
						_push(`</p>`);
					} else _push(`<!---->`);
					if (unref(error)) _push(`<p role="alert" class="issue" data-v-b11c42be>${ssrInterpolate(unref(error))}</p>`);
					else _push(`<!---->`);
					_push(`<div class="filters" data-v-b11c42be><div class="pills" data-v-b11c42be><!--[-->`);
					ssrRenderList(["all", ...unref(slotKeys)], (key) => {
						_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === key)} data-v-b11c42be>${ssrInterpolate(key === "all" ? "Все" : unref(slots)[key])}</button>`);
					});
					_push(`<!--]--></div><select aria-label="Редкость" data-v-b11c42be><option value="all" data-v-b11c42be${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), "all") : ssrLooseEqual(unref(rarity), "all")) ? " selected" : ""}>Любая редкость</option><!--[-->`);
					ssrRenderList(unref(tiers), (key) => {
						_push(`<option${ssrRenderAttr("value", key)} data-v-b11c42be${includeBooleanAttr(Array.isArray(unref(rarity)) ? ssrLooseContain(unref(rarity), key) : ssrLooseEqual(unref(rarity), key)) ? " selected" : ""}>${ssrInterpolate(unref(rarities)[key].label)}</option>`);
					});
					_push(`<!--]--></select></div>`);
					if (!unref(visible).length) _push(`<p class="empty" data-v-b11c42be>Таких предметов пока нет.</p>`);
					else _push(`<!---->`);
					_push(`<div class="grid-items" data-v-b11c42be><!--[-->`);
					ssrRenderList(unref(visible), ({ key, item, copies }) => {
						_push(`<article class="owned" data-v-b11c42be>`);
						_push(ssrRenderComponent(ShopItem_default, {
							item,
							seed: unref(seed),
							name: unref(nickname),
							count: copies.length
						}, null, _parent));
						_push(`<small data-v-b11c42be>${ssrInterpolate(unref(themes)[item.theme].title)}</small>`);
						if (item.serial && copies.length > 1) {
							_push(`<select class="copy-picker"${ssrRenderAttr("aria-label", `Номер экземпляра · ${unref(slots)[item.slot]} «${unref(itemName)(item)}»`)}${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("value", item.id)} data-v-b11c42be><!--[-->`);
							ssrRenderList(copies, (copy) => {
								_push(`<option${ssrRenderAttr("value", copy.id)} data-v-b11c42be> №${ssrInterpolate(copy.serial)}${ssrInterpolate(copy.equipped ? " · Надето" : "")}</option>`);
							});
							_push(`<!--]--></select>`);
						} else _push(`<!---->`);
						_push(`<button${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-b11c42be>`);
						if (item.equipped) _push(ssrRenderComponent(unref(Check), { size: 16 }, null, _parent));
						else _push(`<!---->`);
						_push(`${ssrInterpolate(item.equipped ? "Снять" : "Надеть")}</button></article>`);
					});
					_push(`<!--]--></div><!--]-->`);
				}
				_push(`<!--]-->`);
			} else if (unref(ready) && (!unref(account) || unref(account).mustChangePassword)) {
				_push(`<div class="empty" data-v-b11c42be><p data-v-b11c42be>Войди в аккаунт, чтобы управлять своими вещами.</p>`);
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
			} else if (!unref(loadError)) _push(`<p role="status" data-v-b11c42be>Загрузка инвентаря…</p>`);
			else _push(`<!---->`);
			_push(`<dialog aria-labelledby="pack-title" data-v-b11c42be>`);
			if (unref(active)) {
				_push(`<div class="pack-content" data-v-b11c42be><header class="shop-head" data-v-b11c42be><h2 id="pack-title" data-v-b11c42be>${ssrInterpolate(unref(drops).length ? "Твои вещи" : unref(themes)[unref(active)].title)}</h2><button aria-label="Закрыть" class="icon-btn"${includeBooleanAttr(unref(busy)) ? " disabled" : ""} data-v-b11c42be>`);
				_push(ssrRenderComponent(unref(X), null, null, _parent));
				_push(`</button></header>`);
				if (unref(drops).length) {
					_push(`<!--[--><p class="muted" role="status" data-v-b11c42be>Пак «${ssrInterpolate(unref(themes)[unref(active)].title)}» открыт. Все три вещи в инвентаре.</p><div class="trio" data-v-b11c42be><!--[-->`);
					ssrRenderList(unref(drops), (item) => {
						_push(`<article class="owned reveal" data-v-b11c42be>`);
						_push(ssrRenderComponent(ShopItem_default, {
							item,
							seed: unref(seed),
							name: unref(nickname)
						}, null, _parent));
						_push(`<button${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", item.equipped)} data-v-b11c42be>`);
						if (item.equipped) _push(ssrRenderComponent(unref(Check), { size: 15 }, null, _parent));
						else _push(`<!---->`);
						_push(`${ssrInterpolate(item.equipped ? "Снять" : "Надеть")}</button></article>`);
					});
					_push(`<!--]--></div><div class="actions" data-v-b11c42be><span class="funds" data-v-b11c42be>`);
					_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
					_push(`${ssrInterpolate(unref(balance))}</span>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						to: "/inventory",
						class: "btn primary",
						onClick: dismiss
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`В инвентарь`);
							else return [createTextVNode("В инвентарь")];
						}),
						_: 1
					}, _parent));
					_push(`</div><!--]-->`);
				} else if (unref(catalog)) {
					_push(`<!--[--><p class="muted" data-v-b11c42be> Выбери редкость для просмотра. При открытии редкость каждой из трёх вещей выпадет случайно. </p><div class="pills odds" data-v-b11c42be><!--[-->`);
					ssrRenderList(unref(tiers), (key) => {
						_push(`<button style="${ssrRenderStyle({ color: unref(rarities)[key].color })}"${includeBooleanAttr(unref(busy)) ? " disabled" : ""}${ssrRenderAttr("aria-pressed", unref(tier) === key)} data-v-b11c42be>${ssrInterpolate(unref(rarities)[key].label)} ${ssrInterpolate(unref(catalog).chances[key])}% </button>`);
					});
					_push(`<!--]--></div><div class="trio" data-v-b11c42be><!--[-->`);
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
					_push(`<!--]--></div><div class="stock" data-v-b11c42be><b data-v-b11c42be>Осталось легендарных вещей</b><div class="flex flex-wrap gap-x-4 gap-y-1" data-v-b11c42be><!--[-->`);
					ssrRenderList(unref(stock), (edition) => {
						_push(`<span data-v-b11c42be>${ssrInterpolate(unref(slots)[edition.slot])} · ${ssrInterpolate(edition.remaining)} из ${ssrInterpolate(edition.capacity)}</span>`);
					});
					_push(`<!--]--></div><p data-v-b11c42be>Если тираж закончился, шанс 1% переходит к эпической вещи. Возможны повторы.</p></div>`);
					if (unref(inventory)) {
						_push(`<div class="actions" data-v-b11c42be><span class="funds" data-v-b11c42be>`);
						_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
						_push(`${ssrInterpolate(unref(balance))}`);
						if (!unref(short)) _push(`<!--[--> → ${ssrInterpolate((unref(balance) || 0) - unref(catalog).price)}<!--]-->`);
						else _push(`<!---->`);
						_push(`</span>`);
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
						else {
							_push(`<button class="btn primary"${includeBooleanAttr(unref(busy) || !!unref(loadError) || unref(waitSeconds) > 0) ? " disabled" : ""} data-v-b11c42be>`);
							if (unref(waitSeconds)) _push(`<!--[-->Повторить через ${ssrInterpolate(unref(waitSeconds))} с<!--]-->`);
							else if (unref(busy)) _push(`<!--[-->Открываем…<!--]-->`);
							else if (unref(order)) {
								_push(`<!--[-->Повторить запрос · ${ssrInterpolate(unref(catalog).price)} `);
								_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
								_push(`<!--]-->`);
							} else {
								_push(`<!--[-->Купить и открыть за ${ssrInterpolate(unref(catalog).price)} `);
								_push(ssrRenderComponent(CrystalIcon_default, { class: "size-5" }, null, _parent));
								_push(`<!--]-->`);
							}
							_push(`</button>`);
						}
						_push(`</div>`);
					} else if (!unref(account) || unref(account).mustChangePassword) _push(ssrRenderNuxtLink(NuxtLink, {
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
				} else if (!unref(loadError)) _push(`<p data-v-b11c42be>Загружаем коллекцию…</p>`);
				else _push(`<!---->`);
				if (unref(error) || unref(loadError)) {
					_push(`<p role="alert" class="issue" data-v-b11c42be>${ssrInterpolate(unref(error) || unref(loadError))} `);
					if (unref(loadError)) _push(`<button class="underline" data-v-b11c42be>Повторить</button>`);
					else _push(`<!---->`);
					_push(`</p>`);
				} else _push(`<!---->`);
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
var CosmeticShop_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(CosmeticShop_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-b11c42be"]]), { __name: "CosmeticShop" });

export { CosmeticShop_default as C };
//# sourceMappingURL=CosmeticShop-DCYayuQm.mjs.map

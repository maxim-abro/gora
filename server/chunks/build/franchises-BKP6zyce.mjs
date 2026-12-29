import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useAsyncData } from './asyncData-D6zU5DGs.mjs';
import { s as ssrRenderList, r as renderList } from './render-list-CU81B7uj.mjs';
import { LibraryBig, Clapperboard, Gamepad2, ArrowUpRight } from '@lucide/vue';
import { u as useLibrary, C as Cover_default, c as categories, y as years, a as countLabel } from './Cover-BpETep6e.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, y as withAsyncContext, w as ssrRenderAttrs, v as mergeProps, g as ssrRenderComponent, u as unref, Y as ssrRenderAttr, x as ssrInterpolate, z as withCtx, h as renderVNode, j as createVNode, k as resolveDynamicComponent, A as openBlock, B as createBlock, U as Fragment, X as createTextVNode, Z as toDisplayString, C as createCommentVNode, K as ref, D as computed, V as useSSRContext } from '../_/vue.mjs';
import '../virtual/entry.mjs';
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
import '../_/site.mjs';
import '../_/visibility.mjs';

// app/pages/franchises/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { load } = useLibrary();
		const filters = {
			all: "Все",
			games: "Игры",
			films: "Кино"
		};
		const filter = ref("all");
		const { data, error, refresh, status } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("franchises", () => load(""))), __temp = await __temp, __restore(), __temp);
		const rows = computed(() => (data.value ?? []).filter((f) => filter.value === "all" || f.category === "mixed" || f.category === filter.value));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({ class: "shell catalog" }, _attrs))} data-v-c13c0a34><header class="catalog-header" data-v-c13c0a34><h1 class="page-title" data-v-c13c0a34>`);
			_push(ssrRenderComponent(unref(LibraryBig), { "aria-hidden": "true" }, null, _parent));
			_push(`Истории франшиз</h1><div class="filters" role="group" aria-label="Категории" data-v-c13c0a34><!--[-->`);
			ssrRenderList(filters, (label, id) => {
				_push(`<button${ssrRenderAttr("aria-pressed", unref(filter) === id)} data-v-c13c0a34>${ssrInterpolate(label)}</button>`);
			});
			_push(`<!--]--></div></header>`);
			if (unref(error)) _push(`<div class="empty" role="status" data-v-c13c0a34> Не удалось загрузить истории. <button class="text-accent" data-v-c13c0a34>Повторить</button></div>`);
			else if (!unref(rows).length) _push(`<div class="empty" data-v-c13c0a34>${ssrInterpolate(unref(status) === "pending" ? "Загружаем…" : "Здесь пока нет опубликованных франшиз.")}</div>`);
			else {
				_push(`<div class="shelf" data-v-c13c0a34><!--[-->`);
				ssrRenderList(unref(rows), (item) => {
					_push(ssrRenderNuxtLink(NuxtLink, {
						key: item.slug,
						class: "book",
						to: "/franchises/" + item.slug
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<div class="artwork" data-v-c13c0a34${_scopeId}>`);
								_push(ssrRenderComponent(Cover_default, {
									source: item.cover,
									width: "420",
									height: "540",
									class: "wash",
									alt: ""
								}, null, _parent, _scopeId));
								_push(`<div class="posters" aria-hidden="true" data-v-c13c0a34${_scopeId}><!--[-->`);
								ssrRenderList([item.cover, ...item.posters], (src, i) => {
									_push(ssrRenderComponent(Cover_default, {
										key: i,
										source: src,
										alt: "",
										width: "280",
										height: "356",
										class: "p" + i
									}, null, _parent, _scopeId));
								});
								_push(`<!--]--></div><span class="kind" data-v-c13c0a34${_scopeId}>`);
								renderVNode(_push, createVNode(resolveDynamicComponent(item.category === "films" ? unref(Clapperboard) : unref(Gamepad2)), {
									size: 16,
									"aria-hidden": "true"
								}, null), _parent, _scopeId);
								_push(`${ssrInterpolate(unref(categories)[item.category])}</span></div><div class="description" data-v-c13c0a34${_scopeId}><div class="meta" data-v-c13c0a34${_scopeId}>`);
								if (item.total) _push(`<span data-v-c13c0a34${_scopeId}>${ssrInterpolate(unref(years)(item.first, item.last))}</span>`);
								else _push(`<!---->`);
								_push(`${ssrInterpolate(unref(countLabel)(item.total))}</div><h2 data-v-c13c0a34${_scopeId}>${ssrInterpolate(item.title)} `);
								_push(ssrRenderComponent(unref(ArrowUpRight), {
									size: 24,
									"aria-hidden": "true"
								}, null, _parent, _scopeId));
								_push(`</h2><p data-v-c13c0a34${_scopeId}>${ssrInterpolate(item.summary)}</p></div>`);
							} else return [createVNode("div", { class: "artwork" }, [
								createVNode(Cover_default, {
									source: item.cover,
									width: "420",
									height: "540",
									class: "wash",
									alt: ""
								}, null, 8, ["source"]),
								createVNode("div", {
									class: "posters",
									"aria-hidden": "true"
								}, [(openBlock(true), createBlock(Fragment, null, renderList([item.cover, ...item.posters], (src, i) => {
									return openBlock(), createBlock(Cover_default, {
										key: i,
										source: src,
										alt: "",
										width: "280",
										height: "356",
										class: "p" + i
									}, null, 8, ["source", "class"]);
								}), 128))]),
								createVNode("span", { class: "kind" }, [(openBlock(), createBlock(resolveDynamicComponent(item.category === "films" ? unref(Clapperboard) : unref(Gamepad2)), {
									size: 16,
									"aria-hidden": "true"
								})), createTextVNode(toDisplayString(unref(categories)[item.category]), 1)])
							]), createVNode("div", { class: "description" }, [
								createVNode("div", { class: "meta" }, [item.total ? (openBlock(), createBlock("span", { key: 0 }, toDisplayString(unref(years)(item.first, item.last)), 1)) : createCommentVNode("", true), createTextVNode(toDisplayString(unref(countLabel)(item.total)), 1)]),
								createVNode("h2", null, [createTextVNode(toDisplayString(item.title) + " ", 1), createVNode(unref(ArrowUpRight), {
									size: 24,
									"aria-hidden": "true"
								})]),
								createVNode("p", null, toDisplayString(item.summary), 1)
							])];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div>`);
			}
			_push(`</section>`);
		};
	}
});
// app/pages/franchises/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/franchises/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var franchises_default = /*#__PURE__*/ _plugin_vue_export_helper_default(index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-c13c0a34"]]);

export { franchises_default as default };
//# sourceMappingURL=franchises-BKP6zyce.mjs.map

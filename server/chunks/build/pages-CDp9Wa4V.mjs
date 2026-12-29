import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useRoute, a as useRouter, k as useAvailability } from '../virtual/entry.mjs';
import { s as ssrRenderList, r as renderList } from './render-list-CU81B7uj.mjs';
import { Gamepad2, Dices, Zap, LibraryBig } from '@lucide/vue';
import { a as projects, i as isAdult } from '../_/site.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, w as ssrRenderAttrs, z as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, X as createTextVNode, Y as ssrRenderAttr, h as renderVNode, k as resolveDynamicComponent, x as ssrInterpolate, A as openBlock, B as createBlock, U as Fragment, Z as toDisplayString, D as computed, V as useSSRContext } from '../_/vue.mjs';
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

// app/pages/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		useRoute();
		useRouter();
		const sections = [
			{
				to: "/tests",
				title: "Тесты",
				icon: Zap,
				cover: "cinema",
				description: "Узнай свою роль в рейде или угадай фильм по странному пересказу."
			},
			{
				to: "/games",
				title: "Мини-игры",
				icon: Gamepad2,
				cover: "memory",
				description: "Решись на сложный выбор, проверь реакцию на старте Формулы-1 и потренируй память."
			},
			{
				to: "/franchises",
				title: "Истории франшиз",
				icon: LibraryBig,
				cover: "franchises",
				description: "Проследи, как менялись любимые игры и фильмы от первой части до последней."
			}
		];
		const { allowed } = useAvailability();
		const randomPool = computed(() => projects.filter((project) => !isAdult(project) && allowed(project.id)));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)} data-v-3a2bf562><section class="hero relative isolate" aria-labelledby="title" data-v-3a2bf562><div class="hero-art" aria-hidden="true" data-v-3a2bf562><span class="beacon" data-v-3a2bf562></span></div><div class="shell hero-copy" data-v-3a2bf562><h1 class="wordmark" id="title" data-v-3a2bf562>GORA <span data-v-3a2bf562>LABS</span></h1><p data-v-3a2bf562>Моя коллекция мини-игр, тестов и странных экспериментов в браузере.</p><div class="hero-actions flex items-center gap-3 sm:gap-4" data-v-3a2bf562>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: "/games",
				class: "btn primary"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Gamepad2), { size: 22 }, null, _parent, _scopeId));
						_push(`Мини-игры`);
					} else return [createVNode(unref(Gamepad2), { size: 22 }), createTextVNode("Мини-игры")];
				}),
				_: 1
			}, _parent));
			if (unref(randomPool).length) {
				_push(`<button id="random-project" class="btn secondary" data-v-3a2bf562>`);
				_push(ssrRenderComponent(unref(Dices), { size: 21 }, null, _parent));
				_push(`Мне повезёт </button>`);
			} else _push(`<!---->`);
			_push(`</div></div></section><section class="shell catalog" aria-labelledby="catalog-title" data-v-3a2bf562><h2 class="mb-7 flex items-center gap-3.5" id="catalog-title" data-v-3a2bf562><span class="alien" aria-hidden="true" data-v-3a2bf562></span>Разделы </h2><div class="grid gap-5 md:grid-cols-3 xl:gap-6" data-v-3a2bf562><!--[-->`);
			ssrRenderList(sections.filter((s) => s.to !== "/franchises" || unref(allowed)("franchises")), (item) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: item.to,
					to: item.to,
					class: "project-card group"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="cover" data-v-3a2bf562${_scopeId}>`);
							if (item.cover === "franchises") {
								_push(`<div class="series-art" data-v-3a2bf562${_scopeId}><!--[-->`);
								ssrRenderList([
									"war3",
									"gta3",
									"spider1"
								], (name) => {
									_push(`<img loading="lazy"${ssrRenderAttr("src", "/art/franchises/" + name + ".webp")} alt="" width="256" height="350" data-v-3a2bf562${_scopeId}>`);
								});
								_push(`<!--]--></div>`);
							} else _push(`<img loading="lazy"${ssrRenderAttr("src", "/art/" + item.cover + ".webp")} alt="" width="685" height="378" data-v-3a2bf562${_scopeId}>`);
							_push(`</div><div class="card-copy" data-v-3a2bf562${_scopeId}><h3 class="flex items-center gap-2.5" data-v-3a2bf562${_scopeId}>`);
							renderVNode(_push, createVNode(resolveDynamicComponent(item.icon), {
								class: "shrink-0 text-accent",
								size: 22
							}, null), _parent, _scopeId);
							_push(`${ssrInterpolate(item.title)}</h3><p data-v-3a2bf562${_scopeId}>${ssrInterpolate(item.description)}</p></div>`);
						} else return [createVNode("div", { class: "cover" }, [item.cover === "franchises" ? (openBlock(), createBlock("div", {
							key: 0,
							class: "series-art"
						}, [(openBlock(), createBlock(Fragment, null, renderList([
							"war3",
							"gta3",
							"spider1"
						], (name) => {
							return createVNode("img", {
								key: name,
								loading: "lazy",
								src: "/art/franchises/" + name + ".webp",
								alt: "",
								width: "256",
								height: "350"
							}, null, 8, ["src"]);
						}), 64))])) : (openBlock(), createBlock("img", {
							key: 1,
							loading: "lazy",
							src: "/art/" + item.cover + ".webp",
							alt: "",
							width: "685",
							height: "378"
						}, null, 8, ["src"]))]), createVNode("div", { class: "card-copy" }, [createVNode("h3", { class: "flex items-center gap-2.5" }, [(openBlock(), createBlock(resolveDynamicComponent(item.icon), {
							class: "shrink-0 text-accent",
							size: 22
						})), createTextVNode(toDisplayString(item.title), 1)]), createVNode("p", null, toDisplayString(item.description), 1)])];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></div></section></div>`);
		};
	}
});
// app/pages/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var pages_default = /*#__PURE__*/ _plugin_vue_export_helper_default(index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-3a2bf562"]]);

export { pages_default as default };
//# sourceMappingURL=pages-CDp9Wa4V.mjs.map

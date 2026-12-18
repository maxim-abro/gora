import { d as useFavorites, b as useRoute, s as ssrRenderNuxtLink, N as NuxtLink, f as details, a as ssrRenderList } from '../virtual/entry.mjs';
import { p as publicAssetsURL } from '../routes/renderer.mjs';
import { Zap, Heart, Gamepad2, Grid2x2, Clapperboard } from '@lucide/vue';
import { i as isAdult, d as projectTarget, a as projects } from '../_/site.mjs';
import { F as FavoriteButton_default } from './FavoriteButton-DfrpyUVt.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Z as useSSRContext, q as defineComponent, v as ssrRenderAttrs, w as mergeProps, z as withCtx, x as ssrInterpolate, u as unref, _ as createTextVNode, E as toDisplayString, A as ssrRenderAttr, g as ssrRenderComponent, h as renderVNode, j as createVNode, k as resolveDynamicComponent, C as openBlock, D as createBlock, B as ssrRenderClass, F as createCommentVNode, V as computed } from '../_/vue.mjs';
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
import 'nostics';
import 'nostics/formatters/ansi';
import 'vue-router';
import 'unhead/utils';
import 'vue-bundle-renderer/runtime';
import 'devalue';

// \0virtual:public?%2Fart%2Fheroes%2Fkratos.webp
var _virtual_public__2Fart_2Fheroes_2Fkratos_default = publicAssetsURL("/art/heroes/kratos.webp");
// \0virtual:public?%2Fart%2Fheroes%2Fscorpion.webp
var _virtual_public__2Fart_2Fheroes_2Fscorpion_default = publicAssetsURL("/art/heroes/scorpion.webp");
// \0virtual:public?%2Fart%2Fheroes%2Fbaron.webp
var _virtual_public__2Fart_2Fheroes_2Fbaron_default = publicAssetsURL("/art/heroes/baron.webp");
// app/views/CatalogPage.vue?vue&type=script&setup=true&lang.ts
var CatalogPage_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "CatalogPage",
	__ssrInlineRender: true,
	setup(__props) {
		const { favorites } = useFavorites();
		const route = useRoute();
		const current = computed(() => projects.find((project) => project.id === route.params.project));
		const topics = [
			{
				id: "",
				title: "Все",
				icon: Grid2x2
			},
			{
				id: "games",
				title: "Игры",
				icon: Gamepad2
			},
			{
				id: "cinema",
				title: "Кино",
				icon: Clapperboard
			}
		];
		const selected = computed(() => topics.find((topic) => topic.id === route.query.topic)?.id ?? "");
		const visible = computed(() => projects.filter((project) => {
			if (route.name === "favorites") return favorites.value.includes(project.id);
			if (project.section === "tests") return route.name === "tests" && (!selected.value || project.topic === selected.value);
			return project.section === route.name;
		}));
		return (_ctx, _push, _parent, _attrs) => {
			if (current.value) {
				_push(`<article${ssrRenderAttrs(mergeProps({
					class: "shell catalog",
					"aria-labelledby": "project-title"
				}, _attrs))} data-v-6590f752>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/" + String(unref(route).name),
					class: "text-sm font-semibold text-accent"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`← ${ssrInterpolate(unref(route).meta.title)}`);
						else return [createTextVNode("← " + toDisplayString(unref(route).meta.title), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<div class="mt-6 grid items-center gap-9 lg:grid-cols-2" data-v-6590f752><div data-v-6590f752><h1 class="page-title" id="project-title" data-v-6590f752>${ssrInterpolate(current.value.title)}${ssrInterpolate(unref(isAdult)(current.value) ? " 18+" : "")}</h1><p class="mt-5 leading-relaxed text-muted" data-v-6590f752>${ssrInterpolate(unref(details)[current.value.id].description)}</p><h2 class="mt-6 text-xl" data-v-6590f752>${ssrInterpolate(current.value.section === "games" ? "Как играть" : "Как пройти тест")}</h2><p class="mt-2 leading-relaxed text-muted" data-v-6590f752>${ssrInterpolate(unref(details)[current.value.id].how)}</p><noscript data-v-6590f752>Включи JavaScript, чтобы начать.</noscript></div><img${ssrRenderAttr("src", "/art/" + (unref(details)[current.value.id].art || current.value.id) + ".webp")} class="w-full rounded-2xl"${ssrRenderAttr("alt", current.value.title)} width="685" height="378" data-v-6590f752></div></article>`);
			} else {
				_push(`<section${ssrRenderAttrs(mergeProps({
					class: "shell catalog",
					"aria-labelledby": "catalog-title"
				}, _attrs))} data-v-6590f752><div class="catalog-header" data-v-6590f752><h1 class="page-title" id="catalog-title" data-v-6590f752>`);
				if (unref(route).name === "tests") _push(ssrRenderComponent(unref(Zap), null, null, _parent));
				else if (unref(route).name === "favorites") _push(ssrRenderComponent(unref(Heart), null, null, _parent));
				else _push(ssrRenderComponent(unref(Gamepad2), null, null, _parent));
				_push(` ${ssrInterpolate(unref(route).meta.title)}</h1>`);
				if (unref(route).name === "tests") {
					_push(`<nav class="filters" aria-label="Темы тестов" data-v-6590f752><!--[-->`);
					ssrRenderList(topics, (topic) => {
						_push(ssrRenderNuxtLink(NuxtLink, {
							key: topic.id,
							to: {
								path: "/tests",
								query: topic.id ? { topic: topic.id } : {}
							},
							"aria-current-value": selected.value === topic.id ? "true" : "false"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									renderVNode(_push, createVNode(resolveDynamicComponent(topic.icon), { size: 16 }, null), _parent, _scopeId);
									_push(`${ssrInterpolate(topic.title)}`);
								} else return [(openBlock(), createBlock(resolveDynamicComponent(topic.icon), { size: 16 })), createTextVNode(toDisplayString(topic.title), 1)];
							}),
							_: 2
						}, _parent));
					});
					_push(`<!--]--></nav>`);
				} else _push(`<!---->`);
				_push(`</div>`);
				if (visible.value.length) {
					_push(`<div class="${ssrRenderClass([{
						"lg:grid-cols-3": unref(route).name === "favorites",
						"lg:grid-cols-4": unref(route).name === "games"
					}, "grid gap-5 sm:grid-cols-2 xl:gap-6"])}" data-v-6590f752><!--[-->`);
					ssrRenderList(visible.value, (project) => {
						_push(`<article class="project-card group" data-v-6590f752>`);
						_push(ssrRenderNuxtLink(NuxtLink, {
							class: "block h-full",
							to: unref(projectTarget)(project, unref(route))
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									_push(`<div class="cover" data-v-6590f752${_scopeId}>`);
									if (project.id === "hero-rgb") _push(`<div class="rgb-cover" aria-hidden="true" data-v-6590f752${_scopeId}><span data-v-6590f752${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fkratos_default)} alt="" data-v-6590f752${_scopeId}></span><span data-v-6590f752${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fscorpion_default)} alt="" data-v-6590f752${_scopeId}></span><span data-v-6590f752${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fbaron_default)} alt="" data-v-6590f752${_scopeId}></span></div>`);
									else _push(`<img${ssrRenderAttr("src", "/art/" + project.id + ".webp")} alt="" width="685" height="378" data-v-6590f752${_scopeId}>`);
									if (unref(isAdult)(project)) _push(`<span class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold" data-v-6590f752${_scopeId}>18+</span>`);
									else _push(`<!---->`);
									_push(`</div><div class="card-copy" data-v-6590f752${_scopeId}><h2 class="card-title" data-v-6590f752${_scopeId}>${ssrInterpolate(project.title)}</h2><p data-v-6590f752${_scopeId}>${ssrInterpolate(project.description)}</p></div>`);
								} else return [createVNode("div", { class: "cover" }, [project.id === "hero-rgb" ? (openBlock(), createBlock("div", {
									key: 0,
									class: "rgb-cover",
									"aria-hidden": "true"
								}, [
									createVNode("span", null, [createVNode("img", {
										src: _virtual_public__2Fart_2Fheroes_2Fkratos_default,
										alt: ""
									})]),
									createVNode("span", null, [createVNode("img", {
										src: _virtual_public__2Fart_2Fheroes_2Fscorpion_default,
										alt: ""
									})]),
									createVNode("span", null, [createVNode("img", {
										src: _virtual_public__2Fart_2Fheroes_2Fbaron_default,
										alt: ""
									})])
								])) : (openBlock(), createBlock("img", {
									key: 1,
									src: "/art/" + project.id + ".webp",
									alt: "",
									width: "685",
									height: "378"
								}, null, 8, ["src"])), unref(isAdult)(project) ? (openBlock(), createBlock("span", {
									key: 2,
									class: "absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold"
								}, "18+")) : createCommentVNode("", true)]), createVNode("div", { class: "card-copy" }, [createVNode("h2", { class: "card-title" }, toDisplayString(project.title), 1), createVNode("p", null, toDisplayString(project.description), 1)])];
							}),
							_: 2
						}, _parent));
						_push(ssrRenderComponent(FavoriteButton_default, { project }, null, _parent));
						_push(`</article>`);
					});
					_push(`<!--]--></div>`);
				} else {
					_push(`<div class="empty flex flex-col items-center gap-4 py-16 text-center" data-v-6590f752>`);
					_push(ssrRenderComponent(unref(Heart), {
						class: "text-accent",
						size: 32
					}, null, _parent));
					_push(`<h2 class="card-title" data-v-6590f752>Здесь появятся любимые проекты</h2><p data-v-6590f752>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>`);
					_push(ssrRenderNuxtLink(NuxtLink, {
						class: "btn secondary",
						to: "/"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`К разделам`);
							else return [createTextVNode("К разделам")];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
				}
				_push(`</section>`);
			}
		};
	}
});
// app/views/CatalogPage.vue
var _sfc_setup = CatalogPage_vue_vue_type_script_setup_true_lang_default.setup;
CatalogPage_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("views/CatalogPage.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var CatalogPage_default = /*#__PURE__*/ _plugin_vue_export_helper_default(CatalogPage_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-6590f752"]]);

export { CatalogPage_default as default };
//# sourceMappingURL=CatalogPage-v5g2sFQb.mjs.map

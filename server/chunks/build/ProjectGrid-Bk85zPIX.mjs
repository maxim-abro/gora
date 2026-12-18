import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BUxnpfRx.mjs';
import { a as useRoute } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-BZ8wC4DY.mjs';
import { p as publicAssetsURL } from '../routes/renderer.mjs';
import { F as FavoriteButton_default } from './FavoriteButton-DfrpyUVt.mjs';
import { i as isAdult, d as projectTarget } from '../_/site.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, y as withCtx, T as ssrRenderAttr, u as unref, x as ssrInterpolate, j as createVNode, Y as openBlock, Z as createBlock, L as createCommentVNode, X as toDisplayString, g as ssrRenderComponent, P as useSSRContext } from '../_/vue.mjs';

// \0virtual:public?%2Fart%2Fheroes%2Fkratos.webp
var _virtual_public__2Fart_2Fheroes_2Fkratos_default = publicAssetsURL("/art/heroes/kratos.webp");
// \0virtual:public?%2Fart%2Fheroes%2Fscorpion.webp
var _virtual_public__2Fart_2Fheroes_2Fscorpion_default = publicAssetsURL("/art/heroes/scorpion.webp");
// \0virtual:public?%2Fart%2Fheroes%2Fbaron.webp
var _virtual_public__2Fart_2Fheroes_2Fbaron_default = publicAssetsURL("/art/heroes/baron.webp");
// app/components/ProjectGrid.vue?vue&type=script&setup=true&lang.ts
var ProjectGrid_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProjectGrid",
	__ssrInlineRender: true,
	props: { projects: {} },
	setup(__props) {
		const route = useRoute();
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "grid gap-5 sm:grid-cols-2 xl:gap-6" }, _attrs))} data-v-f67a2a5e><!--[-->`);
			ssrRenderList(__props.projects, (project) => {
				_push(`<article class="project-card group" data-v-f67a2a5e>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					class: "block h-full",
					to: unref(projectTarget)(project, unref(route))
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="cover" data-v-f67a2a5e${_scopeId}>`);
							if (project.id === "hero-rgb") _push(`<div class="rgb-cover" aria-hidden="true" data-v-f67a2a5e${_scopeId}><span data-v-f67a2a5e${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fkratos_default)} alt="" data-v-f67a2a5e${_scopeId}></span><span data-v-f67a2a5e${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fscorpion_default)} alt="" data-v-f67a2a5e${_scopeId}></span><span data-v-f67a2a5e${_scopeId}><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fheroes_2Fbaron_default)} alt="" data-v-f67a2a5e${_scopeId}></span></div>`);
							else _push(`<img${ssrRenderAttr("src", "/art/" + project.id + ".webp")} alt="" width="685" height="378" data-v-f67a2a5e${_scopeId}>`);
							if (unref(isAdult)(project)) _push(`<span class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold" data-v-f67a2a5e${_scopeId}>18+</span>`);
							else _push(`<!---->`);
							_push(`</div><div class="card-copy" data-v-f67a2a5e${_scopeId}><h2 class="card-title" data-v-f67a2a5e${_scopeId}>${ssrInterpolate(project.title)}</h2><p data-v-f67a2a5e${_scopeId}>${ssrInterpolate(project.description)}</p></div>`);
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
		};
	}
});
// app/components/ProjectGrid.vue
var _sfc_setup = ProjectGrid_vue_vue_type_script_setup_true_lang_default.setup;
ProjectGrid_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ProjectGrid.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ProjectGrid_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ProjectGrid_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-f67a2a5e"]]), { __name: "ProjectGrid" });

export { ProjectGrid_default as P };
//# sourceMappingURL=ProjectGrid-Bk85zPIX.mjs.map

import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { k as useAvailability, u as useRoute, m as useFavorites } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { p as publicAssetsURL } from '../routes/renderer.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { Heart } from '@lucide/vue';
import { i as isAdult, e as projectTarget } from '../_/site.mjs';
import { q as defineComponent, u as unref, z as withCtx, g as ssrRenderComponent, x as ssrInterpolate, j as createVNode, A as openBlock, B as createBlock, C as createCommentVNode, Z as toDisplayString, D as computed, w as ssrRenderAttrs, v as mergeProps, Y as ssrRenderAttr, V as useSSRContext } from '../_/vue.mjs';

// \0virtual:public?%2Fart%2Fcards%2Fkratos.webp
var _virtual_public__2Fart_2Fcards_2Fkratos_default = publicAssetsURL("/art/cards/kratos.webp");
// \0virtual:public?%2Fart%2Fcards%2Fscorpion.webp
var _virtual_public__2Fart_2Fcards_2Fscorpion_default = publicAssetsURL("/art/cards/scorpion.webp");
// \0virtual:public?%2Fart%2Fcards%2Fbaron.webp
var _virtual_public__2Fart_2Fcards_2Fbaron_default = publicAssetsURL("/art/cards/baron.webp");
// app/components/ProjectCover.vue?vue&type=script&setup=true&lang.ts
var ProjectCover_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProjectCover",
	__ssrInlineRender: true,
	props: {
		project: {},
		lazy: { type: Boolean }
	},
	setup(__props) {
		const previewHeights = {
			choices: 320,
			start: 353,
			interface: 353,
			memory: 353,
			duel: 352
		};
		const previewHeight = computed(() => previewHeights[__props.project.id]);
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.project.id === "hero-rgb") _push(`<span${ssrRenderAttrs(mergeProps({
				class: "rgb-cover",
				"aria-hidden": "true"
			}, _attrs))} data-v-e2df9dde><span data-v-e2df9dde><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fcards_2Fkratos_default)} width="640" height="360" alt="" data-v-e2df9dde></span><span data-v-e2df9dde><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fcards_2Fscorpion_default)} width="640" height="360" alt="" data-v-e2df9dde></span><span data-v-e2df9dde><img${ssrRenderAttr("src", _virtual_public__2Fart_2Fcards_2Fbaron_default)} width="864" height="648" alt="" data-v-e2df9dde></span></span>`);
			else _push(`<img${ssrRenderAttrs(mergeProps({
				src: "/art/" + (unref(previewHeight) ? "cards/" : "") + __props.project.id + ".webp",
				loading: __props.lazy ? "lazy" : "eager",
				alt: "",
				width: unref(previewHeight) ? 640 : 685,
				height: unref(previewHeight) ?? 378
			}, _attrs))} data-v-e2df9dde>`);
		};
	}
});
// app/components/ProjectCover.vue
var _sfc_setup$2 = ProjectCover_vue_vue_type_script_setup_true_lang_default.setup;
ProjectCover_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ProjectCover.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var ProjectCover_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ProjectCover_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-e2df9dde"]]), { __name: "ProjectCover" });
// app/components/FavoriteButton.vue?vue&type=script&setup=true&lang.ts
var FavoriteButton_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "FavoriteButton",
	__ssrInlineRender: true,
	props: { project: {} },
	setup(__props) {
		const { favorites} = useFavorites();
		const props = __props;
		const saved = computed(() => favorites.value.includes(props.project.id));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<button${ssrRenderAttrs(mergeProps({
				class: "save-btn icon-btn",
				"aria-label": (saved.value ? "Убрать из избранного — " : "В избранное — ") + __props.project.title,
				"aria-pressed": saved.value
			}, _attrs))}>`);
			_push(ssrRenderComponent(unref(Heart), { size: 18 }, null, _parent));
			_push(`</button>`);
		};
	}
});
// app/components/FavoriteButton.vue
var _sfc_setup$1 = FavoriteButton_vue_vue_type_script_setup_true_lang_default.setup;
FavoriteButton_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/FavoriteButton.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var FavoriteButton_default = Object.assign(FavoriteButton_vue_vue_type_script_setup_true_lang_default, { __name: "FavoriteButton" });
// app/components/ProjectGrid.vue?vue&type=script&setup=true&lang.ts
var ProjectGrid_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProjectGrid",
	__ssrInlineRender: true,
	props: { projects: {} },
	setup(__props) {
		const { allowed } = useAvailability();
		const props = __props;
		const available = computed(() => props.projects.filter((project) => allowed(project.id)));
		const route = useRoute();
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			if (__props.projects.length && !unref(available).length) _push(`<p class="text-muted">Сейчас нет доступных проектов.</p>`);
			else _push(`<!---->`);
			_push(`<div class="grid gap-5 sm:grid-cols-2 xl:gap-6"><!--[-->`);
			ssrRenderList(unref(available), (project, index) => {
				_push(`<article class="project-card group">`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					id: "project-" + project.id,
					class: "block h-full",
					to: unref(projectTarget)(project, unref(route))
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="cover"${_scopeId}>`);
							_push(ssrRenderComponent(ProjectCover_default, {
								project,
								lazy: index >= 4
							}, null, _parent, _scopeId));
							if (unref(isAdult)(project)) _push(`<span class="absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold"${_scopeId}>18+</span>`);
							else _push(`<!---->`);
							_push(`</div><div class="card-copy"${_scopeId}><h2 class="card-title"${_scopeId}>${ssrInterpolate(project.title)}</h2><p${_scopeId}>${ssrInterpolate(project.description)}</p></div>`);
						} else return [createVNode("div", { class: "cover" }, [createVNode(ProjectCover_default, {
							project,
							lazy: index >= 4
						}, null, 8, ["project", "lazy"]), unref(isAdult)(project) ? (openBlock(), createBlock("span", {
							key: 0,
							class: "absolute top-3 left-3 rounded-md border border-white/30 bg-black/75 px-2 py-1 text-sm font-bold"
						}, "18+")) : createCommentVNode("", true)]), createVNode("div", { class: "card-copy" }, [createVNode("h2", { class: "card-title" }, toDisplayString(project.title), 1), createVNode("p", null, toDisplayString(project.description), 1)])];
					}),
					_: 2
				}, _parent));
				_push(ssrRenderComponent(FavoriteButton_default, { project }, null, _parent));
				_push(`</article>`);
			});
			_push(`<!--]--></div><!--]-->`);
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
var ProjectGrid_default = Object.assign(ProjectGrid_vue_vue_type_script_setup_true_lang_default, { __name: "ProjectGrid" });

export { ProjectGrid_default as P };
//# sourceMappingURL=ProjectGrid-C5rfwUyJ.mjs.map

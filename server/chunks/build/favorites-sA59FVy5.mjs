import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-CvAhJYSe.mjs';
import { P as ProjectGrid_default } from './ProjectGrid-B6iBwPi-.mjs';
import { Heart } from '@lucide/vue';
import { s as sections, a as projects } from '../_/site.mjs';
import { k as useFavorites } from '../virtual/entry.mjs';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, z as withCtx, X as createTextVNode, D as computed, V as useSSRContext } from '../_/vue.mjs';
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
import './render-list-NcOEXFVf.mjs';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'nostics';
import 'devalue';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import './FavoriteButton-DfrpyUVt.mjs';
import 'nostics/formatters/ansi';
import 'vue-router';
import 'unhead/utils';
import '../_/visibility.mjs';

// app/pages/favorites/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		const { favorites } = useFavorites();
		const saved = computed(() => projects.filter((project) => favorites.value.includes(project.id)));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog",
				"aria-labelledby": "catalog-title"
			}, _attrs))}><div class="catalog-header"><h1 class="page-title" id="catalog-title">`);
			_push(ssrRenderComponent(unref(Heart), null, null, _parent));
			_push(`${ssrInterpolate(unref(sections).favorites)}</h1></div>`);
			if (unref(saved).length) _push(ssrRenderComponent(ProjectGrid_default, {
				projects: unref(saved),
				class: "lg:grid-cols-3"
			}, null, _parent));
			else {
				_push(`<div class="empty flex flex-col items-center gap-4 py-16 text-center">`);
				_push(ssrRenderComponent(unref(Heart), {
					class: "text-accent",
					size: 32
				}, null, _parent));
				_push(`<h2 class="card-title">Здесь появятся любимые проекты</h2><p>Нажми на сердечко на обложке, чтобы сохранить проект в этом браузере.</p>`);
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
		};
	}
});
// app/pages/favorites/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/favorites/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var favorites_default = index_vue_vue_type_script_setup_true_lang_default;

export { favorites_default as default };
//# sourceMappingURL=favorites-sA59FVy5.mjs.map

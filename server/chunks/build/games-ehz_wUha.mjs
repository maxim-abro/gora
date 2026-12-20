import { P as ProjectGrid_default } from './ProjectGrid-BTJVftR3.mjs';
import { Gamepad2 } from '@lucide/vue';
import { a as projects, s as sections } from '../_/site.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, R as useSSRContext } from '../_/vue.mjs';
import './nuxt-link-ssr-render-0SzKfmrs.mjs';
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
import './render-list-DB4lmzmi.mjs';
import './nuxt-link-CCiTlEr_.mjs';
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import './FavoriteButton-DfrpyUVt.mjs';

// app/pages/games/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		const games = projects.filter((project) => project.section === "games");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog",
				"aria-labelledby": "catalog-title"
			}, _attrs))}><div class="catalog-header"><h1 class="page-title" id="catalog-title">`);
			_push(ssrRenderComponent(unref(Gamepad2), null, null, _parent));
			_push(`${ssrInterpolate(unref(sections).games)}</h1></div>`);
			_push(ssrRenderComponent(ProjectGrid_default, {
				projects: unref(games),
				class: "lg:grid-cols-4"
			}, null, _parent));
			_push(`</section>`);
		};
	}
});
// app/pages/games/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/games/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var games_default = index_vue_vue_type_script_setup_true_lang_default;

export { games_default as default };
//# sourceMappingURL=games-ehz_wUha.mjs.map

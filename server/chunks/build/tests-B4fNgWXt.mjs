import { s as ssrRenderNuxtLink } from './nuxt-link-ssr-render-0SzKfmrs.mjs';
import { u as useRoute } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DB4lmzmi.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { P as ProjectGrid_default } from './ProjectGrid-BTJVftR3.mjs';
import { Zap, Grid2x2, Gamepad2, Clapperboard } from '@lucide/vue';
import { s as sections, a as projects } from '../_/site.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, y as withCtx, h as renderVNode, j as createVNode, k as resolveDynamicComponent, a1 as openBlock, a2 as createBlock, U as createTextVNode, _ as toDisplayString, E as computed, R as useSSRContext } from '../_/vue.mjs';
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
import './_plugin-vue_export-helper-DjkACiAr.mjs';
import './FavoriteButton-DfrpyUVt.mjs';

// app/pages/tests/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		const route = useRoute();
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
		const tests = computed(() => projects.filter((project) => project.section === "tests" && (!selected.value || project.topic === selected.value)));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog",
				"aria-labelledby": "catalog-title"
			}, _attrs))}><div class="catalog-header"><h1 class="page-title" id="catalog-title">`);
			_push(ssrRenderComponent(unref(Zap), null, null, _parent));
			_push(`${ssrInterpolate(unref(sections).tests)}</h1><nav class="filters" aria-label="Темы тестов"><!--[-->`);
			ssrRenderList(topics, (topic) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: topic.id,
					to: {
						path: "/tests",
						query: topic.id ? { topic: topic.id } : {}
					},
					"aria-current-value": unref(selected) === topic.id ? "true" : "false"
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
			_push(`<!--]--></nav></div>`);
			_push(ssrRenderComponent(ProjectGrid_default, { projects: unref(tests) }, null, _parent));
			_push(`</section>`);
		};
	}
});
// app/pages/tests/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/tests/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var tests_default = index_vue_vue_type_script_setup_true_lang_default;

export { tests_default as default };
//# sourceMappingURL=tests-B4fNgWXt.mjs.map

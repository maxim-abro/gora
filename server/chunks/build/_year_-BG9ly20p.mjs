import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-4I551y51.mjs';
import { a as useRoute } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-3s_hfJ0t.mjs';
import { F as FavoriteButton_default } from './FavoriteButton-DfrpyUVt.mjs';
import { Monitor } from '@lucide/vue';
import { a as projects, m as museumPath, e as eras } from '../_/site.mjs';
import { q as defineComponent, Q as watch, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, x as ssrInterpolate, y as withCtx, W as createTextVNode, Y as toDisplayString, T as ssrRenderAttr, E as computed, D as ref, P as useSSRContext } from '../_/vue.mjs';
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

// app/pages/museum/[[year]].vue?vue&type=script&setup=true&lang.ts
var __year___vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[[year]]",
	__ssrInlineRender: true,
	setup(__props) {
		const museum = projects.find((p) => p.id === "museum");
		const route = useRoute();
		const era = computed(() => eras.find((item) => item.year === (route.params.year || "2000")) ?? eras[0]);
		const index = ref(0);
		const exhibit = computed(() => era.value.exhibits[index.value]);
		const revealed = ref(false);
		function selectExhibit(next) {
			index.value = next;
			revealed.value = false;
		}
		watch(era, () => selectExhibit(0));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${ssrRenderAttrs(mergeProps({
				class: "shell catalog",
				"aria-labelledby": "museum-heading"
			}, _attrs))}><div class="catalog-header"><h1 id="museum-heading" class="page-title">`);
			_push(ssrRenderComponent(unref(Monitor), null, null, _parent));
			_push(`Музей интернета<span class="sr-only">${ssrInterpolate(era.value.year)}-х</span></h1><nav class="filters" aria-label="Эпохи интернета"><!--[-->`);
			ssrRenderList(unref(eras), (item) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: item.year,
					to: unref(museumPath)(item.year),
					"aria-current-value": era.value === item ? "true" : "false"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(item.year)}-е `);
						else return [createTextVNode(toDisplayString(item.year) + "-е ", 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav></div><article class="overflow-hidden rounded-2xl border border-line bg-panel lg:grid lg:grid-cols-[53%_1fr]"><div class="relative"><img width="960" height="540" fetchpriority="high"${ssrRenderAttr("src", "/art/" + era.value.cover + ".webp")}${ssrRenderAttr("alt", era.value.alt)} class="aspect-video h-full w-full object-cover">`);
			_push(ssrRenderComponent(FavoriteButton_default, { project: unref(museum) }, null, _parent));
			_push(`</div><div class="flex flex-col justify-center gap-6 p-5 sm:p-8 xl:p-10"><div aria-live="polite"><h2 class="mb-3">${ssrInterpolate(exhibit.value.name)}</h2><p class="leading-relaxed text-[#c2c7d2]">${ssrInterpolate(exhibit.value.text)}</p>`);
			if (revealed.value) _push(`<p class="mt-4 rounded-lg bg-black/40 p-3 font-mono text-accent">${ssrInterpolate(exhibit.value.result)}</p>`);
			else _push(`<!---->`);
			_push(`</div><div class="flex flex-wrap gap-3">`);
			if (!revealed.value) _push(`<button class="btn primary">${ssrInterpolate(exhibit.value.action)}</button>`);
			else _push(`<!---->`);
			_push(`<button class="btn secondary">${ssrInterpolate(index.value === era.value.exhibits.length - 1 ? "В начало" : "Дальше")}</button></div></div></article><div class="mt-5 grid gap-2 sm:grid-cols-3 sm:gap-4" role="group" aria-label="Экспонаты"><!--[-->`);
			ssrRenderList(era.value.exhibits, (item, i) => {
				_push(`<button class="rounded-xl border border-line bg-panel px-4 py-4 text-left font-semibold text-muted hover:text-white aria-pressed:border-accent/50 aria-pressed:text-accent"${ssrRenderAttr("aria-pressed", index.value === i)}>${ssrInterpolate(item.name)}</button>`);
			});
			_push(`<!--]--></div></section>`);
		};
	}
});
// app/pages/museum/[[year]].vue
var _sfc_setup = __year___vue_vue_type_script_setup_true_lang_default.setup;
__year___vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/museum/[[year]].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var __year___default = __year___vue_vue_type_script_setup_true_lang_default;

export { __year___default as default };
//# sourceMappingURL=_year_-BG9ly20p.mjs.map

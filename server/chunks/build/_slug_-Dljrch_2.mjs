import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useRoute, a as useRouter, c as createError, b as useState, d as useSession, C as ClientOnly } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-D6zU5DGs.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { ArrowLeft, CheckCheck, ChevronRight } from '@lucide/vue';
import { u as useLibrary, c as categories, y as years, a as countLabel, C as Cover_default } from './Cover-BpETep6e.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, y as withAsyncContext, W as watch, u as unref, w as ssrRenderAttrs, v as mergeProps, z as withCtx, g as ssrRenderComponent, j as createVNode, X as createTextVNode, x as ssrInterpolate, Y as ssrRenderAttr, D as computed, K as ref, V as useSSRContext } from '../_/vue.mjs';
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

// app/pages/franchises/[slug].vue?vue&type=script&setup=true&lang.ts
var _slug__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[slug]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		useRouter();
		const slug = String(route.params.slug);
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw createError({ statusCode: 404 });
		const { load } = useLibrary();
		const meta = useState("seriesMeta");
		const { data, error, refresh } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("timeline-" + slug, () => load("/timeline/" + slug), "$9oyThPjbv9")), __temp = await __temp, __restore(), __temp);
		if (error.value || !data.value) throw createError({ statusCode: error.value?.statusCode === 404 ? 404 : 503 });
		meta.value = {
			path: "/franchises/" + slug,
			title: data.value.title + " — история по годам",
			description: data.value.summary || "История франшизы «" + data.value.title + "». Хронология, обложки и факты о каждой части."
		};
		const items = computed(() => data.value?.items ?? []);
		const { account, api } = useSession();
		const read = ref([]);
		watch(() => account.value?.id, async (user, _, cleanup) => {
			let current = true;
			cleanup(() => {
				current = false;
			});
			read.value = [];
			if (user) {
				const ids = await api("/franchises/reads/" + slug).catch(() => []);
				if (current) read.value = [.../* @__PURE__ */ new Set([...ids, ...read.value])];
			}
		}, { immediate: true });
		const current = computed(() => items.value.findIndex((item) => item.id === route.query.article));
		const showMissing = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			if (unref(data)) {
				_push(`<section${ssrRenderAttrs(mergeProps({ class: "shell story" }, _attrs))} data-v-14765948>`);
				_push(ssrRenderNuxtLink(NuxtLink, {
					to: "/franchises",
					class: "back"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(ArrowLeft), { size: 17 }, null, _parent, _scopeId));
							_push(`Все франшизы`);
						} else return [createVNode(unref(ArrowLeft), { size: 17 }), createTextVNode("Все франшизы")];
					}),
					_: 1
				}, _parent));
				_push(`<div class="columns" data-v-14765948><header data-v-14765948><div class="overline" data-v-14765948>${ssrInterpolate(unref(categories)[unref(data).category])} `);
				if (unref(items).length) _push(`<span data-v-14765948> · ${ssrInterpolate(unref(years)(unref(items)[0].year, unref(items).at(-1).year))}</span>`);
				else _push(`<!---->`);
				_push(`</div><h1 data-v-14765948>${ssrInterpolate(unref(data).title)}</h1><p data-v-14765948>${ssrInterpolate(unref(data).summary)}</p><div class="stats" data-v-14765948>${ssrInterpolate(unref(countLabel)(unref(items).length))}`);
				if (unref(account) && unref(read).length) _push(`<span data-v-14765948> · Прочитано ${ssrInterpolate(unref(read).length)}</span>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (unref(items).length) {
					_push(`<nav aria-label="Перейти к году" data-v-14765948><!--[-->`);
					ssrRenderList([...new Set(unref(items).map((item) => item.year))], (year) => {
						_push(`<a${ssrRenderAttr("href", "#year-" + year)} data-v-14765948>${ssrInterpolate(year)}</a>`);
					});
					_push(`<!--]--></nav>`);
				} else _push(`<!---->`);
				_push(`</header><div data-v-14765948>`);
				if (unref(showMissing) || unref(route).query.article && unref(current) === -1) _push(`<p class="mb-5 text-muted" role="status" data-v-14765948> Эта статья больше недоступна. </p>`);
				else _push(`<!---->`);
				if (unref(items).length) {
					_push(`<ol aria-label="Хронология" data-v-14765948><!--[-->`);
					ssrRenderList(unref(items), (item, i) => {
						_push(`<li data-v-14765948>`);
						if (!i || unref(items)[i - 1].year !== item.year) _push(`<div${ssrRenderAttr("id", "year-" + item.year)} class="year" data-v-14765948><time data-v-14765948>${ssrInterpolate(item.year)}</time></div>`);
						else _push(`<!---->`);
						_push(`<button class="chapter" data-v-14765948>`);
						_push(ssrRenderComponent(Cover_default, {
							source: item.cover,
							alt: "",
							width: "140",
							height: "180",
							loading: i > 2 ? "lazy" : "eager"
						}, null, _parent));
						_push(`<span class="copy" data-v-14765948><strong data-v-14765948>${ssrInterpolate(item.title)}</strong>`);
						if (item.summary) _push(`<span data-v-14765948>${ssrInterpolate(item.summary)}</span>`);
						else _push(`<!---->`);
						_push(`<span class="action" data-v-14765948>`);
						if (unref(read).includes(item.id)) {
							_push(`<!--[-->`);
							_push(ssrRenderComponent(unref(CheckCheck), { size: 17 }, null, _parent));
							_push(`Прочитано<!--]-->`);
						} else {
							_push(`<!--[-->Читать статью`);
							_push(ssrRenderComponent(unref(ChevronRight), { size: 15 }, null, _parent));
							_push(`<!--]-->`);
						}
						_push(`</span></span></button></li>`);
					});
					_push(`<!--]--></ol>`);
				} else _push(`<p class="empty" data-v-14765948>В этой истории пока нет опубликованных статей.</p>`);
				_push(`</div></div>`);
				_push(ssrRenderComponent(ClientOnly, null, null, _parent));
				_push(`</section>`);
			} else _push(`<!---->`);
		};
	}
});
// app/pages/franchises/[slug].vue
var _sfc_setup = _slug__vue_vue_type_script_setup_true_lang_default.setup;
_slug__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/franchises/[slug].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _slug__default = /*#__PURE__*/ _plugin_vue_export_helper_default(_slug__vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-14765948"]]);

export { _slug__default as default };
//# sourceMappingURL=_slug_-Dljrch_2.mjs.map

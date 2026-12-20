import { s as ssrRenderNuxtLink } from './nuxt-link-ssr-render-0SzKfmrs.mjs';
import { u as useRoute, f as useRouter } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-DB4lmzmi.mjs';
import { N as NuxtLink } from './nuxt-link-CCiTlEr_.mjs';
import { Gamepad2, Dices, Zap, Monitor } from '@lucide/vue';
import { a as projects, i as isAdult } from '../_/site.mjs';
import { q as defineComponent, v as ssrRenderAttrs, y as withCtx, g as ssrRenderComponent, u as unref, j as createVNode, U as createTextVNode, V as ssrRenderAttr, h as renderVNode, k as resolveDynamicComponent, x as ssrInterpolate, a1 as openBlock, a2 as createBlock, _ as toDisplayString, R as useSSRContext } from '../_/vue.mjs';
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
				to: "/museum",
				title: "Музей интернета",
				icon: Monitor,
				cover: "museum",
				description: "Изучи историю Рунета по годам и попробуй выйти в сеть через модем."
			}
		];
		projects.filter((project) => !isAdult(project));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}><section class="hero relative isolate" aria-labelledby="title"><div class="hero-art" aria-hidden="true"><span class="beacon"></span></div><div class="shell hero-copy"><h1 class="wordmark" id="title">GORA <span>LABS</span></h1><p>Моя коллекция мини-игр, тестов и странных экспериментов в браузере.</p><div class="hero-actions flex items-center gap-3 sm:gap-4">`);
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
			_push(`<button class="btn secondary">`);
			_push(ssrRenderComponent(unref(Dices), { size: 21 }, null, _parent));
			_push(`Мне повезёт</button></div></div></section><section class="shell catalog" aria-labelledby="catalog-title"><h2 class="mb-7 flex items-center gap-3.5" id="catalog-title"><span class="alien" aria-hidden="true"></span>Разделы </h2><div class="grid gap-5 md:grid-cols-3 xl:gap-6"><!--[-->`);
			ssrRenderList(sections, (item) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: item.to,
					to: item.to,
					class: "project-card group"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<div class="cover"${_scopeId}><img loading="lazy"${ssrRenderAttr("src", "/art/" + item.cover + ".webp")} alt="" width="685" height="378"${_scopeId}></div><div class="card-copy"${_scopeId}><h3 class="flex items-center gap-2.5"${_scopeId}>`);
							renderVNode(_push, createVNode(resolveDynamicComponent(item.icon), {
								class: "shrink-0 text-accent",
								size: 22
							}, null), _parent, _scopeId);
							_push(`${ssrInterpolate(item.title)}</h3><p${_scopeId}>${ssrInterpolate(item.description)}</p></div>`);
						} else return [createVNode("div", { class: "cover" }, [createVNode("img", {
							loading: "lazy",
							src: "/art/" + item.cover + ".webp",
							alt: "",
							width: "685",
							height: "378"
						}, null, 8, ["src"])]), createVNode("div", { class: "card-copy" }, [createVNode("h3", { class: "flex items-center gap-2.5" }, [(openBlock(), createBlock(resolveDynamicComponent(item.icon), {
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
var pages_default = index_vue_vue_type_script_setup_true_lang_default;

export { pages_default as default };
//# sourceMappingURL=pages-30FF6MjV.mjs.map

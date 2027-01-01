import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { f as useRuntimeConfig } from '../virtual/entry.mjs';
import { History } from '@lucide/vue';
import { q as defineComponent, z as withCtx, g as ssrRenderComponent, u as unref, x as ssrInterpolate, j as createVNode, X as createTextVNode, Z as toDisplayString, v as mergeProps, V as useSSRContext } from '../_/vue.mjs';

// package.json
var version = "0.56.0";
// app/components/SiteVersion.vue?vue&type=script&setup=true&lang.ts
var SiteVersion_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SiteVersion",
	__ssrInlineRender: true,
	setup(__props) {
		const build = useRuntimeConfig().public.buildNumber;
		const label = build ? `v${version}+${build}` : `v${version}`;
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderNuxtLink(NuxtLink, mergeProps({
				to: "/versions",
				"no-prefetch": "",
				class: "inline-flex min-h-10 items-center gap-1.5 font-mono text-sm text-muted underline decoration-dotted underline-offset-4",
				"aria-label": unref(label) + " — история версий",
				title: "История версий"
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(History), {
							size: 15,
							"aria-hidden": "true"
						}, null, _parent, _scopeId));
						_push(`${ssrInterpolate(unref(label))}`);
					} else return [createVNode(unref(History), {
						size: 15,
						"aria-hidden": "true"
					}), createTextVNode(toDisplayString(unref(label)), 1)];
				}),
				_: 1
			}, _parent));
		};
	}
});
// app/components/SiteVersion.vue
var _sfc_setup = SiteVersion_vue_vue_type_script_setup_true_lang_default.setup;
SiteVersion_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/SiteVersion.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var SiteVersion_default = Object.assign(SiteVersion_vue_vue_type_script_setup_true_lang_default, { __name: "SiteVersion" });

export { SiteVersion_default as S };
//# sourceMappingURL=SiteVersion-BH4TFN50.mjs.map

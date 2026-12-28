import { d as useRuntimeConfig } from '../virtual/entry.mjs';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, x as ssrInterpolate, u as unref, V as useSSRContext } from '../_/vue.mjs';

// package.json
var version = "0.54.2";
// app/components/SiteVersion.vue?vue&type=script&setup=true&lang.ts
var SiteVersion_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SiteVersion",
	__ssrInlineRender: true,
	setup(__props) {
		const build = useRuntimeConfig().public.buildNumber;
		const label = build ? `v${version}+${build}` : `v${version}`;
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${ssrRenderAttrs(mergeProps({
				class: "font-mono text-sm text-muted",
				title: "Версия сайта"
			}, _attrs))}>${ssrInterpolate(unref(label))}</span>`);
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
//# sourceMappingURL=SiteVersion-fwwITd4Y.mjs.map

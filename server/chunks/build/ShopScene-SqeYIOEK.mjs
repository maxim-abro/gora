import { a as artPath } from './StyledAvatar-DJJBm2Iu.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, V as ssrRenderAttr, u as unref, W as ssrRenderClass, R as useSSRContext } from '../_/vue.mjs';

// app/components/ShopScene.vue?vue&type=script&setup=true&lang.ts
var ShopScene_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ShopScene",
	__ssrInlineRender: true,
	props: {
		art: {},
		still: { type: Boolean }
	},
	setup(__props) {
		const particles = Array.from({ length: 36 }, (_, i) => "M" + (i * 47 + 13) % 320 + " " + (i * i * 11 + 31 * i) % 144 + "h1.5v1.5h-1.5z").join("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${ssrRenderAttrs(mergeProps({
				class: "scene",
				"aria-hidden": "true"
			}, _attrs))} data-v-6841950c><img${ssrRenderAttr("src", unref(artPath)(__props.art, "scene"))} width="320" height="144" alt="" draggable="false" data-v-6841950c>`);
			if (__props.art.rarity === "legendary" && !__props.still) {
				_push(`<svg class="${ssrRenderClass(__props.art.theme)}" viewBox="0 0 320 144" preserveAspectRatio="xMidYMid slice" fill="currentColor" data-v-6841950c>`);
				if (__props.art.theme === "neon") _push(`<!--[--><g transform="translate(172 70) skewY(-11)" fill="none" data-v-6841950c><ellipse class="plasma" rx="93" ry="10" stroke="#fff" stroke-width="2" pathLength="100" stroke-dasharray="12 38" data-v-6841950c></ellipse><ellipse class="plasma" rx="112" ry="13" stroke="#fff1b1" pathLength="100" stroke-dasharray="8 27 12 53" data-v-6841950c></ellipse></g><path class="meteor" d="M100 59 63 72 61 71 63 69ZM275 31l-34 13-2-1 2-2Z" data-v-6841950c></path><!--]-->`);
				else if (__props.art.theme === "racing") _push(`<g fill="none" stroke="currentColor" data-v-6841950c><path class="trails" d="M92 83 0 88M90 87 0 100M204 85 320 72M208 86 320 82M214 90 320 104" stroke-width="1.5" pathLength="100" stroke-dasharray="6 14" data-v-6841950c></path><path class="pulse" d="M112 1l-5 21m8-18 10 16M109 5 88 16M233 2l-15 17m19-20 1 17m3-16 19 14" data-v-6841950c></path></g>`);
				else {
					_push(`<!--[-->`);
					if (__props.art.theme === "sun") _push(`<g transform="translate(168 57)" data-v-6841950c><circle class="halo" r="47" fill="none" stroke="#fff69b" stroke-width="4" stroke-dasharray="1 4" pathLength="120" data-v-6841950c></circle><circle class="pulse" r="22" fill="#fffdd5" data-v-6841950c></circle></g>`);
					else if (__props.art.theme === "forest") _push(`<g transform="translate(156 69)" data-v-6841950c><path class="pulse" d="M-92 5h3v3h-3zM-35-32h2v2h-2zM47 24h3v3h-3zM102-7h2v2h-2z" data-v-6841950c></path></g>`);
					else _push(`<g transform="translate(178 59)" data-v-6841950c><path class="pulse" d="M0-36 4-5 29 0 4 5 0 36-4 5-29 0-4-5Z" data-v-6841950c></path></g>`);
					_push(`<path class="dust"${ssrRenderAttr("d", unref(particles))} data-v-6841950c></path><path class="dust far"${ssrRenderAttr("d", unref(particles))} data-v-6841950c></path><!--]-->`);
				}
				_push(`</svg>`);
			} else _push(`<!---->`);
			_push(`</span>`);
		};
	}
});
// app/components/ShopScene.vue
var _sfc_setup = ShopScene_vue_vue_type_script_setup_true_lang_default.setup;
ShopScene_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ShopScene.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ShopScene_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopScene_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-6841950c"]]), { __name: "ShopScene" });

export { ShopScene_default as S };
//# sourceMappingURL=ShopScene-SqeYIOEK.mjs.map

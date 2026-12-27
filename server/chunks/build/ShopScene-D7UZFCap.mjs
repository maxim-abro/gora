import { s as ssrRenderList } from './render-list-DpRJaGLA.mjs';
import { a as artPath } from './StyledAvatar-ClFrz7gk.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, $ as ssrRenderAttr, u as unref, a0 as ssrRenderClass, a7 as ssrRenderStyle, Z as useSSRContext } from '../_/vue.mjs';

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
			}, _attrs))} data-v-f857544d><img${ssrRenderAttr("src", unref(artPath)(__props.art, "scene"))} width="320" height="144" alt="" draggable="false" data-v-f857544d>`);
			if (__props.art.rarity === "legendary" && !__props.still) {
				_push(`<svg class="${ssrRenderClass(__props.art.theme)}" viewBox="0 0 320 144" preserveAspectRatio="xMidYMid slice" fill="currentColor" data-v-f857544d>`);
				if (__props.art.theme === "neon") _push(`<!--[--><g transform="translate(172 70) skewY(-11)" fill="none" data-v-f857544d><ellipse class="plasma" rx="93" ry="10" stroke="#fff" stroke-width="2" pathLength="100" stroke-dasharray="12 38" data-v-f857544d></ellipse><ellipse class="plasma" rx="112" ry="13" stroke="#fff1b1" pathLength="100" stroke-dasharray="8 27 12 53" data-v-f857544d></ellipse></g><path class="meteor" d="M100 59 63 72 61 71 63 69ZM275 31l-34 13-2-1 2-2Z" data-v-f857544d></path><!--]-->`);
				else if (__props.art.theme === "newyear") {
					_push(`<g data-v-f857544d><!--[-->`);
					ssrRenderList([
						"69 32",
						"151 30",
						"248 26"
					], (at, i) => {
						_push(`<g${ssrRenderAttr("transform", "translate(" + at + ")")} data-v-f857544d><path class="firework" style="${ssrRenderStyle({ animationDelay: -i * 1.3 + "s" })}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 4" d="M0-3V-32M0 3V32M-3 0H-32M3 0H32M-2-2-23-23M2 2 23 23M-2 2-23 23M2-2 23-23M1-3 11-27M-1 3-11 27M-3 1-27 11M3-1 27-11M-1-3-11-27M1 3 11 27M-3-1-27-11M3 1 27 11" data-v-f857544d></path></g>`);
					});
					_push(`<!--]--><path class="dust"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path></g>`);
				} else if (__props.art.theme === "magic") _push(`<g data-v-f857544d><path class="spell" d="M110 100Q211 77 179 63Q166 57 123 67M116 44C131 20 251 -4 251 16Q252 24 217 33" fill="none" stroke="currentColor" stroke-width="1.5" pathLength="100" stroke-dasharray="1 2 4 43" data-v-f857544d></path><path class="dust"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path><path class="meteor" d="M72 21l-29 12-2-1 1-2Z" data-v-f857544d></path></g>`);
				else if (__props.art.theme === "citadel") _push(`<g data-v-f857544d><path class="embers"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path><path class="embers far"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path><circle class="pulse" cx="162" cy="35" r="1.2" fill="#fff" data-v-f857544d></circle></g>`);
				else if (__props.art.theme === "ruins") _push(`<g data-v-f857544d><path class="aurora" d="M0 0H280Q230 13 130 40T0 29Z" data-v-f857544d></path><path class="shimmer" d="M73 109h19m4 8h11m66-18h9m8 6h24m-31 13h31m-17 8h10m28-16h22m-14 3h9" fill="none" stroke="currentColor" stroke-dasharray="4 6 2 8" data-v-f857544d></path></g>`);
				else if (__props.art.theme === "vhs") _push(`<g data-v-f857544d><path class="scan" d="M115 33h88v1h-88zm2 3h85v2h-85zm25 5h45v1h-45z" data-v-f857544d></path><path class="noise" d="M117 65h44m9 1h34m-82 3h8m15 1h22m-15 3h38m-30 6h40" fill="none" stroke="currentColor" stroke-dasharray="5 6 1 2 1 3" data-v-f857544d></path></g>`);
				else if (__props.art.theme === "racing") _push(`<g fill="none" stroke="currentColor" data-v-f857544d><path class="trails" d="M92 83 0 88M90 87 0 100M204 85 320 72M208 86 320 82M214 90 320 104" stroke-width="1.5" pathLength="100" stroke-dasharray="6 14" data-v-f857544d></path><path class="pulse" d="M112 1l-5 21m8-18 10 16M109 5 88 16M233 2l-15 17m19-20 1 17m3-16 19 14" data-v-f857544d></path></g>`);
				else {
					_push(`<!--[-->`);
					if (__props.art.theme === "sun") _push(`<g transform="translate(168 57)" data-v-f857544d><circle class="halo" r="47" fill="none" stroke="#fff69b" stroke-width="4" stroke-dasharray="1 4" pathLength="120" data-v-f857544d></circle><circle class="pulse" r="22" fill="#fffdd5" data-v-f857544d></circle></g>`);
					else if (__props.art.theme === "forest") _push(`<g transform="translate(156 69)" data-v-f857544d><path class="pulse" d="M-92 5h3v3h-3zM-35-32h2v2h-2zM47 24h3v3h-3zM102-7h2v2h-2z" data-v-f857544d></path></g>`);
					else _push(`<g transform="translate(178 59)" data-v-f857544d><path class="pulse" d="M0-36 4-5 29 0 4 5 0 36-4 5-29 0-4-5Z" data-v-f857544d></path></g>`);
					_push(`<path class="dust"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path><path class="dust far"${ssrRenderAttr("d", unref(particles))} data-v-f857544d></path><!--]-->`);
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
var ShopScene_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(ShopScene_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-f857544d"]]), { __name: "ShopScene" });

export { ShopScene_default as S };
//# sourceMappingURL=ShopScene-D7UZFCap.mjs.map

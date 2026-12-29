import { d as useSession, f as useRuntimeConfig, k as useAvailability, $ as $fetch$1 } from '../virtual/entry.mjs';
import { q as defineComponent, P as watchEffect, w as ssrRenderAttrs, v as mergeProps, u as unref, K as ref, V as useSSRContext } from '../_/vue.mjs';

// app/modules/franchises/library.ts
var categories = {
	games: "Игры",
	films: "Кино",
	mixed: "Игры и кино"
};
function useLibrary() {
	const { api } = useSession();
	const base = useRuntimeConfig().public.apiOrigin;
	function load(path) {
		return $fetch$1(base + "/franchises" + path, {
			retry: 0,
			timeout: 3200
		});
	}
	return { load };
}
var years = (first, last) => first === last ? String(first ?? "") : first + " — " + last;
function countLabel(n) {
	const form = n % 100 >= 11 && n % 100 <= 14 ? "статей" : n % 10 === 1 ? "статья" : n % 10 >= 2 && n % 10 <= 4 ? "статьи" : "статей";
	return n + " " + form;
}
// app/modules/franchises/Cover.vue?vue&type=script&setup=true&lang.ts
var Cover_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Cover",
	__ssrInlineRender: true,
	props: { source: {} },
	setup(__props) {
		const props = __props;
		const { api } = useSession();
		const { controls} = useAvailability();
		const base = useRuntimeConfig().public.apiOrigin;
		const src = ref();
		watchEffect(async (onCleanup) => {
			const id = props.source;
			if (id.startsWith("/art/franchises/")) {
				src.value = id;
				return;
			}
			if (!controls.value.maintenance && controls.value.flags.franchises !== "admin") {
				src.value = base + "/franchises/images/" + id;
				return;
			}
			src.value = void 0;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<img${ssrRenderAttrs(mergeProps({ src: unref(src) }, _attrs))}>`);
		};
	}
});
// app/modules/franchises/Cover.vue
var _sfc_setup = Cover_vue_vue_type_script_setup_true_lang_default.setup;
Cover_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("modules/franchises/Cover.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Cover_default = Cover_vue_vue_type_script_setup_true_lang_default;

export { Cover_default as C, countLabel as a, categories as c, useLibrary as u, years as y };
//# sourceMappingURL=Cover-BpETep6e.mjs.map

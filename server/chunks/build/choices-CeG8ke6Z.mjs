import { q as defineComponent, v as ssrRenderAttrs, R as useSSRContext } from '../_/vue.mjs';

// app/pages/admin/choices.vue?vue&type=script&setup=true&lang.ts
var choices_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "choices",
	__ssrInlineRender: true,
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(_attrs)}></div>`);
		};
	}
});
// app/pages/admin/choices.vue
var _sfc_setup = choices_vue_vue_type_script_setup_true_lang_default.setup;
choices_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/choices.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var choices_default = choices_vue_vue_type_script_setup_true_lang_default;

export { choices_default as default };
//# sourceMappingURL=choices-CeG8ke6Z.mjs.map

import { Heart } from '@lucide/vue';
import { d as useFavorites } from '../virtual/entry.mjs';
import { q as defineComponent, v as ssrRenderAttrs, w as mergeProps, g as ssrRenderComponent, u as unref, V as computed, Z as useSSRContext } from '../_/vue.mjs';

// app/components/FavoriteButton.vue?vue&type=script&setup=true&lang.ts
var FavoriteButton_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "FavoriteButton",
	__ssrInlineRender: true,
	props: { project: {} },
	setup(__props) {
		const { favorites} = useFavorites();
		const props = __props;
		const saved = computed(() => favorites.value.includes(props.project.id));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<button${ssrRenderAttrs(mergeProps({
				class: "save-btn icon-btn",
				"aria-label": (saved.value ? "Убрать из избранного — " : "В избранное — ") + __props.project.title,
				"aria-pressed": saved.value
			}, _attrs))}>`);
			_push(ssrRenderComponent(unref(Heart), { size: 18 }, null, _parent));
			_push(`</button>`);
		};
	}
});
// app/components/FavoriteButton.vue
var _sfc_setup = FavoriteButton_vue_vue_type_script_setup_true_lang_default.setup;
FavoriteButton_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/FavoriteButton.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var FavoriteButton_default = Object.assign(FavoriteButton_vue_vue_type_script_setup_true_lang_default, { __name: "FavoriteButton" });

export { FavoriteButton_default as F };
//# sourceMappingURL=FavoriteButton-DfrpyUVt.mjs.map

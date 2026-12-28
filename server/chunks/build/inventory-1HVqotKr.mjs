import { C as CosmeticShop_default } from './CosmeticShop-DHhqghhv.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { g as ssrRenderComponent, v as mergeProps, V as useSSRContext } from '../_/vue.mjs';
import './nuxt-link-CvAhJYSe.mjs';
import '../virtual/entry.mjs';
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
import '../_/site.mjs';
import '@lucide/vue';
import 'unhead/utils';
import '../_/visibility.mjs';
import './render-list-NcOEXFVf.mjs';
import './CrystalIcon-o8cW9N1o.mjs';
import './ShopScene-DmfSKnLg.mjs';
import './StyledAvatar-CwQxEu-2.mjs';
import './_virtual_public-Dvrca2KE.mjs';

// app/pages/inventory.vue
var _sfc_main = {};
function _sfc_ssrRender(_ctx, _push, _parent, _attrs) {
	_push(ssrRenderComponent(CosmeticShop_default, mergeProps({
		key: _ctx.$route.query.tab === "craft" ? "craft" : "wardrobe",
		wardrobe: ""
	}, _attrs), null, _parent));
}
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/inventory.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var inventory_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["ssrRender", _sfc_ssrRender]]);

export { inventory_default as default };
//# sourceMappingURL=inventory-1HVqotKr.mjs.map

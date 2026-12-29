import { I as nuxt_layout_default } from '../virtual/entry.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { g as ssrRenderComponent, z as withCtx, a2 as ssrRenderClass, ag as ssrRenderSlot, j as createVNode, ah as renderSlot, v as mergeProps, V as useSSRContext } from '../_/vue.mjs';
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
import '@lucide/vue';
import 'unhead/utils';
import '../_/site.mjs';
import '../_/visibility.mjs';

// app/layouts/auth.vue
var _sfc_main = {};
function _sfc_ssrRender(_ctx, _push, _parent, _attrs) {
	_push(ssrRenderComponent(nuxt_layout_default, mergeProps({ name: "default" }, _attrs), {
		default: withCtx((_, _push, _parent, _scopeId) => {
			if (_push) {
				_push(`<section class="account-scene" aria-labelledby="account-head"${_scopeId}><div class="shell"${_scopeId}><div class="${ssrRenderClass([{ "profile-content": _ctx.$route.name === "account" }, "auth-content"])}"${_scopeId}>`);
				ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, _scopeId);
				_push(`</div></div></section>`);
			} else return [createVNode("section", {
				class: "account-scene",
				"aria-labelledby": "account-head"
			}, [createVNode("div", { class: "shell" }, [createVNode("div", { class: ["auth-content", { "profile-content": _ctx.$route.name === "account" }] }, [renderSlot(_ctx.$slots, "default")], 2)])])];
		}),
		_: 3
	}, _parent));
}
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/auth.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var auth_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["ssrRender", _sfc_ssrRender]]);

export { auth_default as default };
//# sourceMappingURL=auth-BU9bYfMM.mjs.map

import { P as ProjectDetails_default } from './ProjectDetails-DfBwS5Bx.mjs';
import { q as defineComponent, g as ssrRenderComponent, w as mergeProps, R as useSSRContext } from '../_/vue.mjs';
import './nuxt-link-ssr-render-0SzKfmrs.mjs';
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
import './nuxt-link-CCiTlEr_.mjs';

// app/pages/favorites/[project].vue?vue&type=script&setup=true&lang.ts
var _project__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[project]",
	__ssrInlineRender: true,
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(ProjectDetails_default, mergeProps({ section: "favorites" }, _attrs), null, _parent));
		};
	}
});
// app/pages/favorites/[project].vue
var _sfc_setup = _project__vue_vue_type_script_setup_true_lang_default.setup;
_project__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/favorites/[project].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _project__default = _project__vue_vue_type_script_setup_true_lang_default;

export { _project__default as default };
//# sourceMappingURL=_project_-BquKiy87.mjs.map

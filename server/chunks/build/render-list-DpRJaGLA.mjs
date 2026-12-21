import { v as tryUseNuxtApp, w as vforBound } from '../virtual/entry.mjs';
import { a8 as ssrRenderList$1, a9 as renderList$1 } from '../_/vue.mjs';

// ../../node_modules/nuxt/dist/app/components/render-list.js
function bound(source) {
	if (typeof source === "number" && source > 1e4 && tryUseNuxtApp()?.ssrContext?.islandContext) return vforBound(source);
	return source;
}
/**
* `renderList` from `vue`, with numeric sources clamped to `MAX_VFOR_LENGTH`
* while rendering a server component or island.
*
* @internal
*/
var renderList = ((source, ...rest) => renderList$1(bound(source), ...rest));
/**
* `ssrRenderList` from `vue/server-renderer`, with numeric sources clamped to
* `MAX_VFOR_LENGTH` while rendering a server component or island.
*
* @internal
*/
function ssrRenderList(source, renderItem) {
	ssrRenderList$1(bound(source), renderItem);
}

export { renderList as r, ssrRenderList as s };
//# sourceMappingURL=render-list-DpRJaGLA.mjs.map

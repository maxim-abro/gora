import { t as tryUseNuxtApp, v as vforBound } from '../virtual/entry.mjs';
import { a6 as ssrRenderList$1 } from '../_/vue.mjs';

// ../../node_modules/nuxt/dist/app/components/render-list.js
function bound(source) {
	if (typeof source === "number" && source > 1e4 && tryUseNuxtApp()?.ssrContext?.islandContext) return vforBound(source);
	return source;
}
/**
* `ssrRenderList` from `vue/server-renderer`, with numeric sources clamped to
* `MAX_VFOR_LENGTH` while rendering a server component or island.
*
* @internal
*/
function ssrRenderList(source, renderItem) {
	ssrRenderList$1(bound(source), renderItem);
}

export { ssrRenderList as s };
//# sourceMappingURL=render-list-DB4lmzmi.mjs.map

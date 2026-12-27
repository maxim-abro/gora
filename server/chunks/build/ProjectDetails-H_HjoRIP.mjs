import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-CvAhJYSe.mjs';
import { a as useSession, u as useRoute, f as useRouter, c as createError, g as details, h as useNuxtApp, C as ClientOnly } from '../virtual/entry.mjs';
import { onBeforeRouteLeave } from 'vue-router';
import { a as projects, s as sections, i as isAdult } from '../_/site.mjs';
import { q as defineComponent, w as ssrRenderAttrs, v as mergeProps, z as withCtx, x as ssrInterpolate, u as unref, X as createTextVNode, a0 as toDisplayString, Y as ssrRenderAttr, g as ssrRenderComponent, D as computed, V as useSSRContext } from '../_/vue.mjs';

// app/components/ProjectDetails.vue?vue&type=script&setup=true&lang.ts
var ProjectDetails_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProjectDetails",
	__ssrInlineRender: true,
	props: { section: {} },
	setup(__props) {
		const { account, ready, progress } = useSession();
		const route = useRoute();
		useRouter();
		const project = projects.find((item) => item.id === route.params.project);
		if (!project) throw createError({ statusCode: 404 });
		const info = details[project.id];
		const back = computed(() => ({
			path: "/" + __props.section,
			query: project.id === "duel" || project.id === "ascent" ? {} : route.query
		}));
		const nuxt = useNuxtApp();
		onBeforeRouteLeave((to) => {
			if (to.path !== back.value.path && to.path !== "/") return;
			const target = to.path === "/" ? "random-project" : "project-" + project.id;
			nuxt.hooks.hookOnce("page:finish", () => {
				requestAnimationFrame(() => {
					const link = (void 0).getElementById(target);
					if (!link || (void 0).activeElement !== (void 0).body) return;
					link.focus({ preventScroll: true });
					link.scrollIntoView({
						block: "nearest",
						behavior: "instant"
					});
				});
			});
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({
				class: "shell catalog",
				"aria-labelledby": "project-title"
			}, _attrs))}>`);
			_push(ssrRenderNuxtLink(NuxtLink, {
				to: unref(back),
				class: "text-sm font-semibold text-accent"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`← ${ssrInterpolate(unref(sections)[__props.section])}`);
					else return [createTextVNode("← " + toDisplayString(unref(sections)[__props.section]), 1)];
				}),
				_: 1
			}, _parent));
			_push(`<div class="mt-6 grid items-center gap-9 lg:grid-cols-2"><div><h1 class="page-title" id="project-title">${ssrInterpolate(unref(project).title)}${ssrInterpolate(unref(isAdult)(unref(project)) ? " 18+" : "")}</h1><p class="mt-5 leading-relaxed text-muted">${ssrInterpolate(unref(info).description)}</p><h2 class="mt-6 text-xl">${ssrInterpolate(unref(project).section === "games" ? "Как играть" : "Как пройти тест")}</h2><p class="mt-2 leading-relaxed text-muted">${ssrInterpolate(unref(info).how)}</p><noscript>Включи JavaScript, чтобы начать.</noscript></div><img${ssrRenderAttr("src", "/art/" + (unref(info).art || unref(project).id) + ".webp")} class="aspect-[1.81] w-full rounded-2xl object-cover" alt="" width="685" height="378"></div>`);
			_push(ssrRenderComponent(ClientOnly, { key: unref(progress)?.wallet?.resetVersion }, null, _parent));
			_push(`</article>`);
		};
	}
});
// app/components/ProjectDetails.vue
var _sfc_setup = ProjectDetails_vue_vue_type_script_setup_true_lang_default.setup;
ProjectDetails_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ProjectDetails.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ProjectDetails_default = Object.assign(ProjectDetails_vue_vue_type_script_setup_true_lang_default, { __name: "ProjectDetails" });

export { ProjectDetails_default as P };
//# sourceMappingURL=ProjectDetails-H_HjoRIP.mjs.map

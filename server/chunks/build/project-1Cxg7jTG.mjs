import { w as defineNuxtRouteMiddleware, c as createError, x as navigateTo } from '../virtual/entry.mjs';
import { a as projects, b as projectPath } from '../_/site.mjs';
import '../nitro/nitro.mjs';
import 'unhead/server';
import '../_/vue.mjs';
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
import '../_/visibility.mjs';

// app/middleware/project.ts
var project_default = defineNuxtRouteMiddleware((to) => {
	const project = projects.find((item) => item.id === to.params.project);
	if (!project) throw createError({ statusCode: 404 });
	const canonical = projectPath(project);
	if (project.id === "museum" || to.name !== "favorites-project" && to.path !== canonical) return navigateTo(canonical, {
		redirectCode: 301,
		replace: true
	});
});

export { project_default as default };
//# sourceMappingURL=project-1Cxg7jTG.mjs.map

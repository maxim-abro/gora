import { g as useSeoMeta } from '../virtual/entry.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { _ as _virtual_public__2Fgora_default } from './_virtual_public-Dvrca2KE.mjs';
import { S as SiteVersion_default } from './SiteVersion-BH4TFN50.mjs';
import { RefreshCw, LogIn, ArrowLeft, Gamepad2 } from '@lucide/vue';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { V as useSSRContext, q as defineComponent, w as ssrRenderAttrs, v as mergeProps, Y as ssrRenderAttr, g as ssrRenderComponent, u as unref, x as ssrInterpolate, D as computed, K as ref } from '../_/vue.mjs';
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
import 'unhead/utils';
import '../_/site.mjs';
import '../_/visibility.mjs';
import './nuxt-link-BBEa59rn.mjs';

// app/components/StatusScene.vue?vue&type=script&setup=true&lang.ts
var StatusScene_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "StatusScene",
	__ssrInlineRender: true,
	props: { mode: {} },
	setup(__props) {
		const props = __props;
		const maintenance = computed(() => props.mode === "maintenance");
		const scenes = {
			missing: {
				title: "Страница не найдена",
				lines: ["Попросили его удалить куки.", "Он съел всю страницу."],
				jokes: [
					"А что такое куки?",
					"Я только краешек…",
					"А можно ещё вкладку?",
					"Ме-е-ня тут не было.",
					"Ctrl + Z пробовали?"
				]
			},
			hidden: {
				title: "Раздел временно недоступен",
				lines: ["На этой тропе пока обеденный перерыв.", "Загляни позже или выбери другую игру."],
				jokes: [
					"У меня обед!",
					"Тут очередь за мной.",
					"Ещё один кусочек…"
				]
			},
			maintenance: {
				title: "Технические работы",
				lines: ["Нашли причину обрыва связи.", "Она в каске и всё отрицает."],
				jokes: [
					"Само перегрызлось!",
					"А у меня всё работает.",
					"Синий был вкуснее.",
					"Ме-е-стами работает.",
					"Теперь только Wi-Fi."
				]
			}
		};
		const scene = computed(() => scenes[props.mode]);
		const line = ref(0);
		useSeoMeta({
			title: () => scene.value.title + " — GORA Labs",
			description: () => maintenance.value ? "Обновляем GORA. Страница откроется автоматически." : "Вернись на главную страницу GORA Labs и выбери игру или тест.",
			robots: () => maintenance.value ? void 0 : "noindex"
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "scene" }, _attrs))} data-v-6d6e5ccd><div class="mast" data-v-6d6e5ccd><a href="/" aria-label="Gora digital — главная" data-v-6d6e5ccd><img${ssrRenderAttr("src", _virtual_public__2Fgora_default)} alt="Gora digital" width="184" height="29" data-v-6d6e5ccd></a>`);
			_push(ssrRenderComponent(SiteVersion_default, null, null, _parent));
			_push(`</div><main id="main" class="stage" data-v-6d6e5ccd><div class="landscape" data-v-6d6e5ccd><img class="art"${ssrRenderAttr("src", unref(maintenance) ? "/art/goat-503.webp" : "/art/goat-404.webp")}${ssrRenderAttr("alt", unref(maintenance) ? "Горный козёл в каске жуёт сетевой кабель." : "Горный козёл в зелёном шарфе жуёт страницу сайта.")} width="1774" height="887" fetchpriority="high" data-v-6d6e5ccd><button type="button" class="goat" title="Поговорить с козлом" data-v-6d6e5ccd><span class="sr-only" data-v-6d6e5ccd>Поговорить с козлом. </span><span class="balloon" aria-live="polite" aria-atomic="true" data-v-6d6e5ccd><span class="joke" data-v-6d6e5ccd>${ssrInterpolate(unref(scene).jokes[unref(line)])}</span></span></button></div><div class="copy" data-v-6d6e5ccd><p class="code" data-v-6d6e5ccd>${ssrInterpolate(unref(maintenance) ? "503" : "404")}</p><h1 data-v-6d6e5ccd>${ssrInterpolate(unref(scene).title)}</h1><p class="quip" data-v-6d6e5ccd><!--[-->`);
			ssrRenderList(unref(scene).lines, (part) => {
				_push(`<span data-v-6d6e5ccd>${ssrInterpolate(part)}</span>`);
			});
			_push(`<!--]--></p>`);
			if (unref(maintenance)) {
				_push(`<div class="actions" data-v-6d6e5ccd><button type="button" class="btn primary" data-v-6d6e5ccd>`);
				_push(ssrRenderComponent(unref(RefreshCw), {
					size: 19,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`Обновить </button><a class="btn secondary" href="/login" data-v-6d6e5ccd>`);
				_push(ssrRenderComponent(unref(LogIn), {
					size: 20,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`Войти</a></div>`);
			} else {
				_push(`<div class="actions" data-v-6d6e5ccd><a class="btn primary" href="/" data-v-6d6e5ccd>`);
				_push(ssrRenderComponent(unref(ArrowLeft), {
					size: 20,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`На главную</a><a class="btn secondary" href="/games" data-v-6d6e5ccd>`);
				_push(ssrRenderComponent(unref(Gamepad2), {
					size: 22,
					"aria-hidden": "true"
				}, null, _parent));
				_push(`Мини-игры</a></div>`);
			}
			if (unref(maintenance)) _push(`<p class="auto" data-v-6d6e5ccd>Когда закончим, страница откроется сама.</p>`);
			else _push(`<!---->`);
			_push(`</div></main></div>`);
		};
	}
});
// app/components/StatusScene.vue
var _sfc_setup = StatusScene_vue_vue_type_script_setup_true_lang_default.setup;
StatusScene_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StatusScene.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var StatusScene_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(StatusScene_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-6d6e5ccd"]]), { __name: "StatusScene" });

export { StatusScene_default as default };
//# sourceMappingURL=StatusScene-CLholhND.mjs.map

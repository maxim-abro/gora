import { s as ssrRenderNuxtLink, N as NuxtLink } from './nuxt-link-BBEa59rn.mjs';
import { u as useRoute, c as createError, d as useSession, e as useLegal, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch--jZZjO_i.mjs';
import { s as ssrRenderList } from './render-list-CU81B7uj.mjs';
import { l as legalTitles } from '../_/site.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { q as defineComponent, y as withAsyncContext, w as ssrRenderAttrs, v as mergeProps, z as withCtx, x as ssrInterpolate, X as createTextVNode, Z as toDisplayString, u as unref, Y as ssrRenderAttr, _ as includeBooleanAttr, $ as ssrLooseContain, a0 as ssrLooseEqual, a1 as ssrRenderDynamicModel, D as computed, K as ref, V as useSSRContext } from '../_/vue.mjs';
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
import '../_/visibility.mjs';
import 'fnv1a-64';
import 'object-identity';
import './asyncData-D6zU5DGs.mjs';

// app/pages/legal/[document].vue?vue&type=script&setup=true&lang.ts
var _document__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[document]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const key = String(useRoute().params.document);
		if (!Object.hasOwn(legalTitles, key)) throw createError({ statusCode: 404 });
		const { api } = useSession();
		useLegal();
		const { data, refresh } = ([__temp, __restore] = withAsyncContext(() => useFetch("/legal", {
			baseURL: useRuntimeConfig().public.apiOrigin,
			credentials: "omit",
			timeout: 6e3,
			retry: 0
		}, "$HsLqMRawWK")), __temp = await __temp, __restore(), __temp);
		const doc = computed(() => data.value?.documents.find((d) => d.key === key));
		const topic = ref(key === "rights" ? "rights" : "privacy"), email = ref(""), message = ref(""), consent = ref(false);
		const sent = ref(""), pending = ref(false), error = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${ssrRenderAttrs(mergeProps({ class: "shell catalog legal" }, _attrs))} data-v-ee2c3966><nav aria-label="Документы" data-v-ee2c3966><!--[-->`);
			ssrRenderList(unref(legalTitles), (label, id) => {
				_push(ssrRenderNuxtLink(NuxtLink, {
					key: id,
					to: "/legal/" + id
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(label)}`);
						else return [createTextVNode(toDisplayString(label), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--><button class="text-accent" data-v-ee2c3966>Настройки cookies</button></nav><div class="min-w-0" data-v-ee2c3966><h1 class="page-title" data-v-ee2c3966>${ssrInterpolate(unref(doc)?.title || unref(legalTitles)[unref(key)])}</h1>`);
			if (unref(doc) && unref(data)?.operator) {
				_push(`<!--[--><p class="text-muted mt-4 text-sm" data-v-ee2c3966> Редакция № ${ssrInterpolate(unref(doc).version)} от ${ssrInterpolate(new Date(unref(doc).publishedAt).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" }))} · ${ssrInterpolate(unref(doc).note)}</p><div class="owner" data-v-ee2c3966><span class="text-muted text-sm" data-v-ee2c3966>Владелец сайта и оператор персональных данных · физическое лицо</span><strong data-v-ee2c3966>${ssrInterpolate(unref(data).operator.name)}</strong><span data-v-ee2c3966>${ssrInterpolate(unref(data).operator.address)}</span><a${ssrRenderAttr("href", "mailto:" + unref(data).operator.email)} data-v-ee2c3966>${ssrInterpolate(unref(data).operator.email)}</a></div><!--[-->`);
				ssrRenderList(unref(doc).body.split(/\n\s*\n/), (part, i) => {
					_push(`<section data-v-ee2c3966>`);
					if (/^\d+\. /.test(part)) _push(`<h2 data-v-ee2c3966>${ssrInterpolate(part.split("\n")[0])}</h2>`);
					else _push(`<!---->`);
					_push(`<p data-v-ee2c3966>${ssrInterpolate(/^\d+\. /.test(part) ? part.split("\n").slice(1).join("\n") : part)}</p></section>`);
				});
				_push(`<!--]-->`);
				if (["contacts", "rights"].includes(unref(key))) {
					_push(`<form method="post" class="owner gap-4!" data-v-ee2c3966><h2 data-v-ee2c3966>Обращение владельцу</h2>`);
					if (unref(sent)) _push(`<p role="status" data-v-ee2c3966> Обращение принято. Сохрани номер ${ssrInterpolate(unref(sent))}. Ответ придёт на указанную почту. </p>`);
					else {
						_push(`<!--[--><label data-v-ee2c3966>Тема<select data-v-ee2c3966><option value="privacy" data-v-ee2c3966${includeBooleanAttr(Array.isArray(unref(topic)) ? ssrLooseContain(unref(topic), "privacy") : ssrLooseEqual(unref(topic), "privacy")) ? " selected" : ""}>Персональные данные</option><option value="rights" data-v-ee2c3966${includeBooleanAttr(Array.isArray(unref(topic)) ? ssrLooseContain(unref(topic), "rights") : ssrLooseEqual(unref(topic), "rights")) ? " selected" : ""}>Авторские права</option><option value="support" data-v-ee2c3966${includeBooleanAttr(Array.isArray(unref(topic)) ? ssrLooseContain(unref(topic), "support") : ssrLooseEqual(unref(topic), "support")) ? " selected" : ""}>Другой вопрос</option></select></label><label data-v-ee2c3966>Почта для ответа<input type="email"${ssrRenderAttr("value", unref(email))} required maxlength="254" autocomplete="email" data-v-ee2c3966></label><label data-v-ee2c3966>Сообщение<textarea rows="5" minlength="10" maxlength="2000" required placeholder="Опиши ситуацию и укажи ссылку на страницу. Не присылай пароли и документы." data-v-ee2c3966>${ssrInterpolate(unref(message))}</textarea></label><label class="flex gap-3 items-start" data-v-ee2c3966><input type="checkbox"${ssrRenderDynamicModel("checkbox", unref(consent), void 0)} required class="accent-accent mt-1 size-4 shrink-0" data-v-ee2c3966><span data-v-ee2c3966>Соглашаюсь на обработку почты и сообщения для ответа на условиях раздела 2 страницы `);
						_push(ssrRenderNuxtLink(NuxtLink, {
							target: "_blank",
							to: "/legal/contacts"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`«Контакты»`);
								else return [createTextVNode("«Контакты»")];
							}),
							_: 1
						}, _parent));
						_push(`.</span></label>`);
						if (unref(error)) _push(`<p role="alert" data-v-ee2c3966>${ssrInterpolate(unref(error))}</p>`);
						else _push(`<!---->`);
						_push(`<button type="submit" class="btn primary justify-self-start"${includeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-ee2c3966> Отправить обращение </button><!--]-->`);
					}
					_push(`</form>`);
				} else _push(ssrRenderNuxtLink(NuxtLink, {
					to: "/privacy-settings",
					class: "inline-block mt-8"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Приватность и данные →`);
						else return [createTextVNode("Приватность и данные →")];
					}),
					_: 1
				}, _parent));
				_push(`<!--]-->`);
			} else _push(`<p class="mt-6" data-v-ee2c3966> Документы временно недоступны. <button class="text-accent" data-v-ee2c3966>Повторить запрос</button></p>`);
			_push(`</div></article>`);
		};
	}
});
// app/pages/legal/[document].vue
var _sfc_setup = _document__vue_vue_type_script_setup_true_lang_default.setup;
_document__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/legal/[document].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _document__default = /*#__PURE__*/ _plugin_vue_export_helper_default(_document__vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-ee2c3966"]]);

export { _document__default as default };
//# sourceMappingURL=_document_-DqbLs-aH.mjs.map

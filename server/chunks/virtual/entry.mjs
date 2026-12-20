import { c as createError$1, G as defu, $ as $fetch$1, p as joinURL, H as parseURL, I as stringifyParsedURL, J as isScriptProtocol, K as sanitizeStatusCode, L as decodePath } from '../nitro/nitro.mjs';
import { c as createHooks, b as baseURL } from '../routes/renderer.mjs';
import { defineProdDiagnostics } from 'nostics';
import { ansiFormatter } from 'nostics/formatters/ansi';
import { RouterView, useRoute as useRoute$1, createMemoryHistory, createRouter, START_LOCATION, isNavigationFailure, NavigationFailureType, stringifyQuery as stringifyQuery$1, parseQuery as parseQuery$1 } from 'vue-router';
import { a as projects, b as projectPath, o as origin, p as publicPaths, l as legalTitles, c as authPages, e as eras, m as museumPath } from '../_/site.mjs';
import { ChevronsUp, MessageSquarePlus, CircleCheck, CircleX, Pickaxe, Film, Tickets, Popcorn, Gamepad2, Sparkles, Layers, Gauge, Zap, FlaskConical, Target, ScanEye, Palette, GraduationCap, Swords, Clapperboard, PenLine, Flag, MessagesSquare, Footprints, Backpack, ShoppingBag, ShieldCheck, Trophy } from '@lucide/vue';
import { FlatMetaPlugin } from 'unhead/plugins';
import { walkResolver, hasOwn } from 'unhead/utils';
import { c as createApp, p as provide, o as onErrorCaptured, d as onServerPrefetch, f as ssrRenderSuspense, u as unref, g as ssrRenderComponent, h as renderVNode, j as createVNode, k as resolveDynamicComponent, s as shallowReactive, r as reactive, l as effectScope, m as hasInjectionContext, n as inject, q as defineComponent, v as ssrRenderAttrs, w as mergeProps, x as ssrInterpolate, y as withCtx, z as getCurrentScope, A as getCurrentInstance, B as toRef, C as h, D as ref, E as computed, F as shallowRef, G as cloneVNode, H as createElementBlock, I as onScopeDispose, J as isRef, K as defineAsyncComponent, L as watchEffect, M as isVNode, N as createCommentVNode, O as isReadonly, P as nextTick, S as Suspense, Q as Fragment, R as useSSRContext, a as isShallow, i as isReactive, t as toRaw, T as watch } from '../_/vue.mjs';

function _getAsyncLocalStorage() {
	return globalThis.AsyncLocalStorage || globalThis.process?.getBuiltinModule?.("node:async_hooks")?.AsyncLocalStorage;
}
const _WeakRef = globalThis.WeakRef || class StrongRef {
	#value;
	constructor(value) {
		this.#value = value;
	}
	deref() {
		return this.#value;
	}
};
function createContext(opts = {}) {
	let currentInstance;
	let isSingleton = false;
	const checkConflict = (instance) => {
		if (currentInstance && currentInstance !== instance) throw new Error("Context conflict");
	};
	let als;
	if (opts.asyncContext) {
		const _AsyncLocalStorage = opts.AsyncLocalStorage || _getAsyncLocalStorage();
		if (_AsyncLocalStorage) als = new _AsyncLocalStorage();
		else console.warn("[unctx] `AsyncLocalStorage` is not provided.");
	}
	const _wrapInstance = (instance) => als && instance !== null && typeof instance === "object" ? { __unctx_weak: new _WeakRef(instance) } : instance;
	const _unwrapInstance = (store) => store && store.__unctx_weak ? store.__unctx_weak.deref() : store;
	const _getCurrentInstance = () => {
		if (als) {
			const store = als.getStore();
			if (store !== void 0) return _unwrapInstance(store);
		}
		return currentInstance;
	};
	return {
		use: () => {
			const _instance = _getCurrentInstance();
			if (_instance === void 0) throw new Error("Context is not available");
			return _instance;
		},
		tryUse: () => {
			return _getCurrentInstance() ?? null;
		},
		set: (instance, replace) => {
			if (!replace) checkConflict(instance);
			currentInstance = instance;
			isSingleton = true;
		},
		unset: () => {
			currentInstance = void 0;
			isSingleton = false;
		},
		call: (instance, callback) => {
			checkConflict(instance);
			currentInstance = instance;
			try {
				return als ? als.run(_wrapInstance(instance), callback) : callback();
			} finally {
				if (!isSingleton) currentInstance = void 0;
			}
		},
		async callAsync(instance, callback) {
			currentInstance = instance;
			const onRestore = () => {
				currentInstance = instance;
			};
			const onLeave = () => currentInstance === instance ? onRestore : void 0;
			asyncHandlers.add(onLeave);
			try {
				const r = als ? als.run(_wrapInstance(instance), callback) : callback();
				if (!isSingleton) currentInstance = void 0;
				return await r;
			} finally {
				asyncHandlers.delete(onLeave);
			}
		}
	};
}
function createNamespace(defaultOpts = {}) {
	const contexts = {};
	return { get(key, opts = {}) {
		if (!contexts[key]) contexts[key] = createContext({
			...defaultOpts,
			...opts
		});
		return contexts[key];
	} };
}
const _globalThis = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof global !== "undefined" ? global : {};
const globalKey = "__unctx__";
const defaultNamespace = _globalThis[globalKey] || (_globalThis[globalKey] = createNamespace());
const getContext$1 = (key, opts = {}) => defaultNamespace.get(key, opts);
const asyncHandlersKey = "__unctx_async_handlers__";
const asyncHandlers = _globalThis[asyncHandlersKey] || (_globalThis[asyncHandlersKey] = /* @__PURE__ */ new Set());
function executeAsync(function_) {
	const restores = [];
	for (const leaveHandler of asyncHandlers) {
		const restore = leaveHandler();
		if (restore) restores.push(restore);
	}
	const restore = () => {
		for (const restore of restores) restore();
	};
	let awaitable = function_();
	if (awaitable && typeof awaitable === "object" && "catch" in awaitable) awaitable = awaitable.catch((error) => {
		restore();
		throw error;
	});
	return [awaitable, restore];
}

function adminLink(origin, next, review, player) {
  const valid = typeof review === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(review);
  const queue = valid;
  const url = new URL(queue ? "/review" : "/choices", origin);
  if (queue && valid) url.searchParams.set("review", review);
  return url.href;
}

const details = {
  "hero-rgb": {
    title: "\u0423\u0433\u0430\u0434\u0430\u0439 \u0446\u0432\u0435\u0442 \u2014 \u0438\u0433\u0440\u0430 \u043D\u0430 \u043F\u0430\u043C\u044F\u0442\u044C \u0441 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430\u043C\u0438 \u0438 \u043F\u0430\u043B\u0438\u0442\u0440\u043E\u0439 RGB",
    description: "\u0412\u044B\u0431\u0435\u0440\u0438 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044E \u0438 \u0432\u0441\u043F\u043E\u043C\u043D\u0438, \u043A\u0430\u043A\u043E\u0433\u043E \u0446\u0432\u0435\u0442\u0430 \u0434\u0435\u0442\u0430\u043B\u044C \u043D\u0430 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0435. \u0421\u043C\u0435\u0448\u0430\u0439 \u043A\u0440\u0430\u0441\u043D\u044B\u0439, \u0437\u0435\u043B\u0451\u043D\u044B\u0439 \u0438 \u0441\u0438\u043D\u0438\u0439, \u0430 \u043F\u043E\u0442\u043E\u043C \u0441\u0440\u0430\u0432\u043D\u0438 \u0441\u0432\u043E\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u0441 \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u043E\u043C.",
    how: "\u0412\u044B\u0431\u0435\u0440\u0438 \xAB\u0412\u0441\u0435\xBB \u0438\u043B\u0438 \u043E\u0434\u043D\u0443 \u0438\u0437 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0445 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0439. \u041D\u0430\u0441\u0442\u0440\u043E\u0439 \u0442\u0440\u0438 \u043A\u0430\u043D\u0430\u043B\u0430 RGB \u0438 \u0437\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u0443\u0439 \u043E\u0442\u0432\u0435\u0442. \u041D\u0430 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0433\u0435\u0440\u043E\u044F \u0434\u0430\u0451\u0442\u0441\u044F \u043E\u0434\u043D\u0430 \u043F\u043E\u043F\u044B\u0442\u043A\u0430. \u041F\u043E\u0441\u043B\u0435 \u043E\u0442\u0432\u0435\u0442\u0430 \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0439 \u0446\u0432\u0435\u0442\u0430 \u043D\u0430 \u043F\u043E\u0440\u0442\u0440\u0435\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u043C\u0435\u0442\u0438\u0442\u044C \u0440\u0430\u0437\u043D\u0438\u0446\u0443.",
    art: "color"
  },
  duel: {
    title: "\u041A\u0438\u043D\u043E\u0434\u0443\u044D\u043B\u044C \u2014 \u0442\u0443\u0440\u043D\u0438\u0440 \u0444\u0438\u043B\u044C\u043C\u043E\u0432 \u0438 \u043C\u0443\u043B\u044C\u0442\u0444\u0438\u043B\u044C\u043C\u043E\u0432 \u043D\u0430 \u0432\u044B\u0431\u044B\u0432\u0430\u043D\u0438\u0435",
    description: "\u0412\u044B\u0431\u0435\u0440\u0438 \u043B\u044E\u0431\u0438\u043C\u043E\u0435 \u043A\u0438\u043D\u043E \u0438\u0437 \u0442\u043E\u043F-250 \u041A\u0438\u043D\u043E\u043F\u043E\u0438\u0441\u043A\u0430. \u0418\u0433\u0440\u0430\u0439 \u0441 \u0444\u0438\u043B\u044C\u043C\u0430\u043C\u0438, \u043C\u0443\u043B\u044C\u0442\u0444\u0438\u043B\u044C\u043C\u0430\u043C\u0438 \u0438\u043B\u0438 \u0432\u0441\u0435\u0439 \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u043E\u0439, \u043F\u0440\u043E\u0439\u0434\u0438 \u0442\u0443\u0440\u043D\u0438\u0440 \u0434\u043E \u0444\u0438\u043D\u0430\u043B\u0430 \u0438 \u043F\u043E\u0434\u0435\u043B\u0438\u0441\u044C \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u043C.",
    how: "\u0412\u044B\u0431\u0435\u0440\u0438 \u043F\u043E\u0434\u0431\u043E\u0440\u043A\u0443 \u0438 \u0440\u0430\u0437\u043C\u0435\u0440 \u0442\u0443\u0440\u043D\u0438\u0440\u0430. \u0412 \u043A\u0430\u0436\u0434\u043E\u0439 \u043F\u0430\u0440\u0435 \u043D\u0430\u0436\u043C\u0438 \u043D\u0430 \u0444\u0438\u043B\u044C\u043C, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0445\u043E\u0447\u0435\u0448\u044C \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0434\u0430\u043B\u044C\u0448\u0435, \u0438\u043B\u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u043A\u043B\u0430\u0432\u0438\u0448\u0438 1 \u0438 2. \u041F\u0440\u043E\u0438\u0433\u0440\u0430\u0432\u0448\u0438\u0439 \u0432\u044B\u0431\u044B\u0432\u0430\u0435\u0442. \u0415\u0441\u043B\u0438 \u0441\u0435\u0442\u043A\u0430 \u043D\u0435\u043F\u043E\u043B\u043D\u0430\u044F, \u0447\u0430\u0441\u0442\u044C \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432 \u043F\u043E \u0436\u0440\u0435\u0431\u0438\u044E \u043F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442 \u043E\u0442\u0431\u043E\u0440. \u0412 \u0444\u0438\u043D\u0430\u043B\u0435 \u0442\u044B \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0448\u044C \u043F\u043E\u0431\u0435\u0434\u0438\u0442\u0435\u043B\u044F."
  },
  cinema: {
    title: "\u0423\u0433\u0430\u0434\u0430\u0439 \u0444\u0438\u043B\u044C\u043C \u043F\u043E \u0441\u0442\u0440\u0430\u043D\u043D\u043E\u043C\u0443 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u044E \u2014 \u0442\u0435\u0441\u0442 \u043F\u0440\u043E \u043A\u0438\u043D\u043E",
    description: "\u0423\u0437\u043D\u0430\u0439 \u0442\u0440\u0438 \u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0445 \u0444\u0438\u043B\u044C\u043C\u0430 \u043F\u043E \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u043C \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437\u0430\u043C. \u0412\u044B\u0431\u0438\u0440\u0430\u0439 \u043E\u0434\u0438\u043D \u0438\u0437 \u0442\u0440\u0451\u0445 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432 \u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u044C, \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u044E\u0436\u0435\u0442\u043E\u0432 \u0442\u044B \u0440\u0430\u0437\u0433\u0430\u0434\u0430\u043B.",
    how: "\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u0439 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437 \u0438 \u0432\u044B\u0431\u0435\u0440\u0438 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435. \u0414\u0430\u0436\u0435 \u0435\u0441\u043B\u0438 \u0441\u044E\u0436\u0435\u0442 \u043A\u0430\u0436\u0435\u0442\u0441\u044F \u043D\u0435\u0437\u043D\u0430\u043A\u043E\u043C\u044B\u043C, \u043E\u0431\u0440\u0430\u0442\u0438 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u043D\u0430 \u0434\u0435\u0442\u0430\u043B\u0438. \u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0442\u0440\u0435\u0442\u044C\u0435\u0433\u043E \u0432\u043E\u043F\u0440\u043E\u0441\u0430."
  },
  raid: {
    title: "\u041A\u0442\u043E \u0442\u044B \u0432 \u0440\u0435\u0439\u0434\u0435 World of Warcraft? \u0422\u0435\u0441\u0442 \u043D\u0430 \u0438\u0433\u0440\u043E\u0432\u0443\u044E \u0440\u043E\u043B\u044C",
    description: "\u0422\u0430\u043D\u043A, \u0445\u0438\u043B\u0435\u0440 \u0438\u043B\u0438 \u0431\u043E\u0435\u0446? \u041E\u0442\u0432\u0435\u0442\u044C \u043D\u0430 \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u043E \u0442\u0430\u043A\u0442\u0438\u043A\u0435, \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0445 \u043C\u043E\u0431\u0430\u0445 \u0438 \u043D\u0435\u0443\u0434\u0430\u0447\u043D\u044B\u0445 \u043F\u043E\u043F\u044B\u0442\u043A\u0430\u0445 \u043F\u0440\u043E\u0439\u0442\u0438 \u0431\u043E\u0441\u0441\u0430 \u0438 \u0443\u0437\u043D\u0430\u0439 \u0441\u0432\u043E\u044E \u0440\u043E\u043B\u044C \u0432 \u0440\u0435\u0439\u0434\u0435 WoW.",
    how: "\u0412\u044B\u0431\u0435\u0440\u0438, \u043A\u0430\u043A \u043F\u043E\u0441\u0442\u0443\u043F\u0438\u0448\u044C \u043F\u0435\u0440\u0435\u0434 \u0431\u043E\u0435\u043C, \u0432 \u0440\u0430\u0437\u0433\u0430\u0440 \u0441\u0445\u0432\u0430\u0442\u043A\u0438 \u0438 \u043F\u043E\u0441\u043B\u0435 \u043F\u043E\u0440\u0430\u0436\u0435\u043D\u0438\u044F. \u0412 \u043A\u043E\u043D\u0446\u0435 \u0443\u0437\u043D\u0430\u0439, \u043A\u0430\u043A\u0430\u044F \u0440\u043E\u043B\u044C \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u0442\u0432\u043E\u0435\u043C\u0443 \u0441\u0442\u0438\u043B\u044E \u0438\u0433\u0440\u044B."
  },
  choices: {
    title: "\u0421\u043B\u043E\u0436\u043D\u044B\u0435 \u0432\u044B\u0431\u043E\u0440\u044B \u2014 \u0438\u0433\u0440\u0430 \xAB\u0427\u0442\u043E \u0432\u044B\u0431\u0435\u0440\u0435\u0448\u044C?\xBB \u043E\u043D\u043B\u0430\u0439\u043D, 18+",
    description: "\u0414\u0432\u0430 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u0430 \u0438 \u043E\u0434\u0438\u043D \u043E\u0442\u0432\u0435\u0442. \u0412\u044B\u0431\u0438\u0440\u0430\u0439 \u043C\u0435\u0436\u0434\u0443 \u043D\u0435\u0443\u0434\u043E\u0431\u043D\u044B\u043C\u0438 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u044F\u043C\u0438 \u0438 \u0441\u0440\u0430\u0437\u0443 \u0443\u0437\u043D\u0430\u0432\u0430\u0439, \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0438\u0433\u0440\u043E\u043A\u043E\u0432 \u0441\u043E\u0433\u043B\u0430\u0441\u043D\u044B \u0441 \u0442\u043E\u0431\u043E\u0439. \u0418\u0433\u0440\u0430\u0442\u044C \u043C\u043E\u0436\u043D\u043E \u0431\u0435\u0437 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438.",
    how: "\u041D\u0430\u0436\u043C\u0438 \u043D\u0430 \u043E\u0434\u0438\u043D \u0438\u0437 \u0434\u0432\u0443\u0445 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432 \u0438\u043B\u0438 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u043A\u043B\u0430\u0432\u0438\u0448\u0438 1 \u0438 2. \u041F\u043E\u0441\u043B\u0435 \u043E\u0442\u0432\u0435\u0442\u0430 \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u043F\u0440\u043E\u0446\u0435\u043D\u0442\u044B \u0438 \u0447\u0438\u0441\u043B\u043E \u0433\u043E\u043B\u043E\u0441\u043E\u0432. \u0412 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0435 \u043E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u043F\u0435\u0440\u0432\u044B\u0439 \u0432\u044B\u0431\u043E\u0440. \u0412\u043E\u0439\u0434\u0438 \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0438\u0442\u044C \u0441\u0432\u043E\u0439 \u0432\u043E\u043F\u0440\u043E\u0441."
  },
  start: {
    title: "\u0421\u0442\u0430\u0440\u0442 \u0424\u043E\u0440\u043C\u0443\u043B\u044B-1 \u2014 \u0442\u0435\u0441\u0442 \u0441\u043A\u043E\u0440\u043E\u0441\u0442\u0438 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 \u043E\u043D\u043B\u0430\u0439\u043D",
    description: "\u041F\u0440\u043E\u0432\u0435\u0440\u044C \u0440\u0435\u0430\u043A\u0446\u0438\u044E \u043D\u0430 \u0441\u0442\u0430\u0440\u0442\u0435 \u0424\u043E\u0440\u043C\u0443\u043B\u044B-1. \u0414\u043E\u0436\u0434\u0438\u0441\u044C, \u043F\u043E\u043A\u0430 \u043F\u043E\u0433\u0430\u0441\u043D\u0443\u0442 \u043F\u044F\u0442\u044C \u043A\u0440\u0430\u0441\u043D\u044B\u0445 \u043E\u0433\u043D\u0435\u0439, \u043D\u0430\u0436\u043C\u0438 \u043F\u0440\u043E\u0431\u0435\u043B \u0438 \u0441\u0440\u0430\u0432\u043D\u0438 \u0441\u0432\u043E\u0451 \u0432\u0440\u0435\u043C\u044F \u0432 \u043C\u0438\u043B\u043B\u0438\u0441\u0435\u043A\u0443\u043D\u0434\u0430\u0445 \u0441 \u0442\u043E\u043F-10 \u043F\u0438\u043B\u043E\u0442\u043E\u0432.",
    how: "\u0417\u0430\u043F\u0443\u0441\u0442\u0438 \u0441\u0432\u0435\u0442\u043E\u0444\u043E\u0440 \u0438 \u0434\u043E\u0436\u0434\u0438\u0441\u044C, \u043A\u043E\u0433\u0434\u0430 \u043F\u043E\u0433\u0430\u0441\u043D\u0443\u0442 \u0432\u0441\u0435 \u043E\u0433\u043D\u0438. \u041D\u0430\u0436\u043C\u0438 \u043A\u043D\u043E\u043F\u043A\u0443 \u0438\u043B\u0438 \u043F\u0440\u043E\u0431\u0435\u043B. \u0421\u043B\u0438\u0448\u043A\u043E\u043C \u0440\u0430\u043D\u043D\u0438\u0439 \u0441\u0442\u0430\u0440\u0442 \u0441\u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F \u0444\u0430\u043B\u044C\u0441\u0442\u0430\u0440\u0442\u043E\u043C. \u0412 \u0440\u0435\u0439\u0442\u0438\u043D\u0433\u0435 \u0443\u0447\u0438\u0442\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u0432\u043E\u0439 \u043B\u0443\u0447\u0448\u0438\u0439 \u0441\u0442\u0430\u0440\u0442. \u0418\u0433\u0440\u0430\u0439 \u0431\u0435\u0437 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438 \u0438\u043B\u0438 \u0432\u043E\u0439\u0434\u0438, \u0447\u0442\u043E\u0431\u044B \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442."
  },
  color: {
    title: "\u041A\u043E\u043B\u0431\u0430 RGB \u2014 \u0438\u0433\u0440\u0430 \u043D\u0430 \u043F\u043E\u0434\u0431\u043E\u0440 \u0446\u0432\u0435\u0442\u0430 \u043E\u043D\u043B\u0430\u0439\u043D",
    description: "\u041F\u0440\u043E\u0432\u0435\u0440\u044C, \u043D\u0430\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0442\u043E\u0447\u043D\u043E \u0442\u044B \u0440\u0430\u0437\u043B\u0438\u0447\u0430\u0435\u0448\u044C \u043E\u0442\u0442\u0435\u043D\u043A\u0438. \u041F\u043E\u0434\u0431\u0435\u0440\u0438 \u0446\u0432\u0435\u0442 \u043E\u0431\u0440\u0430\u0437\u0446\u0430 \u0442\u0440\u0435\u043C\u044F \u043F\u043E\u043B\u0437\u0443\u043D\u043A\u0430\u043C\u0438 RGB \u0438 \u0443\u0437\u043D\u0430\u0439 \u043F\u0440\u043E\u0446\u0435\u043D\u0442 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u044F \u0437\u0430 \u043E\u0434\u043D\u0443 \u043F\u043E\u043F\u044B\u0442\u043A\u0443.",
    how: "\u0421\u043B\u0435\u0432\u0430 \u043F\u043E\u043A\u0430\u0437\u0430\u043D \u043E\u0431\u0440\u0430\u0437\u0435\u0446, \u0441\u043F\u0440\u0430\u0432\u0430 \u2014 \u0442\u0432\u043E\u0439 \u043E\u0442\u0442\u0435\u043D\u043E\u043A. \u041D\u0430\u0441\u0442\u0440\u043E\u0439 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043A\u0440\u0430\u0441\u043D\u043E\u0433\u043E, \u0437\u0435\u043B\u0451\u043D\u043E\u0433\u043E \u0438 \u0441\u0438\u043D\u0435\u0433\u043E \u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u044C \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435. \u0414\u043B\u044F \u043D\u043E\u0432\u043E\u0439 \u043F\u043E\u043F\u044B\u0442\u043A\u0438 \u0432\u044B\u0431\u0435\u0440\u0438 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0446\u0432\u0435\u0442."
  },
  memory: {
    title: "\u041F\u0438\u043A\u0441\u0435\u043B\u044C\u043D\u0430\u044F \u043F\u0430\u043C\u044F\u0442\u044C \u2014 \u043D\u0430\u0439\u0434\u0438 \u043F\u0430\u0440\u044B \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A \u043E\u043D\u043B\u0430\u0439\u043D",
    description: "\u0422\u0440\u0435\u043D\u0438\u0440\u0443\u0439 \u0437\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u0443\u044E \u043F\u0430\u043C\u044F\u0442\u044C \u0432 \u0438\u0433\u0440\u0435 \u0441 \u043F\u0438\u043A\u0441\u0435\u043B\u044C\u043D\u044B\u043C\u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430\u043C\u0438. \u0421\u043E\u0431\u0435\u0440\u0438 \u0432\u043E\u0441\u0435\u043C\u044C \u043F\u0430\u0440 \u0437\u0430 \u043C\u0438\u043D\u0438\u043C\u0443\u043C \u0445\u043E\u0434\u043E\u0432 \u0438 \u0441\u0440\u0430\u0432\u043D\u0438 \u0441\u0432\u043E\u0451 \u0432\u0440\u0435\u043C\u044F \u0441 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0430\u043C\u0438 \u0438\u0433\u0440\u043E\u043A\u043E\u0432 \u0432 \u0442\u043E\u043F-10.",
    how: "\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0439 \u043F\u043E \u0434\u0432\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0437\u0430 \u0445\u043E\u0434 \u0438 \u0441\u043E\u0431\u0435\u0440\u0438 \u0432\u0441\u0435 \u0432\u043E\u0441\u0435\u043C\u044C \u043F\u0430\u0440. \u0422\u0430\u0439\u043C\u0435\u0440 \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0435\u0442\u0441\u044F \u0441 \u043F\u0435\u0440\u0432\u043E\u0439 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438. \u0412 \u0442\u043E\u043F-10 \u0432\u044B\u0448\u0435 \u0442\u043E\u0442, \u043A\u043E\u043C\u0443 \u043F\u043E\u043D\u0430\u0434\u043E\u0431\u0438\u043B\u043E\u0441\u044C \u043C\u0435\u043D\u044C\u0448\u0435 \u0445\u043E\u0434\u043E\u0432. \u041F\u0440\u0438 \u0440\u0430\u0432\u0435\u043D\u0441\u0442\u0432\u0435 \u0445\u043E\u0434\u043E\u0432 \u043F\u043E\u0431\u0435\u0436\u0434\u0430\u0435\u0442 \u043B\u0443\u0447\u0448\u0435\u0435 \u0432\u0440\u0435\u043C\u044F."
  }
};
const pages = {
  "/": { title: "GORA Labs \u2014 \u043C\u0438\u043D\u0438-\u0438\u0433\u0440\u044B, \u0442\u0435\u0441\u0442\u044B \u0438 \u043C\u0443\u0437\u0435\u0439 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430", description: "\u0418\u0433\u0440\u0430\u0439 \u0432 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435 \u0431\u0435\u0437 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044C \u0440\u0435\u0430\u043A\u0446\u0438\u044E \u043D\u0430 \u0441\u0442\u0430\u0440\u0442\u0435 \u0424\u043E\u0440\u043C\u0443\u043B\u044B-1, \u0443\u0433\u0430\u0434\u0430\u0439 \u0444\u0438\u043B\u044C\u043C \u043F\u043E \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437\u0443 \u0438\u043B\u0438 \u0437\u0430\u0433\u043B\u044F\u043D\u0438 \u0432 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442 \u0434\u0435\u0432\u044F\u043D\u043E\u0441\u0442\u044B\u0445 \u0438 \u043D\u0443\u043B\u0435\u0432\u044B\u0445." },
  "/shop": { title: "\u041C\u0430\u0433\u0430\u0437\u0438\u043D \u043E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u044F", description: "\u0412\u044B\u0431\u0438\u0440\u0430\u0439 \u043F\u0430\u043A\u0438 \u0437\u0430 \u043A\u0440\u0438\u0441\u0442\u0430\u043B\u043B\u044B GORA Labs. \u0421\u043E\u0431\u0438\u0440\u0430\u0439 \u0440\u0430\u043C\u043A\u0438 \u0430\u0432\u0430\u0442\u0430\u0440\u043E\u0432, \u0444\u043E\u043D\u044B \u043F\u0440\u043E\u0444\u0438\u043B\u044F \u0438 \u0446\u0432\u0435\u0442\u0430 \u043D\u0438\u043A\u043D\u0435\u0439\u043C\u043E\u0432 \u043F\u044F\u0442\u0438 \u0440\u0435\u0434\u043A\u043E\u0441\u0442\u0435\u0439, \u0432\u043A\u043B\u044E\u0447\u0430\u044F \u043B\u0438\u043C\u0438\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u043B\u0435\u0433\u0435\u043D\u0434\u0430\u0440\u043D\u044B\u0435 \u0432\u0435\u0449\u0438." },
  "/inventory": { title: "\u041C\u043E\u0439 \u0438\u043D\u0432\u0435\u043D\u0442\u0430\u0440\u044C", description: "\u041F\u0440\u0438\u043C\u0435\u0440\u044C \u0440\u0430\u043C\u043A\u0438 \u0430\u0432\u0430\u0442\u0430\u0440\u0430, \u0444\u043E\u043D\u044B \u0438 \u0446\u0432\u0435\u0442\u0430 \u043D\u0438\u043A\u043D\u0435\u0439\u043C\u0430 \u0438\u0437 \u0441\u0432\u043E\u0435\u0439 \u043A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u0438 GORA Labs." },
  "/leaderboard": { title: "\u0420\u0435\u0439\u0442\u0438\u043D\u0433 \u0438\u0433\u0440\u043E\u043A\u043E\u0432 \u2014 \u0442\u043E\u043F-10 \u043F\u043E XP", description: "\u0421\u043C\u043E\u0442\u0440\u0438, \u043A\u0442\u043E \u043D\u0430\u0431\u0440\u0430\u043B \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0441\u0435\u0433\u043E \u043E\u043F\u044B\u0442\u0430 \u0432 \u0438\u0433\u0440\u0430\u0445 \u0438 \u0442\u0435\u0441\u0442\u0430\u0445 GORA Labs. \u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u0438, \u0441\u0440\u0430\u0432\u043D\u0438\u0432\u0430\u0439 \u0443\u0440\u043E\u0432\u043D\u0438, \u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u0438 \u043B\u0438\u0447\u043D\u044B\u0435 \u0440\u0435\u043A\u043E\u0440\u0434\u044B." },
  "/games": { title: "\u0411\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u044B\u0435 \u043C\u0438\u043D\u0438-\u0438\u0433\u0440\u044B \u043E\u043D\u043B\u0430\u0439\u043D \u0432 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435", description: "\u041F\u0440\u043E\u0432\u0435\u0434\u0438 \u043A\u0438\u043D\u043E\u0434\u0443\u044D\u043B\u044C, \u0442\u0440\u0435\u043D\u0438\u0440\u0443\u0439 \u0440\u0435\u0430\u043A\u0446\u0438\u044E \u0438 \u043F\u0430\u043C\u044F\u0442\u044C, \u043F\u043E\u0434\u0431\u0438\u0440\u0430\u0439 \u043E\u0442\u0442\u0435\u043D\u043A\u0438 RGB. \u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0435 \u0438\u0433\u0440\u044B GORA Labs \u0434\u043B\u044F \u0442\u0435\u043B\u0435\u0444\u043E\u043D\u0430 \u0438 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0430 \u0431\u0435\u0437 \u0441\u043A\u0430\u0447\u0438\u0432\u0430\u043D\u0438\u044F.", art: "memory" },
  "/tests": { title: "\u041E\u043D\u043B\u0430\u0439\u043D-\u0442\u0435\u0441\u0442\u044B \u043F\u0440\u043E \u043A\u0438\u043D\u043E \u0438 \u0438\u0433\u0440\u044B", description: "\u0423\u0433\u0430\u0434\u0430\u0439 \u0444\u0438\u043B\u044C\u043C \u043F\u043E \u043D\u0435\u043E\u0431\u044B\u0447\u043D\u043E\u043C\u0443 \u043F\u0435\u0440\u0435\u0441\u043A\u0430\u0437\u0443 \u0438\u043B\u0438 \u0443\u0437\u043D\u0430\u0439, \u043A\u0442\u043E \u0442\u044B \u0432 \u0440\u0435\u0439\u0434\u0435 World of Warcraft. \u041F\u0440\u043E\u0439\u0434\u0438 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0435 \u0442\u0435\u0441\u0442\u044B \u0438 \u0441\u0440\u0430\u0437\u0443 \u043F\u043E\u0441\u043C\u043E\u0442\u0440\u0438 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442.", art: "cinema" },
  "/museum": { title: "\u041C\u0443\u0437\u0435\u0439 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430 \u2014 \u043C\u043E\u0434\u0435\u043C\u044B, ICQ \u0438 \u0433\u043E\u0441\u0442\u0435\u0432\u044B\u0435 \u043A\u043D\u0438\u0433\u0438 2000-\u0445", description: "\u041E\u0442\u043A\u0440\u043E\u0439 \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u043D\u0443\u044E \u0438\u0441\u0442\u043E\u0440\u0438\u044E \u0420\u0443\u043D\u0435\u0442\u0430 \u0441 1990 \u043F\u043E 2000 \u0433\u043E\u0434. \u0412\u0441\u043F\u043E\u043C\u043D\u0438 \u043C\u043E\u0434\u0435\u043C, \u0410\u0441\u044C\u043A\u0443 \u0438 \u0433\u043E\u0441\u0442\u0435\u0432\u044B\u0435 \u043A\u043D\u0438\u0433\u0438 \u0438\u043B\u0438 \u0437\u0430\u0433\u043B\u044F\u043D\u0438 \u0432 \u0441\u043E\u0441\u0435\u0434\u043D\u0438\u0435 \u0437\u0430\u043B\u044B \u043C\u0443\u0437\u0435\u044F.", art: "museum" },
  "/museum/history": { title: "\u0418\u0441\u0442\u043E\u0440\u0438\u044F \u0420\u0443\u043D\u0435\u0442\u0430 \u0441 1990 \u043F\u043E 2000 \u0433\u043E\u0434 \u2014 \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u043D\u0430\u044F \u0445\u0440\u043E\u043D\u0438\u043A\u0430", description: "\u041F\u0440\u043E\u0441\u043B\u0435\u0434\u0438 \u043F\u0443\u0442\u044C \u043E\u0442 \xAB\u0420\u0435\u043B\u043A\u043E\u043C\u0430\xBB \u0438 \u0434\u043E\u043C\u0435\u043D\u0430 .su \u0434\u043E \u042F\u043D\u0434\u0435\u043A\u0441\u0430 \u0438 \xAB\u041D\u0430\u0440\u043E\u0434\u0430\xBB. \u041E\u0442\u043A\u0440\u043E\u0439 \u0445\u0440\u043E\u043D\u0438\u043A\u0443 \u043F\u043E \u0433\u043E\u0434\u0430\u043C, \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0439 \u043F\u0438\u0441\u044C\u043C\u043E \u0432 \u041A\u041E\u04188-\u0420 \u0438 \u043E\u0444\u043E\u0440\u043C\u0438 \u0441\u0432\u043E\u044E \u0434\u043E\u043C\u0430\u0448\u043D\u044E\u044E \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443.", art: "museum-1990" },
  "/museum/1990": { title: "\u0418\u043D\u0442\u0435\u0440\u043D\u0435\u0442 1990-\u0445 \u2014 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0434\u043E\u0441\u0442\u0443\u043F\u0430, \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0438 \u0438 \u043F\u043E\u0447\u0442\u0430", description: "\u041D\u0430\u0431\u0435\u0440\u0438 \u043D\u043E\u043C\u0435\u0440 \u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440\u0430, \u043D\u0430\u0439\u0434\u0438 \u0441\u0430\u0439\u0442 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u0438 \u043E\u0442\u043A\u0440\u043E\u0439 \u043F\u043E\u0447\u0442\u043E\u0432\u044B\u0439 \u044F\u0449\u0438\u043A. \u041F\u043E\u0441\u043C\u043E\u0442\u0440\u0438, \u043A\u0430\u043A \u0432\u044B\u0445\u043E\u0434\u0438\u043B\u0438 \u0432 \u0441\u0435\u0442\u044C \u0432 1990-\u0435, \u0432 \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u043D\u043E\u043C \u043C\u0443\u0437\u0435\u0435 GORA Labs.", art: "museum-1990" },
  "/museum/2010": { title: "\u0418\u043D\u0442\u0435\u0440\u043D\u0435\u0442 2010-\u0445 \u2014 \u0441\u043C\u0430\u0440\u0442\u0444\u043E\u043D\u044B, \u0444\u043E\u0442\u043E \u0438 \u0441\u043E\u0446\u0438\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u0435\u0442\u0438", description: "\u0417\u0430\u0433\u043B\u044F\u043D\u0438 \u0432 \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442 2010-\u0445. \u0412\u0441\u043F\u043E\u043C\u043D\u0438 \u043A\u0432\u0430\u0434\u0440\u0430\u0442\u043D\u044B\u0435 \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u0438, \u043C\u0443\u0437\u044B\u043A\u0443 \u043D\u0430 \u0441\u0442\u0435\u043D\u0435 \u0438 \u043F\u0435\u0440\u0432\u044B\u0435 \u0432\u043F\u0435\u0447\u0430\u0442\u043B\u0435\u043D\u0438\u044F \u043E\u0442 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u0433\u043E \u0438\u043D\u0442\u0435\u0440\u043D\u0435\u0442\u0430.", art: "museum-2010" },
  "/favorites": { title: "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0438\u0433\u0440\u044B \u0438 \u0442\u0435\u0441\u0442\u044B", description: "\u041E\u0442\u043A\u0440\u043E\u0439 \u043A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u044E \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432 GORA Labs, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0442\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B \u0432 \u044D\u0442\u043E\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435." }
};
const legalDescriptions = {
  terms: "\u041F\u0440\u0430\u0432\u0438\u043B\u0430 GORA Labs \u0434\u043B\u044F \u0438\u0433\u0440\u043E\u043A\u043E\u0432, \u043C\u043E\u0434\u0435\u0440\u0430\u0446\u0438\u044F \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u0432, \u043D\u0430\u0447\u0438\u0441\u043B\u0435\u043D\u0438\u0435 XP, \u0433\u0435\u043C\u044B \u0438 \u043F\u0430\u043A\u0438 \u0441 \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u0430\u043C\u0438.",
  privacy: "\u041A\u0430\u043A\u0438\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0435\u0442 GORA Labs, \u0434\u043B\u044F \u0447\u0435\u0433\u043E \u043E\u043D\u0438 \u043D\u0443\u0436\u043D\u044B \u0438 \u043A\u0430\u043A \u0432\u043E\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C\u0441\u044F \u0441\u0432\u043E\u0438\u043C\u0438 \u043F\u0440\u0430\u0432\u0430\u043C\u0438.",
  consent: "\u0414\u043E\u0431\u0440\u043E\u0432\u043E\u043B\u044C\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u0433\u043E\u0441\u0442\u0435\u0432\u043E\u0433\u043E \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441\u0430 \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 GORA Labs \u0438 \u043F\u043E\u0440\u044F\u0434\u043E\u043A \u043E\u0442\u0437\u044B\u0432\u0430 \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u044F.",
  publication: "\u041A\u0430\u043A \u0432\u044B\u0431\u0440\u0430\u0442\u044C, \u043A\u0430\u043A\u0438\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0431\u0443\u0434\u0443\u0442 \u0432\u0438\u0434\u043D\u044B \u0432 \u043F\u0440\u043E\u0444\u0438\u043B\u0435 \u0438 \u0440\u0435\u0439\u0442\u0438\u043D\u0433\u0430\u0445 GORA Labs. \u0423\u0441\u043B\u043E\u0432\u0438\u044F \u0438 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F \u0440\u0430\u0441\u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0435\u043D\u0438\u044F.",
  cookies: "\u041A\u0430\u043A\u0438\u0435 cookies \u0438 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u043D\u0443\u0436\u043D\u044B \u0434\u043B\u044F \u0440\u0430\u0431\u043E\u0442\u044B GORA Labs \u0438 \u043A\u0430\u043A \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u043E\u0439.",
  rights: "\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u043E\u0431\u0440\u0430\u0449\u0435\u043D\u0438\u0439 \u043F\u043E \u043F\u043E\u0432\u043E\u0434\u0443 \u0430\u0432\u0442\u043E\u0440\u0441\u043A\u0438\u0445 \u043F\u0440\u0430\u0432 \u043D\u0430 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B GORA Labs \u0438 \u0444\u043E\u0440\u043C\u0430 \u043E\u0431\u0440\u0430\u0442\u043D\u043E\u0439 \u0441\u0432\u044F\u0437\u0438.",
  contacts: "\u0412\u043B\u0430\u0434\u0435\u043B\u0435\u0446 GORA Labs, \u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u044B \u043E\u043F\u0435\u0440\u0430\u0442\u043E\u0440\u0430 \u0438 \u0444\u043E\u0440\u043C\u0430 \u0434\u043B\u044F \u043E\u0431\u0440\u0430\u0449\u0435\u043D\u0438\u0439 \u0438\u0433\u0440\u043E\u043A\u043E\u0432 \u0438 \u043F\u0440\u0430\u0432\u043E\u043E\u0431\u043B\u0430\u0434\u0430\u0442\u0435\u043B\u0435\u0439."
};
for (const key of Object.keys(legalTitles)) pages["/legal/" + key] = { title: legalTitles[key], description: legalDescriptions[key] };
const descriptions = {
  "privacy-settings": "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0439 \u0432\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C\u044E \u043F\u0440\u043E\u0444\u0438\u043B\u044F, \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u043E\u043C \u0433\u043E\u0441\u0442\u0435\u0432\u044B\u0445 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u043E\u0432, \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u043E\u0439 \u0438 \u0434\u0430\u043D\u043D\u044B\u043C\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 GORA Labs.",
  login: "\u0412\u043E\u0439\u0434\u0438 \u0432 GORA Labs \u043F\u043E \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u0435 \u0438 \u043F\u0430\u0440\u043E\u043B\u044E, \u0447\u0442\u043E\u0431\u044B \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u043C \u0438 \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0442\u044C \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u0434\u043B\u044F \u0438\u0433\u0440\u044B.",
  register: "\u0421\u043E\u0437\u0434\u0430\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 GORA Labs \u0438 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u0443\u044E \u043F\u043E\u0447\u0442\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0435\u0434\u043B\u0430\u0433\u0430\u0442\u044C \u0432\u043E\u043F\u0440\u043E\u0441\u044B \u0434\u043B\u044F \xAB\u0421\u043B\u043E\u0436\u043D\u044B\u0445 \u0432\u044B\u0431\u043E\u0440\u043E\u0432\xBB.",
  "forgot-password": "\u0423\u043A\u0430\u0436\u0438 \u043F\u043E\u0447\u0442\u0443 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 GORA Labs, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0441\u0441\u044B\u043B\u043A\u0443 \u0434\u043B\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u0434\u043E\u0441\u0442\u0443\u043F\u0430.",
  "verify-email": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438 \u0430\u0434\u0440\u0435\u0441 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044E \u0432 GORA Labs.",
  "reset-password": "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u043D\u043E\u0432\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u043F\u043E \u0441\u0441\u044B\u043B\u043A\u0435 \u0438\u0437 \u043F\u0438\u0441\u044C\u043C\u0430 \u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u0434\u043E\u0441\u0442\u0443\u043F \u043A GORA Labs.",
  "change-password": "\u0421\u043C\u0435\u043D\u0438 \u0442\u0435\u043A\u0443\u0449\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0434\u043B\u044F \u0432\u0445\u043E\u0434\u0430 \u0432 GORA Labs \u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0438 \u043F\u0440\u0435\u0436\u043D\u0438\u0435 \u0441\u0435\u0430\u043D\u0441\u044B.",
  account: "\u041F\u0440\u043E\u0432\u0435\u0440\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u0441\u0432\u043E\u0435\u0433\u043E \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430 GORA Labs, \u0438\u0437\u043C\u0435\u043D\u0438 \u043F\u0430\u0440\u043E\u043B\u044C \u0438\u043B\u0438 \u0432\u044B\u0439\u0434\u0438 \u0438\u0437 \u043F\u0440\u043E\u0444\u0438\u043B\u044F."
};
for (const key of Object.keys(authPages)) {
  pages["/" + key] = { title: authPages[key], description: descriptions[key] };
}
function metadata(path) {
  const project = projects.find((p) => p.id !== "museum" && (projectPath(p) === path || "/favorites/" + p.id === path));
  const info = project ? details[project.id] : pages[path];
  if (!info) return;
  const url = origin + (project ? projectPath(project) : path);
  const title = info.title + (path === "/" ? "" : " \u2014 GORA Labs");
  const image = origin + "/art/" + (info.art || (project == null ? void 0 : project.id) || "mountain") + ".webp";
  const indexable = publicPaths.includes(path);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": origin + "/#site", url: origin + "/", name: "GORA Labs", inLanguage: "ru" },
      {
        "@type": path === "/tests" || path === "/games" ? "CollectionPage" : "WebPage",
        name: title,
        description: info.description,
        url,
        image,
        inLanguage: "ru",
        isPartOf: { "@id": origin + "/#site" },
        ...project ? { mainEntity: {
          "@type": project.section === "games" ? "VideoGame" : "Quiz",
          name: project.title,
          url,
          image,
          description: info.description,
          inLanguage: "ru",
          isAccessibleForFree: true,
          ...project.section === "games" ? { gamePlatform: "Web browser" } : {}
        } } : {}
      }
    ]
  };
  return { title, description: info.description, image, url, indexable, schema };
}

// virtual:nuxt:%23build%2Ffetch.server.mjs
if (!globalThis.$fetch) globalThis.$fetch = $fetch$1.create({ baseURL: baseURL() });
var $fetch = globalThis.$fetch;
// virtual:nuxt:%23build%2Fglobal-polyfills.mjs
if (!("global" in globalThis)) globalThis.global = globalThis;
// ../../node_modules/nuxt/dist/app/internal/context.js
globalThis.__nuxt_app_ctx__ ||= {};
function getContext(key, opts) {
	return getContext$1(key, opts);
}
// ../../node_modules/nuxt/dist/app/diagnostics/_shared.js
/**
* Shared configuration for the runtime (E<N>xxx) diagnostics catalogs.
*
* Catalogs are split by domain and imported directly where used (no barrel),
* so the browser bundle only pulls in the codes a module references. Pair the
* pure-call annotations on each `defineDiagnostics()` with dev-guarded,
* statement-level report calls so report-only diagnostics strip from production.
*
* Codes are stable, fully-qualified `NUXT_E<NNNN>` identifiers. Codes with a
* dedicated docs page resolve a `see:` URL via {@link docsBase}; the rest opt
* out with `docs: false`.
*/
function docsBase(code) {
	return `https://nuxt.com/docs/4.x/errors/${code.replace("NUXT_", "").toLowerCase()}`;
}
var ansi = (open, close) => (s) => `\x1B[${open}m${s}\x1B[${close}m`;
var colors = {
	red: ansi(31, 39),
	yellow: ansi(33, 39),
	cyan: ansi(36, 39),
	gray: ansi(90, 39),
	bold: ansi(1, 22),
	dim: ansi(2, 22)
};
ansiFormatter(colors);
var prodReporter = (diagnostic) => {
	console.error(`[${diagnostic.name}]`);
};
var prodReporters = [prodReporter];
// ../../node_modules/nuxt/dist/app/diagnostics/core.js
/**
* E1xxx
* Core / Nuxt-instance / lifecycle runtime diagnostics.
*/
var appDiagnostics = /* #__PURE__ */ defineProdDiagnostics({
	docsBase,
	reporters: prodReporters
});
// ../../node_modules/nuxt/dist/app/utils.js
var PROBE_ORIGIN_A = "https://a.invalid";
var PROBE_ORIGIN_B = "http://b.invalid";
var PROBE_BASE_A = `${PROBE_ORIGIN_A}/probe/`;
var PROBE_BASE_B = `${PROBE_ORIGIN_B}/probe/`;
function parseAnchorURL(value, base = PROBE_BASE_A) {
	try {
		return new URL(value, base);
	} catch {
		return null;
	}
}
function resolvesWithoutBase(value) {
	const a = parseAnchorURL(value);
	const b = parseAnchorURL(value, PROBE_BASE_B);
	return !!a && !!b && (a.origin !== PROBE_ORIGIN_A || b.origin !== PROBE_ORIGIN_B);
}
/** Whether a URL string is a path rooted at the current origin, so carries no protocol. */
function isRootedPath(value) {
	if (value[0] !== "/" || value[1] === "/" || value[1] === "\\") return false;
	return value[1] !== "	" && value[1] !== "\n" && value[1] !== "\r" || !resolvesWithoutBase(value);
}
/** Whether a URL string carries its own protocol or authority. */
function isAbsoluteHref(value) {
	return !!value && !isRootedPath(value) && resolvesWithoutBase(value);
}
/** The script-capable protocol a URL string would navigate to, or `null` when it is safe. */
function getScriptProtocol(value) {
	if (!value || isRootedPath(value)) return null;
	let resolved = parseAnchorURL(value.replace(/[\u0000-\u001F\u007F\s]+/g, ""));
	while (resolved?.protocol === "view-source:") resolved = parseAnchorURL(resolved.pathname);
	if (!resolved) return "";
	return isScriptProtocol(resolved.protocol) ? resolved.protocol : null;
}
/** Returns the value unchanged when safe to use as an anchor `href`, or `null`. */
function sanitizeAnchorHref(value) {
	return getScriptProtocol(value) === null ? value : null;
}
/** @since 3.9.0 */
function toArray(value) {
	return Array.isArray(value) ? value : [value];
}
// virtual:nuxt:%23build%2Fnuxt.config.mjs
var nuxtLinkDefaults = {
	"componentName": "NuxtLink"};
var asyncDataDefaults = { "deep": false };
var fetchDefaults = {};
// ../../node_modules/nuxt/dist/app/nuxt.js
function getNuxtAppCtx(id = "nuxt-app") {
	return getContext(id, { asyncContext: false });
}
var NuxtPluginIndicator = "__nuxt_plugin";
/** @since 3.0.0 */
function createNuxtApp(options) {
	let hydratingCount = 0;
	const nuxtApp = {
		_id: options.id || "nuxt-app",
		_scope: effectScope(),
		provide: void 0,
		versions: {
			get nuxt() {
				return "4.7.1";
			},
			get vue() {
				return nuxtApp.vueApp.version;
			}
		},
		payload: shallowReactive({
			...options.ssrContext?.payload || {},
			data: shallowReactive({}),
			state: reactive({}),
			once: /* @__PURE__ */ new Set(),
			_errors: shallowReactive({})
		}),
		static: { data: {} },
		runWithContext(fn) {
			if (nuxtApp._scope.active && !getCurrentScope()) return nuxtApp._scope.run(() => callWithNuxt(nuxtApp, fn));
			return callWithNuxt(nuxtApp, fn);
		},
		isHydrating: false,
		deferHydration() {
			if (!nuxtApp.isHydrating) return () => {};
			hydratingCount++;
			let called = false;
			return () => {
				if (called) return;
				called = true;
				hydratingCount--;
				if (hydratingCount === 0) {
					nuxtApp.isHydrating = false;
					return nuxtApp.callHook("app:suspense:resolve");
				}
			};
		},
		_asyncDataPromises: Object.create(null),
		_asyncData: shallowReactive(Object.create(null)),
		_state: shallowReactive({}),
		_payloadRevivers: {},
		...options
	};
	nuxtApp.payload.serverRendered = true;
	if (nuxtApp.ssrContext) {
		nuxtApp.payload.path = nuxtApp.ssrContext.url;
		nuxtApp.ssrContext.nuxt = nuxtApp;
		nuxtApp.ssrContext.payload = nuxtApp.payload;
		nuxtApp.ssrContext.config = {
			public: nuxtApp.ssrContext.runtimeConfig.public,
			app: nuxtApp.ssrContext.runtimeConfig.app
		};
	}
	nuxtApp.hooks = createHooks();
	nuxtApp.hook = nuxtApp.hooks.hook;
	{
		const runHooks = async (hooks, args) => {
			for (const hook of hooks) await nuxtApp.runWithContext(() => hook(...args));
		};
		const contextCaller = runHooks;
		nuxtApp.hooks.callHook = (name, ...args) => nuxtApp.hooks.callHookWith(contextCaller, name, args);
	}
	nuxtApp.callHook = nuxtApp.hooks.callHook;
	nuxtApp.provide = (name, value) => {
		const $name = "$" + name;
		defineGetter(nuxtApp, $name, value);
		defineGetter(nuxtApp.vueApp.config.globalProperties, $name, value);
	};
	defineGetter(nuxtApp.vueApp, "$nuxt", nuxtApp);
	defineGetter(nuxtApp.vueApp.config.globalProperties, "$nuxt", nuxtApp);
	const runtimeConfig = options.ssrContext.runtimeConfig;
	nuxtApp.provide("config", runtimeConfig);
	return nuxtApp;
}
/** @since 3.0.0 */
async function applyPlugin(nuxtApp, plugin) {
	if (typeof plugin === "function") {
		const run = () => nuxtApp.runWithContext(() => plugin(nuxtApp));
		const { provide } = await run() || {};
		if (provide && typeof provide === "object") for (const key in provide) nuxtApp.provide(key, provide[key]);
	}
}
/** @since 3.0.0 */
async function applyPlugins(nuxtApp, plugins) {
	let error;
	for (const plugin of plugins) try {
		await applyPlugin(nuxtApp, plugin);
	} catch (e) {
		if (!nuxtApp.payload.error) throw e;
		error ||= e;
	}
	if (error) throw nuxtApp.payload.error || error;
}
/** @since 3.0.0 */
/* @__NO_SIDE_EFFECTS__ */
function defineNuxtPlugin(plugin) {
	if (typeof plugin === "function") return plugin;
	const _name = plugin._name || plugin.name;
	delete plugin.name;
	return Object.assign(plugin.setup || (() => {}), plugin, {
		[NuxtPluginIndicator]: true,
		_name
	});
}
/**
* Ensures that the setup function passed in has access to the Nuxt instance via `useNuxtApp`.
* @param nuxt A Nuxt instance
* @param setup The function to call
* @since 3.0.0
*/
function callWithNuxt(nuxt, setup, args) {
	const fn = () => setup();
	const nuxtAppCtx = getNuxtAppCtx(nuxt._id);
	return nuxt.vueApp.runWithContext(() => nuxtAppCtx.callAsync(nuxt, fn));
}
function tryUseNuxtApp(id) {
	let nuxtAppInstance;
	if (hasInjectionContext()) nuxtAppInstance = getCurrentInstance()?.appContext.app.$nuxt;
	nuxtAppInstance ||= getNuxtAppCtx(id).tryUse();
	return nuxtAppInstance || null;
}
function useNuxtApp(id) {
	const nuxtAppInstance = tryUseNuxtApp(id);
	if (!nuxtAppInstance) throw appDiagnostics.NUXT_E1001();
	return nuxtAppInstance;
}
/** @since 3.0.0 */
/* @__NO_SIDE_EFFECTS__ */
function useRuntimeConfig(_event) {
	return useNuxtApp().$config;
}
function defineGetter(obj, key, val) {
	Object.defineProperty(obj, key, { get: () => val });
}
// ../../node_modules/nuxt/dist/app/components/injections.js
var LayoutMetaSymbol = Symbol("layout-meta");
var LayoutSymbol = Symbol("layout");
var PageRouteSymbol = Symbol("route");
// ../../node_modules/nuxt/dist/app/error.js
var NUXT_ERROR_SIGNATURE = "__nuxt_error";
/** @since 3.0.0 */
var isNuxtError = (error) => !!error && typeof error === "object" && "__nuxt_error" in error;
/** @since 3.0.0 */
var createError = (error) => {
	if (isNuxtError(error)) return error;
	if (typeof error !== "string" && error?.statusText) error.message ??= error.statusText;
	const nuxtError = createError$1(error ?? {});
	Object.defineProperty(nuxtError, NUXT_ERROR_SIGNATURE, {
		value: true,
		configurable: false,
		writable: false
	});
	if (typeof nuxtError.status !== "number") {
		Object.defineProperty(nuxtError, "status", {
			get: () => nuxtError.statusCode,
			configurable: true
		});
		Object.defineProperty(nuxtError, "statusText", {
			get: () => nuxtError.statusMessage,
			configurable: true
		});
	}
	return nuxtError;
};
/** An error raised deliberately with an HTTP status, as h3 recognises one. */
function isHTTPError(value) {
	return value instanceof Error && value.constructor?.__h3_error__ === true;
}
/**
* Wrap whatever the app threw. Anything other than an HTTP error is marked `unhandled`,
* which keeps its message and `data` out of the response and the payload. In development
* the thrown value and where the app was are remembered for the error report.
*
* @internal
*/
function createErrorFromThrown(thrown, context) {
	const error = createError(thrown);
	if (error !== thrown && !isHTTPError(thrown)) error.unhandled = true;
	return error;
}
/**
* Whether an error thrown on the server should be masked from the client.
*
* Only errors deliberately raised with an HTTP status and `$fetch` errors with a
* response status share their status, message and data.
*
* @internal
*/
function isUntrustedError(error) {
	if (error instanceof Error && error.name === "FetchError" && typeof error.status === "number") return false;
	return !!createErrorFromThrown(error).unhandled;
}
// ../../node_modules/nuxt/dist/app/diagnostics/navigation.js
/**
* E2xxx
* Navigation / routing / middleware runtime diagnostics.
*/
var navigationDiagnostics = /* #__PURE__ */ defineProdDiagnostics({
	docsBase,
	reporters: prodReporters
});
// ../../node_modules/nuxt/dist/app/components/vfor.js
/**
* Upper bound on `v-for` iterations expanded server-side in a server component or island.
* Island props are attacker-controllable, so a large numeric `v-for` source is a
* memory-amplification vector; this caps it.
*
* @internal
*/
var MAX_VFOR_LENGTH = 1e4;
/**
* Clamp a numeric `v-for` source before iteration. Only numbers are bounded (the
* amplification vector); other sources are returned unchanged.
*
* @internal
*/
function vforBound(source) {
	if (typeof source !== "number" || source <= 1e4) return source;
	return MAX_VFOR_LENGTH;
}
// ../../node_modules/nuxt/dist/app/components/utils.js
/**
* Internal utility
* @private
*/
var _wrapInTransition = (props, children) => {
	return { default: () => children.default?.() };
};
function getRouteKey(route) {
	const key = route.meta.key ?? route.path;
	return typeof key === "function" ? key(route) : key;
}
/**
* Utility used within router guards
* return true if the route has been changed with a page change during navigation
*/
function isChangingPage(to, from) {
	if (to === from || from === START_LOCATION) return false;
	if (getRouteKey(to) !== getRouteKey(from)) return true;
	return !to.matched.every((comp, index) => comp.components && comp.components.default === from.matched[index]?.components?.default);
}
var VALID_TAG_RE = /^[a-z][a-z0-9-]*$/i;
/** Return `tag` if it is a safe HTML tag name, otherwise `fallback`. */
function sanitizeTag(tag, fallback) {
	return tag && VALID_TAG_RE.test(tag) ? tag : fallback;
}
/**
* Internal utility
* @private
*/
function _mergeTransitionProps(routeProps) {
	const _props = [];
	for (const prop of routeProps) {
		if (!prop) continue;
		_props.push({
			...prop,
			onAfterLeave: prop.onAfterLeave ? toArray(prop.onAfterLeave) : void 0,
			onBeforeLeave: prop.onBeforeLeave ? toArray(prop.onBeforeLeave) : void 0
		});
	}
	return defu(..._props);
}
function _startTransition(nuxtApp) {
	nuxtApp["~transitionPromise"] ||= new Promise((resolve) => {
		nuxtApp["~transitionFinish"] = resolve;
	});
}
function _finishTransition(nuxtApp) {
	nuxtApp["~transitionFinish"]?.();
	delete nuxtApp["~transitionFinish"];
	delete nuxtApp["~transitionPromise"];
}
// ../../node_modules/nuxt/dist/pages/runtime/router.options.js
var router_options_default$1 = { scrollBehavior(to, from, savedPosition) {
	const nuxtApp = useNuxtApp();
	const router = useRouter();
	const hashScrollBehaviour = router.options?.scrollBehaviorType ?? "auto";
	if (from === START_LOCATION && !savedPosition && !to.hash) return false;
	if (to.path.replace(/\/$/, "") === from.path.replace(/\/$/, "")) {
		if (from.hash && !to.hash) return savedPosition ?? {
			left: 0,
			top: 0
		};
		if (to.hash) return {
			el: to.hash,
			top: _getHashElementScrollMarginTop(to.hash),
			behavior: hashScrollBehaviour
		};
		return false;
	}
	if ((typeof to.meta.scrollToTop === "function" ? to.meta.scrollToTop(to, from) : to.meta.scrollToTop) === false) return false;
	if (from === START_LOCATION) return _calculatePosition(to, from, savedPosition, hashScrollBehaviour);
	return new Promise((resolve) => {
		const doScroll = () => {
			requestAnimationFrame(() => {
				if (router.currentRoute.value.fullPath !== to.fullPath) {
					resolve(false);
					return;
				}
				resolve(_calculatePosition(to, from, savedPosition, hashScrollBehaviour));
			});
		};
		nuxtApp.hooks.hookOnce("page:loading:end", () => {
			const transitionPromise = nuxtApp["~transitionPromise"];
			if (transitionPromise) transitionPromise.then(doScroll);
			else doScroll();
		});
	});
} };
function _getHashElementScrollMarginTop(hash) {
	const elem = (void 0).getElementById(hash.slice(1));
	if (!elem) return 0;
	return (Number.parseFloat(getComputedStyle(elem).scrollMarginTop) || 0) + (Number.parseFloat(getComputedStyle((void 0).documentElement).scrollPaddingTop) || 0);
}
function _calculatePosition(to, from, savedPosition, defaultHashScrollBehaviour) {
	if (savedPosition) return savedPosition;
	if (to.hash) return {
		el: to.hash,
		top: _getHashElementScrollMarginTop(to.hash),
		behavior: isChangingPage(to, from) ? defaultHashScrollBehaviour : "instant"
	};
	return {
		left: 0,
		top: 0
	};
}
// app/router.options.ts
var router_options_default = { scrollBehavior(to, from, saved) {
	const scrollToTop = to.meta.scrollToTop;
	if ((typeof scrollToTop === "function" ? scrollToTop(to, from) : scrollToTop) === false) return false;
	if (saved) return saved;
	if (to.name === from.name && to.fullPath !== from.fullPath) return false;
	return {
		top: 0,
		behavior: "instant"
	};
} };
// virtual:nuxt:%23build%2Frouter.options.mjs
var configRouterOptions = {
	hashMode: false,
	scrollBehaviorType: "auto",
	sensitive: false
};
var hashMode = router_options_default.hashMode ?? false;
var virtual_nuxt__23build_2Frouter_options_default = {
	...configRouterOptions,
	...router_options_default$1,
	...router_options_default
};
// virtual:nuxt:%23build%2Fpages.mjs
var parseQuery = (search) => (virtual_nuxt__23build_2Frouter_options_default.parseQuery || parseQuery$1)(search[0] === "?" ? search.slice(1) : search);
var stringifyQuery = (query) => (virtual_nuxt__23build_2Frouter_options_default.stringifyQuery || stringifyQuery$1)(query);
// ../../node_modules/nuxt/dist/app/composables/router.js
/** @since 3.0.0 */
var useRouter = (() => {
	return useNuxtApp()?.$router;
});
/**
* Whether the current effect scope is (a descendant of) the component instance's scope.
* A detached scope (e.g. `createSharedComposable`) outlives the component, so the
* per-page route injected there would freeze after navigation (#18903).
*/
function getParentScope(scope) {
	const internal = scope;
	return internal.parent ?? internal.subs?.sub;
}
function isScopeWithinInstance(instance) {
	const instanceScope = instance.scope;
	let scope = getCurrentScope();
	while (scope) {
		if (scope === instanceScope) return true;
		scope = getParentScope(scope);
	}
	return false;
}
/** @since 3.0.0 */
var useRoute = (() => {
	if (hasInjectionContext()) {
		const instance = getCurrentInstance();
		if (!instance || isScopeWithinInstance(instance)) return inject(PageRouteSymbol, useNuxtApp()._route);
	}
	return useNuxtApp()._route;
});
/** @since 3.0.0 */
/* @__NO_SIDE_EFFECTS__ */
function defineNuxtRouteMiddleware(middleware) {
	return middleware;
}
/** @since 3.0.0 */
var isProcessingMiddleware = () => {
	try {
		if (useNuxtApp()._processingMiddleware) return true;
	} catch {
		return false;
	}
	return false;
};
var HTML_ATTR_UNSAFE_RE = /[&"'<>]/g;
var HTML_ATTR_ENCODE_MAP = {
	"&": "&amp;",
	"\"": "&quot;",
	"'": "&#x27;",
	"<": "&lt;",
	">": "&gt;"
};
function encodeForHtmlAttr(value) {
	return value.replace(HTML_ATTR_UNSAFE_RE, (c) => HTML_ATTR_ENCODE_MAP[c]);
}
function navigateTo(to, options) {
	to ||= "/";
	const toPath = typeof to === "string" ? to : "path" in to ? resolveRouteObject(to) : useRouter().resolve(to).href;
	if (options?.open) {
		const protocol = getScriptProtocol(toPath);
		if (protocol !== null) throw navigationDiagnostics.NUXT_E2002({
			toPath,
			protocol
		});
		return Promise.resolve();
	}
	const isExternalHost = isAbsoluteHref(toPath);
	const isExternal = options?.external || isExternalHost;
	if (isExternal) {
		if (!options?.external) throw navigationDiagnostics.NUXT_E2001({ toPath });
		const protocol = getScriptProtocol(toPath);
		if (protocol !== null) throw navigationDiagnostics.NUXT_E2002({
			toPath,
			protocol
		});
	}
	const inMiddleware = isProcessingMiddleware();
	const router = useRouter();
	const nuxtApp = useNuxtApp();
	if (nuxtApp.ssrContext) {
		const fullPath = typeof to === "string" || isExternal ? toPath : router.resolve(to).fullPath || "/";
		let location = isExternal ? toPath : joinURL((/* @__PURE__ */ useRuntimeConfig()).app.baseURL, fullPath);
		const redirect = async function(response) {
			const encodedHeader = encodeURL(location, isExternalHost);
			const encodedLoc = encodeForHtmlAttr(encodedHeader);
			nuxtApp.ssrContext["~renderResponse"] = {
				statusCode: sanitizeStatusCode(options?.redirectCode || 302, 302),
				body: `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0; url=${encodedLoc}"></head></html>`,
				headers: { location: encodedHeader }
			};
			await nuxtApp.callHook("app:redirected");
			return response;
		};
		if (!isExternal && inMiddleware) {
			let expectedPath = fullPath;
			if (typeof to === "string" && toPath.includes("?")) {
				const target = router.resolve(to);
				expectedPath = router.resolve({
					path: target.path,
					query: target.query,
					hash: target.hash
				}).fullPath || "/";
				location = joinURL((/* @__PURE__ */ useRuntimeConfig()).app.baseURL, expectedPath);
			}
			router.afterEach((final) => final.fullPath === expectedPath ? redirect(false) : void 0);
			return to;
		}
		return redirect(!inMiddleware ? void 0 : false);
	}
	if (isExternal) {
		nuxtApp._cookieWriters?.forEach((write) => write());
		(void 0).addEventListener("pagehide", (event) => {
			if (!event.persisted) nuxtApp._scope.stop();
		}, { once: true });
		if (options?.replace) (void 0).replace(toPath);
		else (void 0).href = toPath;
		if (inMiddleware) {
			if (!nuxtApp.isHydrating) return false;
			return new Promise(() => {});
		}
		return Promise.resolve();
	}
	const encodedTo = typeof to === "string" ? encodeRoutePath(to) : to;
	return options?.replace ? router.replace(encodedTo) : router.push(encodedTo);
}
/**
* @internal
*/
function resolveRouteObject(to) {
	const parsed = parseURL(to.path || "");
	const search = stringifyQuery({
		...parsed.search && parseQuery(parsed.search),
		...to.query
	});
	parsed.search = search && "?" + search;
	return stringifyParsedURL(parsed) + (to.hash || "");
}
/**
* @internal
*/
function encodeURL(location, isExternalHost = false) {
	const url = new URL(location, "http://localhost");
	if (!isExternalHost) return url.pathname.replace(/^\/{2,}/, "/") + url.search + url.hash;
	if (location.startsWith("//")) return url.toString().replace(url.protocol, "");
	return url.toString();
}
/**
* Encode the pathname of a route location string. Ensures decoded paths like
* `/café` are percent-encoded to match vue-router's encoded route records.
* Already-encoded paths are not double-encoded.
* @internal
*/
function encodeRoutePath(url) {
	const parsed = parseURL(url);
	return encodeVueRouterPath(decodePath(parsed.pathname)) + parsed.search + parsed.hash;
}
var ENC_PIPE_RE = /%7C/g;
var ENC_BRACKET_OPEN_RE = /%5B/g;
var ENC_BRACKET_CLOSE_RE = /%5D/g;
var ENC_ENC_SLASH_RE = /%252F/gi;
var HASH_RE = /#/g;
var QUESTION_MARK_RE = /\?/g;
/**
* Apply vue-router's own path encoding, which leaves sub-delimiters like `&`
* and `+` literal. This must stay in sync with `encodeVueRouterPath` in
* `unrouting`, which encodes the route records we need to match against.
*/
function encodeVueRouterPath(value) {
	return encodeURI(value).replace(ENC_PIPE_RE, "|").replace(ENC_BRACKET_OPEN_RE, "[").replace(ENC_BRACKET_CLOSE_RE, "]").replace(HASH_RE, "%23").replace(QUESTION_MARK_RE, "%3F").replace(ENC_ENC_SLASH_RE, "%2F");
}
// ../../node_modules/nuxt/dist/app/composables/error.js
/** @since 3.0.0 */
var useError = /* @__NO_SIDE_EFFECTS__ */ () => toRef(useNuxtApp().payload, "error");
/** @since 3.0.0 */
var showError = (error) => {
	const nuxtError = createError(error);
	try {
		const error = /* @__PURE__ */ useError();
		error.value ||= nuxtError;
	} catch {
		throw nuxtError;
	}
	return nuxtError;
};
/**
* Call a user-provided `app.config.errorHandler` for an error stopped by an
* `onErrorCaptured` hook, which prevents Vue from invoking it (#22691).
*
* @internal
*/
var _invokeAppErrorHandler = (nuxtApp, err, target, info) => {
	const errorHandler = nuxtApp.vueApp.config.errorHandler;
	if (errorHandler && !errorHandler.__nuxt_default) try {
		errorHandler(err, target, info);
	} catch (handlerError) {
		console.error("[nuxt] Error in `app.config.errorHandler`", handlerError);
	}
};
/**
* Show the error page unless the current client is a crawler, in which case the
* bot receives the already server-rendered HTML instead (#32137, #35338).
*
* @internal
*/
var _showErrorUnlessCrawler = async (nuxtApp, error) => {
	await nuxtApp.runWithContext(() => showError(createErrorFromThrown(error)));
};
// ../../node_modules/nuxt/dist/head/runtime/island-head.js
/**
* No-op `head.push` until the returned `unfreeze` runs. Plugin/transformer
* augmentations on the same head are unaffected.
*/
function freezeHead(head) {
	const realPush = head.push;
	head.push = () => ({
		dispose: () => {},
		patch: () => {},
		_i: 0
	});
	return () => {
		head.push = realPush;
	};
}
// virtual:nuxt:%23build%2Funhead.config.mjs
var appComponentHead = [];
// ../../node_modules/nuxt/dist/head/runtime/plugins/unhead.server.js
var plugin$2 = /* @__PURE__ */ defineNuxtPlugin({
	name: "nuxt:head",
	enforce: "pre",
	setup(nuxtApp) {
		const head = nuxtApp.ssrContext.head;
		if (nuxtApp.ssrContext.islandContext) {
			const unfreeze = freezeHead(head);
			nuxtApp.hooks.hookOnce("app:created", unfreeze);
		} else if (appComponentHead.length) nuxtApp.hooks.hookOnce("vue:setup", () => {
			for (const input of appComponentHead) head.push(input);
		});
		nuxtApp.vueApp.use(head);
	}
});
// ../../node_modules/nuxt/dist/pages/runtime/utils.js
var ROUTE_KEY_PARENTHESES_RE = /(:\w+)\([^)]+\)/g;
var ROUTE_KEY_SYMBOLS_RE = /(:\w+)[?+*]/g;
var ROUTE_KEY_NORMAL_RE = /:\w+/g;
var interpolatePath = (route, match) => {
	return match.path.replace(ROUTE_KEY_PARENTHESES_RE, "$1").replace(ROUTE_KEY_SYMBOLS_RE, "$1").replace(ROUTE_KEY_NORMAL_RE, (r) => route.params[r.slice(1)]?.toString() || "");
};
var generateRouteKey = (routeProps, override) => {
	const matchedRoute = routeProps.route.matched.find((m) => m.components?.default === routeProps.Component.type);
	const source = matchedRoute?.meta.key ?? (matchedRoute && interpolatePath(routeProps.route, matchedRoute));
	return typeof source === "function" ? source(routeProps.route) : source;
};
/**
* Shares a lazy route component import between every router created from the route table,
* as vue-router only caches the resolved component per router.
* @internal
*/
function memoizeRouteComponent(load) {
	let promise;
	return () => promise ||= load().catch((error) => {
		promise = void 0;
		throw error;
	});
}
// ../../node_modules/nuxt/dist/app/diagnostics/manifest.js
/**
* E5xxx
* App manifest / route-rules runtime diagnostics.
*/
var manifestDiagnostics = /* #__PURE__ */ defineProdDiagnostics({
	docsBase,
	reporters: prodReporters
});
// virtual:nuxt:%23build%2Froute-rules.mjs
var foldedMatcher = /* @__PURE__ */ (() => {
	const $0 = { redirect: "/" };
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		if (p === "/index.html") r.push({ data: $0 });
		else if (p.charCodeAt(p.length - 1) === 47) {
			if (p === "/index.html/") r.push({ data: $0 });
		}
		return r.reverse();
	};
})();
var decodeRoutePath = function decodeRoutePath(path) {
	if (!path.includes("%")) return path;
	const queryIndex = path.indexOf("?");
	const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
	try {
		return queryIndex === -1 ? decodeURI(pathname) : decodeURI(pathname) + path.slice(queryIndex);
	} catch {
		return path;
	}
};
var resolveRoutePathDotSegments = function resolveRoutePathDotSegments(path) {
	const queryIndex = path.indexOf("?");
	const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
	if (!/(?:^|\/)(?:\.|%2e)/i.test(pathname)) return path;
	const input = pathname.split("/");
	const output = [];
	const root = pathname.startsWith("/") ? 1 : 0;
	for (const [i, segment] of input.entries()) {
		const dots = /^(?:\.|%2e)(\.|%2e)?$/i.exec(segment);
		if (!dots) {
			output.push(segment);
			continue;
		}
		if (dots[1] && output.length > root) output.pop();
		if (i === input.length - 1) output.push("");
	}
	const resolved = output.join("/");
	return queryIndex === -1 ? resolved : resolved + path.slice(queryIndex);
};
var foldRouteCase = function foldRouteCase(path) {
	return path.replace(/[A-Z]+|[^\0-\x7F]/g, (char) => {
		if (char.charCodeAt(0) < 128) return char.toLowerCase();
		const upper = char.toUpperCase();
		if (upper.length !== 1 || upper.charCodeAt(0) < 128) return char;
		const lower = upper.toLowerCase();
		return lower.length === 1 && lower.toUpperCase() === upper ? lower : upper;
	});
};
var matchAllRouteRules = function matchAllRouteRules(match, path) {
	const matches = match(path);
	if (typeof path !== "string") return matches;
	const collapse = (reading) => reading.replace(/^[^?]*/, (pathname) => pathname.replace(/\/{2,}/g, "/"));
	const split = path.replace(/^[^?]*/, (pathname) => pathname.replace(/%2f/gi, "/"));
	for (const reading of /* @__PURE__ */ new Set([
		collapse(path),
		split,
		collapse(split)
	])) {
		if (reading === path) continue;
		for (const rules of match(reading)) if (!matches.includes(rules)) matches.push(rules);
	}
	return matches;
};
var normalizePath = (path, fold) => {
	if (typeof path !== "string") return path;
	const decoded = decodeRoutePath(resolveRoutePathDotSegments(path));
	return fold ? foldRouteCase(decoded) : decoded;
};
var virtual_nuxt__23build_2Froute_rules_default = (path) => defu({}, ...matchAllRouteRules((path) => foldedMatcher("", normalizePath(path, true)).map((r) => r.data), path).reverse());
// ../../node_modules/nuxt/dist/app/composables/manifest.js
function routeRulesMatcher(path) {
	return virtual_nuxt__23build_2Froute_rules_default(path);
}
function getRouteRules(arg) {
	const path = typeof arg === "string" ? arg : arg.path;
	try {
		return routeRulesMatcher(path);
	} catch (e) {
		manifestDiagnostics.NUXT_E5003({
			path,
			cause: e
		});
		return {};
	}
}
// app/pages/admin/choices.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$9 = { middleware: (to) => navigateTo(adminLink((/* @__PURE__ */ useRuntimeConfig()).public.adminOrigin, "admin-choices", to.query.review), { external: true }) };
// app/pages/museum/[[year]].vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$8 = { middleware(to) {
	const year = String(to.params.year || to.query.era || "2000");
	if (!eras.some((era) => era.year === year)) throw createError({ statusCode: 404 });
	if ("era" in to.query || to.params.year === "2000") return navigateTo(museumPath(year), {
		redirectCode: 301,
		replace: true
	});
} };
// app/pages/(auth)/account.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$7 = {
	layout: "auth",
	scrollToTop: (to) => !to.query.achievement && !to.query.level
};
// app/pages/admin/index.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$6 = { middleware: () => navigateTo((/* @__PURE__ */ useRuntimeConfig()).public.adminOrigin + "/", { external: true }) };
// app/pages/(auth)/change-password.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$5 = { layout: "auth" };
// app/pages/(auth)/forgot-password.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$4 = { layout: "auth" };
// app/pages/(auth)/login.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$3 = { layout: "auth" };
// app/pages/(auth)/register.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$2 = { layout: "auth" };
// app/pages/(auth)/reset-password.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta$1 = { layout: "auth" };
// app/pages/(auth)/verify-email.vue?macro=true&vue&type=script&setup=true&lang.ts
var __nuxt_page_meta = { layout: "auth" };
// ../../node_modules/nuxt/dist/pages/runtime/component-stub.js
var component_stub_default = {};
// virtual:nuxt:%23build%2Froutes.mjs
var virtual_nuxt__23build_2Froutes_default = [
	{
		name: "admin-choices",
		path: "/admin/choices",
		meta: __nuxt_page_meta$9 || {},
		component: memoizeRouteComponent(() => import('../build/choices-CeG8ke6Z.mjs'))
	},
	{
		name: "museum-history",
		path: "/museum/history",
		component: memoizeRouteComponent(() => import('../build/history-FkwC7q-l.mjs'))
	},
	{
		name: "favorites-project",
		path: "/favorites/:project()",
		meta: { "middleware": "project" },
		component: memoizeRouteComponent(() => import('../build/_project_-BquKiy87.mjs'))
	},
	{
		name: "games-project",
		path: "/games/:project()",
		meta: { "middleware": "project" },
		component: memoizeRouteComponent(() => import('../build/_project_-9EXCvSnA.mjs'))
	},
	{
		name: "legal-document",
		path: "/legal/:document()",
		component: memoizeRouteComponent(() => import('../build/_document_-DB-7jKhE.mjs'))
	},
	{
		name: "players-publicId",
		path: "/players/:publicId()",
		component: memoizeRouteComponent(() => import('../build/_publicId_-CcgMwoSa.mjs'))
	},
	{
		name: "tests-project",
		path: "/tests/:project()",
		meta: { "middleware": "project" },
		component: memoizeRouteComponent(() => import('../build/_project_-DoFnsL0E.mjs'))
	},
	{
		name: "museum-year",
		path: "/museum/:year?",
		meta: __nuxt_page_meta$8 || {},
		component: memoizeRouteComponent(() => import('../build/_year_-DLkVARUY.mjs'))
	},
	{
		name: "account",
		path: "/account",
		meta: {
			...__nuxt_page_meta$7 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/account-Bgi2Nq6d.mjs'))
	},
	{
		name: "admin",
		path: "/admin",
		meta: __nuxt_page_meta$6 || {},
		component: memoizeRouteComponent(() => import('../build/admin-B5wk5imA.mjs'))
	},
	{
		name: "change-password",
		path: "/change-password",
		meta: {
			...__nuxt_page_meta$5 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/change-password-BBTht7f2.mjs'))
	},
	{
		name: "favorites",
		path: "/favorites",
		component: memoizeRouteComponent(() => import('../build/favorites-DWlTU6jm.mjs'))
	},
	{
		name: "forgot-password",
		path: "/forgot-password",
		meta: {
			...__nuxt_page_meta$4 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/forgot-password-CwluY0pX.mjs'))
	},
	{
		name: "games",
		path: "/games",
		component: memoizeRouteComponent(() => import('../build/games-ehz_wUha.mjs'))
	},
	{
		name: "inventory",
		path: "/inventory",
		component: memoizeRouteComponent(() => import('../build/inventory-D985afLy.mjs'))
	},
	{
		name: "leaderboard",
		path: "/leaderboard",
		component: memoizeRouteComponent(() => import('../build/leaderboard-BLHj-XwV.mjs'))
	},
	{
		name: "login",
		path: "/login",
		meta: {
			...__nuxt_page_meta$3 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/login-sC4ziLlj.mjs'))
	},
	{
		name: "privacy-settings",
		path: "/privacy-settings",
		component: memoizeRouteComponent(() => import('../build/privacy-settings--yk_IVNQ.mjs'))
	},
	{
		name: "register",
		path: "/register",
		meta: {
			...__nuxt_page_meta$2 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/register-D68wBMnb.mjs'))
	},
	{
		name: "reset-password",
		path: "/reset-password",
		meta: {
			...__nuxt_page_meta$1 || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/reset-password-BNWDTtBf.mjs'))
	},
	{
		name: "shop",
		path: "/shop",
		component: memoizeRouteComponent(() => import('../build/shop-O8P9bXzV.mjs'))
	},
	{
		name: "tests",
		path: "/tests",
		component: memoizeRouteComponent(() => import('../build/tests-B4fNgWXt.mjs'))
	},
	{
		name: "verify-email",
		path: "/verify-email",
		meta: {
			...__nuxt_page_meta || {},
			"groups": ["auth"]
		},
		component: memoizeRouteComponent(() => import('../build/verify-email-CXPoDZVC.mjs'))
	},
	{
		name: "index",
		path: "/",
		component: memoizeRouteComponent(() => import('../build/pages-30FF6MjV.mjs'))
	},
	{
		name: void 0,
		path: "/index.html",
		component: component_stub_default
	}
];
// virtual:nuxt:%23build%2Fmiddleware.mjs
var globalMiddleware = [
	/* @__PURE__ */ defineNuxtRouteMiddleware(async (to) => {
		let __temp, __restore;
		if (!to.meta?.validate) return;
		const result = ([__temp, __restore] = executeAsync(() => Promise.resolve(to.meta.validate(to))), __temp = await __temp, __restore(), __temp);
		if (result === true) return;
		return createError({
			fatal: false,
			status: result && (result.status || result.statusCode) || 404,
			statusText: (result ? result.statusText ?? result.statusMessage : void 0) ?? `Page Not Found: ${to.fullPath}`,
			data: { path: to.fullPath }
		});
	}),
	/* @__PURE__ */ defineNuxtRouteMiddleware((to) => {
		const path = to.path.toLowerCase().replace(/\/+$/, "") || "/";
		if (to.path !== path && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path)) return navigateTo({
			path,
			query: to.query,
			hash: to.hash
		}, {
			redirectCode: 301,
			replace: true
		});
	}),
	/* @__PURE__ */ defineNuxtRouteMiddleware((to) => {
		if (!useNuxtApp().ssrContext?.islandContext) return;
		const rules = getRouteRules({ path: to.path });
		if (rules.redirect) {
			const path = rules.redirect.includes("#") ? rules.redirect : rules.redirect + to.hash;
			return navigateTo(path, { external: isAbsoluteHref(path) });
		}
	})
];
var namedMiddleware = { project: () => import('../build/project-bd5u_YvX.mjs') };
Object.assign(Object.create(null), {});
var pageIslandRoutes = Object.assign(Object.create(null), {});
// ../../node_modules/nuxt/dist/pages/runtime/plugins/router.js
var plugin$1 = /* @__PURE__ */ defineNuxtPlugin({
	name: "nuxt:router",
	enforce: "pre",
	async setup(nuxtApp) {
		let __temp, __restore;
		let routerBase = (/* @__PURE__ */ useRuntimeConfig()).app.baseURL;
		if (hashMode && !routerBase.includes("#")) routerBase += "#";
		const history = virtual_nuxt__23build_2Frouter_options_default.history?.(routerBase) ?? createMemoryHistory(routerBase);
		const routes = virtual_nuxt__23build_2Frouter_options_default.routes ? ([__temp, __restore] = executeAsync(() => virtual_nuxt__23build_2Frouter_options_default.routes(virtual_nuxt__23build_2Froutes_default)), __temp = await __temp, __restore(), __temp) ?? virtual_nuxt__23build_2Froutes_default : virtual_nuxt__23build_2Froutes_default;
		let startPosition;
		const router = createRouter({
			...virtual_nuxt__23build_2Frouter_options_default,
			scrollBehavior: (to, from, savedPosition) => {
				if (from === START_LOCATION) {
					startPosition = savedPosition;
					return;
				}
				if (virtual_nuxt__23build_2Frouter_options_default.scrollBehavior) {
					router.options.scrollBehavior = virtual_nuxt__23build_2Frouter_options_default.scrollBehavior;
					if ("scrollRestoration" in (void 0).history) {
						const unsub = router.beforeEach(() => {
							unsub();
							(void 0).history.scrollRestoration = "manual";
						});
					}
					return virtual_nuxt__23build_2Frouter_options_default.scrollBehavior(to, START_LOCATION, startPosition || savedPosition);
				}
			},
			history,
			routes,
			matcher: void 0
		});
		nuxtApp.vueApp.use(router);
		const previousRoute = shallowRef(router.currentRoute.value);
		router.afterEach((_to, from) => {
			previousRoute.value = from;
		});
		Object.defineProperty(nuxtApp.vueApp.config.globalProperties, "previousRoute", { get: () => previousRoute.value });
		const initialURL = nuxtApp.ssrContext.url;
		const _route = shallowRef(router.currentRoute.value);
		const syncCurrentRoute = () => {
			_route.value = router.currentRoute.value;
		};
		router.afterEach((to, from) => {
			const lastTo = to.matched.at(-1)?.components?.default;
			const lastFrom = from.matched.at(-1)?.components?.default;
			if (lastTo === lastFrom) {
				if (generateRouteKey({
					route: to,
					Component: { type: lastTo }
				}) === generateRouteKey({
					route: from,
					Component: { type: lastFrom }
				})) syncCurrentRoute();
				return;
			}
			if (to.matched.length < from.matched.length && to.matched.every((m, i) => m.components?.default === from.matched[i]?.components?.default)) syncCurrentRoute();
		});
		const route = { sync: syncCurrentRoute };
		for (const key in _route.value) Object.defineProperty(route, key, {
			get: () => _route.value[key],
			enumerable: true
		});
		nuxtApp._route = shallowReactive(route);
		nuxtApp._middleware ||= {
			global: [],
			named: Object.create(null)
		};
		const error = /* @__PURE__ */ useError();
		const isServerPage = nuxtApp.ssrContext?.islandContext?.name?.startsWith("page_");
		function endNavigation(to) {
			delete nuxtApp._processingMiddleware;
			delete nuxtApp._middlewareTo;
		}
		if (!nuxtApp.ssrContext?.islandContext || isServerPage) router.afterEach(async (to, _from, failure) => {
			endNavigation();
			if (failure) await nuxtApp.callHook("page:loading:end");
			if (failure?.type === 4) return;
			if (to.redirectedFrom && to.fullPath !== initialURL) await nuxtApp.runWithContext(() => navigateTo(to.fullPath || "/"));
		});
		router.onError(async (_error, to) => {
			endNavigation();
			await nuxtApp.callHook("page:loading:end");
		});
		try {
			[__temp, __restore] = executeAsync(() => router.push(initialURL)), __temp = await __temp, __restore();
			[__temp, __restore] = executeAsync(() => router.isReady()), await __temp, __restore();
		} catch (error) {
			[__temp, __restore] = executeAsync(() => _showErrorUnlessCrawler(nuxtApp, error)), await __temp, __restore();
		}
		const resolvedInitialRoute = router.currentRoute.value;
		syncCurrentRoute();
		if (nuxtApp.ssrContext?.islandContext && !isServerPage) return { provide: { router } };
		const initialLayout = nuxtApp.payload.state._layout;
		router.beforeEach(async (to, from) => {
			return runMiddleware(to, from);
		});
		async function runMiddleware(to, from) {
			await nuxtApp.callHook("page:loading:start");
			to.meta = reactive(to.meta);
			if (nuxtApp.isHydrating && initialLayout && !isReadonly(to.meta.layout)) to.meta.layout = initialLayout;
			nuxtApp._processingMiddleware = true;
			nuxtApp._middlewareTo = to;
			if (!nuxtApp.ssrContext?.islandContext || isServerPage) {
				const middlewareEntries = /* @__PURE__ */ new Set([...globalMiddleware, ...nuxtApp._middleware.global]);
				for (const component of to.matched) {
					const componentMiddleware = component.meta.middleware;
					if (!componentMiddleware) continue;
					for (const entry of toArray(componentMiddleware)) middlewareEntries.add(entry);
				}
				const routeRules = getRouteRules({ path: to.path });
				if (routeRules.appMiddleware) for (const key in routeRules.appMiddleware) if (routeRules.appMiddleware[key]) middlewareEntries.add(key);
				else middlewareEntries.delete(key);
				for (const entry of middlewareEntries) {
					const middleware = typeof entry === "string" ? nuxtApp._middleware.named[entry] || await namedMiddleware[entry]?.().then((r) => r.default || r) : entry;
					if (!middleware) throw navigationDiagnostics.NUXT_E2004({
						entry: String(entry),
						validMiddleware: void 0
					});
					try {
						const run = () => nuxtApp.runWithContext(() => middleware(to, from));
						const result = await run();
						if (result === false || result instanceof Error) {
							const error = result || createError({
								status: 404,
								statusText: `Page Not Found: ${initialURL}`
							});
							await nuxtApp.runWithContext(() => showError(error));
							return false;
						}
						if (result === true) continue;
						if (result === false) return result;
						if (result) {
							if (isNuxtError(result) && result.fatal) await nuxtApp.runWithContext(() => showError(result));
							return result;
						}
					} catch (err) {
						const error = createErrorFromThrown(err);
						if (error.fatal) await nuxtApp.runWithContext(() => showError(error));
						return error;
					}
				}
			}
		}
		if (isServerPage) router.beforeResolve((to) => {
			const expected = pageIslandRoutes[nuxtApp.ssrContext.islandContext.name];
			const actual = to.matched.find((m) => (m.components?.default)?.__nuxt_island)?.components?.default;
			if (!expected || expected !== actual?.__nuxt_island) {
				nuxtApp.ssrContext["~renderResponse"] = {
					statusCode: 400,
					statusMessage: "Invalid island request path"
				};
				return false;
			}
		});
		router.afterEach((to, _from, failure) => {
			if (to.matched.length === 0 && !error.value && !isNavigationFailure(failure, NavigationFailureType.aborted | NavigationFailureType.cancelled)) return nuxtApp.runWithContext(() => showError(createError({
				status: 404,
				fatal: false,
				statusText: `Page not found: ${to.fullPath}`,
				data: { path: to.fullPath }
			})));
		});
		nuxtApp.hooks.hookOnce("app:created", async () => {
			try {
				if ("name" in resolvedInitialRoute) resolvedInitialRoute.name = void 0;
				await router.replace({
					...resolvedInitialRoute,
					force: true
				});
				router.options.scrollBehavior = virtual_nuxt__23build_2Frouter_options_default.scrollBehavior;
			} catch (error) {
				await _showErrorUnlessCrawler(nuxtApp, error);
			}
		});
		return { provide: { router } };
	}
});
// @__NO_SIDE_EFFECTS__
function injectHead$1() {
	const instance = hasInjectionContext() && inject("usehead");
	if (instance) return instance;
	throw new Error("useHead() was called without provide context, ensure you call it through the setup() function.");
}
// ../../node_modules/@unhead/vue/dist/shared/vue.CRUyf2JW.mjs
var resolveRefs = (_, value) => unref(value);
function useHead$1(input, options = {}) {
	const head = options.head || /* @__PURE__ */ injectHead$1();
	if (head.ssr) return head.push(input || {}, options);
	const scope = getCurrentScope();
	if (scope && !scope.active) return {
		patch() {},
		dispose() {},
		_i: -1
	};
	const deactivated = ref(false);
	if (options.onRendered && scope) {
		const _onRendered = options.onRendered;
		options = {
			...options,
			onRendered: (ctx) => scope.run(() => _onRendered(ctx))
		};
	}
	let entry;
	watchEffect(() => {
		const i = deactivated.value ? {} : walkResolver(input, resolveRefs);
		if (entry) entry.patch(i);
		else entry = head.push(i, options);
	});
	if (getCurrentInstance()) ; else if (scope) onScopeDispose(() => entry.dispose());
	return entry;
}
function normalizeSeoMetaInput(input) {
	if (input._flatMeta) return input;
	const meta = {};
	for (const key in input) {
		if (!hasOwn(input, key) || key === "title" || key === "titleTemplate") continue;
		meta[key] = input[key];
	}
	return {
		title: input.title,
		titleTemplate: input.titleTemplate,
		_flatMeta: meta
	};
}
function useSeoMeta$1(input = {}, options = {}) {
	(options.head || /* @__PURE__ */ injectHead$1()).use(FlatMetaPlugin);
	const entry = useHead$1(normalizeSeoMetaInput(input), options);
	const corePatch = entry.patch;
	if (!entry.__patched) {
		entry.patch = (input2) => corePatch(normalizeSeoMetaInput(input2));
		entry.__patched = true;
	}
	return entry;
}
// ../../node_modules/nuxt/dist/app/diagnostics/state.js
/**
* E7xxx
* Payload / state / cookie runtime diagnostics.
*/
var stateDiagnostics = /* #__PURE__ */ defineProdDiagnostics({
	docsBase,
	reporters: prodReporters
});
// ../../node_modules/nuxt/dist/app/composables/payload.js
/**
* This is an experimental function for configuring passing rich data from server -> client.
* @since 3.4.0
*/
function definePayloadReducer(name, reduce) {
	useNuxtApp().ssrContext["~payloadReducers"][name] = reduce;
}
// ../../node_modules/nuxt/dist/app/plugins/revive-payload.server.js
var isObject = (data) => typeof data === "object" && data !== null;
var reducers = [
	["NuxtError", (data) => isNuxtError(data) && data.toJSON()],
	["EmptyShallowRef", (data) => isObject(data) && isRef(data) && isShallow(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
	["EmptyRef", (data) => isObject(data) && isRef(data) && !data.value && (typeof data.value === "bigint" ? "0n" : JSON.stringify(data.value) || "_")],
	["ShallowRef", (data) => isObject(data) && isRef(data) && isShallow(data) && data.value],
	["ShallowReactive", (data) => isObject(data) && isReactive(data) && isShallow(data) && toRaw(data)],
	["Ref", (data) => isObject(data) && isRef(data) && data.value],
	["Reactive", (data) => isObject(data) && isReactive(data) && toRaw(data)]
];
var plugin = /* @__PURE__ */ defineNuxtPlugin({
	name: "nuxt:revive-payload:server",
	setup() {
		for (const [reducer, fn] of reducers) definePayloadReducer(reducer, fn);
	}
});
// virtual:nuxt:%23build%2Fcomponents.plugin.mjs
var virtual_nuxt__23build_2Fcomponents_plugin_default = /* @__PURE__ */ defineNuxtPlugin({ name: "nuxt:global-components" });
// ../../packages/web/client.ts
var ApiError = class extends Error {
	status;
	code;
	retryAfterSeconds;
	constructor(status, code, retryAfterSeconds) {
		super(code);
		this.status = status;
		this.code = code;
		this.retryAfterSeconds = retryAfterSeconds;
	}
};
function errorText(e) {
	if (!(e instanceof ApiError)) return "Не удалось связаться с сервером. Проверь соединение и попробуй ещё раз.";
	if (e.status === 429) return "Слишком много попыток. Попробуй через минуту.";
	if (e.status >= 500) return "Сервер временно недоступен. Попробуй ещё раз чуть позже.";
	switch (e.code) {
		case "TERMS_REQUIRED": return "Для продолжения прими соглашение в разделе «Приватность и данные».";
		case "LEGAL_UPDATED": return "Версия изменилась. Обнови страницу и проверь условия ещё раз.";
		case "DOCUMENT_SIZE": return "Проверь объём документа. Нужно от 60 символов до 11 000 байт.";
		case "SIGNATURE_REQUIRED": return "Укажи фамилию, имя и отчество при наличии. Подтверди выбранные условия.";
		case "INVALID_PASSWORD": return "Проверь текущий пароль.";
		case "LAST_ADMIN": return "Сначала назначь другого администратора с постоянным паролем.";
		case "NICKNAME_COOLDOWN": return "Менять никнейм можно раз в месяц.";
		case "NICKNAME_TAKEN": return "Этот никнейм уже занят. Выбери другой.";
		case "INVALID_NICKNAME": return "Проверь длину никнейма и допустимые символы.";
		case "INVALID_PAIR": return "Введи два разных варианта ответа.";
		case "DUPLICATE_PAIR": return "Такая пара уже есть. Измени хотя бы один вариант.";
		case "QUESTION_CHANGED": return "Вопрос уже изменён. Обнови список и попробуй снова.";
		case "INVALID_CREDENTIALS": return "Неверная почта или пароль.";
		case "ACCOUNT_BLOCKED": return "Доступ к аккаунту заблокирован.";
		case "PASSWORD_REQUIREMENTS": return "Проверь длину пароля, регистр букв, цифры и спецсимволы.";
		case "PASSWORD_UNCHANGED": return "Новый пароль должен отличаться от текущего.";
		case "INVALID_OR_EXPIRED_LINK": return "Ссылка устарела или уже использована. Запроси новую.";
		case "PASSWORD_CHANGE_REQUIRED": return "Для продолжения смени временный пароль.";
		case "UNVERIFIED_USER": return "Сначала пользователь должен подтвердить почту.";
		case "CANNOT_CHANGE_SELF": return "Нельзя изменить доступ к своему аккаунту.";
	}
	if (e.status === 403) return "У тебя нет прав для этого действия.";
	if (e.status === 401) return "Войди в аккаунт заново.";
	if (e.status === 400) return "Проверь правильность введённых данных.";
	return "Не удалось выполнить запрос. Попробуй снова.";
}
function createApi(base, onExpired) {
	return async function request(path, data, method = data ? "POST" : "GET", signal) {
		const response = await fetch(base + path, {
			method,
			credentials: "include",
			cache: "no-store",
			redirect: "error",
			headers: {
				"X-Gora-Client": "web",
				...data ? { "Content-Type": "application/json" } : {}
			},
			body: data ? JSON.stringify(data) : void 0,
			signal: signal ?? AbortSignal.timeout(15e3)
		});
		const result = await response.json().catch(() => null);
		if (!response.ok || !result) {
			const code = typeof result?.message === "string" ? result.message : "";
			if (response.status === 401 && code !== "INVALID_CREDENTIALS") onExpired();
			const delay = response.status === 429 ? Number(response.headers.get("Retry-After")) : 0;
			throw new ApiError(response.status, code, Number.isSafeInteger(delay) && delay > 0 ? delay : void 0);
		}
		return result;
	};
}
// ../../packages/web/notificationStream.ts
function openNotificationStream(base, refresh, restore, dashboard) {
	const url = new URL("/progress/notifications/ws", base);
	url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
	let socket;
	let retry;
	let failures = 0;
	let stopped = false;
	function disconnect() {
		(void 0).clearTimeout(retry);
		const previous = socket;
		socket = void 0;
		previous?.close();
	}
	function reconnect() {
		if (stopped || !(void 0).onLine) return;
		(void 0).clearTimeout(retry);
		retry = (void 0).setTimeout(connect, Math.min(2e4, 500 * 2 ** failures++) + Math.random() * 300);
	}
	function connect() {
		if (stopped || socket || !(void 0).onLine) return;
		let ws;
		try {
			ws = socket = dashboard ? new WebSocket(url, "gora-analytics") : new WebSocket(url);
		} catch {
			reconnect();
			return;
		}
		ws.onmessage = ({ data }) => {
			if (socket !== ws) return;
			if (data === "ready") failures = 0;
			if (data === "ready" || data === "changed") refresh();
		};
		ws.onclose = async ({ code }) => {
			if (socket !== ws) return;
			socket = void 0;
			if (code === 4001 || failures === 1) await restore();
			reconnect();
		};
	}
	(void 0).addEventListener("offline", disconnect);
	(void 0).addEventListener("online", connect);
	(void 0).addEventListener("pagehide", disconnect);
	(void 0).addEventListener("pageshow", connect);
	connect();
	return () => {
		stopped = true;
		(void 0).removeEventListener("offline", disconnect);
		(void 0).removeEventListener("online", connect);
		(void 0).removeEventListener("pagehide", disconnect);
		(void 0).removeEventListener("pageshow", connect);
		disconnect();
	};
}
// app/achievementIcons.ts
var icons = {
	privacy: ShieldCheck,
	collector: ShoppingBag,
	stylist: Backpack,
	first: Footprints,
	choice: MessagesSquare,
	decisive: Flag,
	author: PenLine,
	cinema: Clapperboard,
	raid: Swords,
	tests: GraduationCap,
	heroes: Palette,
	portrait: ScanEye,
	color: Target,
	mix: FlaskConical,
	reaction: Zap,
	racer: Gauge,
	memory: Layers,
	sharp: Sparkles,
	explorer: Gamepad2,
	duel: Popcorn,
	festival: Tickets,
	marathon: Film,
	miner: Pickaxe
};
var achievementIcon = (id) => icons[id] ?? Trophy;
// app/notifications.ts
function describeNotice(item, badges, admin) {
	const { id, read, createdAt } = item;
	const base = {
		id,
		read,
		createdAt
	};
	if (!item.kind) {
		const badge = badges.get(id);
		if (!badge?.unlocked) return;
		return {
			...base,
			tone: "award",
			icon: achievementIcon(id),
			label: read ? "Достижение" : "Новое достижение",
			title: badge.title,
			bonus: badge.bonus,
			target: {
				path: "/account",
				query: { achievement: id }
			}
		};
	}
	if (item.kind === "level") return {
		...base,
		tone: "level",
		icon: ChevronsUp,
		label: read ? "Повышение уровня" : "Новый уровень",
		title: "Уровень " + item.level,
		target: {
			path: "/account",
			query: { level: String(item.level) }
		}
	};
	const title = item.left + " или " + item.right;
	if (item.kind === "suggested") {
		if (!admin) return;
		const pending = item.status === "pending";
		const outcome = item.status === "rejected" ? "отклонён" : "одобрен";
		const author = item.nickname ? " · " + item.nickname : "";
		return {
			...base,
			tone: "suggested",
			icon: MessageSquarePlus,
			title,
			label: (pending ? "Новый вопрос на проверку" : "Вопрос уже " + outcome) + author,
			target: pending ? {
				path: "/admin/choices",
				query: { review: item.questionId }
			} : void 0
		};
	}
	const approved = item.kind === "approved";
	return {
		...base,
		tone: item.kind,
		icon: approved ? CircleCheck : CircleX,
		title,
		label: approved ? "Твой вопрос одобрен" : "Твой вопрос отклонён",
		target: {
			path: "/games/choices",
			query: {
				suggest: "1",
				question: item.questionId
			}
		}
	};
}
// app/progress.ts
function createProgress(account, api) {
	const progress = shallowRef();
	const inbox = computed(() => {
		const snapshot = progress.value;
		if (!snapshot) return [];
		const badges = new Map(snapshot.achievements.map((badge) => [badge.id, badge]));
		const admin = account.value?.role === "admin";
		return snapshot.notifications.map((item) => describeNotice(item, badges, admin)).filter((item) => !!item);
	});
	const notificationsOpen = ref(false);
	const toastHost = shallowRef();
	const questionHost = shallowRef();
	const progressFailed = ref(false);
	let queue = Promise.resolve();
	let generation = 0;
	let refreshTimer;
	function scheduleProgressRefresh() {
		if (refreshTimer !== void 0 || !account.value) return;
		refreshTimer = (void 0).setTimeout(() => {
			refreshTimer = void 0;
			syncProgress();
		}, 120);
	}
	function syncProgress(input) {
		const current = generation;
		const task = queue.then(async () => {
			if (current !== generation || !account.value) return;
			const before = progress.value;
			const { type, ...data } = input ?? { type: "" };
			try {
				const after = await api(type ? "/progress/" + type : "/progress", type ? data : void 0);
				if (current !== generation) return;
				const read = new Set(progress.value?.notifications.filter((n) => n.read).map((n) => n.id));
				after.notifications = (after.notifications ?? []).map((n) => read.has(n.id) ? {
					...n,
					read: true
				} : n);
				progress.value = after;
				progressFailed.value = false;
				const collected = new Set(before?.achievements.filter((a) => a.unlocked).map((a) => a.id));
				return {
					state: "saved",
					crystals: before?.wallet && after.wallet ? after.wallet.earned - before.wallet.earned : void 0,
					xp: before ? after.xp - before.xp : void 0,
					level: before && after.level > before.level ? after.level : void 0,
					badges: before ? after.achievements.filter((a) => a.unlocked && !collected.has(a.id)).map((a) => a.title) : [],
					daily: type === "hero" || type === "color" || type === "quiz"
				};
			} catch (error) {
				if (input?.type === "avatar/regenerate") throw error;
				if (current === generation) progressFailed.value = true;
			}
		});
		queue = task.then(() => {}, () => {});
		return task;
	}
	async function markRead(ids) {
		if (!account.value || !ids.length) return;
		const current = generation;
		for (let i = 0; i < ids.length; i += 100) {
			if (current !== generation) return;
			await api("/progress/notifications/read", { ids: ids.slice(i, i + 100) });
		}
		if (current !== generation || !progress.value) return;
		const selected = new Set(ids);
		progress.value = {
			...progress.value,
			notifications: progress.value.notifications.map((n) => selected.has(n.id) ? {
				...n,
				read: true
			} : n)
		};
	}
	watch(account, (user, previous) => {
		if (user?.id !== previous?.id) {
			generation++;
			if (refreshTimer !== void 0) (void 0).clearTimeout(refreshTimer);
			refreshTimer = void 0;
			queue = Promise.resolve();
			notificationsOpen.value = false;
			progress.value = void 0;
			progressFailed.value = false;
		}
		if (user) syncProgress();
	}, { flush: "sync" });
	return {
		progress,
		progressFailed,
		syncProgress,
		scheduleProgressRefresh,
		inbox,
		markRead,
		toastHost,
		questionHost,
		notificationsOpen
	};
}
// app/account.ts
function createSession(base) {
	const linkToken = ref("");
	const ready = ref(false);
	const account = ref(null);
	const unavailable = ref(false);
	const emailHint = ref("");
	const notice = ref("");
	let epoch = 0;
	const scoreRequests = /* @__PURE__ */ new Set();
	function api(path, data, method, signal) {
		const task = request(path, data, method, signal);
		if (path !== "/reaction/finish" && path !== "/memory/reveal" && path !== "/choices/vote") return task;
		scoreRequests.add(task);
		return task.finally(() => scoreRequests.delete(task));
	}
	const request = createApi(base, () => {
		if (account.value) {
			notice.value = "Сеанс завершён. Войди снова.";
			setAccount(null);
		}
	});
	function setAccount(value) {
		epoch++;
		account.value = value;
		unavailable.value = false;
	}
	async function restore() {
		const id = ++epoch;
		try {
			const result = await api("/auth/session");
			if (epoch === id) {
				account.value = result.user;
				unavailable.value = false;
			}
		} catch {
			if (epoch === id) unavailable.value = true;
		}
	}
	const progress = createProgress(account, api);
	async function init() {
		watch(() => account.value?.mustChangePassword ? void 0 : account.value?.id, (id, _, cleanup) => {
			if (!id) return;
			let active = true;
			function refresh() {
				Promise.allSettled(scoreRequests).then(() => {
					if (active) progress.scheduleProgressRefresh();
				});
			}
			const close = openNotificationStream(base, refresh, restore);
			cleanup(() => {
				active = false;
				close();
			});
		}, { flush: "sync" });
		(void 0).addEventListener("pageshow", (e) => {
			if (e.persisted) restore();
		});
		(void 0).addEventListener("visibilitychange", () => {
			if (!(void 0).hidden && account.value) restore();
		});
		await restore();
		ready.value = true;
	}
	return {
		account,
		linkToken,
		ready,
		unavailable,
		notice,
		emailHint,
		api,
		setAccount,
		restore,
		init,
		...progress
	};
}
function useSession() {
	return useNuxtApp().$session;
}
// virtual:nuxt:%23build%2Fplugins.server.mjs
var virtual_nuxt__23build_2Fplugins_server_default = [
	plugin$2,
	plugin$1,
	plugin,
	virtual_nuxt__23build_2Fcomponents_plugin_default,
	/* @__PURE__ */ defineNuxtPlugin((nuxt) => {
		const { apiOrigin, adminOrigin } = (/* @__PURE__ */ useRuntimeConfig()).public;
		const session = createSession(apiOrigin);
		useRouter();
		const { account, linkToken, ready } = session;
		return { provide: { session } };
	})
];
// ../../node_modules/nuxt/dist/app/diagnostics/head.js
/**
* E6xxx
* Head / unhead runtime diagnostics.
*/
var unheadDiagnostics = /* #__PURE__ */ defineProdDiagnostics({
	docsBase,
	reporters: prodReporters
});
// ../../node_modules/nuxt/dist/head/runtime/composables.js
/**
* Injects the head client from the Nuxt context or Vue inject.
*/
function injectHead(nuxtApp) {
	const nuxt = nuxtApp || useNuxtApp();
	return nuxt.ssrContext?.head || nuxt.runWithContext(() => {
		if (hasInjectionContext()) {
			const head = inject("usehead");
			if (!head) throw unheadDiagnostics.NUXT_E6001();
			return head;
		}
	});
}
function useHead(input, options = {}) {
	return useHead$1(input, {
		head: options.head || injectHead(options.nuxt),
		...options
	});
}
function useSeoMeta(input, options = {}) {
	return useSeoMeta$1(input, {
		head: options.head || injectHead(options.nuxt),
		...options
	});
}
// app/composables/useSiteSeo.ts
function useSiteSeo() {
	const route = useRoute();
	const page = computed(() => metadata(route.path));
	useSeoMeta({
		title: () => page.value?.title,
		description: () => page.value?.description,
		robots: () => page.value?.indexable ? "index, follow, max-image-preview:large" : "noindex, nofollow",
		ogTitle: () => page.value?.title,
		ogDescription: () => page.value?.description,
		ogType: "website",
		ogSiteName: "GORA Labs",
		ogLocale: "ru_RU",
		ogUrl: () => page.value?.url,
		ogImage: () => page.value?.image,
		ogImageType: "image/webp",
		ogImageAlt: () => page.value?.title,
		twitterCard: "summary_large_image",
		twitterTitle: () => page.value?.title,
		twitterDescription: () => page.value?.description,
		twitterImage: () => page.value?.image,
		twitterImageAlt: () => page.value?.title
	});
	useHead(() => ({
		link: [...page.value ? [{
			rel: "canonical",
			href: page.value.url
		}] : [], ...route.path === "/" ? [{
			rel: "preload",
			as: "image",
			href: "/art/mountain.webp"
		}] : []],
		script: page.value?.indexable ? [{
			type: "application/ld+json",
			textContent: JSON.stringify(page.value.schema)
		}] : []
	}));
}
// ../../node_modules/nuxt/dist/app/composables/state.js
var useStateKeyPrefix = "$s";
function useState(...args) {
	const autoKey = typeof args[args.length - 1] === "string" ? args.pop() : void 0;
	if (typeof args[0] !== "string") args.unshift(autoKey);
	const [_key, init] = args;
	if (!_key || typeof _key !== "string") throw stateDiagnostics.NUXT_E7009({ key: _key });
	if (init !== void 0 && typeof init !== "function") throw stateDiagnostics.NUXT_E7007({ type: typeof init });
	const key = useStateKeyPrefix + _key;
	const nuxtApp = useNuxtApp();
	const state = toRef(nuxtApp.payload.state, key);
	if (init) {
		const inits = nuxtApp._state[key] ||= /* @__PURE__ */ new Map();
		const scope = getCurrentScope();
		if (!inits.has(scope)) {
			inits.set(scope, init);
			if (scope) onScopeDispose(() => {
				inits.delete(scope);
				if (!inits.size && nuxtApp._state[key] === inits) delete nuxtApp._state[key];
			});
		}
	}
	if (state.value === void 0 && init) {
		const initialValue = init();
		if (isRef(initialValue)) {
			nuxtApp.payload.state[key] = initialValue;
			return state;
		}
		state.value = initialValue;
	}
	return state;
}
// app/composables/useLegal.ts
var signalKey = "gora.privacy.changed";
function useLegal() {
	const { api, account } = useSession();
	const state = useState("privacy", () => null);
	const error = useState("privacyError", () => "");
	const sequence = useState("privacyRequest", () => 0);
	async function refresh() {
		const current = ++sequence.value;
		const user = account.value?.id;
		try {
			const result = await api("/legal/state");
			if (sequence.value !== current || user !== account.value?.id) return;
			state.value = result.configured ? result : null;
			error.value = result.configured ? "" : "Документы готовятся к публикации.";
		} catch (e) {
			if (sequence.value !== current) return;
			state.value = null;
			error.value = errorText(e);
		}
	}
	async function save(path, body) {
		await api("/legal/" + path, body);
		try {
			localStorage.setItem(signalKey, String(Date.now()));
		} catch {}
		await refresh();
	}
	return {
		state,
		error,
		customize: useState("customCookies", () => false),
		refresh,
		save
	};
}
function useLegalSync() {
	useLegal();
	const { account, ready } = useSession();
}
// app/gameBrowser.ts
var browserKey = "gora.choices.browser.v1";
var fallbackId;
function getBrowserId() {
	const readOrCreate = () => {
		try {
			const id = localStorage.getItem(browserKey);
			if (id && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return id;
			fallbackId ??= crypto.randomUUID();
			localStorage.setItem(browserKey, fallbackId);
		} catch {}
		return fallbackId ??= crypto.randomUUID();
	};
	return (void 0).locks ? (void 0).locks.request(browserKey, readOrCreate) : readOrCreate();
}
// app/composables/useAnalytics.ts
function useEventSender() {
	const { api } = useSession();
	const { state, refresh } = useLegal();
	const { account } = useSession();
	const enabled = () => state.value?.analytics === true && (!account.value || state.value.terms);
	return async (project) => {
		if (!enabled()) return;
		try {
			const body = { browserId: await getBrowserId() };
			if (project) body.launch = {
				id: crypto.randomUUID(),
				project
			};
			const send = () => enabled() && api("/analytics/events", body, "POST", AbortSignal.timeout(6e3));
			try {
				await send();
			} catch (error) {
				if (project && (void 0).onLine && (error instanceof TypeError || error instanceof DOMException)) await send();
			}
		} catch (e) {
			if (e instanceof ApiError && e.status === 403) await refresh();
		}
	};
}
function useSitePresence() {
	useEventSender();
	const { ready, account } = useSession();
	useLegal();
}
// ../../node_modules/nuxt/dist/app/composables/layout.js
function resolveLayoutName(route, name) {
	return unref(name) ?? route?.meta.layout ?? getRouteRules({ path: route?.path ?? "/" }).appLayout ?? "default";
}
// virtual:nuxt:%23build%2Flayouts.mjs
var virtual_nuxt__23build_2Flayouts_default = {
	auth: defineAsyncComponent(() => import('../build/auth-BU9bYfMM.mjs').then((m) => m.default || m)),
	default: defineAsyncComponent(() => import('../build/default-Dfpk_OFC.mjs').then((m) => m.default || m))
};
// ../../node_modules/nuxt/dist/app/components/nuxt-layout.js
var LayoutLoader = defineComponent({
	name: "LayoutLoader",
	inheritAttrs: false,
	props: {
		name: String,
		layoutProps: Object
	},
	setup(props, context) {
		return () => h(virtual_nuxt__23build_2Flayouts_default[props.name], props.layoutProps, context.slots);
	}
});
var nuxt_layout_default = defineComponent({
	name: "NuxtLayout",
	inheritAttrs: false,
	props: {
		name: {
			type: [
				String,
				Boolean,
				Object
			],
			default: null
		},
		fallback: {
			type: [String, Object],
			default: null
		}
	},
	setup(props, context) {
		const nuxtApp = useNuxtApp();
		const injectedRoute = inject(PageRouteSymbol);
		const route = !injectedRoute || injectedRoute === useRoute() ? useRoute$1() : injectedRoute;
		const layout = computed(() => {
			let layout = resolveLayoutName(route, props.name);
			if (layout && !(layout in virtual_nuxt__23build_2Flayouts_default)) {
				if (props.fallback) layout = unref(props.fallback);
			}
			return layout;
		});
		provide(LayoutSymbol, layout);
		const resolveRouteLayout = (routeToCheck) => resolveLayoutName(routeToCheck, props.name);
		const layoutRef = shallowRef();
		context.expose({ layoutRef });
		const done = nuxtApp.deferHydration();
		let lastLayout;
		return () => {
			const hasTransition = !!layout.value && layout.value in virtual_nuxt__23build_2Flayouts_default && !!(route?.meta.layoutTransition ?? false);
			const transitionProps = hasTransition && _mergeTransitionProps([
				route?.meta.layoutTransition,
				false,
				{
					onBeforeLeave() {
						_startTransition(nuxtApp);
					},
					onAfterLeave() {
						_finishTransition(nuxtApp);
					}
				}
			]);
			const previouslyRenderedLayout = lastLayout;
			lastLayout = layout.value;
			return _wrapInTransition(transitionProps, { default: () => h(Suspense, {
				suspensible: true,
				onResolve: async () => {
					await nextTick(done);
				}
			}, { default: () => h(LayoutProvider, {
				layoutProps: mergeProps(context.attrs, route.meta.layoutProps ?? {}, { ref: layoutRef }),
				key: layout.value || void 0,
				name: layout.value,
				shouldProvide: !props.name,
				resolveRouteLayout,
				isRenderingNewLayout: (name) => {
					return name !== previouslyRenderedLayout && name === layout.value;
				},
				hasTransition
			}, context.slots) }) }).default();
		};
	}
});
var LayoutProvider = defineComponent({
	name: "NuxtLayoutProvider",
	inheritAttrs: false,
	props: {
		name: { type: [String, Boolean] },
		layoutProps: { type: Object },
		hasTransition: { type: Boolean },
		shouldProvide: { type: Boolean },
		isRenderingNewLayout: {
			type: Function,
			required: true
		},
		resolveRouteLayout: {
			type: Function,
			required: true
		}
	},
	setup(props, context) {
		const name = props.name;
		if (props.shouldProvide) provide(LayoutMetaSymbol, { isCurrent: (route) => name === false || name === props.resolveRouteLayout(route) });
		const injectedRoute = inject(PageRouteSymbol);
		const isNotWithinNuxtPage = injectedRoute && injectedRoute === useRoute();
		const enclosingLayout = inject(LayoutMetaSymbol, null);
		if (isNotWithinNuxtPage) {
			const vueRouterRoute = useRoute$1();
			const reactiveChildRoute = {};
			for (const _key in vueRouterRoute) {
				const key = _key;
				Object.defineProperty(reactiveChildRoute, key, {
					enumerable: true,
					get: () => {
						return props.isRenderingNewLayout(props.name) && (!enclosingLayout || enclosingLayout.isCurrent(vueRouterRoute)) ? vueRouterRoute[key] : injectedRoute[key];
					}
				});
			}
			provide(PageRouteSymbol, shallowReactive(reactiveChildRoute));
		}
		return () => {
			if (!name || typeof name === "string" && !(name in virtual_nuxt__23build_2Flayouts_default)) return context.slots.default?.();
			return h(LayoutLoader, {
				key: name,
				layoutProps: props.layoutProps,
				name
			}, context.slots);
		};
	}
});
// ../../node_modules/nuxt/dist/app/components/route-provider.js
var defineRouteProvider = (name = "RouteProvider") => defineComponent({
	name,
	props: {
		route: {
			type: Object,
			required: true
		},
		vnode: Object,
		vnodeRef: Object,
		renderKey: String,
		trackRootNodes: Boolean,
		routeRecord: Object
	},
	setup(props) {
		props.renderKey;
		const previousRoute = props.route;
		const route = {};
		for (const key in props.route) route[key] = previousRoute[key];
		provide(PageRouteSymbol, shallowReactive(route));
		return () => {
			if (!props.vnode) return props.vnode;
			return h(props.vnode, { ref: props.vnodeRef });
		};
	}
});
var RouteProvider = defineRouteProvider();
// ../../node_modules/nuxt/dist/pages/runtime/page.js
var page_default = defineComponent({
	name: "NuxtPage",
	inheritAttrs: false,
	props: {
		name: { type: String },
		transition: {
			type: [Boolean, Object],
			default: void 0
		},
		keepalive: {
			type: [Boolean, Object],
			default: void 0
		},
		route: { type: Object },
		pageKey: {
			type: [Function, String],
			default: null
		}
	},
	setup(props, { attrs, slots, expose }) {
		const nuxtApp = useNuxtApp();
		const pageRef = ref();
		inject(PageRouteSymbol, null);
		expose({ pageRef });
		inject(LayoutMetaSymbol, null);
		nuxtApp.deferHydration();
		return () => {
			return h(RouterView, {
				name: props.name,
				route: props.route,
				...attrs
			}, { default: markStableSlot((routeProps) => {
				return h(Suspense, { suspensible: true }, { default() {
					return h(RouteProvider, {
						vnode: slots.default ? normalizeSlot(slots.default, routeProps) : routeProps.Component,
						route: routeProps.route,
						vnodeRef: pageRef
					});
				} });
			}) });
		};
	}
});
function markStableSlot(fn) {
	const wrapped = ((routeProps) => {
		const result = fn(routeProps);
		if (Array.isArray(result)) return result;
		if (result == null || !isVNode(result)) return [createCommentVNode()];
		return [result];
	});
	wrapped._n = true;
	return wrapped;
}
function normalizeSlot(slot, data) {
	const slotContent = slot(data);
	return slotContent.length === 1 ? h(slotContent[0]) : h(Fragment, void 0, slotContent);
}
// ../../node_modules/nuxt/dist/app/components/client-only.js
var clientOnlySymbol = Symbol.for("nuxt:client-only");
var SlotRenderer = (props) => props.slot({});
SlotRenderer.props = ["slot"];
var ClientOnly = defineComponent({
	name: "ClientOnly",
	inheritAttrs: false,
	props: [
		"fallback",
		"placeholder",
		"placeholderTag",
		"fallbackTag"
	],
	setup(props, { slots, attrs }) {
		const mounted = shallowRef(false);
		const vm = getCurrentInstance();
		if (vm) vm._nuxtClientOnly = true;
		provide(clientOnlySymbol, true);
		return () => {
			if (mounted.value) {
				const vnodes = slots.default?.();
				if (vnodes && vnodes.length === 1 && true) return [cloneVNode(vnodes[0], attrs)];
				return vnodes;
			}
			const slot = slots.fallback || slots.placeholder;
			if (slot) return h(SlotRenderer, { slot });
			const fallbackStr = props.fallback || props.placeholder || "";
			const fallbackTag = sanitizeTag(props.fallbackTag || props.placeholderTag, "span");
			return createElementBlock(fallbackTag, attrs, fallbackStr);
		};
	}
});
// app/favorites.ts
function loadFavorites() {
	try {
		const saved = JSON.parse(localStorage.getItem("gora-favorites") ?? "[]");
		if (Array.isArray(saved)) return projects.filter((p) => saved.includes(p.id)).map((p) => p.id);
	} catch {}
	return [];
}
function useFavorites() {
	const favorites = useState("favorites", () => []);
	function toggleFavorite(id) {
		favorites.value = favorites.value.includes(id) ? favorites.value.filter((item) => item !== id) : [...favorites.value, id];
		try {
			localStorage.setItem("gora-favorites", JSON.stringify(favorites.value));
		} catch {}
	}
	return {
		favorites,
		toggleFavorite,
		restoreFavorites: () => {
			favorites.value = loadFavorites();
		}
	};
}
// app/app.vue?vue&type=script&setup=true&lang.ts
var app_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "app",
	__ssrInlineRender: true,
	setup(__props) {
		useFavorites();
		useSiteSeo();
		useLegalSync();
		useSitePresence();
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(nuxt_layout_default, null, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(ssrRenderComponent(page_default, { "page-key": (route) => route.path }, null, _parent, _scopeId));
					else return [createVNode(page_default, { "page-key": (route) => route.path }, null, 8, ["page-key"])];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(ClientOnly, null, null, _parent));
			_push(`<!--]-->`);
		};
	}
});
// app/app.vue
var _sfc_setup$2 = app_vue_vue_type_script_setup_true_lang_default.setup;
app_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("app.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var app_default = app_vue_vue_type_script_setup_true_lang_default;
// app/error.vue?vue&type=script&setup=true&lang.ts
var error_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "error",
	__ssrInlineRender: true,
	props: { error: {} },
	setup(__props) {
		const title = __props.error.statusCode === 404 ? "Страница не найдена" : "Страница временно недоступна";
		useSeoMeta({
			title: title + " — GORA Labs",
			description: "Вернись на главную страницу GORA Labs и выбери игру или тест.",
			robots: "noindex"
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<main${ssrRenderAttrs(mergeProps({ class: "shell flex min-h-screen flex-col items-start justify-center gap-6" }, _attrs))}><p class="font-mono text-accent">${ssrInterpolate(__props.error.statusCode)}</p><h1 class="page-title">${ssrInterpolate(unref(title))}</h1><a class="btn primary" href="/">На главную</a></main>`);
		};
	}
});
// app/error.vue
var _sfc_setup$1 = error_vue_vue_type_script_setup_true_lang_default.setup;
error_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("error.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var error_default = error_vue_vue_type_script_setup_true_lang_default;
// virtual:nuxt:%23build%2Fisland-renderer.mjs
var IslandRenderer = () => null;
// ../../node_modules/nuxt/dist/app/components/nuxt-root.vue
var _sfc_main = {
	__name: "nuxt-root",
	__ssrInlineRender: true,
	setup(__props) {
		const nuxtApp = useNuxtApp();
		nuxtApp.deferHydration();
		nuxtApp.ssrContext.url;
		const SingleRenderer = false;
		provide(PageRouteSymbol, useRoute());
		nuxtApp.hooks.callHookWith((hooks) => hooks.map((hook) => hook()), "vue:setup", []);
		const error = /* @__PURE__ */ useError();
		const abortRender = error.value && !nuxtApp.ssrContext.error;
		onErrorCaptured((err, target, info) => {
			nuxtApp.hooks.callHook("vue:error", err, target, info)?.catch((hookError) => console.error("[nuxt] Error in `vue:error` hook", hookError));
			{
				const p = nuxtApp.runWithContext(() => showError(createErrorFromThrown(err, {
					route: nuxtApp._route
				})));
				onServerPrefetch(() => p);
				_invokeAppErrorHandler(nuxtApp, err, target, info);
				return false;
			}
		});
		const islandContext = nuxtApp.ssrContext.islandContext;
		return (_ctx, _push, _parent, _attrs) => {
			ssrRenderSuspense(_push, {
				default: () => {
					if (unref(abortRender)) _push(`<div></div>`);
					else if (unref(error)) _push(ssrRenderComponent(unref(error_default), { error: unref(error) }, null, _parent));
					else if (unref(islandContext)) _push(ssrRenderComponent(unref(IslandRenderer), { context: unref(islandContext) }, null, _parent));
					else if (unref(SingleRenderer)) renderVNode(_push, createVNode(resolveDynamicComponent(unref(SingleRenderer)), null, null), _parent);
					else _push(ssrRenderComponent(unref(app_default), null, null, _parent));
				}});
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../../node_modules/nuxt/dist/app/components/nuxt-root.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
// ../../node_modules/nuxt/dist/app/entry.js
var entry$1 = async function createNuxtAppServer(ssrContext) {
	const vueApp = createApp(_sfc_main);
	const nuxt = createNuxtApp({
		vueApp,
		ssrContext
	});
	try {
		await applyPlugins(nuxt, virtual_nuxt__23build_2Fplugins_server_default);
		await nuxt.hooks.callHook("app:created", vueApp);
	} catch (error) {
		await nuxt.hooks.callHook("app:error", error);
		nuxt.payload.error ||= createErrorFromThrown(error, { route: nuxt._route });
	}
	if (ssrContext && (ssrContext["~renderResponse"] || ssrContext._renderResponse)) throw new Error("skipping render");
	return vueApp;
};
var entry_default = ((ssrContext) => entry$1(ssrContext));

const entry = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	default: entry_default
}, Symbol.toStringTag, { value: 'Module' }));

export { $fetch as $, ApiError as A, asyncDataDefaults as B, ClientOnly as C, isUntrustedError as D, defineNuxtRouteMiddleware as E, nuxt_layout_default as F, entry as G, useSession as a, useLegal as b, createError as c, useRuntimeConfig as d, useSeoMeta as e, useRouter as f, details as g, errorText as h, achievementIcon as i, useFavorites as j, encodeRoutePath as k, isAbsoluteHref as l, hashMode as m, navigateTo as n, useNuxtApp as o, parseQuery as p, isRootedPath as q, resolveRouteObject as r, sanitizeAnchorHref as s, tryUseNuxtApp as t, useRoute as u, vforBound as v, nuxtLinkDefaults as w, fetchDefaults as x, prodReporters as y, docsBase as z };
//# sourceMappingURL=entry.mjs.map

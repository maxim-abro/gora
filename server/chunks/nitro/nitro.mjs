import process from 'node:process';globalThis._importMeta_=globalThis._importMeta_||{url:"file:///_entry.js",env:process.env};import { createHead as createHead$1 } from 'unhead/server';
import { u as unref } from '../_/vue.mjs';
import { DeprecationsPlugin } from 'unhead/legacy';
import { PromisesPlugin, TemplateParamsPlugin, AliasSortingPlugin } from 'unhead/plugins';
import http, { Server as Server$1 } from 'node:http';
import https, { Server } from 'node:https';
import { EventEmitter } from 'node:events';
import { Buffer as Buffer$1 } from 'node:buffer';
import { promises, existsSync } from 'node:fs';
import { resolve as resolve$1, dirname as dirname$1, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const suspectProtoRx = /"(?:_|\\u0{2}5[Ff]){2}(?:p|\\u0{2}70)(?:r|\\u0{2}72)(?:o|\\u0{2}6[Ff])(?:t|\\u0{2}74)(?:o|\\u0{2}6[Ff])(?:_|\\u0{2}5[Ff]){2}"\s*:/;
const suspectConstructorRx = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;
const JsonSigRx = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/;
function jsonParseTransform(key, value) {
  if (key === "__proto__" || key === "constructor" && value && typeof value === "object" && "prototype" in value) {
    warnKeyDropped(key);
    return;
  }
  return value;
}
function warnKeyDropped(key) {
  console.warn(`[destr] Dropping "${key}" key to prevent prototype pollution.`);
}
function destr(value, options = {}) {
  if (typeof value !== "string") {
    return value;
  }
  if (value[0] === '"' && value[value.length - 1] === '"' && value.indexOf("\\") === -1) {
    return value.slice(1, -1);
  }
  const _value = value.trim();
  if (_value.length <= 9) {
    switch (_value.toLowerCase()) {
      case "true": {
        return true;
      }
      case "false": {
        return false;
      }
      case "undefined": {
        return void 0;
      }
      case "null": {
        return null;
      }
      case "nan": {
        return Number.NaN;
      }
      case "infinity": {
        return Number.POSITIVE_INFINITY;
      }
      case "-infinity": {
        return Number.NEGATIVE_INFINITY;
      }
    }
  }
  if (!JsonSigRx.test(value)) {
    if (options.strict) {
      throw new SyntaxError("[destr] Invalid JSON");
    }
    return value;
  }
  try {
    if (suspectProtoRx.test(value) || suspectConstructorRx.test(value)) {
      if (options.strict) {
        throw new Error("[destr] Possible prototype pollution");
      }
      return JSON.parse(value, jsonParseTransform);
    }
    return JSON.parse(value);
  } catch (error) {
    if (options.strict) {
      throw error;
    }
    return value;
  }
}

const HASH_RE$1 = /#/g;
const AMPERSAND_RE = /&/g;
const SLASH_RE = /\//g;
const EQUAL_RE = /=/g;
const PLUS_RE = /\+/g;
const ENC_CARET_RE = /%5e/gi;
const ENC_BACKTICK_RE = /%60/gi;
const ENC_PIPE_RE$1 = /%7c/gi;
const ENC_SPACE_RE = /%20/gi;
const ENC_SLASH_RE = /%2f/gi;
function encode(text) {
  return encodeURI("" + text).replace(ENC_PIPE_RE$1, "|");
}
function encodeQueryValue(input) {
  return encode(typeof input === "string" ? input : JSON.stringify(input)).replace(PLUS_RE, "%2B").replace(ENC_SPACE_RE, "+").replace(HASH_RE$1, "%23").replace(AMPERSAND_RE, "%26").replace(ENC_BACKTICK_RE, "`").replace(ENC_CARET_RE, "^").replace(SLASH_RE, "%2F");
}
function encodeQueryKey(text) {
  return encodeQueryValue(text).replace(EQUAL_RE, "%3D");
}
function decode(text = "") {
  try {
    return decodeURIComponent("" + text);
  } catch {
    return "" + text;
  }
}
function decodePath(text) {
  return decode(text.replace(ENC_SLASH_RE, "%252F"));
}
function decodeQueryKey(text) {
  return decode(text.replace(PLUS_RE, " "));
}
function decodeQueryValue(text) {
  return decode(text.replace(PLUS_RE, " "));
}

function parseQuery(parametersString = "") {
  const object = /* @__PURE__ */ Object.create(null);
  if (parametersString[0] === "?") {
    parametersString = parametersString.slice(1);
  }
  for (const parameter of parametersString.split("&")) {
    const s = parameter.match(/([^=]+)=?(.*)/) || [];
    if (s.length < 2) {
      continue;
    }
    const key = decodeQueryKey(s[1]);
    if (key === "__proto__" || key === "constructor") {
      continue;
    }
    const value = decodeQueryValue(s[2] || "");
    if (object[key] === void 0) {
      object[key] = value;
    } else if (Array.isArray(object[key])) {
      object[key].push(value);
    } else {
      object[key] = [object[key], value];
    }
  }
  return object;
}
function encodeQueryItem(key, value) {
  if (typeof value === "number" || typeof value === "boolean") {
    value = String(value);
  }
  if (!value) {
    return encodeQueryKey(key);
  }
  if (Array.isArray(value)) {
    return value.map(
      (_value) => `${encodeQueryKey(key)}=${encodeQueryValue(_value)}`
    ).join("&");
  }
  return `${encodeQueryKey(key)}=${encodeQueryValue(value)}`;
}
function stringifyQuery(query) {
  return Object.keys(query).filter((k) => query[k] !== void 0).map((k) => encodeQueryItem(k, query[k])).filter(Boolean).join("&");
}

const PROTOCOL_STRICT_REGEX = /^[\s\w\0+.-]{2,}:([/\\]{1,2})/;
const PROTOCOL_REGEX = /^[\s\w\0+.-]{2,}:([/\\]{2})?/;
const PROTOCOL_RELATIVE_REGEX = /^([/\\]\s*){2,}[^/\\]/;
const PROTOCOL_SCRIPT_RE = /^[\s\0]*(blob|data|javascript|vbscript):$/i;
const TRAILING_SLASH_RE = /\/$|\/\?|\/#/;
const JOIN_LEADING_SLASH_RE = /^\.?\//;
function hasProtocol(inputString, opts = {}) {
  if (typeof opts === "boolean") {
    opts = { acceptRelative: opts };
  }
  if (opts.strict) {
    return PROTOCOL_STRICT_REGEX.test(inputString);
  }
  return PROTOCOL_REGEX.test(inputString) || (opts.acceptRelative ? PROTOCOL_RELATIVE_REGEX.test(inputString) : false);
}
function isScriptProtocol(protocol) {
  return !!protocol && PROTOCOL_SCRIPT_RE.test(protocol);
}
function hasTrailingSlash(input = "", respectQueryAndFragment) {
  if (!respectQueryAndFragment) {
    return input.endsWith("/");
  }
  return TRAILING_SLASH_RE.test(input);
}
function withoutTrailingSlash(input = "", respectQueryAndFragment) {
  if (!respectQueryAndFragment) {
    return (hasTrailingSlash(input) ? input.slice(0, -1) : input) || "/";
  }
  if (!hasTrailingSlash(input, true)) {
    return input || "/";
  }
  let path = input;
  let fragment = "";
  const fragmentIndex = input.indexOf("#");
  if (fragmentIndex !== -1) {
    path = input.slice(0, fragmentIndex);
    fragment = input.slice(fragmentIndex);
  }
  const [s0, ...s] = path.split("?");
  const cleanPath = s0.endsWith("/") ? s0.slice(0, -1) : s0;
  return (cleanPath || "/") + (s.length > 0 ? `?${s.join("?")}` : "") + fragment;
}
function withTrailingSlash(input = "", respectQueryAndFragment) {
  if (!respectQueryAndFragment) {
    return input.endsWith("/") ? input : input + "/";
  }
  if (hasTrailingSlash(input, true)) {
    return input || "/";
  }
  let path = input;
  let fragment = "";
  const fragmentIndex = input.indexOf("#");
  if (fragmentIndex !== -1) {
    path = input.slice(0, fragmentIndex);
    fragment = input.slice(fragmentIndex);
    if (!path) {
      return fragment;
    }
  }
  const [s0, ...s] = path.split("?");
  return s0 + "/" + (s.length > 0 ? `?${s.join("?")}` : "") + fragment;
}
function hasLeadingSlash(input = "") {
  return input.startsWith("/");
}
function withLeadingSlash(input = "") {
  return hasLeadingSlash(input) ? input : "/" + input;
}
function withBase(input, base) {
  if (isEmptyURL(base) || hasProtocol(input)) {
    return input;
  }
  const _base = withoutTrailingSlash(base);
  if (input.startsWith(_base)) {
    const nextChar = input[_base.length];
    if (!nextChar || nextChar === "/" || nextChar === "?") {
      return input;
    }
  }
  return joinURL(_base, input);
}
function withoutBase(input, base) {
  if (isEmptyURL(base)) {
    return input;
  }
  const _base = withoutTrailingSlash(base);
  if (!input.startsWith(_base)) {
    return input;
  }
  const nextChar = input[_base.length];
  if (nextChar && nextChar !== "/" && nextChar !== "?") {
    return input;
  }
  const trimmed = input.slice(_base.length).replace(/^\/+/, "");
  return "/" + trimmed;
}
function withQuery(input, query) {
  const parsed = parseURL(input);
  const mergedQuery = { ...parseQuery(parsed.search), ...query };
  parsed.search = stringifyQuery(mergedQuery);
  return stringifyParsedURL(parsed);
}
function getQuery(input) {
  return parseQuery(parseURL(input).search);
}
function isEmptyURL(url) {
  return !url || url === "/";
}
function isNonEmptyURL(url) {
  return url && url !== "/";
}
function joinURL(base, ...input) {
  let url = base || "";
  for (const segment of input.filter((url2) => isNonEmptyURL(url2))) {
    if (url) {
      const _segment = segment.replace(JOIN_LEADING_SLASH_RE, "");
      url = withTrailingSlash(url) + _segment;
    } else {
      url = segment;
    }
  }
  return url;
}
function joinRelativeURL(..._input) {
  const JOIN_SEGMENT_SPLIT_RE = /\/(?!\/)/;
  const input = _input.filter(Boolean);
  const segments = [];
  let segmentsDepth = 0;
  for (const i of input) {
    if (!i || i === "/") {
      continue;
    }
    for (const [sindex, s] of i.split(JOIN_SEGMENT_SPLIT_RE).entries()) {
      if (!s || s === ".") {
        continue;
      }
      if (s === "..") {
        if (segments.length === 1 && hasProtocol(segments[0])) {
          continue;
        }
        segments.pop();
        segmentsDepth--;
        continue;
      }
      if (sindex === 1 && segments[segments.length - 1]?.endsWith(":/")) {
        segments[segments.length - 1] += "/" + s;
        continue;
      }
      segments.push(s);
      segmentsDepth++;
    }
  }
  let url = segments.join("/");
  if (segmentsDepth >= 0) {
    if (input[0]?.startsWith("/") && !url.startsWith("/")) {
      url = "/" + url;
    } else if (input[0]?.startsWith("./") && !url.startsWith("./")) {
      url = "./" + url;
    }
  } else {
    url = "../".repeat(-1 * segmentsDepth) + url;
  }
  if (input[input.length - 1]?.endsWith("/") && !url.endsWith("/")) {
    url += "/";
  }
  return url;
}

const protocolRelative = Symbol.for("ufo:protocolRelative");
function parseURL(input = "", defaultProto) {
  const _specialProtoMatch = input.match(
    /^[\s\0]*(blob:|data:|javascript:|vbscript:)(.*)/i
  );
  if (_specialProtoMatch) {
    const [, _proto, _pathname = ""] = _specialProtoMatch;
    return {
      protocol: _proto.toLowerCase(),
      pathname: _pathname,
      href: _proto + _pathname,
      auth: "",
      host: "",
      search: "",
      hash: ""
    };
  }
  if (!hasProtocol(input, { acceptRelative: true })) {
    return defaultProto ? parseURL(defaultProto + input) : parsePath(input);
  }
  const [, protocol = "", auth, hostAndPath = ""] = input.replace(/\\/g, "/").match(/^[\s\0]*([\w+.-]{2,}:)?\/\/([^/@]+@)?(.*)/) || [];
  let [, host = "", path = ""] = hostAndPath.match(/([^#/?]*)(.*)?/) || [];
  if (protocol === "file:") {
    path = path.replace(/\/(?=[A-Za-z]:)/, "");
  }
  const { pathname, search, hash } = parsePath(path);
  return {
    protocol: protocol.toLowerCase(),
    auth: auth ? auth.slice(0, Math.max(0, auth.length - 1)) : "",
    host,
    pathname,
    search,
    hash,
    [protocolRelative]: !protocol
  };
}
function parsePath(input = "") {
  const [pathname = "", search = "", hash = ""] = (input.match(/([^#?]*)(\?[^#]*)?(#.*)?/) || []).splice(1);
  return {
    pathname,
    search,
    hash
  };
}
function stringifyParsedURL(parsed) {
  const pathname = parsed.pathname || "";
  const search = parsed.search ? (parsed.search.startsWith("?") ? "" : "?") + parsed.search : "";
  const hash = parsed.hash || "";
  const auth = parsed.auth ? parsed.auth + "@" : "";
  const host = parsed.host || "";
  const proto = parsed.protocol || parsed[protocolRelative] ? (parsed.protocol || "") + "//" : "";
  return proto + auth + host + pathname + search + hash;
}

const NODE_TYPES = {
  NORMAL: 0,
  WILDCARD: 1,
  PLACEHOLDER: 2
};

function createRouter$1(options = {}) {
  const ctx = {
    options,
    rootNode: createRadixNode(),
    staticRoutesMap: {}
  };
  const normalizeTrailingSlash = (p) => options.strictTrailingSlash ? p : p.replace(/\/$/, "") || "/";
  if (options.routes) {
    for (const path in options.routes) {
      insert(ctx, normalizeTrailingSlash(path), options.routes[path]);
    }
  }
  return {
    ctx,
    lookup: (path) => lookup(ctx, normalizeTrailingSlash(path)),
    insert: (path, data) => insert(ctx, normalizeTrailingSlash(path), data),
    remove: (path) => remove(ctx, normalizeTrailingSlash(path))
  };
}
function lookup(ctx, path) {
  const staticPathNode = ctx.staticRoutesMap[path];
  if (staticPathNode) {
    return staticPathNode.data;
  }
  const sections = path.split("/");
  const params = {};
  let paramsFound = false;
  let wildcardNode = null;
  let node = ctx.rootNode;
  let wildCardParam = null;
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    if (node.wildcardChildNode !== null) {
      wildcardNode = node.wildcardChildNode;
      wildCardParam = sections.slice(i).join("/");
    }
    const nextNode = node.children.get(section);
    if (nextNode === void 0) {
      if (node && node.placeholderChildren.length > 1) {
        const remaining = sections.length - i;
        node = node.placeholderChildren.find((c) => c.maxDepth === remaining) || null;
      } else {
        node = node.placeholderChildren[0] || null;
      }
      if (!node) {
        break;
      }
      if (node.paramName) {
        params[node.paramName] = section;
      }
      paramsFound = true;
    } else {
      node = nextNode;
    }
  }
  if ((node === null || node.data === null) && wildcardNode !== null) {
    node = wildcardNode;
    params[node.paramName || "_"] = wildCardParam;
    paramsFound = true;
  }
  if (!node) {
    return null;
  }
  if (paramsFound) {
    return {
      ...node.data,
      params: paramsFound ? params : void 0
    };
  }
  return node.data;
}
function insert(ctx, path, data) {
  let isStaticRoute = true;
  const sections = path.split("/");
  let node = ctx.rootNode;
  let _unnamedPlaceholderCtr = 0;
  const matchedNodes = [node];
  for (const section of sections) {
    let childNode;
    if (childNode = node.children.get(section)) {
      node = childNode;
    } else {
      const type = getNodeType(section);
      childNode = createRadixNode({ type, parent: node });
      node.children.set(section, childNode);
      if (type === NODE_TYPES.PLACEHOLDER) {
        childNode.paramName = section === "*" ? `_${_unnamedPlaceholderCtr++}` : section.slice(1);
        node.placeholderChildren.push(childNode);
        isStaticRoute = false;
      } else if (type === NODE_TYPES.WILDCARD) {
        node.wildcardChildNode = childNode;
        childNode.paramName = section.slice(
          3
          /* "**:" */
        ) || "_";
        isStaticRoute = false;
      }
      matchedNodes.push(childNode);
      node = childNode;
    }
  }
  for (const [depth, node2] of matchedNodes.entries()) {
    node2.maxDepth = Math.max(matchedNodes.length - depth, node2.maxDepth || 0);
  }
  node.data = data;
  if (isStaticRoute === true) {
    ctx.staticRoutesMap[path] = node;
  }
  return node;
}
function remove(ctx, path) {
  let success = false;
  const sections = path.split("/");
  let node = ctx.rootNode;
  for (const section of sections) {
    node = node.children.get(section);
    if (!node) {
      return success;
    }
  }
  if (node.data) {
    const lastSection = sections.at(-1) || "";
    node.data = null;
    if (Object.keys(node.children).length === 0 && node.parent) {
      node.parent.children.delete(lastSection);
      node.parent.wildcardChildNode = null;
      node.parent.placeholderChildren = [];
    }
    success = true;
  }
  return success;
}
function createRadixNode(options = {}) {
  return {
    type: options.type || NODE_TYPES.NORMAL,
    maxDepth: 0,
    parent: options.parent || null,
    children: /* @__PURE__ */ new Map(),
    data: options.data || null,
    paramName: options.paramName || null,
    wildcardChildNode: null,
    placeholderChildren: []
  };
}
function getNodeType(str) {
  if (str.startsWith("**")) {
    return NODE_TYPES.WILDCARD;
  }
  if (str[0] === ":" || str === "*") {
    return NODE_TYPES.PLACEHOLDER;
  }
  return NODE_TYPES.NORMAL;
}

function toRouteMatcher(router) {
  const table = _routerNodeToTable("", router.ctx.rootNode);
  return _createMatcher(table, router.ctx.options.strictTrailingSlash);
}
function _createMatcher(table, strictTrailingSlash) {
  return {
    ctx: { table },
    matchAll: (path) => _matchRoutes(path, table, strictTrailingSlash)
  };
}
function _createRouteTable() {
  return {
    static: /* @__PURE__ */ new Map(),
    wildcard: /* @__PURE__ */ new Map(),
    dynamic: /* @__PURE__ */ new Map()
  };
}
function _matchRoutes(path, table, strictTrailingSlash) {
  if (strictTrailingSlash !== true && path.endsWith("/")) {
    path = path.slice(0, -1) || "/";
  }
  const matches = [];
  for (const [key, value] of _sortRoutesMap(table.wildcard)) {
    if (path === key || path.startsWith(key + "/")) {
      matches.push(value);
    }
  }
  for (const [key, value] of _sortRoutesMap(table.dynamic)) {
    if (path.startsWith(key + "/")) {
      const subPath = "/" + path.slice(key.length).split("/").splice(2).join("/");
      matches.push(..._matchRoutes(subPath, value));
    }
  }
  const staticMatch = table.static.get(path);
  if (staticMatch) {
    matches.push(staticMatch);
  }
  return matches.filter(Boolean);
}
function _sortRoutesMap(m) {
  return [...m.entries()].sort((a, b) => a[0].length - b[0].length);
}
function _routerNodeToTable(initialPath, initialNode) {
  const table = _createRouteTable();
  function _addNode(path, node) {
    if (path) {
      if (node.type === NODE_TYPES.NORMAL && !(path.includes("*") || path.includes(":"))) {
        if (node.data) {
          table.static.set(path, node.data);
        }
      } else if (node.type === NODE_TYPES.WILDCARD) {
        table.wildcard.set(path.replace("/**", ""), node.data);
      } else if (node.type === NODE_TYPES.PLACEHOLDER) {
        const subTable = _routerNodeToTable("", node);
        if (node.data) {
          subTable.static.set("/", node.data);
        }
        table.dynamic.set(path.replace(/\/\*|\/:\w+/, ""), subTable);
        return;
      }
    }
    for (const [childPath, child] of node.children.entries()) {
      _addNode(`${path}/${childPath}`.replace("//", "/"), child);
    }
  }
  _addNode(initialPath, initialNode);
  return table;
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== null && prototype !== Object.prototype && Object.getPrototypeOf(prototype) !== null) {
    return false;
  }
  if (Symbol.iterator in value) {
    return false;
  }
  if (Symbol.toStringTag in value) {
    return Object.prototype.toString.call(value) === "[object Module]";
  }
  return true;
}

function _defu(baseObject, defaults, namespace = ".", merger) {
  if (!isPlainObject(defaults)) {
    return _defu(baseObject, {}, namespace, merger);
  }
  const object = { ...defaults };
  for (const key of Object.keys(baseObject)) {
    if (key === "__proto__" || key === "constructor") {
      continue;
    }
    const value = baseObject[key];
    if (value === null || value === void 0) {
      continue;
    }
    if (merger && merger(object, key, value, namespace)) {
      continue;
    }
    if (Array.isArray(value) && Array.isArray(object[key])) {
      object[key] = [...value, ...object[key]];
    } else if (isPlainObject(value) && isPlainObject(object[key])) {
      object[key] = _defu(
        value,
        object[key],
        (namespace ? `${namespace}.` : "") + key.toString(),
        merger
      );
    } else {
      object[key] = value;
    }
  }
  return object;
}
function createDefu(merger) {
  return (...arguments_) => (
    // eslint-disable-next-line unicorn/no-array-reduce
    arguments_.reduce((p, c) => _defu(p, c, "", merger), {})
  );
}
const defu = createDefu();
const defuFn = createDefu((object, key, currentValue) => {
  if (object[key] !== void 0 && typeof currentValue === "function") {
    object[key] = currentValue(object[key]);
    return true;
  }
});

function o(n){throw new Error(`${n} is not implemented yet!`)}let i$1 = class i extends EventEmitter{__unenv__={};readableEncoding=null;readableEnded=true;readableFlowing=false;readableHighWaterMark=0;readableLength=0;readableObjectMode=false;readableAborted=false;readableDidRead=false;closed=false;errored=null;readable=false;destroyed=false;static from(e,t){return new i(t)}constructor(e){super();}_read(e){}read(e){}setEncoding(e){return this}pause(){return this}resume(){return this}isPaused(){return  true}unpipe(e){return this}unshift(e,t){}wrap(e){return this}push(e,t){return  false}_destroy(e,t){this.removeAllListeners();}destroy(e){return this.destroyed=true,this._destroy(e),this}pipe(e,t){return {}}compose(e,t){throw new Error("Method not implemented.")}[Symbol.asyncDispose](){return this.destroy(),Promise.resolve()}async*[Symbol.asyncIterator](){throw o("Readable.asyncIterator")}iterator(e){throw o("Readable.iterator")}map(e,t){throw o("Readable.map")}filter(e,t){throw o("Readable.filter")}forEach(e,t){throw o("Readable.forEach")}reduce(e,t,r){throw o("Readable.reduce")}find(e,t){throw o("Readable.find")}findIndex(e,t){throw o("Readable.findIndex")}some(e,t){throw o("Readable.some")}toArray(e){throw o("Readable.toArray")}every(e,t){throw o("Readable.every")}flatMap(e,t){throw o("Readable.flatMap")}drop(e,t){throw o("Readable.drop")}take(e,t){throw o("Readable.take")}asIndexedPairs(e){throw o("Readable.asIndexedPairs")}};let l$1 = class l extends EventEmitter{__unenv__={};writable=true;writableEnded=false;writableFinished=false;writableHighWaterMark=0;writableLength=0;writableObjectMode=false;writableCorked=0;closed=false;errored=null;writableNeedDrain=false;writableAborted=false;destroyed=false;_data;_encoding="utf8";constructor(e){super();}pipe(e,t){return {}}_write(e,t,r){if(this.writableEnded){r&&r();return}if(this._data===void 0)this._data=e;else {const s=typeof this._data=="string"?Buffer$1.from(this._data,this._encoding||t||"utf8"):this._data,a=typeof e=="string"?Buffer$1.from(e,t||this._encoding||"utf8"):e;this._data=Buffer$1.concat([s,a]);}this._encoding=t,r&&r();}_writev(e,t){}_destroy(e,t){}_final(e){}write(e,t,r){const s=typeof t=="string"?this._encoding:"utf8",a=typeof t=="function"?t:typeof r=="function"?r:void 0;return this._write(e,s,a),true}setDefaultEncoding(e){return this}end(e,t,r){const s=typeof e=="function"?e:typeof t=="function"?t:typeof r=="function"?r:void 0;if(this.writableEnded)return s&&s(),this;const a=e===s?void 0:e;if(a){const u=t===s?void 0:t;this.write(a,u);}return this.writableEnded=true,this.writableFinished=true,this.emit("close"),this.emit("finish"),s&&s(),this}cork(){}uncork(){}destroy(e){return this.destroyed=true,delete this._data,this.removeAllListeners(),this}compose(e,t){throw new Error("Method not implemented.")}[Symbol.asyncDispose](){return Promise.resolve()}};const c=class{allowHalfOpen=true;_destroy;constructor(e=new i$1,t=new l$1){Object.assign(this,e),Object.assign(this,t),this._destroy=m(e._destroy,t._destroy);}};function _(){return Object.assign(c.prototype,i$1.prototype),Object.assign(c.prototype,l$1.prototype),c}function m(...n){return function(...e){for(const t of n)t(...e);}}const g=_();class A extends g{__unenv__={};bufferSize=0;bytesRead=0;bytesWritten=0;connecting=false;destroyed=false;pending=false;localAddress="";localPort=0;remoteAddress="";remoteFamily="";remotePort=0;autoSelectFamilyAttemptedAddresses=[];readyState="readOnly";constructor(e){super();}write(e,t,r){return  false}connect(e,t,r){return this}end(e,t,r){return this}setEncoding(e){return this}pause(){return this}resume(){return this}setTimeout(e,t){return this}setNoDelay(e){return this}setKeepAlive(e,t){return this}address(){return {}}unref(){return this}ref(){return this}destroySoon(){this.destroy();}resetAndDestroy(){const e=new Error("ERR_SOCKET_CLOSED");return e.code="ERR_SOCKET_CLOSED",this.destroy(e),this}}class y extends i$1{aborted=false;httpVersion="1.1";httpVersionMajor=1;httpVersionMinor=1;complete=true;connection;socket;headers={};trailers={};method="GET";url="/";statusCode=200;statusMessage="";closed=false;errored=null;readable=false;constructor(e){super(),this.socket=this.connection=e||new A;}get rawHeaders(){const e=this.headers,t=[];for(const r in e)if(Array.isArray(e[r]))for(const s of e[r])t.push(r,s);else t.push(r,e[r]);return t}get rawTrailers(){return []}setTimeout(e,t){return this}get headersDistinct(){return p(this.headers)}get trailersDistinct(){return p(this.trailers)}}function p(n){const e={};for(const[t,r]of Object.entries(n))t&&(e[t]=(Array.isArray(r)?r:[r]).filter(Boolean));return e}class w extends l$1{statusCode=200;statusMessage="";upgrading=false;chunkedEncoding=false;shouldKeepAlive=false;useChunkedEncodingByDefault=false;sendDate=false;finished=false;headersSent=false;strictContentLength=false;connection=null;socket=null;req;_headers={};constructor(e){super(),this.req=e;}assignSocket(e){e._httpMessage=this,this.socket=e,this.connection=e,this.emit("socket",e),this._flush();}_flush(){this.flushHeaders();}detachSocket(e){}writeContinue(e){}writeHead(e,t,r){e&&(this.statusCode=e),typeof t=="string"&&(this.statusMessage=t,t=void 0);const s=r||t;if(s&&!Array.isArray(s))for(const a in s)this.setHeader(a,s[a]);return this.headersSent=true,this}writeProcessing(){}setTimeout(e,t){return this}appendHeader(e,t){e=e.toLowerCase();const r=this._headers[e],s=[...Array.isArray(r)?r:[r],...Array.isArray(t)?t:[t]].filter(Boolean);return this._headers[e]=s.length>1?s:s[0],this}setHeader(e,t){return this._headers[e.toLowerCase()]=t,this}setHeaders(e){for(const[t,r]of Object.entries(e))this.setHeader(t,r);return this}getHeader(e){return this._headers[e.toLowerCase()]}getHeaders(){return this._headers}getHeaderNames(){return Object.keys(this._headers)}hasHeader(e){return e.toLowerCase()in this._headers}removeHeader(e){delete this._headers[e.toLowerCase()];}addTrailers(e){}flushHeaders(){}writeEarlyHints(e,t){typeof t=="function"&&t();}}const E=(()=>{const n=function(){};return n.prototype=Object.create(null),n})();function R(n={}){const e=new E,t=Array.isArray(n)||H(n)?n:Object.entries(n);for(const[r,s]of t)if(s){if(e[r]===void 0){e[r]=s;continue}e[r]=[...Array.isArray(e[r])?e[r]:[e[r]],...Array.isArray(s)?s:[s]];}return e}function H(n){return typeof n?.entries=="function"}function v(n={}){if(n instanceof Headers)return n;const e=new Headers;for(const[t,r]of Object.entries(n))if(r!==void 0){if(Array.isArray(r)){for(const s of r)e.append(t,String(s));continue}e.set(t,String(r));}return e}const S=new Set([101,204,205,304]);async function b(n,e){const t=new y,r=new w(t);t.url=e.url?.toString()||"/";let s;if(!t.url.startsWith("/")){const d=new URL(t.url);s=d.host,t.url=d.pathname+d.search+d.hash;}t.method=e.method||"GET",t.headers=R(e.headers||{}),t.headers.host||(t.headers.host=e.host||s||"localhost"),t.connection.encrypted=t.connection.encrypted||e.protocol==="https",t.body=e.body||null,t.__unenv__=e.context,await n(t,r);let a=r._data;(S.has(r.statusCode)||t.method.toUpperCase()==="HEAD")&&(a=null,delete r._headers["content-length"]);const u={status:r.statusCode,statusText:r.statusMessage,headers:r._headers,body:a};return t.destroy(),r.destroy(),u}async function C(n,e,t={}){try{const r=await b(n,{url:e,...t});return new Response(r.body,{status:r.status,statusText:r.statusText,headers:v(r.headers)})}catch(r){return new Response(r.toString(),{status:Number.parseInt(r.statusCode||r.code)||500,statusText:r.statusText})}}

function hasProp(obj, prop) {
  try {
    return prop in obj;
  } catch {
    return false;
  }
}

class H3Error extends Error {
  static __h3_error__ = true;
  statusCode = 500;
  fatal = false;
  unhandled = false;
  statusMessage;
  data;
  cause;
  constructor(message, opts = {}) {
    super(message, opts);
    if (opts.cause && !this.cause) {
      this.cause = opts.cause;
    }
  }
  toJSON() {
    const obj = {
      message: this.message,
      statusCode: sanitizeStatusCode(this.statusCode, 500)
    };
    if (this.statusMessage) {
      obj.statusMessage = sanitizeStatusMessage(this.statusMessage);
    }
    if (this.data !== void 0) {
      obj.data = this.data;
    }
    return obj;
  }
}
function createError$1(input) {
  if (typeof input === "string") {
    return new H3Error(input);
  }
  if (isError(input)) {
    return input;
  }
  const err = new H3Error(input.message ?? input.statusMessage ?? "", {
    cause: input.cause || input
  });
  if (hasProp(input, "stack")) {
    try {
      Object.defineProperty(err, "stack", {
        get() {
          return input.stack;
        }
      });
    } catch {
      try {
        err.stack = input.stack;
      } catch {
      }
    }
  }
  if (input.data) {
    err.data = input.data;
  }
  if (input.statusCode) {
    err.statusCode = sanitizeStatusCode(input.statusCode, err.statusCode);
  } else if (input.status) {
    err.statusCode = sanitizeStatusCode(input.status, err.statusCode);
  }
  if (input.statusMessage) {
    err.statusMessage = input.statusMessage;
  } else if (input.statusText) {
    err.statusMessage = input.statusText;
  }
  if (err.statusMessage) {
    const originalMessage = err.statusMessage;
    const sanitizedMessage = sanitizeStatusMessage(err.statusMessage);
    if (sanitizedMessage !== originalMessage) {
      console.warn(
        "[h3] Please prefer using `message` for longer error messages instead of `statusMessage`. In the future, `statusMessage` will be sanitized by default."
      );
    }
  }
  if (input.fatal !== void 0) {
    err.fatal = input.fatal;
  }
  if (input.unhandled !== void 0) {
    err.unhandled = input.unhandled;
  }
  return err;
}
function sendError(event, error, debug) {
  if (event.handled) {
    return;
  }
  const h3Error = isError(error) ? error : createError$1(error);
  const responseBody = {
    statusCode: h3Error.statusCode,
    statusMessage: h3Error.statusMessage,
    stack: [],
    data: h3Error.data
  };
  if (debug) {
    responseBody.stack = (h3Error.stack || "").split("\n").map((l) => l.trim());
  }
  if (event.handled) {
    return;
  }
  const _code = Number.parseInt(h3Error.statusCode);
  setResponseStatus(event, _code, h3Error.statusMessage);
  event.node.res.setHeader("content-type", MIMES.json);
  event.node.res.end(JSON.stringify(responseBody, void 0, 2));
}
function isError(input) {
  return input?.constructor?.__h3_error__ === true;
}
function getRouterParams(event, opts = {}) {
  let params = event.context.params || {};
  if (opts.decode) {
    params = { ...params };
    for (const key in params) {
      params[key] = decode(params[key]);
    }
  }
  return params;
}
function getRouterParam(event, name, opts = {}) {
  const params = getRouterParams(event, opts);
  return params[name];
}
function isMethod(event, expected, allowHead) {
  if (typeof expected === "string") {
    if (event.method === expected) {
      return true;
    }
  } else if (expected.includes(event.method)) {
    return true;
  }
  return false;
}
function assertMethod(event, expected, allowHead) {
  if (!isMethod(event, expected)) {
    throw createError$1({
      statusCode: 405,
      statusMessage: "HTTP method is not allowed."
    });
  }
}
function getRequestHeaders(event) {
  const _headers = {};
  for (const key in event.node.req.headers) {
    const val = event.node.req.headers[key];
    _headers[key] = Array.isArray(val) ? val.filter(Boolean).join(", ") : val;
  }
  return _headers;
}
function getRequestHeader(event, name) {
  const headers = getRequestHeaders(event);
  const value = headers[name.toLowerCase()];
  return value;
}
function getRequestHost(event, opts = {}) {
  if (opts.xForwardedHost) {
    const _header = event.node.req.headers["x-forwarded-host"];
    const xForwardedHost = (_header || "").split(",").shift()?.trim();
    if (xForwardedHost) {
      return xForwardedHost;
    }
  }
  return event.node.req.headers.host || "localhost";
}
function getRequestProtocol(event, opts = {}) {
  if (opts.xForwardedProto !== false && event.node.req.headers["x-forwarded-proto"] === "https") {
    return "https";
  }
  return event.node.req.connection?.encrypted ? "https" : "http";
}
function getRequestURL(event, opts = {}) {
  const host = getRequestHost(event, opts);
  const protocol = getRequestProtocol(event, opts);
  const path = (event.node.req.originalUrl || event.path).replace(
    /^[/\\]+/g,
    "/"
  );
  return new URL(path, `${protocol}://${host}`);
}

const RawBodySymbol = Symbol.for("h3RawBody");
const PayloadMethods$1 = ["PATCH", "POST", "PUT", "DELETE"];
function readRawBody(event, encoding = "utf8") {
  assertMethod(event, PayloadMethods$1);
  const _rawBody = event._requestBody || event.web?.request?.body || event.node.req[RawBodySymbol] || event.node.req.rawBody || event.node.req.body;
  if (_rawBody) {
    const promise2 = Promise.resolve(_rawBody).then((_resolved) => {
      if (Buffer.isBuffer(_resolved)) {
        return _resolved;
      }
      if (typeof _resolved.pipeTo === "function") {
        return new Promise((resolve, reject) => {
          const chunks = [];
          _resolved.pipeTo(
            new WritableStream({
              write(chunk) {
                chunks.push(chunk);
              },
              close() {
                resolve(Buffer.concat(chunks));
              },
              abort(reason) {
                reject(reason);
              }
            })
          ).catch(reject);
        });
      } else if (typeof _resolved.pipe === "function") {
        return new Promise((resolve, reject) => {
          const chunks = [];
          _resolved.on("data", (chunk) => {
            chunks.push(chunk);
          }).on("end", () => {
            resolve(Buffer.concat(chunks));
          }).on("error", reject);
        });
      }
      if (_resolved.constructor === Object) {
        return Buffer.from(JSON.stringify(_resolved));
      }
      if (_resolved instanceof URLSearchParams) {
        return Buffer.from(_resolved.toString());
      }
      if (_resolved instanceof FormData) {
        return new Response(_resolved).bytes().then((uint8arr) => Buffer.from(uint8arr));
      }
      return Buffer.from(_resolved);
    });
    return encoding ? promise2.then((buff) => buff.toString(encoding)) : promise2;
  }
  if (!Number.parseInt(event.node.req.headers["content-length"] || "") && !/\bchunked\b/i.test(
    String(event.node.req.headers["transfer-encoding"] ?? "")
  )) {
    return Promise.resolve(void 0);
  }
  const promise = event.node.req[RawBodySymbol] = new Promise(
    (resolve, reject) => {
      const bodyData = [];
      event.node.req.on("error", (err) => {
        reject(err);
      }).on("data", (chunk) => {
        bodyData.push(chunk);
      }).on("end", () => {
        resolve(Buffer.concat(bodyData));
      });
    }
  );
  const result = encoding ? promise.then((buff) => buff.toString(encoding)) : promise;
  return result;
}
function getRequestWebStream(event) {
  if (!PayloadMethods$1.includes(event.method)) {
    return;
  }
  const bodyStream = event.web?.request?.body || event._requestBody;
  if (bodyStream) {
    return bodyStream;
  }
  const _hasRawBody = RawBodySymbol in event.node.req || "rawBody" in event.node.req || "body" in event.node.req || "__unenv__" in event.node.req;
  if (_hasRawBody) {
    return new ReadableStream({
      async start(controller) {
        const _rawBody = await readRawBody(event, false);
        if (_rawBody) {
          controller.enqueue(_rawBody);
        }
        controller.close();
      }
    });
  }
  return new ReadableStream({
    start: (controller) => {
      event.node.req.on("data", (chunk) => {
        controller.enqueue(chunk);
      });
      event.node.req.on("end", () => {
        controller.close();
      });
      event.node.req.on("error", (err) => {
        controller.error(err);
      });
    }
  });
}

function handleCacheHeaders(event, opts) {
  const cacheControls = ["public", ...opts.cacheControls || []];
  let cacheMatched = false;
  if (opts.maxAge !== void 0) {
    cacheControls.push(`max-age=${+opts.maxAge}`, `s-maxage=${+opts.maxAge}`);
  }
  if (opts.modifiedTime) {
    const modifiedTime = new Date(opts.modifiedTime);
    const ifModifiedSince = event.node.req.headers["if-modified-since"];
    event.node.res.setHeader("last-modified", modifiedTime.toUTCString());
    if (ifModifiedSince && new Date(ifModifiedSince) >= modifiedTime) {
      cacheMatched = true;
    }
  }
  if (opts.etag) {
    event.node.res.setHeader("etag", opts.etag);
    const ifNonMatch = event.node.req.headers["if-none-match"];
    if (ifNonMatch === opts.etag) {
      cacheMatched = true;
    }
  }
  event.node.res.setHeader("cache-control", cacheControls.join(", "));
  if (cacheMatched) {
    event.node.res.statusCode = 304;
    if (!event.handled) {
      event.node.res.end();
    }
    return true;
  }
  return false;
}

const MIMES = {
  html: "text/html",
  json: "application/json"
};

const DISALLOWED_STATUS_CHARS = /[^\u0009\u0020-\u007E]/g;
function sanitizeStatusMessage(statusMessage = "") {
  return statusMessage.replace(DISALLOWED_STATUS_CHARS, "");
}
function sanitizeStatusCode(statusCode, defaultStatusCode = 200) {
  if (!statusCode) {
    return defaultStatusCode;
  }
  if (typeof statusCode === "string") {
    statusCode = Number.parseInt(statusCode, 10);
  }
  if (statusCode < 100 || statusCode > 999) {
    return defaultStatusCode;
  }
  return statusCode;
}
function splitCookiesString(cookiesString) {
  if (Array.isArray(cookiesString)) {
    return cookiesString.flatMap((c) => splitCookiesString(c));
  }
  if (typeof cookiesString !== "string") {
    return [];
  }
  const cookiesStrings = [];
  let pos = 0;
  let start;
  let ch;
  let lastComma;
  let nextStart;
  let cookiesSeparatorFound;
  const skipWhitespace = () => {
    while (pos < cookiesString.length && /\s/.test(cookiesString.charAt(pos))) {
      pos += 1;
    }
    return pos < cookiesString.length;
  };
  const notSpecialChar = () => {
    ch = cookiesString.charAt(pos);
    return ch !== "=" && ch !== ";" && ch !== ",";
  };
  while (pos < cookiesString.length) {
    start = pos;
    cookiesSeparatorFound = false;
    while (skipWhitespace()) {
      ch = cookiesString.charAt(pos);
      if (ch === ",") {
        lastComma = pos;
        pos += 1;
        skipWhitespace();
        nextStart = pos;
        while (pos < cookiesString.length && notSpecialChar()) {
          pos += 1;
        }
        if (pos < cookiesString.length && cookiesString.charAt(pos) === "=") {
          cookiesSeparatorFound = true;
          pos = nextStart;
          cookiesStrings.push(cookiesString.slice(start, lastComma));
          start = pos;
        } else {
          pos = lastComma + 1;
        }
      } else {
        pos += 1;
      }
    }
    if (!cookiesSeparatorFound || pos >= cookiesString.length) {
      cookiesStrings.push(cookiesString.slice(start));
    }
  }
  return cookiesStrings;
}

const defer = typeof setImmediate === "undefined" ? (fn) => fn() : setImmediate;
function send(event, data, type) {
  if (type) {
    defaultContentType(event, type);
  }
  return new Promise((resolve) => {
    defer(() => {
      if (!event.handled) {
        event.node.res.end(data);
      }
      resolve();
    });
  });
}
function sendNoContent(event, code) {
  if (event.handled) {
    return;
  }
  if (!code && event.node.res.statusCode !== 200) {
    code = event.node.res.statusCode;
  }
  const _code = sanitizeStatusCode(code, 204);
  if (_code === 204) {
    event.node.res.removeHeader("content-length");
  }
  event.node.res.writeHead(_code);
  event.node.res.end();
}
function setResponseStatus(event, code, text) {
  if (code) {
    event.node.res.statusCode = sanitizeStatusCode(
      code,
      event.node.res.statusCode
    );
  }
  if (text) {
    event.node.res.statusMessage = sanitizeStatusMessage(text);
  }
}
function getResponseStatus(event) {
  return event.node.res.statusCode;
}
function defaultContentType(event, type) {
  if (type && event.node.res.statusCode !== 304 && !event.node.res.getHeader("content-type")) {
    event.node.res.setHeader("content-type", type);
  }
}
function sendRedirect(event, location, code = 302) {
  event.node.res.statusCode = sanitizeStatusCode(
    code,
    event.node.res.statusCode
  );
  event.node.res.setHeader("location", location);
  const encodedLoc = location.replace(/"/g, "%22");
  const html = `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0; url=${encodedLoc}"></head></html>`;
  return send(event, html, MIMES.html);
}
function getResponseHeader(event, name) {
  return event.node.res.getHeader(name);
}
function setResponseHeaders(event, headers) {
  for (const [name, value] of Object.entries(headers)) {
    event.node.res.setHeader(
      name,
      value
    );
  }
}
const setHeaders = setResponseHeaders;
function setResponseHeader(event, name, value) {
  event.node.res.setHeader(name, value);
}
function appendResponseHeader(event, name, value) {
  let current = event.node.res.getHeader(name);
  if (!current) {
    event.node.res.setHeader(name, value);
    return;
  }
  if (!Array.isArray(current)) {
    current = [current.toString()];
  }
  event.node.res.setHeader(name, [...current, value]);
}
function removeResponseHeader(event, name) {
  return event.node.res.removeHeader(name);
}
function isStream(data) {
  if (!data || typeof data !== "object") {
    return false;
  }
  if (typeof data.pipe === "function") {
    if (typeof data._read === "function") {
      return true;
    }
    if (typeof data.abort === "function") {
      return true;
    }
  }
  if (typeof data.pipeTo === "function") {
    return true;
  }
  return false;
}
function isWebResponse(data) {
  return typeof Response !== "undefined" && data instanceof Response;
}
function sendStream(event, stream) {
  if (!stream || typeof stream !== "object") {
    throw new Error("[h3] Invalid stream provided.");
  }
  event.node.res._data = stream;
  if (!event.node.res.socket) {
    event._handled = true;
    return Promise.resolve();
  }
  if (hasProp(stream, "pipeTo") && typeof stream.pipeTo === "function") {
    return stream.pipeTo(
      new WritableStream({
        write(chunk) {
          event.node.res.write(chunk);
        }
      })
    ).then(() => {
      event.node.res.end();
    });
  }
  if (hasProp(stream, "pipe") && typeof stream.pipe === "function") {
    return new Promise((resolve, reject) => {
      stream.pipe(event.node.res);
      if (stream.on) {
        stream.on("end", () => {
          event.node.res.end();
          resolve();
        });
        stream.on("error", (error) => {
          reject(error);
        });
      }
      event.node.res.on("close", () => {
        if (stream.abort) {
          stream.abort();
        }
      });
    });
  }
  throw new Error("[h3] Invalid or incompatible stream provided.");
}
const noop = () => {
};
function writeEarlyHints(event, hints, cb = noop) {
  if (!event.node.res.socket) {
    cb();
    return;
  }
  if (typeof hints === "string" || Array.isArray(hints)) {
    hints = { link: hints };
  }
  if (hints.link) {
    hints.link = Array.isArray(hints.link) ? hints.link : hints.link.split(",");
  }
  const headers = Object.entries(hints).map(
    (e) => [e[0].toLowerCase(), e[1]]
  );
  if (headers.length === 0) {
    cb();
    return;
  }
  let hint = "HTTP/1.1 103 Early Hints";
  if (hints.link) {
    hint += `\r
Link: ${hints.link.join(", ")}`;
  }
  for (const [header, value] of headers) {
    if (header === "link") {
      continue;
    }
    hint += `\r
${header}: ${value}`;
  }
  if (event.node.res.socket) {
    event.node.res.socket.write(
      `${hint}\r
\r
`,
      "utf8",
      cb
    );
  } else {
    cb();
  }
}
function sendWebResponse(event, response) {
  for (const [key, value] of response.headers) {
    if (key === "set-cookie") {
      event.node.res.appendHeader(key, splitCookiesString(value));
    } else {
      event.node.res.setHeader(key, value);
    }
  }
  if (response.status) {
    event.node.res.statusCode = sanitizeStatusCode(
      response.status,
      event.node.res.statusCode
    );
  }
  if (response.statusText) {
    event.node.res.statusMessage = sanitizeStatusMessage(response.statusText);
  }
  if (response.redirected) {
    event.node.res.setHeader("location", response.url);
  }
  if (!response.body) {
    event.node.res.end();
    return;
  }
  return sendStream(event, response.body);
}

const PayloadMethods = /* @__PURE__ */ new Set(["PATCH", "POST", "PUT", "DELETE"]);
const ignoredHeaders = /* @__PURE__ */ new Set([
  "transfer-encoding",
  "accept-encoding",
  "connection",
  "keep-alive",
  "upgrade",
  "expect",
  "host",
  "accept"
]);
async function proxyRequest(event, target, opts = {}) {
  let body;
  let duplex;
  if (PayloadMethods.has(event.method)) {
    if (opts.streamRequest) {
      body = getRequestWebStream(event);
      duplex = "half";
    } else {
      body = await readRawBody(event, false).catch(() => void 0);
    }
  }
  const method = opts.fetchOptions?.method || event.method;
  const fetchHeaders = mergeHeaders$1(
    getProxyRequestHeaders(event, { host: target.startsWith("/") }),
    opts.fetchOptions?.headers,
    opts.headers
  );
  return sendProxy(event, target, {
    ...opts,
    fetchOptions: {
      method,
      body,
      duplex,
      ...opts.fetchOptions,
      headers: fetchHeaders
    }
  });
}
async function sendProxy(event, target, opts = {}) {
  let response;
  try {
    response = await _getFetch(opts.fetch)(target, {
      headers: opts.headers,
      ignoreResponseError: true,
      // make $ofetch.raw transparent
      ...opts.fetchOptions
    });
  } catch (error) {
    throw createError$1({
      status: 502,
      statusMessage: "Bad Gateway",
      cause: error
    });
  }
  event.node.res.statusCode = sanitizeStatusCode(
    response.status,
    event.node.res.statusCode
  );
  event.node.res.statusMessage = sanitizeStatusMessage(response.statusText);
  const cookies = [];
  for (const [key, value] of response.headers.entries()) {
    if (key === "content-encoding") {
      continue;
    }
    if (key === "content-length") {
      continue;
    }
    if (key === "set-cookie") {
      cookies.push(...splitCookiesString(value));
      continue;
    }
    event.node.res.setHeader(key, value);
  }
  if (cookies.length > 0) {
    event.node.res.setHeader(
      "set-cookie",
      cookies.map((cookie) => {
        if (opts.cookieDomainRewrite) {
          cookie = rewriteCookieProperty(
            cookie,
            opts.cookieDomainRewrite,
            "domain"
          );
        }
        if (opts.cookiePathRewrite) {
          cookie = rewriteCookieProperty(
            cookie,
            opts.cookiePathRewrite,
            "path"
          );
        }
        return cookie;
      })
    );
  }
  if (opts.onResponse) {
    await opts.onResponse(event, response);
  }
  if (response._data !== void 0) {
    return response._data;
  }
  if (event.handled) {
    return;
  }
  if (opts.sendStream === false) {
    const data = new Uint8Array(await response.arrayBuffer());
    return event.node.res.end(data);
  }
  if (response.body) {
    for await (const chunk of response.body) {
      event.node.res.write(chunk);
    }
  }
  return event.node.res.end();
}
function getProxyRequestHeaders(event, opts) {
  const headers = /* @__PURE__ */ Object.create(null);
  const reqHeaders = getRequestHeaders(event);
  for (const name in reqHeaders) {
    if (!ignoredHeaders.has(name) || name === "host" && opts?.host) {
      headers[name] = reqHeaders[name];
    }
  }
  return headers;
}
function fetchWithEvent(event, req, init, options) {
  return _getFetch(options?.fetch)(req, {
    ...init,
    context: init?.context || event.context,
    headers: {
      ...getProxyRequestHeaders(event, {
        host: typeof req === "string" && req.startsWith("/")
      }),
      ...init?.headers
    }
  });
}
function _getFetch(_fetch) {
  if (_fetch) {
    return _fetch;
  }
  if (globalThis.fetch) {
    return globalThis.fetch;
  }
  throw new Error(
    "fetch is not available. Try importing `node-fetch-native/polyfill` for Node.js."
  );
}
function rewriteCookieProperty(header, map, property) {
  const _map = typeof map === "string" ? { "*": map } : map;
  return header.replace(
    new RegExp(`(;\\s*${property}=)([^;]+)`, "gi"),
    (match, prefix, previousValue) => {
      let newValue;
      if (previousValue in _map) {
        newValue = _map[previousValue];
      } else if ("*" in _map) {
        newValue = _map["*"];
      } else {
        return match;
      }
      return newValue ? prefix + newValue : "";
    }
  );
}
function mergeHeaders$1(defaults, ...inputs) {
  const _inputs = inputs.filter(Boolean);
  if (_inputs.length === 0) {
    return defaults;
  }
  const merged = new Headers(defaults);
  for (const input of _inputs) {
    const entries = Array.isArray(input) ? input : typeof input.entries === "function" ? input.entries() : Object.entries(input);
    for (const [key, value] of entries) {
      if (value !== void 0) {
        merged.set(key, value);
      }
    }
  }
  return merged;
}

class H3Event {
  "__is_event__" = true;
  // Context
  node;
  // Node
  web;
  // Web
  context = {};
  // Shared
  // Request
  _method;
  _path;
  _headers;
  _requestBody;
  // Response
  _handled = false;
  // Hooks
  _onBeforeResponseCalled;
  _onAfterResponseCalled;
  constructor(req, res) {
    this.node = { req, res };
  }
  // --- Request ---
  get method() {
    if (!this._method) {
      this._method = (this.node.req.method || "GET").toUpperCase();
    }
    return this._method;
  }
  get path() {
    return this._path || this.node.req.url || "/";
  }
  get headers() {
    if (!this._headers) {
      this._headers = _normalizeNodeHeaders(this.node.req.headers);
    }
    return this._headers;
  }
  // --- Respoonse ---
  get handled() {
    return this._handled || this.node.res.writableEnded || this.node.res.headersSent;
  }
  respondWith(response) {
    return Promise.resolve(response).then(
      (_response) => sendWebResponse(this, _response)
    );
  }
  // --- Utils ---
  toString() {
    return `[${this.method}] ${this.path}`;
  }
  toJSON() {
    return this.toString();
  }
  // --- Deprecated ---
  /** @deprecated Please use `event.node.req` instead. */
  get req() {
    return this.node.req;
  }
  /** @deprecated Please use `event.node.res` instead. */
  get res() {
    return this.node.res;
  }
}
function isEvent(input) {
  return hasProp(input, "__is_event__");
}
function createEvent(req, res) {
  return new H3Event(req, res);
}
function _normalizeNodeHeaders(nodeHeaders) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(nodeHeaders)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        headers.append(name, item);
      }
    } else if (value) {
      headers.set(name, value);
    }
  }
  return headers;
}

function defineEventHandler(handler) {
  if (typeof handler === "function") {
    handler.__is_handler__ = true;
    return handler;
  }
  const _hooks = {
    onRequest: _normalizeArray(handler.onRequest),
    onBeforeResponse: _normalizeArray(handler.onBeforeResponse)
  };
  const _handler = (event) => {
    return _callHandler(event, handler.handler, _hooks);
  };
  _handler.__is_handler__ = true;
  _handler.__resolve__ = handler.handler.__resolve__;
  _handler.__websocket__ = handler.websocket;
  return _handler;
}
function _normalizeArray(input) {
  return input ? Array.isArray(input) ? input : [input] : void 0;
}
async function _callHandler(event, handler, hooks) {
  if (hooks.onRequest) {
    for (const hook of hooks.onRequest) {
      await hook(event);
      if (event.handled) {
        return;
      }
    }
  }
  const body = await handler(event);
  const response = { body };
  if (hooks.onBeforeResponse) {
    for (const hook of hooks.onBeforeResponse) {
      await hook(event, response);
    }
  }
  return response.body;
}
const eventHandler = defineEventHandler;
function isEventHandler(input) {
  return hasProp(input, "__is_handler__");
}
function toEventHandler(input, _, _route) {
  return input;
}
function defineLazyEventHandler(factory) {
  let _promise;
  let _resolved;
  const resolveHandler = () => {
    if (_resolved) {
      return Promise.resolve(_resolved);
    }
    if (!_promise) {
      _promise = Promise.resolve(factory()).then((r) => {
        const handler2 = r.default || r;
        if (typeof handler2 !== "function") {
          throw new TypeError(
            "Invalid lazy handler result. It should be a function:",
            handler2
          );
        }
        _resolved = { handler: toEventHandler(r.default || r) };
        return _resolved;
      });
    }
    return _promise;
  };
  const handler = eventHandler((event) => {
    if (_resolved) {
      return _resolved.handler(event);
    }
    return resolveHandler().then((r) => r.handler(event));
  });
  handler.__resolve__ = resolveHandler;
  return handler;
}
const lazyEventHandler = defineLazyEventHandler;

function createApp(options = {}) {
  const stack = [];
  const handler = createAppEventHandler(stack, options);
  const resolve = createResolver(stack);
  handler.__resolve__ = resolve;
  const getWebsocket = cachedFn(() => websocketOptions(resolve, options));
  const app = {
    // @ts-expect-error
    use: (arg1, arg2, arg3) => use(app, arg1, arg2, arg3),
    resolve,
    handler,
    stack,
    options,
    get websocket() {
      return getWebsocket();
    }
  };
  return app;
}
function use(app, arg1, arg2, arg3) {
  if (Array.isArray(arg1)) {
    for (const i of arg1) {
      use(app, i, arg2, arg3);
    }
  } else if (Array.isArray(arg2)) {
    for (const i of arg2) {
      use(app, arg1, i, arg3);
    }
  } else if (typeof arg1 === "string") {
    app.stack.push(
      normalizeLayer({ ...arg3, route: arg1, handler: arg2 })
    );
  } else if (typeof arg1 === "function") {
    app.stack.push(normalizeLayer({ ...arg2, handler: arg1 }));
  } else {
    app.stack.push(normalizeLayer({ ...arg1 }));
  }
  return app;
}
function createAppEventHandler(stack, options) {
  const spacing = options.debug ? 2 : void 0;
  return eventHandler(async (event) => {
    event.node.req.originalUrl = event.node.req.originalUrl || event.node.req.url || "/";
    const _rawReqUrl = event.node.req.url || "/";
    const _reqPath = _decodePath(event._path || _rawReqUrl);
    event._path = _reqPath;
    const _needsRawUrl = _reqPath !== _rawReqUrl;
    let _layerPath;
    if (options.onRequest) {
      await options.onRequest(event);
    }
    for (const layer of stack) {
      if (layer.route.length > 1) {
        if (!_reqPath.startsWith(layer.route)) {
          continue;
        }
        _layerPath = _reqPath.slice(layer.route.length) || "/";
      } else {
        _layerPath = _reqPath;
      }
      if (layer.match && !layer.match(_layerPath, event)) {
        continue;
      }
      event._path = _layerPath;
      event.node.req.url = _needsRawUrl ? layer.route.length > 1 ? _rawReqUrl.slice(layer.route.length) || "/" : _rawReqUrl : _layerPath;
      const val = await layer.handler(event);
      const _body = val === void 0 ? void 0 : await val;
      if (_body !== void 0) {
        const _response = { body: _body };
        if (options.onBeforeResponse) {
          event._onBeforeResponseCalled = true;
          await options.onBeforeResponse(event, _response);
        }
        await handleHandlerResponse(event, _response.body, spacing);
        if (options.onAfterResponse) {
          event._onAfterResponseCalled = true;
          await options.onAfterResponse(event, _response);
        }
        return;
      }
      if (event.handled) {
        if (options.onAfterResponse) {
          event._onAfterResponseCalled = true;
          await options.onAfterResponse(event, void 0);
        }
        return;
      }
    }
    if (!event.handled) {
      throw createError$1({
        statusCode: 404,
        statusMessage: `Cannot find any path matching ${event.path || "/"}.`
      });
    }
    if (options.onAfterResponse) {
      event._onAfterResponseCalled = true;
      await options.onAfterResponse(event, void 0);
    }
  });
}
function createResolver(stack) {
  return async (path) => {
    let _layerPath;
    for (const layer of stack) {
      if (layer.route === "/" && !layer.handler.__resolve__) {
        continue;
      }
      if (!path.startsWith(layer.route)) {
        continue;
      }
      _layerPath = path.slice(layer.route.length) || "/";
      if (layer.match && !layer.match(_layerPath, void 0)) {
        continue;
      }
      let res = { route: layer.route, handler: layer.handler };
      if (res.handler.__resolve__) {
        const _res = await res.handler.__resolve__(_layerPath);
        if (!_res) {
          continue;
        }
        res = {
          ...res,
          ..._res,
          route: joinURL(res.route || "/", _res.route || "/")
        };
      }
      return res;
    }
  };
}
function normalizeLayer(input) {
  let handler = input.handler;
  if (handler.handler) {
    handler = handler.handler;
  }
  if (input.lazy) {
    handler = lazyEventHandler(handler);
  } else if (!isEventHandler(handler)) {
    handler = toEventHandler(handler, void 0, input.route);
  }
  return {
    route: withoutTrailingSlash(input.route),
    match: input.match,
    handler
  };
}
function handleHandlerResponse(event, val, jsonSpace) {
  if (val === null) {
    return sendNoContent(event);
  }
  if (val) {
    if (isWebResponse(val)) {
      return sendWebResponse(event, val);
    }
    if (isStream(val)) {
      return sendStream(event, val);
    }
    if (val.buffer) {
      return send(event, val);
    }
    if (val.arrayBuffer && typeof val.arrayBuffer === "function") {
      return val.arrayBuffer().then((arrayBuffer) => {
        return send(event, Buffer.from(arrayBuffer), val.type);
      });
    }
    if (val instanceof Error) {
      throw createError$1(val);
    }
    if (typeof val.end === "function") {
      return true;
    }
  }
  const valType = typeof val;
  if (valType === "string") {
    return send(event, val, MIMES.html);
  }
  if (valType === "object" || valType === "boolean" || valType === "number") {
    return send(event, JSON.stringify(val, void 0, jsonSpace), MIMES.json);
  }
  if (valType === "bigint") {
    return send(event, val.toString(), MIMES.json);
  }
  throw createError$1({
    statusCode: 500,
    statusMessage: `[h3] Cannot send ${valType} as response.`
  });
}
function cachedFn(fn) {
  let cache;
  return () => {
    if (!cache) {
      cache = fn();
    }
    return cache;
  };
}
function _decodePath(url) {
  const qIndex = url.indexOf("?");
  const path = qIndex === -1 ? url : url.slice(0, qIndex);
  const query = qIndex === -1 ? "" : url.slice(qIndex);
  const decodedPath = path.includes("%25") ? decodePath(path.replace(/%25/g, "%2525")) : decodePath(path);
  return decodedPath + query;
}
function websocketOptions(evResolver, appOptions) {
  return {
    ...appOptions.websocket,
    async resolve(info) {
      const url = info.request?.url || info.url || "/";
      const { pathname } = typeof url === "string" ? parseURL(url) : url;
      const resolved = await evResolver(pathname);
      return resolved?.handler?.__websocket__ || {};
    }
  };
}

const RouterMethods = [
  "connect",
  "delete",
  "get",
  "head",
  "options",
  "post",
  "put",
  "trace",
  "patch"
];
function createRouter(opts = {}) {
  const _router = createRouter$1({});
  const routes = {};
  let _matcher;
  const router = {};
  const addRoute = (path, handler, method) => {
    let route = routes[path];
    if (!route) {
      routes[path] = route = { path, handlers: {} };
      _router.insert(path, route);
    }
    if (Array.isArray(method)) {
      for (const m of method) {
        addRoute(path, handler, m);
      }
    } else {
      route.handlers[method] = toEventHandler(handler);
    }
    return router;
  };
  router.use = router.add = (path, handler, method) => addRoute(path, handler, method || "all");
  for (const method of RouterMethods) {
    router[method] = (path, handle) => router.add(path, handle, method);
  }
  const matchHandler = (path = "/", method = "get") => {
    const qIndex = path.indexOf("?");
    if (qIndex !== -1) {
      path = path.slice(0, Math.max(0, qIndex));
    }
    const matched = _router.lookup(path);
    if (!matched || !matched.handlers) {
      return {
        error: createError$1({
          statusCode: 404,
          name: "Not Found",
          statusMessage: `Cannot find any route matching ${path || "/"}.`
        })
      };
    }
    let handler = matched.handlers[method] || matched.handlers.all;
    if (!handler) {
      if (!_matcher) {
        _matcher = toRouteMatcher(_router);
      }
      const _matches = _matcher.matchAll(path).reverse();
      for (const _match of _matches) {
        if (_match.handlers[method]) {
          handler = _match.handlers[method];
          matched.handlers[method] = matched.handlers[method] || handler;
          break;
        }
        if (_match.handlers.all) {
          handler = _match.handlers.all;
          matched.handlers.all = matched.handlers.all || handler;
          break;
        }
      }
    }
    if (!handler) {
      return {
        error: createError$1({
          statusCode: 405,
          name: "Method Not Allowed",
          statusMessage: `Method ${method} is not allowed on this route.`
        })
      };
    }
    return { matched, handler };
  };
  const isPreemptive = opts.preemptive || opts.preemtive;
  router.handler = eventHandler((event) => {
    const match = matchHandler(
      event.path,
      event.method.toLowerCase()
    );
    if ("error" in match) {
      if (isPreemptive) {
        throw match.error;
      } else {
        return;
      }
    }
    event.context.matchedRoute = match.matched;
    const params = match.matched.params || {};
    event.context.params = params;
    return Promise.resolve(match.handler(event)).then((res) => {
      if (res === void 0 && isPreemptive) {
        return null;
      }
      return res;
    });
  });
  router.handler.__resolve__ = async (path) => {
    path = withLeadingSlash(path);
    const match = matchHandler(path);
    if ("error" in match) {
      return;
    }
    let res = {
      route: match.matched.path,
      handler: match.handler
    };
    if (match.handler.__resolve__) {
      const _res = await match.handler.__resolve__(path);
      if (!_res) {
        return;
      }
      res = { ...res, ..._res };
    }
    return res;
  };
  return router;
}
function toNodeListener(app) {
  const toNodeHandle = async function(req, res) {
    const event = createEvent(req, res);
    try {
      await app.handler(event);
    } catch (_error) {
      const error = createError$1(_error);
      if (!isError(_error)) {
        error.unhandled = true;
      }
      setResponseStatus(event, error.statusCode, error.statusMessage);
      if (app.options.onError) {
        await app.options.onError(error, event);
      }
      if (event.handled) {
        return;
      }
      if (error.unhandled || error.fatal) {
        console.error("[h3]", error.fatal ? "[fatal]" : "[unhandled]", error);
      }
      if (app.options.onBeforeResponse && !event._onBeforeResponseCalled) {
        await app.options.onBeforeResponse(event, { body: error });
      }
      await sendError(event, error, !!app.options.debug);
      if (app.options.onAfterResponse && !event._onAfterResponseCalled) {
        await app.options.onAfterResponse(event, { body: error });
      }
    }
  };
  return toNodeHandle;
}

function flatHooks(configHooks, hooks = {}, parentName) {
  for (const key in configHooks) {
    const subHook = configHooks[key];
    const name = parentName ? `${parentName}:${key}` : key;
    if (typeof subHook === "object" && subHook !== null) {
      flatHooks(subHook, hooks, name);
    } else if (typeof subHook === "function") {
      hooks[name] = subHook;
    }
  }
  return hooks;
}
const defaultTask = { run: (function_) => function_() };
const _createTask = () => defaultTask;
const createTask = typeof console.createTask !== "undefined" ? console.createTask : _createTask;
function serialTaskCaller(hooks, args) {
  const name = args.shift();
  const task = createTask(name);
  return hooks.reduce(
    (promise, hookFunction) => promise.then(() => task.run(() => hookFunction(...args))),
    Promise.resolve()
  );
}
function parallelTaskCaller(hooks, args) {
  const name = args.shift();
  const task = createTask(name);
  return Promise.all(hooks.map((hook) => task.run(() => hook(...args))));
}
function callEachWith(callbacks, arg0) {
  for (const callback of [...callbacks]) {
    callback(arg0);
  }
}

class Hookable {
  constructor() {
    this._hooks = {};
    this._before = void 0;
    this._after = void 0;
    this._deprecatedMessages = void 0;
    this._deprecatedHooks = {};
    this.hook = this.hook.bind(this);
    this.callHook = this.callHook.bind(this);
    this.callHookWith = this.callHookWith.bind(this);
  }
  hook(name, function_, options = {}) {
    if (!name || typeof function_ !== "function") {
      return () => {
      };
    }
    const originalName = name;
    let dep;
    while (this._deprecatedHooks[name]) {
      dep = this._deprecatedHooks[name];
      name = dep.to;
    }
    if (dep && !options.allowDeprecated) {
      let message = dep.message;
      if (!message) {
        message = `${originalName} hook has been deprecated` + (dep.to ? `, please use ${dep.to}` : "");
      }
      if (!this._deprecatedMessages) {
        this._deprecatedMessages = /* @__PURE__ */ new Set();
      }
      if (!this._deprecatedMessages.has(message)) {
        console.warn(message);
        this._deprecatedMessages.add(message);
      }
    }
    if (!function_.name) {
      try {
        Object.defineProperty(function_, "name", {
          get: () => "_" + name.replace(/\W+/g, "_") + "_hook_cb",
          configurable: true
        });
      } catch {
      }
    }
    this._hooks[name] = this._hooks[name] || [];
    this._hooks[name].push(function_);
    return () => {
      if (function_) {
        this.removeHook(name, function_);
        function_ = void 0;
      }
    };
  }
  hookOnce(name, function_) {
    let _unreg;
    let _function = (...arguments_) => {
      if (typeof _unreg === "function") {
        _unreg();
      }
      _unreg = void 0;
      _function = void 0;
      return function_(...arguments_);
    };
    _unreg = this.hook(name, _function);
    return _unreg;
  }
  removeHook(name, function_) {
    if (this._hooks[name]) {
      const index = this._hooks[name].indexOf(function_);
      if (index !== -1) {
        this._hooks[name].splice(index, 1);
      }
      if (this._hooks[name].length === 0) {
        delete this._hooks[name];
      }
    }
  }
  deprecateHook(name, deprecated) {
    this._deprecatedHooks[name] = typeof deprecated === "string" ? { to: deprecated } : deprecated;
    const _hooks = this._hooks[name] || [];
    delete this._hooks[name];
    for (const hook of _hooks) {
      this.hook(name, hook);
    }
  }
  deprecateHooks(deprecatedHooks) {
    Object.assign(this._deprecatedHooks, deprecatedHooks);
    for (const name in deprecatedHooks) {
      this.deprecateHook(name, deprecatedHooks[name]);
    }
  }
  addHooks(configHooks) {
    const hooks = flatHooks(configHooks);
    const removeFns = Object.keys(hooks).map(
      (key) => this.hook(key, hooks[key])
    );
    return () => {
      for (const unreg of removeFns.splice(0, removeFns.length)) {
        unreg();
      }
    };
  }
  removeHooks(configHooks) {
    const hooks = flatHooks(configHooks);
    for (const key in hooks) {
      this.removeHook(key, hooks[key]);
    }
  }
  removeAllHooks() {
    for (const key in this._hooks) {
      delete this._hooks[key];
    }
  }
  callHook(name, ...arguments_) {
    arguments_.unshift(name);
    return this.callHookWith(serialTaskCaller, name, ...arguments_);
  }
  callHookParallel(name, ...arguments_) {
    arguments_.unshift(name);
    return this.callHookWith(parallelTaskCaller, name, ...arguments_);
  }
  callHookWith(caller, name, ...arguments_) {
    const event = this._before || this._after ? { name, args: arguments_, context: {} } : void 0;
    if (this._before) {
      callEachWith(this._before, event);
    }
    const result = caller(
      name in this._hooks ? [...this._hooks[name]] : [],
      arguments_
    );
    if (result instanceof Promise) {
      return result.finally(() => {
        if (this._after && event) {
          callEachWith(this._after, event);
        }
      });
    }
    if (this._after && event) {
      callEachWith(this._after, event);
    }
    return result;
  }
  beforeEach(function_) {
    this._before = this._before || [];
    this._before.push(function_);
    return () => {
      if (this._before !== void 0) {
        const index = this._before.indexOf(function_);
        if (index !== -1) {
          this._before.splice(index, 1);
        }
      }
    };
  }
  afterEach(function_) {
    this._after = this._after || [];
    this._after.push(function_);
    return () => {
      if (this._after !== void 0) {
        const index = this._after.indexOf(function_);
        if (index !== -1) {
          this._after.splice(index, 1);
        }
      }
    };
  }
}
function createHooks() {
  return new Hookable();
}

const s=globalThis.Headers,i=globalThis.AbortController,l=globalThis.fetch||(()=>{throw new Error("[node-fetch-native] Failed to fetch: `globalThis.fetch` is not available!")});

class FetchError extends Error {
  constructor(message, opts) {
    super(message, opts);
    this.name = "FetchError";
    if (opts?.cause && !this.cause) {
      this.cause = opts.cause;
    }
  }
}
function createFetchError(ctx) {
  const errorMessage = ctx.error?.message || ctx.error?.toString() || "";
  const method = ctx.request?.method || ctx.options?.method || "GET";
  const url = ctx.request?.url || String(ctx.request) || "/";
  const requestStr = `[${method}] ${JSON.stringify(url)}`;
  const statusStr = ctx.response ? `${ctx.response.status} ${ctx.response.statusText}` : "<no response>";
  const message = `${requestStr}: ${statusStr}${errorMessage ? ` ${errorMessage}` : ""}`;
  const fetchError = new FetchError(
    message,
    ctx.error ? { cause: ctx.error } : void 0
  );
  for (const key of ["request", "options", "response"]) {
    Object.defineProperty(fetchError, key, {
      get() {
        return ctx[key];
      }
    });
  }
  for (const [key, refKey] of [
    ["data", "_data"],
    ["status", "status"],
    ["statusCode", "status"],
    ["statusText", "statusText"],
    ["statusMessage", "statusText"]
  ]) {
    Object.defineProperty(fetchError, key, {
      get() {
        return ctx.response && ctx.response[refKey];
      }
    });
  }
  return fetchError;
}

const payloadMethods = new Set(
  Object.freeze(["PATCH", "POST", "PUT", "DELETE"])
);
function isPayloadMethod(method = "GET") {
  return payloadMethods.has(method.toUpperCase());
}
function isJSONSerializable(value) {
  if (value === void 0) {
    return false;
  }
  const t = typeof value;
  if (t === "string" || t === "number" || t === "boolean" || t === null) {
    return true;
  }
  if (t !== "object") {
    return false;
  }
  if (Array.isArray(value)) {
    return true;
  }
  if (value.buffer) {
    return false;
  }
  if (value instanceof FormData || value instanceof URLSearchParams) {
    return false;
  }
  return value.constructor && value.constructor.name === "Object" || typeof value.toJSON === "function";
}
const textTypes = /* @__PURE__ */ new Set([
  "image/svg",
  "application/xml",
  "application/xhtml",
  "application/html"
]);
const JSON_RE = /^application\/(?:[\w!#$%&*.^`~-]*\+)?json(;.+)?$/i;
function detectResponseType(_contentType = "") {
  if (!_contentType) {
    return "json";
  }
  const contentType = _contentType.split(";").shift() || "";
  if (JSON_RE.test(contentType)) {
    return "json";
  }
  if (contentType === "text/event-stream") {
    return "stream";
  }
  if (textTypes.has(contentType) || contentType.startsWith("text/")) {
    return "text";
  }
  return "blob";
}
function resolveFetchOptions(request, input, defaults, Headers) {
  const headers = mergeHeaders(
    input?.headers ?? request?.headers,
    defaults?.headers,
    Headers
  );
  let query;
  if (defaults?.query || defaults?.params || input?.params || input?.query) {
    query = {
      ...defaults?.params,
      ...defaults?.query,
      ...input?.params,
      ...input?.query
    };
  }
  return {
    ...defaults,
    ...input,
    query,
    params: query,
    headers
  };
}
function mergeHeaders(input, defaults, Headers) {
  if (!defaults) {
    return new Headers(input);
  }
  const headers = new Headers(defaults);
  if (input) {
    for (const [key, value] of Symbol.iterator in input || Array.isArray(input) ? input : new Headers(input)) {
      headers.set(key, value);
    }
  }
  return headers;
}
async function callHooks(context, hooks) {
  if (hooks) {
    if (Array.isArray(hooks)) {
      for (const hook of hooks) {
        await hook(context);
      }
    } else {
      await hooks(context);
    }
  }
}

const retryStatusCodes = /* @__PURE__ */ new Set([
  408,
  // Request Timeout
  409,
  // Conflict
  425,
  // Too Early (Experimental)
  429,
  // Too Many Requests
  500,
  // Internal Server Error
  502,
  // Bad Gateway
  503,
  // Service Unavailable
  504
  // Gateway Timeout
]);
const nullBodyResponses = /* @__PURE__ */ new Set([101, 204, 205, 304]);
function createFetch(globalOptions = {}) {
  const {
    fetch = globalThis.fetch,
    Headers = globalThis.Headers,
    AbortController = globalThis.AbortController
  } = globalOptions;
  async function onError(context) {
    const isAbort = context.error && context.error.name === "AbortError" && !context.options.timeout || false;
    if (context.options.retry !== false && !isAbort) {
      let retries;
      if (typeof context.options.retry === "number") {
        retries = context.options.retry;
      } else {
        retries = isPayloadMethod(context.options.method) ? 0 : 1;
      }
      const responseCode = context.response && context.response.status || 500;
      if (retries > 0 && (Array.isArray(context.options.retryStatusCodes) ? context.options.retryStatusCodes.includes(responseCode) : retryStatusCodes.has(responseCode))) {
        const retryDelay = typeof context.options.retryDelay === "function" ? context.options.retryDelay(context) : context.options.retryDelay || 0;
        if (retryDelay > 0) {
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
        }
        return $fetchRaw(context.request, {
          ...context.options,
          retry: retries - 1
        });
      }
    }
    const error = createFetchError(context);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(error, $fetchRaw);
    }
    throw error;
  }
  const $fetchRaw = async function $fetchRaw2(_request, _options = {}) {
    const context = {
      request: _request,
      options: resolveFetchOptions(
        _request,
        _options,
        globalOptions.defaults,
        Headers
      ),
      response: void 0,
      error: void 0
    };
    if (context.options.method) {
      context.options.method = context.options.method.toUpperCase();
    }
    if (context.options.onRequest) {
      await callHooks(context, context.options.onRequest);
      if (!(context.options.headers instanceof Headers)) {
        context.options.headers = new Headers(
          context.options.headers || {}
          /* compat */
        );
      }
    }
    if (typeof context.request === "string") {
      if (context.options.baseURL) {
        context.request = withBase(context.request, context.options.baseURL);
      }
      if (context.options.query) {
        context.request = withQuery(context.request, context.options.query);
        delete context.options.query;
      }
      if ("query" in context.options) {
        delete context.options.query;
      }
      if ("params" in context.options) {
        delete context.options.params;
      }
    }
    if (context.options.body && isPayloadMethod(context.options.method)) {
      if (isJSONSerializable(context.options.body)) {
        const contentType = context.options.headers.get("content-type");
        if (typeof context.options.body !== "string") {
          context.options.body = contentType === "application/x-www-form-urlencoded" ? new URLSearchParams(
            context.options.body
          ).toString() : JSON.stringify(context.options.body);
        }
        if (!contentType) {
          context.options.headers.set("content-type", "application/json");
        }
        if (!context.options.headers.has("accept")) {
          context.options.headers.set("accept", "application/json");
        }
      } else if (
        // ReadableStream Body
        "pipeTo" in context.options.body && typeof context.options.body.pipeTo === "function" || // Node.js Stream Body
        typeof context.options.body.pipe === "function"
      ) {
        if (!("duplex" in context.options)) {
          context.options.duplex = "half";
        }
      }
    }
    let abortTimeout;
    if (!context.options.signal && context.options.timeout) {
      const controller = new AbortController();
      abortTimeout = setTimeout(() => {
        const error = new Error(
          "[TimeoutError]: The operation was aborted due to timeout"
        );
        error.name = "TimeoutError";
        error.code = 23;
        controller.abort(error);
      }, context.options.timeout);
      context.options.signal = controller.signal;
    }
    try {
      context.response = await fetch(
        context.request,
        context.options
      );
    } catch (error) {
      context.error = error;
      if (context.options.onRequestError) {
        await callHooks(
          context,
          context.options.onRequestError
        );
      }
      return await onError(context);
    } finally {
      if (abortTimeout) {
        clearTimeout(abortTimeout);
      }
    }
    const hasBody = (context.response.body || // https://github.com/unjs/ofetch/issues/324
    // https://github.com/unjs/ofetch/issues/294
    // https://github.com/JakeChampion/fetch/issues/1454
    context.response._bodyInit) && !nullBodyResponses.has(context.response.status) && context.options.method !== "HEAD";
    if (hasBody) {
      const responseType = (context.options.parseResponse ? "json" : context.options.responseType) || detectResponseType(context.response.headers.get("content-type") || "");
      switch (responseType) {
        case "json": {
          const data = await context.response.text();
          const parseFunction = context.options.parseResponse || destr;
          context.response._data = parseFunction(data);
          break;
        }
        case "stream": {
          context.response._data = context.response.body || context.response._bodyInit;
          break;
        }
        default: {
          context.response._data = await context.response[responseType]();
        }
      }
    }
    if (context.options.onResponse) {
      await callHooks(
        context,
        context.options.onResponse
      );
    }
    if (!context.options.ignoreResponseError && context.response.status >= 400 && context.response.status < 600) {
      if (context.options.onResponseError) {
        await callHooks(
          context,
          context.options.onResponseError
        );
      }
      return await onError(context);
    }
    return context.response;
  };
  const $fetch = async function $fetch2(request, options) {
    const r = await $fetchRaw(request, options);
    return r._data;
  };
  $fetch.raw = $fetchRaw;
  $fetch.native = (...args) => fetch(...args);
  $fetch.create = (defaultOptions = {}, customGlobalOptions = {}) => createFetch({
    ...globalOptions,
    ...customGlobalOptions,
    defaults: {
      ...globalOptions.defaults,
      ...customGlobalOptions.defaults,
      ...defaultOptions
    }
  });
  return $fetch;
}

function createNodeFetch() {
  const useKeepAlive = JSON.parse(process.env.FETCH_KEEP_ALIVE || "false");
  if (!useKeepAlive) {
    return l;
  }
  const agentOptions = { keepAlive: true };
  const httpAgent = new http.Agent(agentOptions);
  const httpsAgent = new https.Agent(agentOptions);
  const nodeFetchOptions = {
    agent(parsedURL) {
      return parsedURL.protocol === "http:" ? httpAgent : httpsAgent;
    }
  };
  return function nodeFetchWithKeepAlive(input, init) {
    return l(input, { ...nodeFetchOptions, ...init });
  };
}
const fetch = globalThis.fetch ? (...args) => globalThis.fetch(...args) : createNodeFetch();
const Headers$1 = globalThis.Headers || s;
const AbortController$1 = globalThis.AbortController || i;
const ofetch = createFetch({ fetch, Headers: Headers$1, AbortController: AbortController$1 });
const $fetch = ofetch;

function wrapToPromise(value) {
  if (!value || typeof value.then !== "function") {
    return Promise.resolve(value);
  }
  return value;
}
function asyncCall(function_, ...arguments_) {
  try {
    return wrapToPromise(function_(...arguments_));
  } catch (error) {
    return Promise.reject(error);
  }
}
function isPrimitive(value) {
  const type = typeof value;
  return value === null || type !== "object" && type !== "function";
}
function isPureObject(value) {
  const proto = Object.getPrototypeOf(value);
  return !proto || proto.isPrototypeOf(Object);
}
function stringify(value) {
  if (isPrimitive(value)) {
    return String(value);
  }
  if (isPureObject(value) || Array.isArray(value)) {
    return JSON.stringify(value);
  }
  if (typeof value.toJSON === "function") {
    return stringify(value.toJSON());
  }
  throw new Error("[unstorage] Cannot stringify value!");
}
const BASE64_PREFIX = "base64:";
function serializeRaw(value) {
  if (typeof value === "string") {
    return value;
  }
  return BASE64_PREFIX + base64Encode(value);
}
function deserializeRaw(value) {
  if (typeof value !== "string") {
    return value;
  }
  if (!value.startsWith(BASE64_PREFIX)) {
    return value;
  }
  return base64Decode(value.slice(BASE64_PREFIX.length));
}
function base64Decode(input) {
  if (globalThis.Buffer) {
    return Buffer.from(input, "base64");
  }
  return Uint8Array.from(
    globalThis.atob(input),
    (c) => c.codePointAt(0)
  );
}
function base64Encode(input) {
  if (globalThis.Buffer) {
    return Buffer.from(input).toString("base64");
  }
  return globalThis.btoa(String.fromCodePoint(...input));
}

const storageKeyProperties = [
  "has",
  "hasItem",
  "get",
  "getItem",
  "getItemRaw",
  "set",
  "setItem",
  "setItemRaw",
  "del",
  "remove",
  "removeItem",
  "getMeta",
  "setMeta",
  "removeMeta",
  "getKeys",
  "clear",
  "mount",
  "unmount"
];
const nonItemKeyProperties = /* @__PURE__ */ new Set([
  "getKeys",
  "clear",
  "mount",
  "unmount"
]);
function prefixStorage(storage, base) {
  if (base?.includes("?")) {
    throw new Error(`[unstorage] Invalid base: ${JSON.stringify(base)}`);
  }
  base = normalizeBaseKey(base);
  if (!base) {
    return storage;
  }
  const itemKey = (key) => {
    if (!normalizeKey$1(key)) {
      throw new Error(`[unstorage] Invalid key: ${JSON.stringify(key)}`);
    }
    return base + key;
  };
  const nsStorage = { ...storage };
  for (const property of storageKeyProperties) {
    nsStorage[property] = nonItemKeyProperties.has(property) ? (key = "", ...args) => (
      // @ts-ignore
      storage[property](base + key, ...args)
    ) : async (key = "", ...args) => (
      // @ts-ignore
      storage[property](itemKey(key), ...args)
    );
  }
  nsStorage.getKeys = (key = "", ...arguments_) => storage.getKeys(base + key, ...arguments_).then((keys) => keys.map((key2) => key2.slice(base.length)));
  nsStorage.keys = nsStorage.getKeys;
  nsStorage.getItems = async (items, commonOptions) => {
    const prefixedItems = items.map(
      (item) => typeof item === "string" ? itemKey(item) : { ...item, key: itemKey(item.key) }
    );
    const results = await storage.getItems(prefixedItems, commonOptions);
    return results.map((entry) => ({
      key: entry.key.slice(base.length),
      value: entry.value
    }));
  };
  nsStorage.setItems = async (items, commonOptions) => {
    const prefixedItems = items.map((item) => ({
      key: itemKey(item.key),
      value: item.value,
      options: item.options
    }));
    return storage.setItems(prefixedItems, commonOptions);
  };
  return nsStorage;
}
function normalizeKey$1(key) {
  if (!key) {
    return "";
  }
  return key.split("?")[0]?.replace(/[/\\]/g, ":").replace(/:+/g, ":").replace(/^:|:$/g, "") || "";
}
function hasDotSegment(key) {
  return key.split(":").some((segment) => segment === "." || segment === "..");
}
function joinKeys(...keys) {
  return normalizeKey$1(keys.join(":"));
}
function normalizeBaseKey(base) {
  base = normalizeKey$1(base);
  return base ? base + ":" : "";
}
function filterKeyByDepth(key, depth) {
  if (depth === void 0) {
    return true;
  }
  let substrCount = 0;
  let index = key.indexOf(":");
  while (index > -1) {
    substrCount++;
    index = key.indexOf(":", index + 1);
  }
  return substrCount <= depth;
}
function filterKeyByBase(key, base) {
  if (base) {
    return key.startsWith(base) && key[key.length - 1] !== "$";
  }
  return key[key.length - 1] !== "$";
}

function defineDriver$1(factory) {
  return factory;
}

const DRIVER_NAME$1 = "memory";
const memory = defineDriver$1(() => {
  const data = /* @__PURE__ */ new Map();
  return {
    name: DRIVER_NAME$1,
    getInstance: () => data,
    hasItem(key) {
      return data.has(key);
    },
    getItem(key) {
      return data.get(key) ?? null;
    },
    getItemRaw(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
    setItemRaw(key, value) {
      data.set(key, value);
    },
    removeItem(key) {
      data.delete(key);
    },
    getKeys() {
      return [...data.keys()];
    },
    clear() {
      data.clear();
    },
    dispose() {
      data.clear();
    }
  };
});

function createStorage(options = {}) {
  const context = {
    mounts: { "": options.driver || memory() },
    mountpoints: [""],
    watching: false,
    watchListeners: [],
    unwatch: {}
  };
  const normalizeItemKey = (key) => {
    const normalizedKey = normalizeKey$1(key);
    if (!normalizedKey || hasDotSegment(normalizedKey)) {
      throw new Error(`[unstorage] Invalid key: ${JSON.stringify(key)}`);
    }
    return normalizedKey;
  };
  const normalizeBase = (base) => {
    const normalizedBase = normalizeBaseKey(base);
    if (hasDotSegment(normalizedBase)) {
      throw new Error(`[unstorage] Invalid base: ${JSON.stringify(base)}`);
    }
    return normalizedBase;
  };
  const getMount = (key) => {
    for (const base of context.mountpoints) {
      if (key.startsWith(base)) {
        return {
          base,
          relativeKey: key.slice(base.length),
          driver: context.mounts[base]
        };
      }
    }
    return {
      base: "",
      relativeKey: key,
      driver: context.mounts[""]
    };
  };
  const getMounts = (base, includeParent) => {
    return context.mountpoints.filter(
      (mountpoint) => mountpoint.startsWith(base) || includeParent && base.startsWith(mountpoint)
    ).map((mountpoint) => ({
      relativeBase: base.length > mountpoint.length ? base.slice(mountpoint.length) : void 0,
      mountpoint,
      driver: context.mounts[mountpoint]
    }));
  };
  const onChange = (event, key) => {
    if (!context.watching) {
      return;
    }
    key = normalizeKey$1(key);
    for (const listener of context.watchListeners) {
      listener(event, key);
    }
  };
  const startWatch = async () => {
    if (context.watching) {
      return;
    }
    context.watching = true;
    for (const mountpoint in context.mounts) {
      context.unwatch[mountpoint] = await watch(
        context.mounts[mountpoint],
        onChange,
        mountpoint
      );
    }
  };
  const stopWatch = async () => {
    if (!context.watching) {
      return;
    }
    for (const mountpoint in context.unwatch) {
      await context.unwatch[mountpoint]();
    }
    context.unwatch = {};
    context.watching = false;
  };
  const runBatch = (items, commonOptions, cb) => {
    const batches = /* @__PURE__ */ new Map();
    const getBatch = (mount) => {
      let batch = batches.get(mount.base);
      if (!batch) {
        batch = {
          driver: mount.driver,
          base: mount.base,
          items: []
        };
        batches.set(mount.base, batch);
      }
      return batch;
    };
    for (const item of items) {
      const isStringItem = typeof item === "string";
      const key = normalizeItemKey(isStringItem ? item : item.key);
      const value = isStringItem ? void 0 : item.value;
      const options2 = isStringItem || !item.options ? commonOptions : { ...commonOptions, ...item.options };
      const mount = getMount(key);
      getBatch(mount).items.push({
        key,
        value,
        relativeKey: mount.relativeKey,
        options: options2
      });
    }
    return Promise.all([...batches.values()].map((batch) => cb(batch))).then(
      (r) => r.flat()
    );
  };
  const storage = {
    // Item
    async hasItem(key, opts = {}) {
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      return asyncCall(driver.hasItem, relativeKey, opts);
    },
    async getItem(key, opts = {}) {
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      return asyncCall(driver.getItem, relativeKey, opts).then(
        (value) => destr(value)
      );
    },
    async getItems(items, commonOptions = {}) {
      return runBatch(items, commonOptions, (batch) => {
        if (batch.driver.getItems) {
          return asyncCall(
            batch.driver.getItems,
            batch.items.map((item) => ({
              key: item.relativeKey,
              options: item.options
            })),
            commonOptions
          ).then(
            (r) => r.map((item) => ({
              key: joinKeys(batch.base, item.key),
              value: destr(item.value)
            }))
          );
        }
        return Promise.all(
          batch.items.map((item) => {
            return asyncCall(
              batch.driver.getItem,
              item.relativeKey,
              item.options
            ).then((value) => ({
              key: item.key,
              value: destr(value)
            }));
          })
        );
      });
    },
    async getItemRaw(key, opts = {}) {
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      if (driver.getItemRaw) {
        return asyncCall(driver.getItemRaw, relativeKey, opts);
      }
      return asyncCall(driver.getItem, relativeKey, opts).then(
        (value) => deserializeRaw(value)
      );
    },
    async setItem(key, value, opts = {}) {
      if (value === void 0) {
        return storage.removeItem(key);
      }
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      if (!driver.setItem) {
        return;
      }
      await asyncCall(driver.setItem, relativeKey, stringify(value), opts);
      if (!driver.watch) {
        onChange("update", key);
      }
    },
    async setItems(items, commonOptions) {
      await runBatch(items, commonOptions, async (batch) => {
        if (batch.driver.setItems) {
          return asyncCall(
            batch.driver.setItems,
            batch.items.map((item) => ({
              key: item.relativeKey,
              value: stringify(item.value),
              options: item.options
            })),
            commonOptions
          );
        }
        if (!batch.driver.setItem) {
          return;
        }
        await Promise.all(
          batch.items.map((item) => {
            return asyncCall(
              batch.driver.setItem,
              item.relativeKey,
              stringify(item.value),
              item.options
            );
          })
        );
      });
    },
    async setItemRaw(key, value, opts = {}) {
      if (value === void 0) {
        return storage.removeItem(key, opts);
      }
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      if (driver.setItemRaw) {
        await asyncCall(driver.setItemRaw, relativeKey, value, opts);
      } else if (driver.setItem) {
        await asyncCall(driver.setItem, relativeKey, serializeRaw(value), opts);
      } else {
        return;
      }
      if (!driver.watch) {
        onChange("update", key);
      }
    },
    async removeItem(key, opts = {}) {
      if (typeof opts === "boolean") {
        opts = { removeMeta: opts };
      }
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      if (!driver.removeItem) {
        return;
      }
      await asyncCall(driver.removeItem, relativeKey, opts);
      if (opts.removeMeta || opts.removeMata) {
        await asyncCall(driver.removeItem, relativeKey + "$", opts);
      }
      if (!driver.watch) {
        onChange("remove", key);
      }
    },
    // Meta
    async getMeta(key, opts = {}) {
      if (typeof opts === "boolean") {
        opts = { nativeOnly: opts };
      }
      key = normalizeItemKey(key);
      const { relativeKey, driver } = getMount(key);
      const meta = /* @__PURE__ */ Object.create(null);
      if (driver.getMeta) {
        Object.assign(meta, await asyncCall(driver.getMeta, relativeKey, opts));
      }
      if (!opts.nativeOnly) {
        const value = await asyncCall(
          driver.getItem,
          relativeKey + "$",
          opts
        ).then((value_) => destr(value_));
        if (value && typeof value === "object") {
          if (typeof value.atime === "string") {
            value.atime = new Date(value.atime);
          }
          if (typeof value.mtime === "string") {
            value.mtime = new Date(value.mtime);
          }
          Object.assign(meta, value);
        }
      }
      return meta;
    },
    async setMeta(key, value, opts = {}) {
      return this.setItem(normalizeItemKey(key) + "$", value, opts);
    },
    async removeMeta(key, opts = {}) {
      return this.removeItem(normalizeItemKey(key) + "$", opts);
    },
    // Keys
    async getKeys(base, opts = {}) {
      base = normalizeBase(base);
      const mounts = getMounts(base, true);
      let maskedMounts = [];
      const allKeys = [];
      let allMountsSupportMaxDepth = true;
      for (const mount of mounts) {
        if (!mount.driver.flags?.maxDepth) {
          allMountsSupportMaxDepth = false;
        }
        const rawKeys = await asyncCall(
          mount.driver.getKeys,
          mount.relativeBase,
          opts
        );
        for (const key of rawKeys) {
          const fullKey = mount.mountpoint + normalizeKey$1(key);
          if (!maskedMounts.some((p) => fullKey.startsWith(p))) {
            allKeys.push(fullKey);
          }
        }
        maskedMounts = [
          mount.mountpoint,
          ...maskedMounts.filter((p) => !p.startsWith(mount.mountpoint))
        ];
      }
      const shouldFilterByDepth = opts.maxDepth !== void 0 && !allMountsSupportMaxDepth;
      return allKeys.filter(
        (key) => (!shouldFilterByDepth || filterKeyByDepth(key, opts.maxDepth)) && filterKeyByBase(key, base)
      );
    },
    // Utils
    async clear(base, opts = {}) {
      base = normalizeBase(base);
      await Promise.all(
        getMounts(base, false).map(async (m) => {
          if (m.driver.clear) {
            return asyncCall(m.driver.clear, m.relativeBase, opts);
          }
          if (m.driver.removeItem) {
            const keys = await m.driver.getKeys(m.relativeBase || "", opts);
            return Promise.all(
              keys.map((key) => m.driver.removeItem(key, opts))
            );
          }
        })
      );
    },
    async dispose() {
      await Promise.all(
        Object.values(context.mounts).map((driver) => dispose(driver))
      );
    },
    async watch(callback) {
      await startWatch();
      context.watchListeners.push(callback);
      return async () => {
        context.watchListeners = context.watchListeners.filter(
          (listener) => listener !== callback
        );
        if (context.watchListeners.length === 0) {
          await stopWatch();
        }
      };
    },
    async unwatch() {
      context.watchListeners = [];
      await stopWatch();
    },
    // Mount
    mount(base, driver) {
      base = normalizeBase(base);
      if (base && context.mounts[base]) {
        throw new Error(`already mounted at ${base}`);
      }
      if (base) {
        context.mountpoints.push(base);
        context.mountpoints.sort((a, b) => b.length - a.length);
      }
      context.mounts[base] = driver;
      if (context.watching) {
        Promise.resolve(watch(driver, onChange, base)).then((unwatcher) => {
          context.unwatch[base] = unwatcher;
        }).catch(console.error);
      }
      return storage;
    },
    async unmount(base, _dispose = true) {
      base = normalizeBaseKey(base);
      if (!base || !context.mounts[base]) {
        return;
      }
      if (context.watching && base in context.unwatch) {
        context.unwatch[base]?.();
        delete context.unwatch[base];
      }
      if (_dispose) {
        await dispose(context.mounts[base]);
      }
      context.mountpoints = context.mountpoints.filter((key) => key !== base);
      delete context.mounts[base];
    },
    getMount(key = "") {
      key = normalizeKey$1(key) + ":";
      const m = getMount(key);
      return {
        driver: m.driver,
        base: m.base
      };
    },
    getMounts(base = "", opts = {}) {
      base = normalizeKey$1(base);
      const mounts = getMounts(base, opts.parents);
      return mounts.map((m) => ({
        driver: m.driver,
        base: m.mountpoint
      }));
    },
    // Aliases
    keys: (base, opts = {}) => storage.getKeys(base, opts),
    get: (key, opts = {}) => storage.getItem(key, opts),
    set: (key, value, opts = {}) => storage.setItem(key, value, opts),
    has: (key, opts = {}) => storage.hasItem(key, opts),
    del: (key, opts = {}) => storage.removeItem(key, opts),
    remove: (key, opts = {}) => storage.removeItem(key, opts)
  };
  return storage;
}
function watch(driver, onChange, base) {
  return driver.watch ? driver.watch((event, key) => onChange(event, base + key)) : () => {
  };
}
async function dispose(driver) {
  if (typeof driver.dispose === "function") {
    await asyncCall(driver.dispose);
  }
}

const _assets = {

};

const normalizeKey = function normalizeKey(key) {
  if (!key) {
    return "";
  }
  return key.split("?")[0]?.replace(/[/\\]/g, ":").replace(/:+/g, ":").replace(/^:|:$/g, "") || "";
};

const assets$1 = {
  getKeys() {
    return Promise.resolve(Object.keys(_assets))
  },
  hasItem (id) {
    id = normalizeKey(id);
    return Promise.resolve(id in _assets)
  },
  getItem (id) {
    id = normalizeKey(id);
    return Promise.resolve(_assets[id] ? _assets[id].import() : null)
  },
  getMeta (id) {
    id = normalizeKey(id);
    return Promise.resolve(_assets[id] ? _assets[id].meta : {})
  }
};

function defineDriver(factory) {
  return factory;
}
function createError(driver, message, opts) {
  const err = new Error(`[unstorage] [${driver}] ${message}`, opts);
  if (Error.captureStackTrace) {
    Error.captureStackTrace(err, createError);
  }
  return err;
}
function createRequiredError(driver, name) {
  if (Array.isArray(name)) {
    return createError(
      driver,
      `Missing some of the required options ${name.map((n) => "`" + n + "`").join(", ")}`
    );
  }
  return createError(driver, `Missing required option \`${name}\`.`);
}

function ignoreNotfound(err) {
  return err.code === "ENOENT" || err.code === "EISDIR" ? null : err;
}
function ignoreExists(err) {
  return err.code === "EEXIST" ? null : err;
}
async function writeFile(path, data, encoding) {
  await ensuredir(dirname$1(path));
  return promises.writeFile(path, data, encoding);
}
function readFile(path, encoding) {
  return promises.readFile(path, encoding ?? null).catch(ignoreNotfound);
}
function unlink(path) {
  return promises.unlink(path).catch(ignoreNotfound);
}
function readdir(dir) {
  return promises.readdir(dir, { withFileTypes: true }).catch(ignoreNotfound).then((r) => r || []);
}
async function ensuredir(dir) {
  if (existsSync(dir)) {
    return;
  }
  await ensuredir(dirname$1(dir)).catch(ignoreExists);
  await promises.mkdir(dir).catch(ignoreExists);
}
async function readdirRecursive(dir, ignore, maxDepth) {
  if (ignore && ignore(dir)) {
    return [];
  }
  const entries = await readdir(dir);
  const files = [];
  await Promise.all(
    entries.map(async (entry) => {
      const entryPath = resolve$1(dir, entry.name);
      if (entry.isDirectory()) {
        if (maxDepth === void 0 || maxDepth > 0) {
          const dirFiles = await readdirRecursive(
            entryPath,
            ignore,
            maxDepth === void 0 ? void 0 : maxDepth - 1
          );
          files.push(...dirFiles.map((f) => entry.name + "/" + f));
        }
      } else {
        if (!(ignore && ignore(entry.name))) {
          files.push(entry.name);
        }
      }
    })
  );
  return files;
}
async function rmRecursive(dir) {
  const entries = await readdir(dir);
  await Promise.all(
    entries.map((entry) => {
      const entryPath = resolve$1(dir, entry.name);
      if (entry.isDirectory()) {
        return rmRecursive(entryPath).then(() => promises.rmdir(entryPath));
      } else {
        return promises.unlink(entryPath);
      }
    })
  );
}

const PATH_TRAVERSE_RE = /\.\.:|\.\.$/;
const DRIVER_NAME = "fs-lite";
const unstorage_47drivers_47fs_45lite = defineDriver((opts = {}) => {
  if (!opts.base) {
    throw createRequiredError(DRIVER_NAME, "base");
  }
  opts.base = resolve$1(opts.base);
  const r = (key) => {
    if (PATH_TRAVERSE_RE.test(key)) {
      throw createError(
        DRIVER_NAME,
        `Invalid key: ${JSON.stringify(key)}. It should not contain .. segments`
      );
    }
    const resolved = join(opts.base, key.replace(/:/g, "/"));
    return resolved;
  };
  return {
    name: DRIVER_NAME,
    options: opts,
    flags: {
      maxDepth: true
    },
    hasItem(key) {
      return existsSync(r(key));
    },
    getItem(key) {
      return readFile(r(key), "utf8");
    },
    getItemRaw(key) {
      return readFile(r(key));
    },
    async getMeta(key) {
      const { atime, mtime, size, birthtime, ctime } = await promises.stat(r(key)).catch(() => ({}));
      return { atime, mtime, size, birthtime, ctime };
    },
    setItem(key, value) {
      if (opts.readOnly) {
        return;
      }
      return writeFile(r(key), value, "utf8");
    },
    setItemRaw(key, value) {
      if (opts.readOnly) {
        return;
      }
      return writeFile(r(key), value);
    },
    removeItem(key) {
      if (opts.readOnly) {
        return;
      }
      return unlink(r(key));
    },
    getKeys(_base, topts) {
      return readdirRecursive(r("."), opts.ignore, topts?.maxDepth);
    },
    async clear() {
      if (opts.readOnly || opts.noClear) {
        return;
      }
      await rmRecursive(r("."));
    }
  };
});

const storage = createStorage({});

storage.mount('/assets', assets$1);

storage.mount('data', unstorage_47drivers_47fs_45lite({"driver":"fsLite","base":"./.data/kv"}));

function useStorage(base = "") {
  return base ? prefixStorage(storage, base) : storage;
}

const fastHash = /*@__PURE__*/ (() => globalThis.process?.getBuiltinModule?.("crypto")?.hash)();
const algorithm = "sha256";
const encoding = "base64url";
function digest(data) {
	if (fastHash) return fastHash(algorithm, data, encoding);
	const h = createHash(algorithm).update(data);
	return globalThis.process?.versions?.webcontainer ? h.digest().toString(encoding) : h.digest(encoding);
}

const Hasher = /* @__PURE__ */ (() => {
  class Hasher2 {
    buff = "";
    #context = /* @__PURE__ */ new Map();
    write(str) {
      this.buff += str;
    }
    dispatch(value) {
      const type = value === null ? "null" : typeof value;
      return this[type](value);
    }
    object(object) {
      if (object && typeof object.toJSON === "function") {
        return this.object(object.toJSON());
      }
      const objString = Object.prototype.toString.call(object);
      let objType = "";
      const objectLength = objString.length;
      objType = objectLength < 10 ? "unknown:[" + objString + "]" : objString.slice(8, objectLength - 1);
      objType = objType.toLowerCase();
      let objectNumber = null;
      if ((objectNumber = this.#context.get(object)) === void 0) {
        this.#context.set(object, this.#context.size);
      } else {
        return this.dispatch("[CIRCULAR:" + objectNumber + "]");
      }
      if (typeof Buffer !== "undefined" && Buffer.isBuffer && Buffer.isBuffer(object)) {
        this.write("buffer:");
        return this.write(object.toString("utf8"));
      }
      if (objType !== "object" && objType !== "function" && objType !== "asyncfunction") {
        if (this[objType]) {
          this[objType](object);
        } else {
          this.unknown(object, objType);
        }
      } else {
        const keys = Object.keys(object).sort();
        const extraKeys = [];
        this.write("object:" + (keys.length + extraKeys.length) + ":");
        const dispatchForKey = (key) => {
          this.dispatch(key);
          this.write(":");
          this.dispatch(object[key]);
          this.write(",");
        };
        for (const key of keys) {
          dispatchForKey(key);
        }
        for (const key of extraKeys) {
          dispatchForKey(key);
        }
      }
    }
    array(arr, unordered) {
      unordered = unordered === void 0 ? false : unordered;
      this.write("array:" + arr.length + ":");
      if (!unordered || arr.length <= 1) {
        for (const entry of arr) {
          this.dispatch(entry);
        }
        return;
      }
      const contextAdditions = /* @__PURE__ */ new Map();
      const entries = arr.map((entry) => {
        const hasher = new Hasher2();
        hasher.dispatch(entry);
        for (const [key, value] of hasher.#context) {
          contextAdditions.set(key, value);
        }
        return hasher.toString();
      });
      this.#context = contextAdditions;
      entries.sort();
      return this.array(entries, false);
    }
    date(date) {
      return this.write("date:" + date.toJSON());
    }
    symbol(sym) {
      return this.write("symbol:" + sym.toString());
    }
    unknown(value, type) {
      this.write(type);
      if (!value) {
        return;
      }
      this.write(":");
      if (value && typeof value.entries === "function") {
        return this.array(
          [...value.entries()],
          true
          /* ordered */
        );
      }
    }
    error(err) {
      return this.write("error:" + err.toString());
    }
    boolean(bool) {
      return this.write("bool:" + bool);
    }
    string(string) {
      this.write("string:" + string.length + ":");
      this.write(string);
    }
    function(fn) {
      this.write("fn:");
      if (isNativeFunction(fn)) {
        this.dispatch("[native]");
      } else {
        this.dispatch(fn.toString());
      }
    }
    number(number) {
      return this.write("number:" + number);
    }
    null() {
      return this.write("Null");
    }
    undefined() {
      return this.write("Undefined");
    }
    regexp(regex) {
      return this.write("regex:" + regex.toString());
    }
    arraybuffer(arr) {
      this.write("arraybuffer:");
      return this.dispatch(new Uint8Array(arr));
    }
    url(url) {
      return this.write("url:" + url.toString());
    }
    map(map) {
      this.write("map:");
      const arr = [...map];
      return this.array(arr, false);
    }
    set(set) {
      this.write("set:");
      const arr = [...set];
      return this.array(arr, false);
    }
    bigint(number) {
      return this.write("bigint:" + number.toString());
    }
  }
  for (const type of [
    "uint8array",
    "uint8clampedarray",
    "unt8array",
    "uint16array",
    "unt16array",
    "uint32array",
    "unt32array",
    "float32array",
    "float64array"
  ]) {
    Hasher2.prototype[type] = function(arr) {
      this.write(type + ":");
      return this.array([...arr], false);
    };
  }
  function isNativeFunction(f) {
    if (typeof f !== "function") {
      return false;
    }
    return Function.prototype.toString.call(f).slice(
      -15
      /* "[native code] }".length */
    ) === "[native code] }";
  }
  return Hasher2;
})();
function serialize(object) {
  const hasher = new Hasher();
  hasher.dispatch(object);
  return hasher.buff;
}
function hash(value) {
  return digest(typeof value === "string" ? value : serialize(value)).replace(/[-_]/g, "").slice(0, 10);
}

function defaultCacheOptions() {
  return {
    name: "_",
    base: "/cache",
    swr: true,
    maxAge: 1
  };
}
const MAX_WRITE_HOLD_MS = 3e4;
function defineCachedFunction(fn, opts = {}) {
  opts = { ...defaultCacheOptions(), ...opts };
  const pending = {};
  const heldUntil = /* @__PURE__ */ new WeakMap();
  const group = opts.group || "nitro/functions";
  const name = opts.name || fn.name || "_";
  const integrity = opts.integrity || hash([fn, opts]);
  const validate = opts.validate || ((entry) => entry.value !== void 0);
  async function get(key, resolver, shouldInvalidateCache, event) {
    const cacheKey = [opts.base, group, name, key + ".json"].filter(Boolean).join(":").replace(/:\/$/, ":index");
    let entry = await useStorage().getItem(cacheKey).catch((error) => {
      console.error(`[cache] Cache read error.`, error);
      useNitroApp().captureError(error, { event, tags: ["cache"] });
    }) || {};
    if (typeof entry !== "object") {
      entry = {};
      const error = new Error("Malformed data read from cache.");
      console.error("[cache]", error);
      useNitroApp().captureError(error, { event, tags: ["cache"] });
    }
    const ttl = (opts.maxAge ?? 0) * 1e3;
    if (ttl) {
      entry.expires = Date.now() + ttl;
    }
    const expired = shouldInvalidateCache || entry.integrity !== integrity || ttl && Date.now() - (entry.mtime || 0) > ttl || validate(entry) === false;
    const _resolve = async () => {
      let isPending = pending[key];
      if (isPending && heldUntil.has(isPending) && (shouldInvalidateCache || Date.now() > heldUntil.get(isPending))) {
        delete pending[key];
        isPending = void 0;
      }
      if (!isPending) {
        if (entry.value !== void 0 && (opts.staleMaxAge || 0) >= 0 && opts.swr === false) {
          entry.value = void 0;
          entry.integrity = void 0;
          entry.mtime = void 0;
          entry.expires = void 0;
        }
        pending[key] = (async () => resolver())();
      }
      const current = pending[key];
      const release = () => {
        if (pending[key] === current) {
          delete pending[key];
        }
      };
      try {
        entry.value = await current;
      } catch (error) {
        if (!isPending) {
          release();
        }
        throw error;
      }
      if (!isPending) {
        let isWriting = false;
        try {
          entry.mtime = Date.now();
          entry.integrity = integrity;
          if (validate(entry) === false) {
            if (opts._removeStaleOnInvalid?.(entry)) {
              const promise = useStorage().removeItem(cacheKey).catch((error) => {
                console.error(`[cache] Cache remove error.`, error);
                useNitroApp().captureError(error, {
                  event,
                  tags: ["cache"]
                });
              });
              if (event?.waitUntil) {
                event.waitUntil(promise);
              }
            }
          } else {
            heldUntil.set(
              current,
              entry.mtime + Math.min(MAX_WRITE_HOLD_MS, ttl || Infinity)
            );
            let setOpts;
            if (opts.maxAge && !opts.swr) {
              setOpts = { ttl: opts.maxAge };
            }
            const promise = useStorage().setItem(cacheKey, entry, setOpts).catch((error) => {
              console.error(`[cache] Cache write error.`, error);
              useNitroApp().captureError(error, { event, tags: ["cache"] });
            }).finally(release);
            isWriting = true;
            if (event?.waitUntil) {
              event.waitUntil(promise);
            }
          }
        } finally {
          if (!isWriting) {
            release();
          }
        }
      }
    };
    const _resolvePromise = expired ? _resolve() : Promise.resolve();
    if (entry.value === void 0) {
      await _resolvePromise;
    } else if (expired && event && event.waitUntil) {
      event.waitUntil(_resolvePromise);
    }
    if (opts.swr && validate(entry) !== false) {
      _resolvePromise.catch((error) => {
        console.error(`[cache] SWR handler error.`, error);
        useNitroApp().captureError(error, { event, tags: ["cache"] });
      });
      return entry;
    }
    return _resolvePromise.then(() => entry);
  }
  return async (...args) => {
    const shouldBypassCache = await opts.shouldBypassCache?.(...args);
    if (shouldBypassCache) {
      return fn(...args);
    }
    const key = await (opts.getKey || getKey)(...args);
    const shouldInvalidateCache = await opts.shouldInvalidateCache?.(...args);
    const entry = await get(
      key,
      () => fn(...args),
      shouldInvalidateCache,
      args[0] && isEvent(args[0]) ? args[0] : void 0
    );
    let value = entry.value;
    if (opts.transform) {
      value = await opts.transform(entry, ...args) || value;
    }
    return value;
  };
}
function cachedFunction(fn, opts = {}) {
  return defineCachedFunction(fn, opts);
}
function getKey(...args) {
  return args.length > 0 ? hash(args) : "";
}
function escapeKey(key) {
  return String(key).replace(/\W/g, "");
}
function defineCachedEventHandler(handler, opts = defaultCacheOptions()) {
  const variableHeaderNames = (opts.varies || []).filter(Boolean).map((h) => h.toLowerCase()).sort();
  const _opts = {
    ...opts,
    getKey: async (event) => {
      const _methodSuffix = event.method === "HEAD" ? ":HEAD" : "";
      const customKey = await opts.getKey?.(event);
      if (customKey) {
        return escapeKey(customKey) + _methodSuffix;
      }
      const _path = event.node.req.originalUrl || event.node.req.url || event.path;
      let _pathname;
      try {
        _pathname = escapeKey(decodeURI(parseURL(_path).pathname)).slice(0, 16) || "index";
      } catch {
        _pathname = "-";
      }
      const _hashedPath = `${_pathname}.${hash(_path)}`;
      const _headers = variableHeaderNames.map((header) => [header, event.node.req.headers[header]]).map(([name, value]) => `${escapeKey(name)}.${hash(value)}`);
      return [_hashedPath, ..._headers].join(":") + _methodSuffix;
    },
    validate: (entry) => {
      if (!entry.value) {
        return false;
      }
      if (entry.value.code >= 400) {
        return false;
      }
      if (entry.value.body === void 0) {
        return false;
      }
      if (entry.value.headers.etag === "undefined" || entry.value.headers["last-modified"] === "undefined") {
        return false;
      }
      if (!isCacheableResponse(entry.value.headers, variableHeaderNames)) {
        return false;
      }
      return true;
    },
    _removeStaleOnInvalid: (entry) => !!entry.value && !isCacheableResponse(entry.value.headers, variableHeaderNames),
    group: opts.group || "nitro/handlers",
    integrity: opts.integrity || hash([handler, opts])
  };
  const _resolveResponse = async (incomingEvent) => {
    const variableHeaders = {};
    for (const header of variableHeaderNames) {
      const value = incomingEvent.node.req.headers[header];
      if (value !== void 0) {
        variableHeaders[header] = value;
      }
    }
    const reqProxy = cloneWithProxy(incomingEvent.node.req, {
      headers: variableHeaders
    });
    const resHeaders = {};
    let _resSendBody;
    const resProxy = cloneWithProxy(incomingEvent.node.res, {
      statusCode: 200,
      writableEnded: false,
      writableFinished: false,
      headersSent: false,
      closed: false,
      getHeader(name) {
        return resHeaders[name];
      },
      setHeader(name, value) {
        resHeaders[name] = value;
        return this;
      },
      getHeaderNames() {
        return Object.keys(resHeaders);
      },
      hasHeader(name) {
        return name in resHeaders;
      },
      removeHeader(name) {
        delete resHeaders[name];
      },
      appendHeader(name, value) {
        const values = [resHeaders[name], value].flat().filter((v) => v !== void 0).map(String);
        resHeaders[name] = values.length === 1 ? values[0] : values;
        return this;
      },
      getHeaders() {
        return resHeaders;
      },
      end(chunk, arg2, arg3) {
        if (typeof chunk === "string") {
          _resSendBody = chunk;
        }
        if (typeof arg2 === "function") {
          arg2();
        }
        if (typeof arg3 === "function") {
          arg3();
        }
        return this;
      },
      write(chunk, arg2, arg3) {
        if (typeof chunk === "string") {
          _resSendBody = chunk;
        }
        if (typeof arg2 === "function") {
          arg2(void 0);
        }
        if (typeof arg3 === "function") {
          arg3();
        }
        return true;
      },
      writeHead(statusCode, headers2) {
        this.statusCode = statusCode;
        if (headers2) {
          if (Array.isArray(headers2) || typeof headers2 === "string") {
            throw new TypeError("Raw headers  is not supported.");
          }
          for (const header in headers2) {
            const value = headers2[header];
            if (value !== void 0) {
              this.setHeader(header, value);
            }
          }
        }
        return this;
      }
    });
    const event = createEvent(reqProxy, resProxy);
    event._path = incomingEvent._path;
    event.fetch = (url, fetchOptions) => fetchWithEvent(event, url, fetchOptions, {
      fetch: useNitroApp().localFetch
    });
    event.$fetch = (url, fetchOptions) => fetchWithEvent(event, url, fetchOptions, {
      fetch: globalThis.$fetch
    });
    event.waitUntil = incomingEvent.waitUntil;
    event.context = incomingEvent.context;
    event.context.cache = {
      options: _opts
    };
    const body = await handler(event) || _resSendBody;
    const headers = event.node.res.getHeaders();
    headers.etag = String(headers.Etag || headers.etag || `W/"${hash(body)}"`);
    headers["last-modified"] = String(
      headers["Last-Modified"] || headers["last-modified"] || (/* @__PURE__ */ new Date()).toUTCString()
    );
    const cacheControl = [];
    if (!isCacheableResponse(headers, variableHeaderNames)) ; else if (opts.swr) {
      if (opts.maxAge) {
        cacheControl.push(`s-maxage=${opts.maxAge}`);
      }
      if (opts.staleMaxAge) {
        cacheControl.push(`stale-while-revalidate=${opts.staleMaxAge}`);
      } else {
        cacheControl.push("stale-while-revalidate");
      }
    } else if (opts.maxAge) {
      cacheControl.push(`max-age=${opts.maxAge}`);
    }
    if (cacheControl.length > 0) {
      headers["cache-control"] = cacheControl.join(", ");
    }
    const cacheEntry = {
      code: event.node.res.statusCode,
      headers,
      body
    };
    responseOrigins.set(cacheEntry, incomingEvent);
    return cacheEntry;
  };
  const _cachedHandler = cachedFunction(
    // Anonymous wrapper keeps the default cache name (`fn.name` fallback) unchanged
    (event) => _resolveResponse(event),
    _opts
  );
  return defineEventHandler(async (event) => {
    if (event.method !== "GET" && event.method !== "HEAD" || event.node.req.headers.range !== void 0) {
      return handler(event);
    }
    if (opts.headersOnly) {
      if (handleCacheHeaders(event, { maxAge: opts.maxAge })) {
        return;
      }
      return handler(event);
    }
    let response = await _cachedHandler(
      event
    );
    let isCacheable = isCacheableResponse(
      response.headers,
      variableHeaderNames
    );
    if (!isCacheable && responseOrigins.get(response) !== event) {
      response = await _resolveResponse(event);
      isCacheable = isCacheableResponse(response.headers, variableHeaderNames);
    }
    if (event.node.res.headersSent || event.node.res.writableEnded) {
      return response.body;
    }
    const isOrigin = responseOrigins.get(response) === event;
    if (isCacheable && handleCacheHeaders(event, {
      modifiedTime: new Date(response.headers["last-modified"]),
      etag: response.headers.etag,
      maxAge: opts.maxAge
    })) {
      return;
    }
    event.node.res.statusCode = response.code;
    for (const name in response.headers) {
      const value = response.headers[name];
      if (name.toLowerCase() === "set-cookie") {
        if (isOrigin && value !== void 0) {
          event.node.res.appendHeader(
            name,
            splitCookiesString(value)
          );
        }
      } else {
        if (value !== void 0) {
          event.node.res.setHeader(name, value);
        }
      }
    }
    return response.body;
  });
}
const responseOrigins = /* @__PURE__ */ new WeakMap();
function getHeaderValue(headers, name) {
  const values = [];
  for (const key in headers) {
    if (key.toLowerCase() === name) {
      const value = headers[key];
      if (value !== void 0) {
        values.push(Array.isArray(value) ? value.join(", ") : String(value));
      }
    }
  }
  return values.length > 0 ? values.join(", ") : void 0;
}
const VARY_IGNORED_HEADERS = /* @__PURE__ */ new Set(["accept-encoding"]);
function isCacheableResponse(headers, variableHeaderNames) {
  if (getHeaderValue(headers, "set-cookie") !== void 0) {
    return false;
  }
  const cacheControl = getHeaderValue(headers, "cache-control");
  if (cacheControl && /(?:^|[\s,])(?:private|no-store|no-cache)(?:$|[\s,=])/i.test(cacheControl)) {
    return false;
  }
  const vary = getHeaderValue(headers, "vary");
  if (vary) {
    for (const _name of vary.split(",")) {
      const name = _name.trim().toLowerCase();
      if (!name || VARY_IGNORED_HEADERS.has(name)) {
        continue;
      }
      if (name === "*" || !variableHeaderNames.includes(name)) {
        return false;
      }
    }
  }
  return true;
}
function cloneWithProxy(obj, overrides) {
  return new Proxy(obj, {
    get(target, property, receiver) {
      if (property in overrides) {
        return overrides[property];
      }
      return Reflect.get(target, property, receiver);
    },
    set(target, property, value, receiver) {
      if (property in overrides) {
        overrides[property] = value;
        return true;
      }
      return Reflect.set(target, property, value, receiver);
    }
  });
}
const cachedEventHandler = defineCachedEventHandler;

function klona(x) {
	if (typeof x !== 'object') return x;

	var k, tmp, str=Object.prototype.toString.call(x);

	if (str === '[object Object]') {
		if (x.constructor !== Object && typeof x.constructor === 'function') {
			tmp = new x.constructor();
			for (k in x) {
				if (x.hasOwnProperty(k) && tmp[k] !== x[k]) {
					tmp[k] = klona(x[k]);
				}
			}
		} else {
			tmp = {}; // null
			for (k in x) {
				if (k === '__proto__') {
					Object.defineProperty(tmp, k, {
						value: klona(x[k]),
						configurable: true,
						enumerable: true,
						writable: true,
					});
				} else {
					tmp[k] = klona(x[k]);
				}
			}
		}
		return tmp;
	}

	if (str === '[object Array]') {
		k = x.length;
		for (tmp=Array(k); k--;) {
			tmp[k] = klona(x[k]);
		}
		return tmp;
	}

	if (str === '[object Set]') {
		tmp = new Set;
		x.forEach(function (val) {
			tmp.add(klona(val));
		});
		return tmp;
	}

	if (str === '[object Map]') {
		tmp = new Map;
		x.forEach(function (val, key) {
			tmp.set(klona(key), klona(val));
		});
		return tmp;
	}

	if (str === '[object Date]') {
		return new Date(+x);
	}

	if (str === '[object RegExp]') {
		tmp = new RegExp(x.source, x.flags);
		tmp.lastIndex = x.lastIndex;
		return tmp;
	}

	if (str === '[object DataView]') {
		return new x.constructor( klona(x.buffer) );
	}

	if (str === '[object ArrayBuffer]') {
		return x.slice(0);
	}

	// ArrayBuffer.isView(x)
	// ~> `new` bcuz `Buffer.slice` => ref
	if (str.slice(-6) === 'Array]') {
		return new x.constructor(x);
	}

	return x;
}

const inlineAppConfig = {};



const appConfig = defuFn(inlineAppConfig);

const NUMBER_CHAR_RE = /\d/;
const STR_SPLITTERS = ["-", "_", "/", "."];
function isUppercase(char = "") {
  if (NUMBER_CHAR_RE.test(char)) {
    return void 0;
  }
  return char !== char.toLowerCase();
}
function splitByCase(str, separators) {
  const splitters = STR_SPLITTERS;
  const parts = [];
  if (!str || typeof str !== "string") {
    return parts;
  }
  let buff = "";
  let previousUpper;
  let previousSplitter;
  for (const char of str) {
    const isSplitter = splitters.includes(char);
    if (isSplitter === true) {
      parts.push(buff);
      buff = "";
      previousUpper = void 0;
      continue;
    }
    const isUpper = isUppercase(char);
    if (previousSplitter === false) {
      if (previousUpper === false && isUpper === true) {
        parts.push(buff);
        buff = char;
        previousUpper = isUpper;
        continue;
      }
      if (previousUpper === true && isUpper === false && buff.length > 1) {
        const lastChar = buff.at(-1);
        parts.push(buff.slice(0, Math.max(0, buff.length - 1)));
        buff = lastChar + char;
        previousUpper = isUpper;
        continue;
      }
    }
    buff += char;
    previousUpper = isUpper;
    previousSplitter = isSplitter;
  }
  parts.push(buff);
  return parts;
}
function kebabCase(str, joiner) {
  return str ? (Array.isArray(str) ? str : splitByCase(str)).map((p) => p.toLowerCase()).join(joiner) : "";
}
function snakeCase(str) {
  return kebabCase(str || "", "_");
}

const envKeys = /* @__PURE__ */ new Map();
const MAX_ENV_KEYS = 5e3;
function toEnvKey(key) {
  let envKey = envKeys.get(key);
  if (envKey === void 0) {
    envKey = snakeCase(key).toUpperCase();
    if (envKeys.size < MAX_ENV_KEYS) {
      envKeys.set(key, envKey);
    }
  }
  return envKey;
}
function getEnv(key, opts) {
  const envKey = toEnvKey(key);
  return destr(
    process.env[opts.prefix + envKey] ?? process.env[opts.altPrefix + envKey]
  );
}
function _isObject(input) {
  return typeof input === "object" && !Array.isArray(input);
}
function applyEnv(obj, opts, parentKey = "") {
  for (const key in obj) {
    const subKey = parentKey ? `${parentKey}_${key}` : key;
    const envValue = getEnv(subKey, opts);
    if (_isObject(obj[key])) {
      if (_isObject(envValue)) {
        obj[key] = { ...obj[key], ...envValue };
        applyEnv(obj[key], opts, subKey);
      } else if (envValue === void 0) {
        applyEnv(obj[key], opts, subKey);
      } else {
        obj[key] = envValue ?? obj[key];
      }
    } else {
      obj[key] = envValue ?? obj[key];
    }
    if (opts.envExpansion && typeof obj[key] === "string") {
      obj[key] = _expandFromEnv(obj[key]);
    }
  }
  return obj;
}
const envExpandRx = /\{\{([^{}]*)\}\}/g;
function _expandFromEnv(value) {
  return value.replace(envExpandRx, (match, key) => {
    return process.env[key] || match;
  });
}

const _inlineRuntimeConfig = {
  "app": {
    "baseURL": "/",
    "buildId": "f3ab6a18-c58f-4702-93d8-0f0f2b9b6f6b",
    "buildAssetsDir": "/_nuxt/",
    "cdnURL": ""
  },
  "nitro": {
    "envPrefix": "NUXT_",
    "routeRules": {
      "/__nuxt_error": {
        "cache": false
      },
      "/index.html": {
        "redirect": {
          "to": "/",
          "statusCode": 301
        }
      },
      "/players/**": {
        "headers": {
          "x-robots-tag": "noindex",
          "cache-control": "no-store"
        }
      },
      "/inventory": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex"
        }
      },
      "/leaderboard": {
        "headers": {
          "cache-control": "no-store"
        }
      },
      "/favorites": {
        "headers": {
          "x-robots-tag": "noindex"
        }
      },
      "/favorites/**": {
        "headers": {
          "x-robots-tag": "noindex"
        }
      },
      "/admin": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex"
        }
      },
      "/admin/**": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex"
        }
      },
      "/privacy-settings": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/login": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/register": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/forgot-password": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/verify-email": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/reset-password": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/change-password": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/account": {
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/_nuxt/builds/meta/**": {
        "headers": {
          "cache-control": "public, max-age=31536000, immutable"
        }
      },
      "/_nuxt/builds/**": {
        "headers": {
          "cache-control": "public, max-age=1, immutable"
        }
      },
      "/_nuxt/**": {
        "headers": {
          "cache-control": "public, max-age=31536000, immutable"
        }
      },
      "/index.html/_payload.json": {
        "ssr": true,
        "redirect": {
          "to": "/",
          "statusCode": 301
        }
      },
      "/inventory/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex"
        }
      },
      "/leaderboard/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "no-store"
        }
      },
      "/favorites/_payload.json": {
        "ssr": true,
        "headers": {
          "x-robots-tag": "noindex"
        }
      },
      "/admin/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex"
        }
      },
      "/privacy-settings/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/login/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/register/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/forgot-password/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/verify-email/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/reset-password/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/change-password/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      },
      "/account/_payload.json": {
        "ssr": true,
        "headers": {
          "cache-control": "private, no-store",
          "x-robots-tag": "noindex",
          "referrer-policy": "no-referrer"
        }
      }
    }
  },
  "appSecret": "",
  "public": {
    "adminOrigin": "https://admin.gora.digital",
    "apiOrigin": "https://api.gora.digital",
    "buildNumber": "88"
  }
};
const envOptions = {
  prefix: "NITRO_",
  altPrefix: _inlineRuntimeConfig.nitro.envPrefix ?? process.env.NITRO_ENV_PREFIX ?? "_",
  envExpansion: _inlineRuntimeConfig.nitro.envExpansion ?? process.env.NITRO_ENV_EXPANSION ?? false
};
const _sharedRuntimeConfig = _deepFreeze(
  applyEnv(klona(_inlineRuntimeConfig), envOptions)
);
function useRuntimeConfig(event) {
  if (!event) {
    return _sharedRuntimeConfig;
  }
  if (event.context.nitro.runtimeConfig) {
    return event.context.nitro.runtimeConfig;
  }
  const runtimeConfig = klona(_inlineRuntimeConfig);
  applyEnv(runtimeConfig, envOptions);
  event.context.nitro.runtimeConfig = runtimeConfig;
  return runtimeConfig;
}
_deepFreeze(klona(appConfig));
function _deepFreeze(object) {
  const propNames = Object.getOwnPropertyNames(object);
  for (const name of propNames) {
    const value = object[name];
    if (value && typeof value === "object") {
      _deepFreeze(value);
    }
  }
  return Object.freeze(object);
}
new Proxy(/* @__PURE__ */ Object.create(null), {
  get: (_, prop) => {
    console.warn(
      "Please use `useRuntimeConfig()` instead of accessing config directly."
    );
    const runtimeConfig = useRuntimeConfig();
    if (prop in runtimeConfig) {
      return runtimeConfig[prop];
    }
    return void 0;
  }
});

function createContext(opts = {}) {
  let currentInstance;
  let isSingleton = false;
  const checkConflict = (instance) => {
    if (currentInstance && currentInstance !== instance) {
      throw new Error("Context conflict");
    }
  };
  let als;
  if (opts.asyncContext) {
    const _AsyncLocalStorage = opts.AsyncLocalStorage || globalThis.AsyncLocalStorage;
    if (_AsyncLocalStorage) {
      als = new _AsyncLocalStorage();
    } else {
      console.warn("[unctx] `AsyncLocalStorage` is not provided.");
    }
  }
  const _getCurrentInstance = () => {
    if (als) {
      const instance = als.getStore();
      if (instance !== void 0) {
        return instance;
      }
    }
    return currentInstance;
  };
  return {
    use: () => {
      const _instance = _getCurrentInstance();
      if (_instance === void 0) {
        throw new Error("Context is not available");
      }
      return _instance;
    },
    tryUse: () => {
      return _getCurrentInstance();
    },
    set: (instance, replace) => {
      if (!replace) {
        checkConflict(instance);
      }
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
        return als ? als.run(instance, callback) : callback();
      } finally {
        if (!isSingleton) {
          currentInstance = void 0;
        }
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
        const r = als ? als.run(instance, callback) : callback();
        if (!isSingleton) {
          currentInstance = void 0;
        }
        return await r;
      } finally {
        asyncHandlers.delete(onLeave);
      }
    }
  };
}
function createNamespace(defaultOpts = {}) {
  const contexts = {};
  return {
    get(key, opts = {}) {
      if (!contexts[key]) {
        contexts[key] = createContext({ ...defaultOpts, ...opts });
      }
      return contexts[key];
    }
  };
}
const _globalThis = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof global !== "undefined" ? global : {};
const globalKey = "__unctx__";
const defaultNamespace = _globalThis[globalKey] || (_globalThis[globalKey] = createNamespace());
const getContext = (key, opts = {}) => defaultNamespace.get(key, opts);
const asyncHandlersKey = "__unctx_async_handlers__";
const asyncHandlers = _globalThis[asyncHandlersKey] || (_globalThis[asyncHandlersKey] = /* @__PURE__ */ new Set());

getContext("nitro-app", {
  asyncContext: false,
  AsyncLocalStorage: void 0
});

const MAX_DECODE_PASSES = 8;
const PERCENT_ESCAPE_RE = /%([\da-f]{2})/gi;
const HAS_PERCENT_ESCAPE_RE = /%[\da-f]{2}/i;
function canonicalizePath(pathname) {
  let path = pathname;
  for (let pass = 0; HAS_PERCENT_ESCAPE_RE.test(path); pass++) {
    if (pass >= MAX_DECODE_PASSES) {
      return void 0;
    }
    path = path.replace(
      PERCENT_ESCAPE_RE,
      (_, hex) => String.fromCharCode(Number.parseInt(hex, 16))
    );
  }
  const segments = [];
  for (const segment of path.replace(/\\/g, "/").split("/")) {
    if (segment === "" || segment === ".") {
      continue;
    }
    if (segment === "..") {
      segments.pop();
      continue;
    }
    segments.push(segment);
  }
  return "/" + segments.join("/");
}
function whatwgPathname(pathname) {
  try {
    return new URL(pathname, "http://_").pathname;
  } catch {
    return void 0;
  }
}
const READINGS = [
  (p) => canonicalizePath(p),
  (p) => {
    const whatwg = whatwgPathname(p);
    return whatwg === void 0 ? void 0 : canonicalizePath(whatwg);
  }
];
function getPathReadings(pathname) {
  return [.../* @__PURE__ */ new Set([pathname, ...READINGS.map((read) => read(pathname))])];
}
function isPathInScope(pathname, base) {
  if (!base || base === "/") {
    return true;
  }
  for (const read of READINGS) {
    const canonicalBase = read(base);
    const canonical = read(pathname);
    if (canonicalBase === void 0 || canonical === void 0) {
      return false;
    }
    if (canonicalBase === "/") {
      continue;
    }
    if (canonical !== canonicalBase && !canonical.startsWith(canonicalBase + "/")) {
      return false;
    }
  }
  return true;
}
function isTargetInScope(target, targetBase) {
  return isPathInScope(
    parseURL(target).pathname || "/",
    parseURL(targetBase).pathname || ""
  );
}
const LEADING_SEPARATORS_RE = (
  // eslint-disable-next-line no-control-regex
  /^(?:[\u0000-\u0020/\\]|%(?:2f|5c|[01][\da-f]|20))+/i
);
function normalizeRedirectPath(path) {
  return path.replace(LEADING_SEPARATORS_RE, "/");
}
function resolveRedirectTarget(path, to, stripBase) {
  if (!to.endsWith("/**")) {
    return path.includes("?") ? withQuery(to, getQuery(path)) : to;
  }
  let targetPath = path;
  if (stripBase) {
    if (!isPathInScope(path.split("?")[0], stripBase)) {
      return void 0;
    }
    targetPath = withoutBase(targetPath, stripBase);
  }
  targetPath = normalizeRedirectPath(targetPath);
  const targetBase = to.slice(0, -3);
  if (targetBase && targetBase !== "/" && !isPathInScope(joinURL("/_", targetPath.split("?")[0]), "/_")) {
    return void 0;
  }
  let target = joinURL(targetBase, targetPath);
  if (!targetBase || targetBase === "/") {
    target = normalizeRedirectPath(target);
    if (!target.startsWith("/")) {
      target = "/" + target;
    }
  }
  if (!isTargetInScope(target, targetBase)) {
    return void 0;
  }
  return target;
}

const config = useRuntimeConfig();
const _routeRulesMatcher = toRouteMatcher(
  createRouter$1({ routes: config.nitro.routeRules })
);
const _caseInsensitiveMatcher = toRouteMatcher(
  createRouter$1({
    routes: createCaseInsensitiveRoutes(config.nitro.routeRules)
  })
);
function createCaseInsensitiveRoutes(routeRules = {}) {
  const routes = {};
  for (const [key, rules] of Object.entries(routeRules)) {
    const route = routes[key.toLowerCase()] ||= {};
    for (const rule of ["cache", "isr"]) {
      if (rules[rule] !== void 0 && route[rule] !== false) {
        route[rule] = rules[rule];
      }
    }
  }
  return routes;
}
function createRouteRulesHandler(ctx) {
  return eventHandler((event) => {
    const routeRules = getRouteRules$1(event);
    if (routeRules.headers) {
      setHeaders(event, routeRules.headers);
      if (Object.keys(routeRules.headers).some(
        (name) => name.toLowerCase() === "cache-control"
      )) {
        event.context._nitro.routeRulesCacheControl = getResponseHeader(
          event,
          "cache-control"
        );
      }
    }
    if (routeRules.redirect) {
      const target = resolveRedirectTarget(
        event.path,
        routeRules.redirect.to,
        routeRules.redirect._redirectStripBase
      );
      if (target === void 0) {
        throw createError$1({ statusCode: 400 });
      }
      return sendRedirect(event, target, routeRules.redirect.statusCode);
    }
    if (routeRules.proxy) {
      const target = resolveRuleTarget(
        event,
        routeRules.proxy.to,
        routeRules.proxy._proxyStripBase
      );
      return proxyRequest(event, target, {
        fetch: ctx.localFetch,
        ...routeRules.proxy
      });
    }
  });
}
function resolveRuleTarget(event, to, stripBase) {
  if (!to.endsWith("/**")) {
    if (event.path.includes("?")) {
      return withQuery(to, getQuery(event.path));
    }
    return to;
  }
  const targetBase = to.slice(0, -3);
  let targetPath = event.path;
  if (stripBase) {
    if (!isPathInScope(event.path.split("?")[0], stripBase)) {
      throw createError$1({ statusCode: 400 });
    }
    targetPath = withoutBase(targetPath, stripBase);
  } else if (targetPath.startsWith("//")) {
    targetPath = targetPath.replace(/^\/+/, "/");
  }
  const target = joinURL(targetBase, targetPath);
  if (!isTargetInScope(target, targetBase)) {
    throw createError$1({ statusCode: 400 });
  }
  return target;
}
function getRouteRulesPath(event) {
  event.context._nitro = event.context._nitro || {};
  if (event.context._nitro.routeRulesPath === void 0) {
    event.context._nitro.routeRulesPath = withoutBase(
      event.path.split("?")[0],
      useRuntimeConfig().app.baseURL
    );
  }
  return event.context._nitro.routeRulesPath;
}
function getRouteRules$1(event) {
  event.context._nitro = event.context._nitro || {};
  if (!event.context._nitro.routeRules) {
    event.context._nitro.routeRules = getRouteRulesForPath(
      getRouteRulesPath(event)
    );
  }
  return event.context._nitro.routeRules;
}
function getRouteCacheRule(event) {
  const cache = getRouteRules$1(event).cache;
  if (!cache || isRouteRuleDisabled(getRouteRulesPath(event), "cache")) {
    return void 0;
  }
  return cache;
}
function isRouteRuleDisabled(path, rule) {
  for (const reading of getPathReadings(path)) {
    if (reading === void 0 || getRouteRulesForPath(reading)[rule] === false || _getCaseInsensitiveRules(reading)[rule] === false) {
      return true;
    }
  }
  return false;
}
function _getCaseInsensitiveRules(path) {
  return defu(
    {},
    ..._caseInsensitiveMatcher.matchAll(path.toLowerCase()).reverse()
  );
}
function getRouteRulesForPath(path) {
  return defu({}, ..._routeRulesMatcher.matchAll(path).reverse());
}

function _captureError(error, type) {
  console.error(`[${type}]`, error);
  useNitroApp().captureError(error, { tags: [type] });
}
function trapUnhandledNodeErrors() {
  process.on(
    "unhandledRejection",
    (error) => _captureError(error, "unhandledRejection")
  );
  process.on(
    "uncaughtException",
    (error) => _captureError(error, "uncaughtException")
  );
}
function joinHeaders(value) {
  return Array.isArray(value) ? value.join(", ") : String(value);
}
function normalizeFetchResponse(response) {
  if (!response.headers.has("set-cookie")) {
    return response;
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: normalizeCookieHeaders(response.headers)
  });
}
function normalizeCookieHeader(header = "") {
  return splitCookiesString(joinHeaders(header));
}
function normalizeCookieHeaders(headers) {
  const outgoingHeaders = new Headers();
  for (const [name, header] of headers) {
    if (name === "set-cookie") {
      for (const cookie of normalizeCookieHeader(header)) {
        outgoingHeaders.append("set-cookie", cookie);
      }
    } else {
      outgoingHeaders.set(name, joinHeaders(header));
    }
  }
  return outgoingHeaders;
}

const headSymbol = "usehead";
function installHead(app, head) {
  app.config.globalProperties.$unhead = app.config.globalProperties.$head = head;
  app.provide(headSymbol, head);
}
// @__NO_SIDE_EFFECTS__
function vueInstall(head) {
  return (app) => installHead(app, head);
}

const VueResolver = /* @__PURE__ */ Object.assign(
  // unref reads a ref and returns anything else as it is, functions included;
  // Vue refs are always non-null objects, so skip unref for primitives and functions
  (_, value) => typeof value === "object" && value !== null ? unref(value) : value,
  // identity for plain non-reactive values, so SSR init entries keep
  // their precomputed fast path (see unhead/server createHead)
  { _static: true }
);

// @__NO_SIDE_EFFECTS__
function createHead(options = {}) {
  const head = createHead$1({
    ...options,
    propResolvers: [VueResolver]
  });
  head.install = vueInstall(head);
  return head;
}

const legacyPlugins = [DeprecationsPlugin, PromisesPlugin, TemplateParamsPlugin, AliasSortingPlugin];

const unheadOptions = {
  disableDefaults: true,
  plugins: legacyPlugins,
};

const renderSSRHeadOptions = {"omitLineBreaks":true};
const appComponentHead = [];

const NUXT_PRERENDER_NO_SSR_ROUTES = ["/index.html","/200.html","/404.html"];
const NUXT_NO_SCRIPTS_PATTERNS = [];
const NUXT_PAGE_PATTERNS = ["/admin/choices{/}?","/favorites/:project{/}?","/franchises/:slug{/}?","/games/:project{/}?","/legal/:document{/}?","/players/:publicId{/}?","/tests/:project{/}?","/account{/}?","/admin{/}?","/change-password{/}?","/favorites{/}?","/forgot-password{/}?","/franchises{/}?","/games{/}?","/inventory{/}?","/leaderboard{/}?","/login{/}?","/privacy-settings{/}?","/register{/}?","/reset-password{/}?","/shop{/}?","/tests{/}?","/verify-email{/}?","/versions{/}?","/","/index.html{/}?"];
const NUXT_SSR_STREAMING = false;
const appHead = {"meta":[{"name":"viewport","content":"width=device-width, initial-scale=1"},{"charset":"utf-8"},{"name":"theme-color","content":"#090b0f"}],"link":[{"rel":"icon","type":"image/svg+xml","href":"/favicon.svg"}],"style":[],"script":[],"noscript":[],"htmlAttrs":{"lang":"ru"}};
const appRootTag = "div";
const appRootAttrs = {"id":"__nuxt"};
const appTeleportTag = "div";
const appTeleportAttrs = {"id":"teleports"};
const appSpaLoaderTag = "div";
const appSpaLoaderAttrs = {"id":"__nuxt-loader"};
const appId = "nuxt-app";

// src/runtime/utils/error.ts
/**
* Nitro internal functions extracted from https://github.com/nitrojs/nitro/blob/v2/src/runtime/internal/utils.ts
*/
function isJsonRequest(event) {
	if (hasReqHeader(event, "accept", "text/html")) return false;
	return hasReqHeader(event, "accept", "application/json") || hasReqHeader(event, "user-agent", "curl/") || hasReqHeader(event, "user-agent", "httpie/") || hasReqHeader(event, "sec-fetch-mode", "cors") || event.path.startsWith("/api/") || event.path.endsWith(".json");
}
function hasReqHeader(event, name, includes) {
	const value = getRequestHeader(event, name);
	return !!(value && typeof value === "string" && value.toLowerCase().includes(includes));
}

// src/runtime/utils/event.ts
const ENC_PIPE_RE = /%7C/g;
const ENC_BRACKET_OPEN_RE = /%5B/g;
const ENC_BRACKET_CLOSE_RE = /%5D/g;
const ENC_ENC_SLASH_RE = /%252F/gi;
const HASH_RE = /#/g;
const QUESTION_MARK_RE = /\?/g;
const DOT_SEGMENT_RE = /(?:^|\/)\.{1,2}(?:\/|$)/;
function encodeEventPath(path) {
	const queryIndex = path.indexOf("?");
	if (queryIndex === -1) return encodeVueRouterPath(path);
	return encodeVueRouterPath(path.slice(0, queryIndex)) + path.slice(queryIndex);
}
function encodeVueRouterPath(path) {
	return encodeURI(path).replace(ENC_PIPE_RE, "|").replace(ENC_BRACKET_OPEN_RE, "[").replace(ENC_BRACKET_CLOSE_RE, "]").replace(HASH_RE, "%23").replace(QUESTION_MARK_RE, "%3F").replace(ENC_ENC_SLASH_RE, "%2F");
}
/**
* The response headers of an h3 v1 event, in the shape the renderer writes them in.
*
* Backed by the node response rather than a copy of it, so a header the app sets through
* h3 and a header the renderer sets are the same header, and both are sent.
*/
var NodeResponseHeaders = class {
	res;
	constructor(res) {
		this.res = res;
	}
	get(name) {
		const value = this.res.getHeader(name);
		if (value === void 0) return null;
		return Array.isArray(value) ? value.join(", ") : String(value);
	}
	has(name) {
		return this.res.hasHeader(name);
	}
	set(name, value) {
		this.res.setHeader(name, value);
	}
	append(name, value) {
		const existing = this.res.getHeader(name);
		if (existing === void 0) {
			this.res.setHeader(name, value);
			return;
		}
		this.res.setHeader(name, Array.isArray(existing) ? [...existing, value] : [String(existing), value]);
	}
	delete(name) {
		this.res.removeHeader(name);
	}
	getSetCookie() {
		const value = this.res.getHeader("set-cookie");
		if (value === void 0) return [];
		return Array.isArray(value) ? value.map(String) : [String(value)];
	}
	*entries() {
		const headers = this.res.getHeaders();
		for (const name of Object.keys(headers).sort()) {
			const value = headers[name];
			if (value === void 0) continue;
			if (name === "set-cookie" && Array.isArray(value)) for (const entry of value) yield [name, entry];
			else yield [name, Array.isArray(value) ? value.join(", ") : String(value)];
		}
	}
	*keys() {
		for (const [name] of this.entries()) yield name;
	}
	*values() {
		for (const [, value] of this.entries()) yield value;
	}
	forEach(callback, thisArg) {
		for (const [name, value] of this.entries()) callback.call(thisArg, value, name, this);
	}
	[Symbol.iterator]() {
		return this.entries();
	}
};
const WEB_PROPERTIES = /* @__PURE__ */ new Set([
	"req",
	"res",
	"url",
	"~app"
]);
const PAYLOAD_METHODS = /* @__PURE__ */ new Set([
	"PATCH",
	"POST",
	"PUT",
	"DELETE"
]);
const BODY_READ_METHODS = /* @__PURE__ */ new Set([
	"arrayBuffer",
	"blob",
	"bytes",
	"formData",
	"json",
	"text"
]);
const RAW_BODY = Symbol.for("h3RawBody");
const requestBodies = /* @__PURE__ */ new WeakMap();
/**
* The request in the web-standard shape, with every read of its body served from the bytes
* h3 v1 caches on the node request.
*
* A body read here and a `readBody(event)` elsewhere in the same request therefore resolve
* to the same bytes whichever happens first, and reading the request twice - directly, from
* a clone, or as a stream - resolves the same bytes each time rather than the second read
* finding a stream the first has drained.
*/
function toWebRequest(event) {
	const existing = event.web?.request;
	if (existing) return existing;
	const method = event.method;
	const url = getRequestURL(event, { xForwardedProto: false });
	if (!PAYLOAD_METHODS.has(method)) return new Request(url, {
		method,
		headers: event.headers,
		signal: toRequestSignal(event)
	});
	const request = new Request(url, {
		method,
		headers: event.headers,
		body: getRequestBody(event).stream(),
		signal: toRequestSignal(event),
		duplex: "half"
	});
	const copy = () => getRequestBody(event).read().then((body) => new Response(body, { headers: request.headers }));
	const buffered = new Proxy(request, { get(target, property) {
		if (property === "bodyUsed") return false;
		if (property === "body") return getRequestBody(event).stream();
		if (property === "clone") return () => buffered;
		if (typeof property === "string" && BODY_READ_METHODS.has(property)) return () => copy().then((response) => response[property]());
		const value = Reflect.get(target, property, target);
		return typeof value === "function" ? value.bind(target) : value;
	} });
	return buffered;
}
/**
* Aborts when the client disconnects before the response is finished, the same moment an h3 v1
* handler would catch with `event.node.req.on('close')`.
*/
function toRequestSignal(event) {
	const controller = new AbortController();
	const res = event.node?.res;
	if (typeof res?.once === "function") res.once("close", () => {
		if (!res.writableFinished) controller.abort();
	});
	return controller.signal;
}
/**
* The body of the request, shared by every view of it and by h3's own body helpers.
*
* An unread node request is read incrementally, only as far as a read of the body has
* requested, and the chunks are kept so that later reads resolve the same bytes. A body h3
* has already read, or one the request carries in memory, is served from h3.
*/
function getRequestBody(event) {
	const req = event.node.req;
	let body = requestBodies.get(req);
	if (!body) {
		const hasBody = Number.parseInt(req.headers["content-length"] || "") || /\bchunked\b/i.test(String(req.headers["transfer-encoding"] ?? ""));
		const readByH3 = event._requestBody || req[RAW_BODY] || req.rawBody || req.body;
		body = hasBody && !readByH3 ? toIncrementalBody(req) : toRawBody(event);
		requestBodies.set(req, body);
	}
	return body;
}
function toRawBody(event) {
	const read = () => readRawBody(event, false).then((body) => body ? new Uint8Array(body) : /* @__PURE__ */ new Uint8Array());
	return {
		read,
		stream: () => new ReadableStream({ async pull(controller) {
			const body = await read();
			if (body.byteLength) controller.enqueue(body);
			controller.close();
		} }, { highWaterMark: 0 })
	};
}
function toIncrementalBody(req) {
	const chunks = [];
	let source;
	let done = false;
	let pending;
	const readChunk = () => pending ??= (source ??= req[Symbol.asyncIterator]()).next().then((result) => {
		if (result.done) done = true;
		else chunks.push(result.value);
	}).finally(() => {
		pending = void 0;
	});
	const readAll = async () => {
		while (!done) await readChunk();
		return Buffer.concat(chunks);
	};
	Object.defineProperty(req, RAW_BODY, {
		configurable: true,
		get: readAll
	});
	return {
		read: () => readAll().then((body) => new Uint8Array(body)),
		stream: () => {
			let index = 0;
			return new ReadableStream({ async pull(controller) {
				while (index >= chunks.length && !done) await readChunk();
				if (index < chunks.length) controller.enqueue(new Uint8Array(chunks[index++]));
				else controller.close();
			} }, { highWaterMark: 0 });
		}
	};
}
const portableEvents = /* @__PURE__ */ new WeakMap();
/**
* The event a `nuxt/server` handler is given, in the web-standard shape.
*
* Both shapes are served from one object: `req`, `res`, `url` and `~app` resolve to the web
* view, everything else to the h3 v1 event, so h3's own helpers work on it too (they read
* `event.node`, not its deprecated `req`/`res` aliases). Cached per event, with the web view
* built on first access. `resolveURL` replaces how `url` is derived from the event's path.
*/
function toPortableEvent(event, resolveURL) {
	const cached = portableEvents.get(event);
	if (cached) return cached;
	let web;
	const portable = new Proxy(event, {
		get(target, property) {
			if (property === "~portable") return true;
			return WEB_PROPERTIES.has(property) ? (web ??= toWebView(event, resolveURL))[property] : Reflect.get(target, property, target);
		},
		set(target, property, value) {
			if (property === "url") {
				(web ??= toWebView(event, resolveURL)).url = value;
				return true;
			}
			return Reflect.set(target, property, value, target);
		},
		has(target, property) {
			return WEB_PROPERTIES.has(property) || Reflect.has(target, property);
		}
	});
	portableEvents.set(event, portable);
	return portable;
}
/**
* The Nuxt context a request nitro made to itself was fetched with: `node-mock-http` carries
* it on the mock request rather than in the h3 event's own context. A request that arrives
* over the network has none, whoever sent it.
*/
function getFetchedRequestContext(event) {
	return event.node.req.__unenv__?.nuxt;
}
/**
* The event the SSR renderer reads, which reaches the h3 v1 event itself through `~app`.
* Of the Nuxt context a request nitro made to itself was fetched with, only the error render
* flag carries over.
*
* Paths with `.` or `..` segments 404, as `url` would resolve them to a page other than the
* one `event.path` names.
*/
function toRequestEvent(event) {
	const queryIndex = event.path.indexOf("?");
	if (DOT_SEGMENT_RE.test(queryIndex === -1 ? event.path : event.path.slice(0, queryIndex))) throw createError$1({
		statusCode: 404,
		statusMessage: "Page Not Found"
	});
	const requestEvent = toWebView(event);
	if (getFetchedRequestContext(event)?.["~rendering-error"]) event.context.nuxt = {
		"~rendering-error": true,
		...event.context.nuxt
	};
	return requestEvent;
}
function resolveEventURL(event) {
	const url = new URL(`${getRequestProtocol(event, { xForwardedProto: false })}://${getRequestHost(event)}`);
	const path = encodeEventPath(event.path);
	const queryIndex = path.indexOf("?");
	url.pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
	url.search = queryIndex === -1 ? "" : path.slice(queryIndex);
	url.hash = "";
	return url;
}
/**
* Describe an h3 v1 event in the web-standard shape, rather than adapting it in place:
* `event.req` and `event.res` already name the node request and response, and that is the
* shape `useRequestEvent()` and the render hooks must keep seeing.
*
* Everything is resolved on access, and the response is backed by the node response rather
* than a copy of it, so a header the application sets through h3 and a header the renderer
* sets are the same header.
*/
function toWebView(event, resolveURL = () => resolveEventURL(event)) {
	const node = event.node;
	let request;
	let url;
	const res = {
		get status() {
			return node.res.statusCode;
		},
		set status(status) {
			node.res.statusCode = status;
		},
		get statusText() {
			return node.res.statusMessage;
		},
		set statusText(statusText) {
			node.res.statusMessage = statusText;
		},
		headers: new NodeResponseHeaders(node.res)
	};
	const requestEvent = {
		context: event.context,
		res,
		get req() {
			return request ??= toWebRequest(event);
		},
		get url() {
			return url ??= resolveURL();
		},
		set url(value) {
			url = value;
			event._path = node.req.url = value.pathname + value.search;
		}
	};
	requestEvent["~app"] = event;
	return requestEvent;
}

// src/runtime/handlers/error.ts
var error_default = async function errorhandler(error, event, { defaultHandler }) {
	if (event.handled) return;
	const isRenderingError = !!(event.context.nuxt?.["~rendering-error"] || getFetchedRequestContext(event)?.["~rendering-error"]);
	let errorCause;
	if (isJsonRequest(event)) {
		return;
	}
	const defaultRes = await defaultHandler(error, event, {
		json: true,
		silent: false
	});
	if ((error.status || error.statusCode || 500) === 404 && defaultRes.status === 302) {
		setResponseHeaders(event, defaultRes.headers);
		appendVary(event, "accept, sec-fetch-mode");
		setResponseStatus(event, defaultRes.status, defaultRes.statusText);
		return send(event, JSON.stringify(defaultRes.body, null, 2));
	}
	const errorObject = defaultRes.body;
	const url = new URL(errorObject.url);
	errorObject.url = withoutBase(url.pathname, useRuntimeConfig(event).app.baseURL) + url.search + url.hash;
	errorObject.message = error.unhandled ? errorObject.message || "Server Error" : error.message || errorObject.message || "Server Error";
	if (!error.unhandled) errorObject.data ||= error.data;
	errorObject.statusText ||= error.statusText || error.statusMessage;
	delete defaultRes.headers["content-type"];
	delete defaultRes.headers["content-security-policy"];
	setResponseHeaders(event, defaultRes.headers);
	appendVary(event, "accept, sec-fetch-mode");
	if (!isRenderingError) event.context.nuxt = {
		...event.context.nuxt,
		"~rendering-error": true
	};
	const res = isRenderingError ? null : await useNitroApp().localFetch(withQuery(joinURL(useRuntimeConfig(event).app.baseURL, "/__nuxt_error"), {
		...errorObject,
		...errorCause !== void 0
	}), {
		headers: event.headers,
		redirect: "manual",
		context: { nuxt: { "~rendering-error": true } }
	}).catch(() => null);
	if (event.handled) return;
	if (!res) {
		setResponseHeader(event, "Content-Type", "text/html;charset=UTF-8");
		const { template } = await import('../_/error-template.mjs');
		return send(event, template(errorObject));
	}
	let html = await res.text();
	for (const [header, value] of res.headers.entries()) {
		if (header === ERROR_PAGE_HEADER) continue;
		if (header === "set-cookie" || header === "x-nitro-prerender") {
			appendResponseHeader(event, header, value);
			continue;
		}
		setResponseHeader(event, header, value);
	}
	setResponseStatus(event, res.status && res.status !== 200 ? res.status : defaultRes.status, res.statusText || defaultRes.statusText);
	return send(event, html);
};
/** Set when the app's own error page could not render. */
const ERROR_PAGE_HEADER = "x-nuxt-error-page";
/**
* Add `value`'s tokens to the response `vary` header, keeping any already
* present. `*` absorbs everything else, since it means the response varies on
* all headers.
*/
function appendVary(event, value) {
	const incoming = parseVary(value);
	if (!incoming.length) return;
	const existing = parseVary(getResponseHeader(event, "vary"));
	if (existing.includes("*")) return;
	if (incoming.includes("*")) {
		setResponseHeader(event, "vary", "*");
		return;
	}
	const merged = existing.slice();
	for (const token of incoming) if (!merged.includes(token)) merged.push(token);
	setResponseHeader(event, "vary", merged.join(", "));
}
function parseVary(value) {
	return (Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : []).map((token) => token.trim().toLowerCase()).filter(Boolean);
}

function defineNitroErrorHandler(handler) {
  return handler;
}
function shouldDisableErrorCache(event, statusCode) {
  if (statusCode === 404) {
    return true;
  }
  const cacheControl = getResponseHeader(event, "cache-control");
  return !cacheControl || cacheControl === event.context._nitro?.routeRulesCacheControl;
}

const errorHandler$1 = defineNitroErrorHandler(
  function defaultNitroErrorHandler(error, event) {
    const res = defaultHandler(error, event);
    setResponseHeaders(event, res.headers);
    setResponseStatus(event, res.status, res.statusText);
    return send(event, JSON.stringify(res.body, null, 2));
  }
);
function defaultHandler(error, event, opts) {
  const isSensitive = error.unhandled || error.fatal;
  const statusCode = error.statusCode || 500;
  const statusMessage = error.statusMessage || "Server Error";
  const url = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true });
  if (statusCode === 404) {
    const baseURL = "/";
    if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
      const redirectTo = `${baseURL}${url.pathname.slice(1)}${url.search}`;
      return {
        status: 302,
        statusText: "Found",
        headers: { location: redirectTo },
        body: `Redirecting...`
      };
    }
  }
  if (isSensitive && !opts?.silent) {
    const tags = [error.unhandled && "[unhandled]", error.fatal && "[fatal]"].filter(Boolean).join(" ");
    console.error(`[request error] ${tags} [${event.method}] ${url}
`, error);
  }
  const headers = {
    "content-type": "application/json",
    // Prevent browser from guessing the MIME types of resources.
    "x-content-type-options": "nosniff",
    // Prevent error page from being embedded in an iframe
    "x-frame-options": "DENY",
    // Prevent browsers from sending the Referer header
    "referrer-policy": "no-referrer",
    // Disable the execution of any js
    "content-security-policy": "script-src 'none'; frame-ancestors 'none';"
  };
  setResponseStatus(event, statusCode, statusMessage);
  if (shouldDisableErrorCache(event, statusCode)) {
    headers["cache-control"] = "no-cache";
  }
  const body = {
    error: true,
    url: url.href,
    statusCode,
    statusMessage,
    message: isSensitive ? "Server Error" : error.message,
    data: isSensitive ? void 0 : error.data
  };
  return {
    status: statusCode,
    statusText: statusMessage,
    headers,
    body
  };
}

const errorHandlers = [error_default, errorHandler$1];

async function errorHandler(error, event) {
  for (const handler of errorHandlers) {
    try {
      await handler(error, event, { defaultHandler });
      if (event.handled) {
        return; // Response handled
      }
    } catch(error) {
      // Handler itself thrown, log and continue
      console.error(error);
    }
  }
  // H3 will handle fallback
}

const decodeRoutePath = function decodeRoutePath(path) {
	if (!path.includes("%")) return path;
	const queryIndex = path.indexOf("?");
	const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);
	try {
		return queryIndex === -1 ? decodeURI(pathname) : decodeURI(pathname) + path.slice(queryIndex);
	} catch {
		return path;
	}
};
const resolveRoutePathDotSegments = function resolveRoutePathDotSegments(path) {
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
const foldRouteCase = function foldRouteCase(path) {
	return path.replace(/[A-Z]+|[^\0-\x7F]/g, (char) => {
		if (char.charCodeAt(0) < 128) return char.toLowerCase();
		const upper = char.toUpperCase();
		if (upper.length !== 1 || upper.charCodeAt(0) < 128) return char;
		const lower = upper.toLowerCase();
		return lower.length === 1 && lower.toUpperCase() === upper ? lower : upper;
	});
};
const matchAllRouteRules = function matchAllRouteRules(match, path) {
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
const normalizePath = (path, fold) => {
  if (typeof path !== 'string') { return path }
  const decoded = decodeRoutePath(resolveRoutePathDotSegments(path));
  return fold ? foldRouteCase(decoded) : decoded
};
const normalizeRouteRulePath = path => normalizePath(path, true);

// src/runtime/utils/route-rules.ts
let matcher;
function getMatcher() {
	if (!matcher) {
		const routes = {};
		for (const [route, rules] of Object.entries(useRuntimeConfig().nitro?.routeRules || {})) routes[normalizeRouteRulePath(route)] = rules;
		matcher = toRouteMatcher(createRouter$1({ routes }));
	}
	return matcher;
}
/**
* Resolve the route rules for a path without the base URL. Keys and path are decoded,
* and case-folded unless routing is `sensitive`.
*/
function matchRouteRules(path) {
	return defu({}, ...matchAllRouteRules((path) => getMatcher().matchAll(normalizeRouteRulePath(path)), path).reverse());
}
const STRIP_BASE_KEYS = {
	redirect: "_redirectStripBase",
	proxy: "_proxyStripBase"
};
function withRequestStripBases(rules, path, baseURL) {
	for (const [name, key] of Object.entries(STRIP_BASE_KEYS)) {
		const options = rules[name];
		const stripBase = options?.[key];
		if (typeof stripBase !== "string") continue;
		const base = baseURL.replace(/\/$/, "") + stripBase;
		const rest = base.split("/").slice(1).reduce((remaining) => remaining.replace(/^(?:\/|%2f)+(?:(?!%2f)[^/])*/i, ""), path);
		const prefix = path.slice(0, path.length - rest.length);
		if (prefix !== stripBase && normalizeRouteRulePath(prefix.replace(/%2f/gi, "/").replace(/\/{2,}/g, "/")) === normalizeRouteRulePath(base)) rules[name] = {
			...options,
			[key]: prefix
		};
	}
	return rules;
}
/**
* Resolve the route rules for a request, as {@link matchRouteRules} does for its path. The
* strip base of a wildcard `redirect` or `proxy` rule is taken from the request path.
*/
function resolveRequestRouteRules(event) {
	const path = event.path.split("?")[0];
	const baseURL = useRuntimeConfig().app.baseURL;
	return withRequestStripBases(matchRouteRules(withoutBase(path, baseURL)), path, baseURL);
}
/** The route rules for a request, reusing those already resolved for it. */
function getRouteRules(event) {
	const context = event.context._nitro ||= {};
	return context.routeRules ||= resolveRequestRouteRules(event);
}

// src/runtime/plugins/route-rules.ts
var route_rules_default = (nitroApp) => {
	nitroApp.hooks.hook("request", (event) => {
		event.context._nitro ||= {};
		event.context._nitro.routeRules = resolveRequestRouteRules(event);
	});
};

const plugins = [
  route_rules_default
];

const assets = {
  "/favicon.svg": {
    "type": "image/svg+xml",
    "etag": "\"305-i4gc0aKFfSAvpCAyNFgvpfr4TfE\"",
    "mtime": "2027-01-01T11:17:07.628Z",
    "size": 773,
    "path": "../public/favicon.svg"
  },
  "/gora.svg": {
    "type": "image/svg+xml",
    "etag": "\"102e-ShgTreuWzioOy/qGOcwWXK0CwXc\"",
    "mtime": "2027-01-01T11:17:07.628Z",
    "size": 4142,
    "path": "../public/gora.svg"
  },
  "/release.json": {
    "type": "application/json",
    "etag": "\"48-GHB9GXhx/hqMS2gE1J76N77ISjc\"",
    "mtime": "2027-01-01T11:17:07.628Z",
    "size": 72,
    "path": "../public/release.json"
  },
  "/art/ascent-forest.webp": {
    "type": "image/webp",
    "etag": "\"3cb04-4fTbxPBWn4H3IuN2gJ4YhXdPOrc\"",
    "mtime": "2027-01-01T11:17:07.606Z",
    "size": 248580,
    "path": "../public/art/ascent-forest.webp"
  },
  "/art/ascent-mine.webp": {
    "type": "image/webp",
    "etag": "\"30696-8bVB06z9nH8AfWL6hEgm+QWJJIE\"",
    "mtime": "2027-01-01T11:17:07.608Z",
    "size": 198294,
    "path": "../public/art/ascent-mine.webp"
  },
  "/art/ascent-lava.webp": {
    "type": "image/webp",
    "etag": "\"30d26-UgLbsU4QFPx4Ltn00iRPaTYFh1Q\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 199974,
    "path": "../public/art/ascent-lava.webp"
  },
  "/art/ascent-night.webp": {
    "type": "image/webp",
    "etag": "\"2723a-D5kLtvqpfOu+rAz1DigcvQheLxM\"",
    "mtime": "2027-01-01T11:17:07.608Z",
    "size": 160314,
    "path": "../public/art/ascent-night.webp"
  },
  "/art/ascent.webp": {
    "type": "image/webp",
    "etag": "\"2c354-fm8vawjrsrIVWIcEWql5AANRTR0\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 181076,
    "path": "../public/art/ascent.webp"
  },
  "/art/cinema.webp": {
    "type": "image/webp",
    "etag": "\"f400-2Boinp1soPUbQdaI8HJmrdO+Cpk\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 62464,
    "path": "../public/art/cinema.webp"
  },
  "/art/choices.webp": {
    "type": "image/webp",
    "etag": "\"2d852-1kJ8oUnxsv+4oPZJ1aeFRzTTJYc\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 186450,
    "path": "../public/art/choices.webp"
  },
  "/art/color.webp": {
    "type": "image/webp",
    "etag": "\"14f92-ZF6H4xzpM9DBKOsX2ur9jb2jRJo\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 85906,
    "path": "../public/art/color.webp"
  },
  "/art/duel.webp": {
    "type": "image/webp",
    "etag": "\"1f048-xoiDFpovslKzzwo8v7K5ftQrWYA\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 127048,
    "path": "../public/art/duel.webp"
  },
  "/art/interface.webp": {
    "type": "image/webp",
    "etag": "\"16398-lCL2EvKPO/14i4KRhtdSI7jOA+w\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 91032,
    "path": "../public/art/interface.webp"
  },
  "/art/goat-404.webp": {
    "type": "image/webp",
    "etag": "\"37350-zCqlwwP8zzXcKfO7CBv965xU5+E\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 226128,
    "path": "../public/art/goat-404.webp"
  },
  "/art/memory.webp": {
    "type": "image/webp",
    "etag": "\"ce64-sGbWCNuDPuE3qXm3/XdoSmJo4AI\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 52836,
    "path": "../public/art/memory.webp"
  },
  "/art/goat-503.webp": {
    "type": "image/webp",
    "etag": "\"3db3c-UVkqoc9nbv1lCPYbSQ4xfXsLyTQ\"",
    "mtime": "2027-01-01T11:17:07.609Z",
    "size": 252732,
    "path": "../public/art/goat-503.webp"
  },
  "/art/raid.webp": {
    "type": "image/webp",
    "etag": "\"17e24-yayrsqZnY4Hkh4dzbKEdsjYqXYM\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 97828,
    "path": "../public/art/raid.webp"
  },
  "/cosmetics/citadel-common-frame.png": {
    "type": "image/png",
    "etag": "\"5aa1-6lu07uc/3fdmVlXHxtLezbUOPzA\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 23201,
    "path": "../public/cosmetics/citadel-common-frame.png"
  },
  "/art/start.webp": {
    "type": "image/webp",
    "etag": "\"11afe-CeGrkF89pgcSmfvwVwkKzPWfq9E\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 72446,
    "path": "../public/art/start.webp"
  },
  "/cosmetics/citadel-common-scene.png": {
    "type": "image/png",
    "etag": "\"94e7-wblBa2SsmggFlz69leUIvK7uoZo\"",
    "mtime": "2027-01-01T11:17:07.606Z",
    "size": 38119,
    "path": "../public/cosmetics/citadel-common-scene.png"
  },
  "/cosmetics/citadel-epic-frame.png": {
    "type": "image/png",
    "etag": "\"5ca6-nSay0oJJLDP6ARvjSMx1GGNTQlg\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 23718,
    "path": "../public/cosmetics/citadel-epic-frame.png"
  },
  "/art/mountain.webp": {
    "type": "image/webp",
    "etag": "\"4337e-+cRjbWFTHxYEBSCNXWo18VEWc+o\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 275326,
    "path": "../public/art/mountain.webp"
  },
  "/cosmetics/citadel-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"6343-K85jR5WHkrpKHGvHJUBBhMt5Sjw\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 25411,
    "path": "../public/cosmetics/citadel-legendary-frame.png"
  },
  "/cosmetics/citadel-epic-scene.png": {
    "type": "image/png",
    "etag": "\"9aca-GNE3sQxaDPLmyZw8ttl3pu7HTOM\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 39626,
    "path": "../public/cosmetics/citadel-epic-scene.png"
  },
  "/cosmetics/citadel-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"9a25-dnIPHilcdThC0I3LXSAapdGmzIw\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 39461,
    "path": "../public/cosmetics/citadel-legendary-scene.png"
  },
  "/cosmetics/citadel-rare-frame.png": {
    "type": "image/png",
    "etag": "\"5625-YMO3GxwkGO/O29lqwJhCT2mQxvk\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 22053,
    "path": "../public/cosmetics/citadel-rare-frame.png"
  },
  "/cosmetics/citadel-rare-scene.png": {
    "type": "image/png",
    "etag": "\"9e0f-SNBSKKNTlJNgL80It/gUrAtm4TI\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 40463,
    "path": "../public/cosmetics/citadel-rare-scene.png"
  },
  "/cosmetics/citadel-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"5db1-kJSLzcLpV2AZ6yYm9VRdW81iIm8\"",
    "mtime": "2027-01-01T11:17:07.610Z",
    "size": 23985,
    "path": "../public/cosmetics/citadel-uncommon-frame.png"
  },
  "/cosmetics/citadel-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"991a-zVWkzoQfboZT8izbzzrmxsuoO0E\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 39194,
    "path": "../public/cosmetics/citadel-uncommon-scene.png"
  },
  "/cosmetics/forest-common-frame.png": {
    "type": "image/png",
    "etag": "\"36b-p1ltk9bBLi+1H0zif/dg/f6FpgU\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 875,
    "path": "../public/cosmetics/forest-common-frame.png"
  },
  "/cosmetics/forest-common-scene.png": {
    "type": "image/png",
    "etag": "\"960e-vBU0Q+FmizNCUfVUw0h0q0flfKY\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38414,
    "path": "../public/cosmetics/forest-common-scene.png"
  },
  "/cosmetics/forest-epic-frame.png": {
    "type": "image/png",
    "etag": "\"637-IEW6M/2V84wZumyoSBbpKu9lx4U\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1591,
    "path": "../public/cosmetics/forest-epic-frame.png"
  },
  "/cosmetics/forest-epic-scene.png": {
    "type": "image/png",
    "etag": "\"94d4-gezNzMBQZRYarEpoG9ATE0YXkxM\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38100,
    "path": "../public/cosmetics/forest-epic-scene.png"
  },
  "/cosmetics/forest-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"614-eyu9XLMxxVBENNWXIZuAaisNGJo\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1556,
    "path": "../public/cosmetics/forest-legendary-frame.png"
  },
  "/cosmetics/forest-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"96bd-er8X9nT/nzCnvpxIz7b7wJ0I+Dg\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38589,
    "path": "../public/cosmetics/forest-legendary-scene.png"
  },
  "/cosmetics/forest-rare-frame.png": {
    "type": "image/png",
    "etag": "\"47e-tVn9kgQvmR/tpO4NqwE22/nSNbk\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1150,
    "path": "../public/cosmetics/forest-rare-frame.png"
  },
  "/cosmetics/forest-rare-scene.png": {
    "type": "image/png",
    "etag": "\"975d-Y/2KTD46//+6strpDRaGGMArOtI\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38749,
    "path": "../public/cosmetics/forest-rare-scene.png"
  },
  "/cosmetics/forest-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"465-z9f8NFeQ3fTImD66m45lZWlQScw\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1125,
    "path": "../public/cosmetics/forest-uncommon-frame.png"
  },
  "/cosmetics/forest-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"9510-sp3r40uCtv/F3iUW99dugZ/d4IM\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38160,
    "path": "../public/cosmetics/forest-uncommon-scene.png"
  },
  "/cosmetics/frost-common-frame.png": {
    "type": "image/png",
    "etag": "\"51b-4lOd1Ssv6GBl3PI3ZPWav7llKZs\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1307,
    "path": "../public/cosmetics/frost-common-frame.png"
  },
  "/cosmetics/frost-common-scene.png": {
    "type": "image/png",
    "etag": "\"6163-kwkmK2f17dHMGJHP1lWfIzFNzYQ\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 24931,
    "path": "../public/cosmetics/frost-common-scene.png"
  },
  "/cosmetics/frost-epic-frame.png": {
    "type": "image/png",
    "etag": "\"8d1-bxfWHJAA9qYZf0HGSq8VmQqrHGY\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 2257,
    "path": "../public/cosmetics/frost-epic-frame.png"
  },
  "/cosmetics/frost-epic-scene.png": {
    "type": "image/png",
    "etag": "\"ceb9-hn5168Oe6lujdWWdTaXIX3fesGI\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 52921,
    "path": "../public/cosmetics/frost-epic-scene.png"
  },
  "/cosmetics/frost-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"c50-Mq2sBcjxF3iZygDQyhkjXuqH/Z0\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 3152,
    "path": "../public/cosmetics/frost-legendary-frame.png"
  },
  "/cosmetics/frost-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"d571-Fm0wzutfHyyWR3fyG+EM6ERKfuE\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 54641,
    "path": "../public/cosmetics/frost-legendary-scene.png"
  },
  "/cosmetics/frost-rare-frame.png": {
    "type": "image/png",
    "etag": "\"9a8-cI06aVROq4m6LG/mH+Wocl5sv50\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 2472,
    "path": "../public/cosmetics/frost-rare-frame.png"
  },
  "/cosmetics/frost-rare-scene.png": {
    "type": "image/png",
    "etag": "\"4efa-aPKlWRmK6S7uJSrEYdZIspPPs/8\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 20218,
    "path": "../public/cosmetics/frost-rare-scene.png"
  },
  "/cosmetics/frost-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"9c7-r6a03dmp7FIU01Jb89UIy6Kcnhs\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 2503,
    "path": "../public/cosmetics/frost-uncommon-frame.png"
  },
  "/cosmetics/frost-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"6c4d-5F/ApM0fSc4YCvjaaUtJv7jU0uk\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 27725,
    "path": "../public/cosmetics/frost-uncommon-scene.png"
  },
  "/cosmetics/magic-common-frame.png": {
    "type": "image/png",
    "etag": "\"4721-WyXgX7VdbYWbETZFxc5pduFAUxs\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 18209,
    "path": "../public/cosmetics/magic-common-frame.png"
  },
  "/cosmetics/magic-epic-frame.png": {
    "type": "image/png",
    "etag": "\"4ac0-1Kc5kZQ4Ds0QkOmA/oC9FcpyoaI\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 19136,
    "path": "../public/cosmetics/magic-epic-frame.png"
  },
  "/cosmetics/magic-common-scene.png": {
    "type": "image/png",
    "etag": "\"97fa-jCq6/CNhWSjoBO8JXbImkRAk7PQ\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38906,
    "path": "../public/cosmetics/magic-common-scene.png"
  },
  "/cosmetics/magic-epic-scene.png": {
    "type": "image/png",
    "etag": "\"9eaf-L+QP984EOTUhEBMmq3uzUwFMeUk\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 40623,
    "path": "../public/cosmetics/magic-epic-scene.png"
  },
  "/cosmetics/magic-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"4da0-thIZ5gw4el/yLDqvClrniwyLpVI\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 19872,
    "path": "../public/cosmetics/magic-legendary-frame.png"
  },
  "/cosmetics/magic-rare-frame.png": {
    "type": "image/png",
    "etag": "\"4d29-rbGMT0sw3ZbVzT79O4QwGtM1h5o\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 19753,
    "path": "../public/cosmetics/magic-rare-frame.png"
  },
  "/cosmetics/magic-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"9aa9-NTtQPKaAvot0LnkpkOmXnTT4g4I\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 39593,
    "path": "../public/cosmetics/magic-legendary-scene.png"
  },
  "/cosmetics/magic-rare-scene.png": {
    "type": "image/png",
    "etag": "\"9aa5-scKmVJc8yzBYCxr493uz4h1I83k\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 39589,
    "path": "../public/cosmetics/magic-rare-scene.png"
  },
  "/cosmetics/magic-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"4c84-TWj6/Kgsmc1gm5kd5wfAW6TxN/8\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 19588,
    "path": "../public/cosmetics/magic-uncommon-frame.png"
  },
  "/cosmetics/magic-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"9682-PJoafS6XsmYPPKAGG6C6NOEk0n0\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 38530,
    "path": "../public/cosmetics/magic-uncommon-scene.png"
  },
  "/cosmetics/neon-common-frame.png": {
    "type": "image/png",
    "etag": "\"578-gaP0HLmTT8ps4m1nElWYl/9iBGs\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1400,
    "path": "../public/cosmetics/neon-common-frame.png"
  },
  "/cosmetics/neon-common-scene.png": {
    "type": "image/png",
    "etag": "\"6f20-XC0zOI5rZcG+uSfV9mkVuPx6eKk\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 28448,
    "path": "../public/cosmetics/neon-common-scene.png"
  },
  "/cosmetics/neon-epic-frame.png": {
    "type": "image/png",
    "etag": "\"4e2-SjMNciJUknWGCHy4Bf11EXgrRD8\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 1250,
    "path": "../public/cosmetics/neon-epic-frame.png"
  },
  "/cosmetics/neon-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"92f-vI785KPVnm2R+7PnUwy2cBP00t4\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 2351,
    "path": "../public/cosmetics/neon-legendary-frame.png"
  },
  "/cosmetics/neon-epic-scene.png": {
    "type": "image/png",
    "etag": "\"3b15-b6nV+hrIRIh6QSGQps9i5jsChts\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 15125,
    "path": "../public/cosmetics/neon-epic-scene.png"
  },
  "/cosmetics/neon-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"8e60-3zF5qxyKj973yyDja2YUpqantjo\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 36448,
    "path": "../public/cosmetics/neon-legendary-scene.png"
  },
  "/cosmetics/neon-rare-frame.png": {
    "type": "image/png",
    "etag": "\"808-xElHhR1QZdNog5ZAqbSd6mFFXg8\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 2056,
    "path": "../public/cosmetics/neon-rare-frame.png"
  },
  "/cosmetics/neon-rare-scene.png": {
    "type": "image/png",
    "etag": "\"24bc-Yc1rgU6e14PZ14CdfXrDkMevwB4\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 9404,
    "path": "../public/cosmetics/neon-rare-scene.png"
  },
  "/cosmetics/neon-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"6f2-uI3HrFvAFLefqjv+F3Bwo7ccwEM\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 1778,
    "path": "../public/cosmetics/neon-uncommon-frame.png"
  },
  "/cosmetics/newyear-common-frame.png": {
    "type": "image/png",
    "etag": "\"4560-Jsft6ig8KfkQuUOW2SX8yfnOsvk\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 17760,
    "path": "../public/cosmetics/newyear-common-frame.png"
  },
  "/cosmetics/neon-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"a33f-lcj/2+JjMsLA/q2Q/Mccs9bMmGw\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 41791,
    "path": "../public/cosmetics/neon-uncommon-scene.png"
  },
  "/cosmetics/newyear-epic-frame.png": {
    "type": "image/png",
    "etag": "\"4ecd-eN0FgdtuBYjpRpyQdHKtlKA9zW0\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 20173,
    "path": "../public/cosmetics/newyear-epic-frame.png"
  },
  "/cosmetics/newyear-common-scene.png": {
    "type": "image/png",
    "etag": "\"9988-RM8npVJYNieMTscCvPr/pLD+sCQ\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 39304,
    "path": "../public/cosmetics/newyear-common-scene.png"
  },
  "/cosmetics/newyear-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"4a4d-gyMJrxioAUngeJ27rT1s1wmONDM\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 19021,
    "path": "../public/cosmetics/newyear-legendary-frame.png"
  },
  "/cosmetics/newyear-epic-scene.png": {
    "type": "image/png",
    "etag": "\"9221-NiTMsTAYuajKiUDML0u9rt0Di3c\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 37409,
    "path": "../public/cosmetics/newyear-epic-scene.png"
  },
  "/cosmetics/newyear-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"9c53-rZ2r6lmTyGaeZEHxJQ4XMlRa9Io\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 40019,
    "path": "../public/cosmetics/newyear-legendary-scene.png"
  },
  "/cosmetics/newyear-rare-frame.png": {
    "type": "image/png",
    "etag": "\"4a29-nGMZKc8ND+HbketKMf0Z0VJx7AU\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 18985,
    "path": "../public/cosmetics/newyear-rare-frame.png"
  },
  "/cosmetics/newyear-rare-scene.png": {
    "type": "image/png",
    "etag": "\"920a-MmbkjM4LRzUEnxjOep7j6aUyL6k\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 37386,
    "path": "../public/cosmetics/newyear-rare-scene.png"
  },
  "/cosmetics/newyear-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"49f6-0lwcs0BV2C99WJUNSjiBNCa9oIo\"",
    "mtime": "2027-01-01T11:17:07.611Z",
    "size": 18934,
    "path": "../public/cosmetics/newyear-uncommon-frame.png"
  },
  "/cosmetics/newyear-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"9113-ZH/bvgTdzo6xHf6P74TTUu9mGtY\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 37139,
    "path": "../public/cosmetics/newyear-uncommon-scene.png"
  },
  "/cosmetics/racing-common-frame.png": {
    "type": "image/png",
    "etag": "\"388-+sjvO3kI8DfU+MTeO9YaIgTY7n0\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 904,
    "path": "../public/cosmetics/racing-common-frame.png"
  },
  "/cosmetics/racing-common-scene.png": {
    "type": "image/png",
    "etag": "\"9385-He18xUb38IiR6NwHZgI45GgwWro\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 37765,
    "path": "../public/cosmetics/racing-common-scene.png"
  },
  "/cosmetics/racing-epic-frame.png": {
    "type": "image/png",
    "etag": "\"345-qm24t23EHP2UFG1ILKexxQig/Hw\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 837,
    "path": "../public/cosmetics/racing-epic-frame.png"
  },
  "/cosmetics/racing-epic-scene.png": {
    "type": "image/png",
    "etag": "\"8bb2-0ApvHSF/1ayg+XAGFWHU7oGz8yI\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 35762,
    "path": "../public/cosmetics/racing-epic-scene.png"
  },
  "/cosmetics/racing-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"449-dYG0sL6tKAKhcAB8BTyZNtxVvQQ\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 1097,
    "path": "../public/cosmetics/racing-legendary-frame.png"
  },
  "/cosmetics/racing-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"9cb5-9hvZQ4JWOVCNSDlBQ9NEQts0Ho0\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 40117,
    "path": "../public/cosmetics/racing-legendary-scene.png"
  },
  "/cosmetics/racing-rare-frame.png": {
    "type": "image/png",
    "etag": "\"389-yR6LGlfIHpdx/RyvCG2s7YiAZFQ\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 905,
    "path": "../public/cosmetics/racing-rare-frame.png"
  },
  "/cosmetics/racing-rare-scene.png": {
    "type": "image/png",
    "etag": "\"9ae2-C7n3N8+R8RT7BTSMfmdGBmftRGQ\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 39650,
    "path": "../public/cosmetics/racing-rare-scene.png"
  },
  "/cosmetics/racing-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"4c0-bh3cI2AMEK/VYAP54KPED/fU6pE\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 1216,
    "path": "../public/cosmetics/racing-uncommon-frame.png"
  },
  "/cosmetics/racing-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"997e-xiryHj20YmQvSWHrBBtytAr/qfI\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 39294,
    "path": "../public/cosmetics/racing-uncommon-scene.png"
  },
  "/cosmetics/ruins-common-frame.png": {
    "type": "image/png",
    "etag": "\"577c-uZgPG1MByEOKD30V3F1PHmXslK4\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 22396,
    "path": "../public/cosmetics/ruins-common-frame.png"
  },
  "/cosmetics/ruins-common-scene.png": {
    "type": "image/png",
    "etag": "\"8716-aePNZiL3q20oC7cg6N5h5ZWfAew\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 34582,
    "path": "../public/cosmetics/ruins-common-scene.png"
  },
  "/cosmetics/ruins-epic-frame.png": {
    "type": "image/png",
    "etag": "\"5e5f-pcGcVKICXCnfIuS6e6LKJ+BZahk\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 24159,
    "path": "../public/cosmetics/ruins-epic-frame.png"
  },
  "/cosmetics/ruins-epic-scene.png": {
    "type": "image/png",
    "etag": "\"82ce-bFtMhENhO7qeFCvH2Kfaucir8eU\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 33486,
    "path": "../public/cosmetics/ruins-epic-scene.png"
  },
  "/cosmetics/ruins-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"5f04-63RU3s7pnjc35hmuabd9IPswhgk\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 24324,
    "path": "../public/cosmetics/ruins-legendary-frame.png"
  },
  "/cosmetics/ruins-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"9317-OybVdi8hK7HU/VnQ/noKjhaQBrU\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 37655,
    "path": "../public/cosmetics/ruins-legendary-scene.png"
  },
  "/cosmetics/ruins-rare-frame.png": {
    "type": "image/png",
    "etag": "\"5fb6-KkFxS31XiA1NXVUk3LTRZuO9/Ys\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 24502,
    "path": "../public/cosmetics/ruins-rare-frame.png"
  },
  "/cosmetics/ruins-rare-scene.png": {
    "type": "image/png",
    "etag": "\"97a2-LNJ4NJBAk5h6BQZTtWWrMKLdGcI\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 38818,
    "path": "../public/cosmetics/ruins-rare-scene.png"
  },
  "/cosmetics/ruins-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"58bf-kHNInKoPXtsSTFi87jNhRXNbaNI\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 22719,
    "path": "../public/cosmetics/ruins-uncommon-frame.png"
  },
  "/cosmetics/ruins-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"9843-EZ6oWdItFEYgx/0PPIWsdY005/w\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 38979,
    "path": "../public/cosmetics/ruins-uncommon-scene.png"
  },
  "/cosmetics/sun-common-frame.png": {
    "type": "image/png",
    "etag": "\"579-eq0nCCpF5hClXRaEvFXn4G0VjRc\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 1401,
    "path": "../public/cosmetics/sun-common-frame.png"
  },
  "/cosmetics/sun-common-scene.png": {
    "type": "image/png",
    "etag": "\"2634-5DJ4GGutGt4Ti/suJowtEi7Um/U\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 9780,
    "path": "../public/cosmetics/sun-common-scene.png"
  },
  "/cosmetics/sun-epic-frame.png": {
    "type": "image/png",
    "etag": "\"910-tptbHLmGKKeUEMF8FftkQlQ9mOU\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 2320,
    "path": "../public/cosmetics/sun-epic-frame.png"
  },
  "/cosmetics/sun-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"b76-rDdtKks4gR/DQ0cHMIXPzz0HHMU\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 2934,
    "path": "../public/cosmetics/sun-legendary-frame.png"
  },
  "/cosmetics/sun-epic-scene.png": {
    "type": "image/png",
    "etag": "\"572c-jkFN9IRk4xbbDt8LS7P1F5noAOM\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 22316,
    "path": "../public/cosmetics/sun-epic-scene.png"
  },
  "/cosmetics/sun-rare-frame.png": {
    "type": "image/png",
    "etag": "\"67e-GF6tOfjBuu4df7YyfZFVTJPqJl0\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 1662,
    "path": "../public/cosmetics/sun-rare-frame.png"
  },
  "/cosmetics/sun-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"b086-J7K7FG0NV48B1pIemjX9fiJ9HG0\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 45190,
    "path": "../public/cosmetics/sun-legendary-scene.png"
  },
  "/cosmetics/sun-rare-scene.png": {
    "type": "image/png",
    "etag": "\"7066-UWez3f0ylQC2iRm+HIuue5X23AQ\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 28774,
    "path": "../public/cosmetics/sun-rare-scene.png"
  },
  "/cosmetics/sun-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"a93-/Kf1EQ6AlGrvg6u3Gv3iXwEoBTs\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 2707,
    "path": "../public/cosmetics/sun-uncommon-frame.png"
  },
  "/cosmetics/vhs-common-frame.png": {
    "type": "image/png",
    "etag": "\"5c00-oqPShFABUc9HbI87Jb0YgqII1rg\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 23552,
    "path": "../public/cosmetics/vhs-common-frame.png"
  },
  "/cosmetics/sun-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"bede-i+atby7A6RIm+tFAB/5Hwz7AYjc\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 48862,
    "path": "../public/cosmetics/sun-uncommon-scene.png"
  },
  "/cosmetics/vhs-epic-frame.png": {
    "type": "image/png",
    "etag": "\"5b29-0l8FswYV/6YEPiSK1yIksf0DFS8\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 23337,
    "path": "../public/cosmetics/vhs-epic-frame.png"
  },
  "/cosmetics/vhs-common-scene.png": {
    "type": "image/png",
    "etag": "\"739e-A5bBxAehhUkMCt1vEu9aUOydA/I\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 29598,
    "path": "../public/cosmetics/vhs-common-scene.png"
  },
  "/cosmetics/vhs-epic-scene.png": {
    "type": "image/png",
    "etag": "\"76e4-P68i4a6AL/S1VwFhiGlpy4Sg95o\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 30436,
    "path": "../public/cosmetics/vhs-epic-scene.png"
  },
  "/cosmetics/vhs-legendary-frame.png": {
    "type": "image/png",
    "etag": "\"5e56-5WFrtGaAOM0O0TVxaXHl/xhPAkM\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 24150,
    "path": "../public/cosmetics/vhs-legendary-frame.png"
  },
  "/cosmetics/vhs-rare-frame.png": {
    "type": "image/png",
    "etag": "\"56eb-7dAdW9AeiPShOO02ubWeJhkdFjY\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 22251,
    "path": "../public/cosmetics/vhs-rare-frame.png"
  },
  "/cosmetics/vhs-legendary-scene.png": {
    "type": "image/png",
    "etag": "\"6e16-Hu6XK9jm9U0vlKxWx63dbFhISI4\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 28182,
    "path": "../public/cosmetics/vhs-legendary-scene.png"
  },
  "/cosmetics/vhs-rare-scene.png": {
    "type": "image/png",
    "etag": "\"78f9-M7tY7NFqyIPSjc+ZV86gnNeRFko\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 30969,
    "path": "../public/cosmetics/vhs-rare-scene.png"
  },
  "/cosmetics/vhs-uncommon-frame.png": {
    "type": "image/png",
    "etag": "\"5791-q7lXo3wGUJg+gi6gkMkLJB3Ldds\"",
    "mtime": "2027-01-01T11:17:07.612Z",
    "size": 22417,
    "path": "../public/cosmetics/vhs-uncommon-frame.png"
  },
  "/cosmetics/vhs-uncommon-scene.png": {
    "type": "image/png",
    "etag": "\"87c0-c+3MKtHFNXMY7wKJ4aOVEC5pv6s\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 34752,
    "path": "../public/cosmetics/vhs-uncommon-scene.png"
  },
  "/_nuxt/-2GMopa_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"e17-mbI8Ap3dfDFnk2bjR1sOiQOsi0A\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 3607,
    "path": "../public/_nuxt/-2GMopa_.js"
  },
  "/_nuxt/2LKlv8yv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2ec-qCyHwe702pph7n+8P58d8hdOqVc\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 748,
    "path": "../public/_nuxt/2LKlv8yv.js"
  },
  "/_nuxt/6MioVqqt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"160-yy4WjXnarcSgXUrGHgMyKtKEXKs\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 352,
    "path": "../public/_nuxt/6MioVqqt.js"
  },
  "/_nuxt/6Ui2fGwN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"365-JqUP4m+GEjag3//OymK+6qQvVrA\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 869,
    "path": "../public/_nuxt/6Ui2fGwN.js"
  },
  "/_nuxt/2sA0Ngvf.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"26767-R8u6I6p112ZBBwIqxfemopZCX1A\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 157543,
    "path": "../public/_nuxt/2sA0Ngvf.js"
  },
  "/_nuxt/8p0vnfEJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"faa-Hic/oLlonq5UyU6XaRccFog96yU\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 4010,
    "path": "../public/_nuxt/8p0vnfEJ.js"
  },
  "/_nuxt/Achievements.QICzdkNW.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"1b91-LHPDUxbPNaH2u5VddBARwcMNIk8\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 7057,
    "path": "../public/_nuxt/Achievements.QICzdkNW.css"
  },
  "/_nuxt/AscentModes.CTNnXP5L.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"6ffe-ZOgfUakUrZQJWbau6RavvC2wuwQ\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 28670,
    "path": "../public/_nuxt/AscentModes.CTNnXP5L.css"
  },
  "/_nuxt/B-S7v2pc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"b6-kaWtgBkw0Gw2gmKFpk6FiilHkwo\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 182,
    "path": "../public/_nuxt/B-S7v2pc.js"
  },
  "/_nuxt/B-yZ7V9M.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"291-L2uLXKQ4DsSztRxDnt4D/ksWDis\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 657,
    "path": "../public/_nuxt/B-yZ7V9M.js"
  },
  "/_nuxt/B0nXeXfm.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"4fc-Qy49nrkZAt2rORjiO1x5x09fEgk\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 1276,
    "path": "../public/_nuxt/B0nXeXfm.js"
  },
  "/_nuxt/B3KdshsB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"16a6-2t4LiIHLVFLV9+DisT08L3lopZ0\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 5798,
    "path": "../public/_nuxt/B3KdshsB.js"
  },
  "/_nuxt/B5Kocs6t.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"45b-C14ExumEFEpDarnXMAZ1ykBU764\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 1115,
    "path": "../public/_nuxt/B5Kocs6t.js"
  },
  "/_nuxt/B5YwN8Wy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"a1eb-vj2xBlTaz3sZF0bTuR5c7b9dwZs\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 41451,
    "path": "../public/_nuxt/B5YwN8Wy.js"
  },
  "/_nuxt/B5yd38Wy.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"bf-d4/GKjSxwDy7ecwbyBZnml6PqR0\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 191,
    "path": "../public/_nuxt/B5yd38Wy.js"
  },
  "/_nuxt/B9WJZkpE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"f92-DCzLl63VTqaQKsPTUZm0Bpp0+Is\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 3986,
    "path": "../public/_nuxt/B9WJZkpE.js"
  },
  "/_nuxt/BGdTQxAB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"119-gtLHnOyi7h3xXODe0HQAJnM3AUA\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 281,
    "path": "../public/_nuxt/BGdTQxAB.js"
  },
  "/_nuxt/BJoOODFJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"9c-kGDoZ/ug3iIUqbICPK6IWnyLR/c\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 156,
    "path": "../public/_nuxt/BJoOODFJ.js"
  },
  "/_nuxt/BLXQ4ufn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"30b-8bg+LQqREm6wC6r89NhAVrybsOU\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 779,
    "path": "../public/_nuxt/BLXQ4ufn.js"
  },
  "/_nuxt/BN_lcJO8.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"c1-0jtW1pH6D5qMS90FkHIpnCePdhk\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 193,
    "path": "../public/_nuxt/BN_lcJO8.js"
  },
  "/_nuxt/BP3W_7jl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"e24-mD79jhfEtgPL4kZeXbSp4j6SlrE\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 3620,
    "path": "../public/_nuxt/BP3W_7jl.js"
  },
  "/_nuxt/BQ302okS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2ce0-fLSLR33AdNcf2KJK1hD6NVqtEaE\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 11488,
    "path": "../public/_nuxt/BQ302okS.js"
  },
  "/_nuxt/BRStdAuK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"15b-FodVP0F1N5c0ufmXemnHHCsne5s\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 347,
    "path": "../public/_nuxt/BRStdAuK.js"
  },
  "/_nuxt/BTQ86ERx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"bf-E2ebnwch8Y3Xgina2Qjym+FRmxA\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 191,
    "path": "../public/_nuxt/BTQ86ERx.js"
  },
  "/_nuxt/BZ0OGLcL.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"6cb-5cTzqqe7j0nVYNHw8EnJ/KZaVew\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 1739,
    "path": "../public/_nuxt/BZ0OGLcL.js"
  },
  "/_nuxt/B_RDLVEB.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"140-qNl2GnI+1r0X3BT8jJ4FZNuoIyc\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 320,
    "path": "../public/_nuxt/B_RDLVEB.js"
  },
  "/_nuxt/BbxV_lM5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1fd4-aPWAG8JL2vfkZwCwFPvvpWNikvc\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 8148,
    "path": "../public/_nuxt/BbxV_lM5.js"
  },
  "/_nuxt/B_dGw7eM.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2ae0-LVbX9BOkjVDTEKKSEwMSZJ2LsMo\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 10976,
    "path": "../public/_nuxt/B_dGw7eM.js"
  },
  "/_nuxt/Bd4dGLD6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"4ae-ghcE4PmVzNxH5uR0qoKa5v+FPlk\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 1198,
    "path": "../public/_nuxt/Bd4dGLD6.js"
  },
  "/_nuxt/BdHAILUo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2ac3-PY1lBtgi5HzVtK+vV/dAvP0kXj0\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 10947,
    "path": "../public/_nuxt/BdHAILUo.js"
  },
  "/_nuxt/BeM8IY4l.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1b61-R1UBPeyzDCDxXth+Vt7lppnkGpo\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 7009,
    "path": "../public/_nuxt/BeM8IY4l.js"
  },
  "/_nuxt/BoIGozAS.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2c-GyZNdWKHLRqgn0wj0KqwoWqM4A4\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 44,
    "path": "../public/_nuxt/BoIGozAS.js"
  },
  "/_nuxt/Bpb5aSYK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"12e4-DomKzk0c6D2AsJgfsPGoXkR37hY\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 4836,
    "path": "../public/_nuxt/Bpb5aSYK.js"
  },
  "/_nuxt/BlkpHy5e.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2c-VT6nOQ2w9NE2z11qIM+gZ2OLkEM\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 44,
    "path": "../public/_nuxt/BlkpHy5e.js"
  },
  "/_nuxt/BumY8E4f.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"9a9-v+Jiq0y6c3nGb3beKEL7ZKlvaVk\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 2473,
    "path": "../public/_nuxt/BumY8E4f.js"
  },
  "/_nuxt/Bws-rgXK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"70e-mMqvtxqldpgJnrwp5SXzH9AKaB4\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 1806,
    "path": "../public/_nuxt/Bws-rgXK.js"
  },
  "/_nuxt/Bx6v0zhi.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"b7-tVXsONNeYc58wymnwSxKcMCBQ+M\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 183,
    "path": "../public/_nuxt/Bx6v0zhi.js"
  },
  "/_nuxt/BzY-9OSF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"11d75-KAomLP4gjGo9hgO+Ki7+Vl90CyU\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 73077,
    "path": "../public/_nuxt/BzY-9OSF.js"
  },
  "/_nuxt/C8OlbM0k.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"20b-Xb+T/NQ7OqrQ/pftKuUbGWsIPP0\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 523,
    "path": "../public/_nuxt/C8OlbM0k.js"
  },
  "/_nuxt/BzgVSRAc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"385-KfRNdC4oiRIhF1V6Rj/iXNl60vs\"",
    "mtime": "2027-01-01T11:17:07.579Z",
    "size": 901,
    "path": "../public/_nuxt/BzgVSRAc.js"
  },
  "/_nuxt/CDq2XlAC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"106-60m6LU7/fhkm6EfGf0sEosgnlCA\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 262,
    "path": "../public/_nuxt/CDq2XlAC.js"
  },
  "/_nuxt/CE0HNo4K.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"e3-LeJcGk/xSl7ZjMlLwuuYQxmAjS4\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 227,
    "path": "../public/_nuxt/CE0HNo4K.js"
  },
  "/_nuxt/CFGjGDjb.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"b3-HsGjzpL9EqwCPGpx0Ejq5vlE0bY\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 179,
    "path": "../public/_nuxt/CFGjGDjb.js"
  },
  "/_nuxt/CGSl4Yhj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"21b6-e0AM4/qkqiyuvLXYkxI65RmyUtM\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 8630,
    "path": "../public/_nuxt/CGSl4Yhj.js"
  },
  "/_nuxt/CGlGU_E-.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"bb-Ay/phbt8JCbP7eCt6RN1b3xw11Q\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 187,
    "path": "../public/_nuxt/CGlGU_E-.js"
  },
  "/_nuxt/CHiVYlIv.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"3da-BI9zOwhf8RdNx69lVC7JitujSHY\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 986,
    "path": "../public/_nuxt/CHiVYlIv.js"
  },
  "/_nuxt/CK9hgiuI.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"4ac9-vmfkOdh6GLc5UtdSozzAJyHXHGY\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 19145,
    "path": "../public/_nuxt/CK9hgiuI.js"
  },
  "/_nuxt/CNUpqq4O.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"3194-47H/Rj8nxMicc3ASxBv7C5llU1c\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 12692,
    "path": "../public/_nuxt/CNUpqq4O.js"
  },
  "/_nuxt/CQBT74_y.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"e8-ifa7sa15ngIWep01g5orxy6W874\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 232,
    "path": "../public/_nuxt/CQBT74_y.js"
  },
  "/_nuxt/CSoeW8p5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"76d2-rlFQDRMAgFH3S18yo5ofurnPSPI\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 30418,
    "path": "../public/_nuxt/CSoeW8p5.js"
  },
  "/_nuxt/Caat4rh_.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"ec-1WrmoyvIzkaIYisMmlPfpByyt0A\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 236,
    "path": "../public/_nuxt/Caat4rh_.js"
  },
  "/_nuxt/CategoryPicker.D10jSr6p.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"773-Z5dQTXnil+T4vNc3zq5rNtHCRp4\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 1907,
    "path": "../public/_nuxt/CategoryPicker.D10jSr6p.css"
  },
  "/_nuxt/CdEtAA39.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"58-x3gR5tEyDojdCU26EiS52ti41co\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 88,
    "path": "../public/_nuxt/CdEtAA39.js"
  },
  "/_nuxt/CRR-QAm2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"473bd-JyoVUaAYH/h3nBwcO0t4/84pN/c\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 291773,
    "path": "../public/_nuxt/CRR-QAm2.js"
  },
  "/_nuxt/CemnZvEj.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"aaa6-GVbomiEe9eR5Z6DM4IIFiivYpPs\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 43686,
    "path": "../public/_nuxt/CemnZvEj.js"
  },
  "/_nuxt/CfksyLDH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"aa7b-3t46FWehWk+6/ATve0Lan3v8qVY\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 43643,
    "path": "../public/_nuxt/CfksyLDH.js"
  },
  "/_nuxt/ChoicesGame.G6Q4gdbi.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"2914-cG4c546t9aVs7TCodaXHfYXEBME\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 10516,
    "path": "../public/_nuxt/ChoicesGame.G6Q4gdbi.css"
  },
  "/_nuxt/CiWc7iwR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"102f-/czpr0Tmxh06ePbSTWBgQXdIvEs\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 4143,
    "path": "../public/_nuxt/CiWc7iwR.js"
  },
  "/_nuxt/Ck456Y7s.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"9dc-bi/cwnkzMXGDTvyT89jR5kWwnXM\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 2524,
    "path": "../public/_nuxt/Ck456Y7s.js"
  },
  "/_nuxt/CkVWKqy0.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"d19-R/VDH7LOmnSjPQtcBVFRXFuDjdk\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 3353,
    "path": "../public/_nuxt/CkVWKqy0.js"
  },
  "/_nuxt/Cn4EYFrF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"4f7-ig4MpjBLkW7PFEI8MArCk1NCOGs\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 1271,
    "path": "../public/_nuxt/Cn4EYFrF.js"
  },
  "/_nuxt/CoEFUv_6.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"174-AdQ2d/wnX2sNK9aXfyYBW3/cXus\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 372,
    "path": "../public/_nuxt/CoEFUv_6.js"
  },
  "/_nuxt/Cq69pt81.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"d26a-cNvb0IlPk5gHrh66lYcaA1+UIoQ\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 53866,
    "path": "../public/_nuxt/Cq69pt81.js"
  },
  "/_nuxt/CosmeticShop.rohhYoFh.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"7cef-7AometYJk6DzWEXbMdb0Xk7FJLE\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 31983,
    "path": "../public/_nuxt/CosmeticShop.rohhYoFh.css"
  },
  "/_nuxt/CqvmbqCG.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"eb-EViJmZETiudsfDRREQcE0WCvJlU\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 235,
    "path": "../public/_nuxt/CqvmbqCG.js"
  },
  "/_nuxt/CtnVQDyA.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"199-aXVE/GJ314uh7nozyYUqGM6AHtQ\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 409,
    "path": "../public/_nuxt/CtnVQDyA.js"
  },
  "/_nuxt/Cu4Spnml.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"d55-TejJ5hsRE8eY583AbwqUxY2ekuM\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 3413,
    "path": "../public/_nuxt/Cu4Spnml.js"
  },
  "/_nuxt/CuDRAMYE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"bf-yzsXBZ5L4dHM0bGGVRbwtlSD0RI\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 191,
    "path": "../public/_nuxt/CuDRAMYE.js"
  },
  "/_nuxt/CuRYFyVU.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"12c36-sr0MDvJAKErGzaEMTdo0IWZ+Pj0\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 76854,
    "path": "../public/_nuxt/CuRYFyVU.js"
  },
  "/_nuxt/Cv5GIzYn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"96-awCbN8937sT4J1hbT/QuQTtCLzA\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 150,
    "path": "../public/_nuxt/Cv5GIzYn.js"
  },
  "/_nuxt/CxP8kzyN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"9a-sDweEHgYOFR+V+gyUXiP05YjN8U\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 154,
    "path": "../public/_nuxt/CxP8kzyN.js"
  },
  "/_nuxt/Cyp9WZAk.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"b4-h3A0GGgIoPgzKrHlKlOF249XHZI\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 180,
    "path": "../public/_nuxt/Cyp9WZAk.js"
  },
  "/_nuxt/D4EVwHQu.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"33d-mXkDMdsLfqC5sdMiq7Y3BBeolMU\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 829,
    "path": "../public/_nuxt/D4EVwHQu.js"
  },
  "/_nuxt/D4y_IwAx.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1cf-SEmltXYnZbFbMLit/K5MqC8C9Pw\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 463,
    "path": "../public/_nuxt/D4y_IwAx.js"
  },
  "/_nuxt/D6ZeH3dW.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"10f-kAQZ4ZKyhcMxsktpoZd+9rV55+k\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 271,
    "path": "../public/_nuxt/D6ZeH3dW.js"
  },
  "/_nuxt/D6qmc7EC.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"4455-FXv7bCxVTspW9+rPSm/IflRbrP0\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 17493,
    "path": "../public/_nuxt/D6qmc7EC.js"
  },
  "/_nuxt/DAPqtEwt.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"f46-y3N3GeJmdfa+GjkA+ByeX+sHBvA\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 3910,
    "path": "../public/_nuxt/DAPqtEwt.js"
  },
  "/_nuxt/DDqTHXhs.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1db-+ymLmlUnLRgoO/VdOGZ2Pp2BuIw\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 475,
    "path": "../public/_nuxt/DDqTHXhs.js"
  },
  "/_nuxt/DHCf9alH.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1504-JF1o3cwQwRikrJdbPrKYaIS/dig\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 5380,
    "path": "../public/_nuxt/DHCf9alH.js"
  },
  "/_nuxt/DJJQogiX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"161d-9uo8iQElAOWaISDKKAEKx0rHti4\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 5661,
    "path": "../public/_nuxt/DJJQogiX.js"
  },
  "/_nuxt/DKzOtens.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"eff2-t/9Tuoae6dSZs8TjkPMS7UNMuzA\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 61426,
    "path": "../public/_nuxt/DKzOtens.js"
  },
  "/_nuxt/DOF8MwSF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"af0e-ZUOUo+lj9OOMn1LfMvvhlz8V+JU\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 44814,
    "path": "../public/_nuxt/DOF8MwSF.js"
  },
  "/_nuxt/DO_VAoon.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"16de-x8KXHuFl4c/UlAJbXai8YuW4xVI\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 5854,
    "path": "../public/_nuxt/DO_VAoon.js"
  },
  "/_nuxt/DPSpms_I.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"12c60-24YWxoSbiQadd7p8auZ3uUQKkqM\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 76896,
    "path": "../public/_nuxt/DPSpms_I.js"
  },
  "/_nuxt/DY4XdQ8D.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1e90-3hNtyhxvY9Hue02oahjys5ToK+o\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 7824,
    "path": "../public/_nuxt/DY4XdQ8D.js"
  },
  "/_nuxt/DZAScsvJ.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"316c-nJMfCITwACAgrlTZFQ9YZJw3egg\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 12652,
    "path": "../public/_nuxt/DZAScsvJ.js"
  },
  "/_nuxt/DdhFo9pe.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"7f-Ty4lVe2duzcUluLoc12O52pkzFI\"",
    "mtime": "2027-01-01T11:17:07.580Z",
    "size": 127,
    "path": "../public/_nuxt/DdhFo9pe.js"
  },
  "/_nuxt/Dhs7BHjY.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1e3-21S+NJ3rA82LSfbxjh1C7VVBgNE\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 483,
    "path": "../public/_nuxt/Dhs7BHjY.js"
  },
  "/_nuxt/DlAj3xkq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"51b0-AZ7mWiQxuPK4WuEL99I2RcRo+40\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 20912,
    "path": "../public/_nuxt/DlAj3xkq.js"
  },
  "/_nuxt/Do8FWJR9.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"e8-ViVFCHtoxj3HZZf7q+PP9ypUxP0\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 232,
    "path": "../public/_nuxt/Do8FWJR9.js"
  },
  "/_nuxt/DqauLN1o.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"fe7-PNsM8F4va7Os+L4mHhilVb+3UUQ\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4071,
    "path": "../public/_nuxt/DqauLN1o.js"
  },
  "/_nuxt/Ds0mfHC5.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"7754-XGMept34RQmRB0kFVw616KW88is\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 30548,
    "path": "../public/_nuxt/Ds0mfHC5.js"
  },
  "/_nuxt/DuelGame.BD_q_qCS.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"27ed-QEzFZvmYZwyYgwVFIor2vw5RduI\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 10221,
    "path": "../public/_nuxt/DuelGame.BD_q_qCS.css"
  },
  "/_nuxt/Dw2kwWiN.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"107-CgR8FDwP6YSnTMQPON3OFFQQ4fM\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 263,
    "path": "../public/_nuxt/Dw2kwWiN.js"
  },
  "/_nuxt/DxNYsiVR.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"2eca-LkFsKu48UxKE/3ZyMnOwXO1z2iA\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 11978,
    "path": "../public/_nuxt/DxNYsiVR.js"
  },
  "/_nuxt/FQc0Edk7.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1d0f-iv33mSKdWMoPh6/xNcnCkEmtA5o\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 7439,
    "path": "../public/_nuxt/FQc0Edk7.js"
  },
  "/_nuxt/Form.DgA25zEz.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"119-qAfzgqNtwW2ggPP+SRWU3JdJ/RA\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 281,
    "path": "../public/_nuxt/Form.DgA25zEz.css"
  },
  "/_nuxt/GameLeaderboard.CZ4AvtBy.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"1366-+HpNJwSl6lJBBTX4tBsxtzU3S5M\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4966,
    "path": "../public/_nuxt/GameLeaderboard.CZ4AvtBy.css"
  },
  "/_nuxt/GameReward.BIp259fO.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"2f1-k5Q0YobyVZFL0rHCcLkSsxW+0e0\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 753,
    "path": "../public/_nuxt/GameReward.BIp259fO.css"
  },
  "/_nuxt/GsDmFCZq.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"440-xIiDHFqail0btleLpE5XA8rIC78\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1088,
    "path": "../public/_nuxt/GsDmFCZq.js"
  },
  "/_nuxt/HVe8eudF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"11c-Q7xexAY4Fs4UlFXNS3NyaiK8a/w\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 284,
    "path": "../public/_nuxt/HVe8eudF.js"
  },
  "/_nuxt/HeroRgb.dQDyrb4a.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"13e9-hD2Wc+jb1+FJfMtO28PQyFyjy1k\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 5097,
    "path": "../public/_nuxt/HeroRgb.dQDyrb4a.css"
  },
  "/_nuxt/InterfaceGame.iaG0bsDI.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"aa4-q3Z56ENAXbnTd5A1RR0ctgGIdgQ\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 2724,
    "path": "../public/_nuxt/InterfaceGame.iaG0bsDI.css"
  },
  "/_nuxt/KDE2KNpl.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"3caf-GzNQCqe+FPA9zM+516N0CimbjK0\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 15535,
    "path": "../public/_nuxt/KDE2KNpl.js"
  },
  "/_nuxt/LOZmQUYc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"72e-rerLP5lm2Q+hyja389YuFPe7WnE\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1838,
    "path": "../public/_nuxt/LOZmQUYc.js"
  },
  "/_nuxt/LabDialog.C5sNgPDr.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"95e-SZwbM9doGKH6/l3l8SoYE/MO8hw\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 2398,
    "path": "../public/_nuxt/LabDialog.C5sNgPDr.css"
  },
  "/_nuxt/Memory.D4w8r2Up.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"6ec-eCRHIzFOgbFgIVCxjw+ewe43clo\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1772,
    "path": "../public/_nuxt/Memory.D4w8r2Up.css"
  },
  "/_nuxt/NFzsP35X.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"16e-uF9Do1aYtDZEJOIetPPz7P+qPK4\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 366,
    "path": "../public/_nuxt/NFzsP35X.js"
  },
  "/_nuxt/Nickname.D9JG217b.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"7e-Um5k384EsTK/JrV2H1uDsbL3l5s\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 126,
    "path": "../public/_nuxt/Nickname.D9JG217b.css"
  },
  "/_nuxt/ProjectCover.CVZ6YY31.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"373-uYqyY/As8b0RAOcNzZ2nVAPdq+g\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 883,
    "path": "../public/_nuxt/ProjectCover.CVZ6YY31.css"
  },
  "/_nuxt/Reaction.9HxIUy5I.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"10f0-3PboJWRgXXhG0CDCdJlcHfepWFI\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4336,
    "path": "../public/_nuxt/Reaction.9HxIUy5I.css"
  },
  "/_nuxt/SdvgxzbF.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"3b98-2el8/m8kQ1B8nzfk5+gCyhuIsys\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 15256,
    "path": "../public/_nuxt/SdvgxzbF.js"
  },
  "/_nuxt/ShopScene.DOo4fI17.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"cf1-EB9AyoFlT5RHbfhEQOzXGRWOzrs\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 3313,
    "path": "../public/_nuxt/ShopScene.DOo4fI17.css"
  },
  "/_nuxt/StatusScene.BzzmG5oU.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"157d-NiMOOQt1lKijGDWWclBoXdgjq/U\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 5501,
    "path": "../public/_nuxt/StatusScene.BzzmG5oU.css"
  },
  "/_nuxt/StyledAvatar.tcCuSe9W.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"120d-zfaJnSa8hV29E5Goz+rlm+bYG7A\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4621,
    "path": "../public/_nuxt/StyledAvatar.tcCuSe9W.css"
  },
  "/_nuxt/VCQpCLE2.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"28be-7+ml37HnEDbNRChwzIizLuUBHnE\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 10430,
    "path": "../public/_nuxt/VCQpCLE2.js"
  },
  "/_nuxt/YoyDfjWX.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"c5-iJMWRt9/R/qS4rdsijVdIKgYbIo\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 197,
    "path": "../public/_nuxt/YoyDfjWX.js"
  },
  "/_nuxt/_document_.ykTOAzzl.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"527-HZGl8FLxJTLEOGMOnfYpYSwEqd4\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1319,
    "path": "../public/_nuxt/_document_.ykTOAzzl.css"
  },
  "/_nuxt/_publicId_.ChhiDDN-.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"bae-HlP32kuv0BmeB2hdnqJedEhTSYE\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 2990,
    "path": "../public/_nuxt/_publicId_.ChhiDDN-.css"
  },
  "/_nuxt/_slug_.BjjmOA9U.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"179e-bi37/jCQK2Mmunsaq25WVEt0F80\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 6046,
    "path": "../public/_nuxt/_slug_.BjjmOA9U.css"
  },
  "/_nuxt/_vPN8yOn.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"3cc-6BoXMtM0ZVYxYxRsnO6DTfR50Ls\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 972,
    "path": "../public/_nuxt/_vPN8yOn.js"
  },
  "/_nuxt/aHfcQ4zc.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"cd-l7cS7aO3YoPjBFwMP9hLIZNuL3Q\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 205,
    "path": "../public/_nuxt/aHfcQ4zc.js"
  },
  "/_nuxt/aUOZw6EK.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"483-rH+NMIyETtAjRreiH9DTWumkjiM\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1155,
    "path": "../public/_nuxt/aUOZw6EK.js"
  },
  "/_nuxt/account.Bghst0Z6.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"1060-lfA89HzHohM58I37+d0mN6ZnZzk\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4192,
    "path": "../public/_nuxt/account.Bghst0Z6.css"
  },
  "/_nuxt/auth.DF4xRyRV.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"d92-r96NpS1s/jSZSWqjUzKVK5+AH4A\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 3474,
    "path": "../public/_nuxt/auth.DF4xRyRV.css"
  },
  "/_nuxt/bMBvyFxo.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"6da-edWvix32wnYq8WqTf6KNa9P0pgk\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 1754,
    "path": "../public/_nuxt/bMBvyFxo.js"
  },
  "/_nuxt/d2kLmG0w.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"343-dQ7dh3oH9RKhUaylvS/WJcapjlA\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 835,
    "path": "../public/_nuxt/d2kLmG0w.js"
  },
  "/_nuxt/default.Cb1O6GDq.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"1644-pKKwytYnYCv2cSeVzSa18i2hMCw\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 5700,
    "path": "../public/_nuxt/default.Cb1O6GDq.css"
  },
  "/_nuxt/eXwUt7gr.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"a2-j3/X3Yqo0yNhtWDgRVKTbJzJjQ0\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 162,
    "path": "../public/_nuxt/eXwUt7gr.js"
  },
  "/_nuxt/entry.DicYCntk.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"b8f3-5kIXjLs9YVoVKVsO2Ogwwf27GTA\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 47347,
    "path": "../public/_nuxt/entry.DicYCntk.css"
  },
  "/_nuxt/franchises.MTou_unC.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"b33-ps7YCEMmiHvOUpQtf7Z+NoCG2bM\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 2867,
    "path": "../public/_nuxt/franchises.MTou_unC.css"
  },
  "/_nuxt/leaderboard.CdbOYi1D.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"1286-ILqwClsJGfEjs+PcpuCTobzyBW4\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 4742,
    "path": "../public/_nuxt/leaderboard.CdbOYi1D.css"
  },
  "/_nuxt/montserrat-cyrillic-ext-wght-normal.CO5hGrJv.woff2": {
    "type": "font/woff2",
    "etag": "\"6700-nxDSlI0X7XSGY9Gs+xAPqc7I6S4\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 26368,
    "path": "../public/_nuxt/montserrat-cyrillic-ext-wght-normal.CO5hGrJv.woff2"
  },
  "/_nuxt/montserrat-cyrillic-wght-normal.EAA9jha_.woff2": {
    "type": "font/woff2",
    "etag": "\"5d14-UgzTmxtbskny91h1BfDjcRvlLJA\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 23828,
    "path": "../public/_nuxt/montserrat-cyrillic-wght-normal.EAA9jha_.woff2"
  },
  "/_nuxt/montserrat-latin-ext-wght-normal.BsZE-iaG.woff2": {
    "type": "font/woff2",
    "etag": "\"11420-pjeXweHBNwgrelj27ljMuGQKxR4\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 70688,
    "path": "../public/_nuxt/montserrat-latin-ext-wght-normal.BsZE-iaG.woff2"
  },
  "/_nuxt/montserrat-latin-wght-normal.l_AIctKy.woff2": {
    "type": "font/woff2",
    "etag": "\"9444-pexUkgtYnr4q87w7t3VKR222ir8\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 37956,
    "path": "../public/_nuxt/montserrat-latin-wght-normal.l_AIctKy.woff2"
  },
  "/_nuxt/montserrat-vietnamese-wght-normal.k7S-YeeD.woff2": {
    "type": "font/woff2",
    "etag": "\"3280-QEA48aUIf9fhJBGC9xeAbqqMIeQ\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 12928,
    "path": "../public/_nuxt/montserrat-vietnamese-wght-normal.k7S-YeeD.woff2"
  },
  "/_nuxt/msoDHC4U.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"1cb7-Nlbv/sja34BjhM38QAGft2FqVN0\"",
    "mtime": "2027-01-01T11:17:07.581Z",
    "size": 7351,
    "path": "../public/_nuxt/msoDHC4U.js"
  },
  "/_nuxt/pages.e3SuTLGm.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"227-EZ711wCS8M9NZCxvo6JBsOyUpwU\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 551,
    "path": "../public/_nuxt/pages.e3SuTLGm.css"
  },
  "/_nuxt/press-start-2p-latin-400-normal.KLytu4cr.woff": {
    "type": "font/woff",
    "etag": "\"18b8-9Kv+iroTmcefWE2wPT6B1b9+87E\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 6328,
    "path": "../public/_nuxt/press-start-2p-latin-400-normal.KLytu4cr.woff"
  },
  "/_nuxt/press-start-2p-latin-400-normal._wFEWmAB.woff2": {
    "type": "font/woff2",
    "etag": "\"30e0-h6uNqqbiyds3eM2ymWcOXt8duCg\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 12512,
    "path": "../public/_nuxt/press-start-2p-latin-400-normal._wFEWmAB.woff2"
  },
  "/_nuxt/privacy-settings.CukMbOn-.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"91b-gnTaCanV9Ol9qeOVQpNW3FtKISY\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 2331,
    "path": "../public/_nuxt/privacy-settings.CukMbOn-.css"
  },
  "/_nuxt/register.EhJ9GIfb.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"200-xl6bXedTzODlk6eiu/AKshke7qg\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 512,
    "path": "../public/_nuxt/register.EhJ9GIfb.css"
  },
  "/_nuxt/u29kWuL1.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"f97-WbmqslX+q0GUX3OKT2lt7C26Jsg\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 3991,
    "path": "../public/_nuxt/u29kWuL1.js"
  },
  "/_nuxt/versions.DO9KVpdH.css": {
    "type": "text/css; charset=utf-8",
    "etag": "\"19e9-EZinpm5ynMyZOo/6NtBxcWVyFT4\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 6633,
    "path": "../public/_nuxt/versions.DO9KVpdH.css"
  },
  "/_nuxt/xXGqs8iE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"11a-GO10+WEEYGm6gRPA7/aPVEDDATQ\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 282,
    "path": "../public/_nuxt/xXGqs8iE.js"
  },
  "/_nuxt/xjqbldqE.js": {
    "type": "text/javascript; charset=utf-8",
    "etag": "\"ba8-8e69MZbsg64aoc9zKbsYmGlQFK0\"",
    "mtime": "2027-01-01T11:17:07.582Z",
    "size": 2984,
    "path": "../public/_nuxt/xjqbldqE.js"
  },
  "/art/cards/baron.webp": {
    "type": "image/webp",
    "etag": "\"1e38e-7k1VCdTAtq9syyd98FjIzywwm60\"",
    "mtime": "2027-01-01T11:17:07.607Z",
    "size": 123790,
    "path": "../public/art/cards/baron.webp"
  },
  "/art/cards/choices.webp": {
    "type": "image/webp",
    "etag": "\"8dda-S+sbkUFhsTCRhr2r0ULmVT+dTy8\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 36314,
    "path": "../public/art/cards/choices.webp"
  },
  "/art/cards/duel.webp": {
    "type": "image/webp",
    "etag": "\"abd2-XzFM+qUiEpTKvr9q5QdUZPZTxWg\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 43986,
    "path": "../public/art/cards/duel.webp"
  },
  "/art/cards/interface.webp": {
    "type": "image/webp",
    "etag": "\"a31c-sU6pkwZi1lX2no1jjXa7MtSlI4s\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 41756,
    "path": "../public/art/cards/interface.webp"
  },
  "/art/cards/kratos.webp": {
    "type": "image/webp",
    "etag": "\"6e14-MR+BJOAYi8q3T9Rf1iCL151Kkdo\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 28180,
    "path": "../public/art/cards/kratos.webp"
  },
  "/art/cards/memory.webp": {
    "type": "image/webp",
    "etag": "\"8e76-dyqUrmSVFVXGe/0MhNHHiBW7d1M\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 36470,
    "path": "../public/art/cards/memory.webp"
  },
  "/art/cards/scorpion.webp": {
    "type": "image/webp",
    "etag": "\"5966-pFWe2XMaCAcMqf/l8Xx7juIgFro\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 22886,
    "path": "../public/art/cards/scorpion.webp"
  },
  "/art/cards/start.webp": {
    "type": "image/webp",
    "etag": "\"c502-XeEpx96Lgh6UI6JEQHmag/5oN5M\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 50434,
    "path": "../public/art/cards/start.webp"
  },
  "/art/duel/1000020.webp": {
    "type": "image/webp",
    "etag": "\"4dea-DKOdCrADJgGVVpC6sWjs7cR5aRc\"",
    "mtime": "2027-01-01T11:17:07.607Z",
    "size": 19946,
    "path": "../public/art/duel/1000020.webp"
  },
  "/art/duel/1000443.webp": {
    "type": "image/webp",
    "etag": "\"3d1e-VQ86UW46tx99QWl+GhfUqB+4F74\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 15646,
    "path": "../public/art/duel/1000443.webp"
  },
  "/art/duel/102124.webp": {
    "type": "image/webp",
    "etag": "\"4392-cheRVVQK9h7zJ7Eheiy7DGmL4FQ\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 17298,
    "path": "../public/art/duel/102124.webp"
  },
  "/art/duel/1043758.webp": {
    "type": "image/webp",
    "etag": "\"60f0-IMIHFaE6eYvsJkYrX7M4+dXDkss\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 24816,
    "path": "../public/art/duel/1043758.webp"
  },
  "/art/duel/1048334.webp": {
    "type": "image/webp",
    "etag": "\"2f9a-a71iz/lfqhU/kOH05YozhXzr4R8\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 12186,
    "path": "../public/art/duel/1048334.webp"
  },
  "/art/duel/104938.webp": {
    "type": "image/webp",
    "etag": "\"539e-Mi4hNXOomxFm8gPSHAsuAJ4dqu8\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 21406,
    "path": "../public/art/duel/104938.webp"
  },
  "/art/duel/1091.webp": {
    "type": "image/webp",
    "etag": "\"35d6-0zgygDb2Z4VZ1X3/ioUzAvI1JbE\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 13782,
    "path": "../public/art/duel/1091.webp"
  },
  "/art/duel/1108577.webp": {
    "type": "image/webp",
    "etag": "\"33ba-kiNyuwckYXysV53wuzR50fO+nZM\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 13242,
    "path": "../public/art/duel/1108577.webp"
  },
  "/art/duel/111543.webp": {
    "type": "image/webp",
    "etag": "\"4eee-aKZ27Rb0qgpbN0OM/sDcLWvISvA\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20206,
    "path": "../public/art/duel/111543.webp"
  },
  "/art/duel/1143242.webp": {
    "type": "image/webp",
    "etag": "\"5cf2-kTQKzEWVGEmoF/V42vPw8lbTTR0\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 23794,
    "path": "../public/art/duel/1143242.webp"
  },
  "/art/duel/1179501.webp": {
    "type": "image/webp",
    "etag": "\"5e8e-Ygorapymh3IDyQZ6PpZ1vTutFsI\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 24206,
    "path": "../public/art/duel/1179501.webp"
  },
  "/art/duel/1183599.webp": {
    "type": "image/webp",
    "etag": "\"448c-+Njjgz15bNaUp0TL6BvgtdxkeFg\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 17548,
    "path": "../public/art/duel/1183599.webp"
  },
  "/art/duel/1188529.webp": {
    "type": "image/webp",
    "etag": "\"3e6a-wL7yfBee3R2Q2puMWpD8BxpYHUM\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 15978,
    "path": "../public/art/duel/1188529.webp"
  },
  "/art/duel/1191022.webp": {
    "type": "image/webp",
    "etag": "\"4ed2-Ot7udKVPoBzKQ8nqiTEp/TyLMEM\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20178,
    "path": "../public/art/duel/1191022.webp"
  },
  "/art/duel/1209777.webp": {
    "type": "image/webp",
    "etag": "\"4140-dpvMyra4WR9HlqlDZv4B9787nK8\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 16704,
    "path": "../public/art/duel/1209777.webp"
  },
  "/art/duel/12198.webp": {
    "type": "image/webp",
    "etag": "\"4e58-V5xTaqEzFMGS1p2qwAxbT6qpPzs\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20056,
    "path": "../public/art/duel/12198.webp"
  },
  "/art/duel/1234939.webp": {
    "type": "image/webp",
    "etag": "\"30e0-MJDp6UFQvpZ2YSr3JMieXTTD2pQ\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 12512,
    "path": "../public/art/duel/1234939.webp"
  },
  "/art/duel/1262160.webp": {
    "type": "image/webp",
    "etag": "\"5390-qUQAGqdyuhwP4/DXPDo4vwnzkko\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 21392,
    "path": "../public/art/duel/1262160.webp"
  },
  "/art/duel/1309570.webp": {
    "type": "image/webp",
    "etag": "\"4e7a-Zq6fEHQFP0yvcqDF/X0R18O7EwM\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20090,
    "path": "../public/art/duel/1309570.webp"
  },
  "/art/duel/1318972.webp": {
    "type": "image/webp",
    "etag": "\"3a08-EQh+fQex1NwFM+PgkGubVoyc5RY\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 14856,
    "path": "../public/art/duel/1318972.webp"
  },
  "/art/duel/1345722.webp": {
    "type": "image/webp",
    "etag": "\"404a-ZOakXpnVu2z5TI3NKSX2M1OlYbc\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 16458,
    "path": "../public/art/duel/1345722.webp"
  },
  "/art/duel/1382256.webp": {
    "type": "image/webp",
    "etag": "\"3384-oEQcX8luwz0At1gZKQmjfLTbCZE\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 13188,
    "path": "../public/art/duel/1382256.webp"
  },
  "/art/duel/14349.webp": {
    "type": "image/webp",
    "etag": "\"3ed0-Q54WUeBM7VfoRmDZnA5pY1k2fQY\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 16080,
    "path": "../public/art/duel/14349.webp"
  },
  "/art/duel/160977.webp": {
    "type": "image/webp",
    "etag": "\"426c-BPGTfThWEO9f6ZMIgxvyGyvjZuc\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 17004,
    "path": "../public/art/duel/160977.webp"
  },
  "/art/duel/195334.webp": {
    "type": "image/webp",
    "etag": "\"5078-HkDj8amQVhTe8V3enjR0Ypa6xxc\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20600,
    "path": "../public/art/duel/195334.webp"
  },
  "/art/duel/195434.webp": {
    "type": "image/webp",
    "etag": "\"2e36-mmmp7hWq7xQW2F5r2FRHAv0vfn0\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 11830,
    "path": "../public/art/duel/195434.webp"
  },
  "/art/duel/1965.webp": {
    "type": "image/webp",
    "etag": "\"41c2-jpt/bev5DUBW0a9QHZ01NpwM/yk\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 16834,
    "path": "../public/art/duel/1965.webp"
  },
  "/art/duel/2213.webp": {
    "type": "image/webp",
    "etag": "\"4490-DcnXVTovHLOt9H4PVf70Ei4v5H0\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 17552,
    "path": "../public/art/duel/2213.webp"
  },
  "/art/duel/233084.webp": {
    "type": "image/webp",
    "etag": "\"4ee4-ZSWqKYTKOJykpr5/JZQGbM432Bg\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20196,
    "path": "../public/art/duel/233084.webp"
  },
  "/art/duel/2494.webp": {
    "type": "image/webp",
    "etag": "\"4ed2-+aEZi5iKlZTcomGWTVsWzyXFE00\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20178,
    "path": "../public/art/duel/2494.webp"
  },
  "/art/duel/251733.webp": {
    "type": "image/webp",
    "etag": "\"3552-Qc5a2/Pq+qA1vQpjXF4cI6teYlU\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 13650,
    "path": "../public/art/duel/251733.webp"
  },
  "/art/duel/258687.webp": {
    "type": "image/webp",
    "etag": "\"3866-Rr7yMQnZO18zqABl/RDVTDeYHX4\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 14438,
    "path": "../public/art/duel/258687.webp"
  },
  "/art/duel/2656.webp": {
    "type": "image/webp",
    "etag": "\"38a0-yWR1akxEsUVK++4EiZ2YBFoXjRE\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 14496,
    "path": "../public/art/duel/2656.webp"
  },
  "/art/duel/2717.webp": {
    "type": "image/webp",
    "etag": "\"528c-2KPYaLMNmY6uo6boroKQW3PgPkk\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 21132,
    "path": "../public/art/duel/2717.webp"
  },
  "/art/duel/278522.webp": {
    "type": "image/webp",
    "etag": "\"440c-8399Fw2hb6y5mCVC1BzqIhcwyTc\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 17420,
    "path": "../public/art/duel/278522.webp"
  },
  "/art/duel/301.webp": {
    "type": "image/webp",
    "etag": "\"5f2e-I4gLP6TZAgNrX5uFQQWm97ynR94\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 24366,
    "path": "../public/art/duel/301.webp"
  },
  "/art/duel/312.webp": {
    "type": "image/webp",
    "etag": "\"47c2-z13Nkqd7yd3Q2QaYs53UIyEsToE\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 18370,
    "path": "../public/art/duel/312.webp"
  },
  "/art/duel/322.webp": {
    "type": "image/webp",
    "etag": "\"47b0-NsvH2jj+B8hMCxTtNJaYaTrCcWA\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 18352,
    "path": "../public/art/duel/322.webp"
  },
  "/art/duel/324.webp": {
    "type": "image/webp",
    "etag": "\"342e-vh+fVFuQETWSOCgwaNwZ1wxkews\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 13358,
    "path": "../public/art/duel/324.webp"
  },
  "/art/duel/325.webp": {
    "type": "image/webp",
    "etag": "\"512c-b1X5o/5f/D5b1EHSyK+2IW8C+ys\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20780,
    "path": "../public/art/duel/325.webp"
  },
  "/art/duel/326.webp": {
    "type": "image/webp",
    "etag": "\"4e4e-tVRx5O0kUo8FAwvLcbhwT/+DmF4\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 20046,
    "path": "../public/art/duel/326.webp"
  },
  "/art/duel/327.webp": {
    "type": "image/webp",
    "etag": "\"542e-Lsoj6aQYV16AM6c6ayYukp3Xltw\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 21550,
    "path": "../public/art/duel/327.webp"
  },
  "/art/duel/328.webp": {
    "type": "image/webp",
    "etag": "\"3ece-qcJl1oIQCJTb1sstdxpw/2bAApU\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 16078,
    "path": "../public/art/duel/328.webp"
  },
  "/art/duel/32898.webp": {
    "type": "image/webp",
    "etag": "\"36f8-L26sUOMT99iKs5sAMWpGDP/g+Bw\"",
    "mtime": "2027-01-01T11:17:07.613Z",
    "size": 14072,
    "path": "../public/art/duel/32898.webp"
  },
  "/art/duel/329.webp": {
    "type": "image/webp",
    "etag": "\"31be-IktIt0+F6MuAiNjkcNTYYcZ7Nxg\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 12734,
    "path": "../public/art/duel/329.webp"
  },
  "/art/duel/336.webp": {
    "type": "image/webp",
    "etag": "\"4848-W7hJGe1KjnSVLXC8PkppPylyyew\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 18504,
    "path": "../public/art/duel/336.webp"
  },
  "/art/duel/342.webp": {
    "type": "image/webp",
    "etag": "\"4f7e-Bj0CChgC0YgLxeLkXr+XaUy0VZY\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20350,
    "path": "../public/art/duel/342.webp"
  },
  "/art/duel/3442.webp": {
    "type": "image/webp",
    "etag": "\"2c3e-dyYHCT8AkeCNlkzcY02+piuuDi8\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 11326,
    "path": "../public/art/duel/3442.webp"
  },
  "/art/duel/345.webp": {
    "type": "image/webp",
    "etag": "\"4142-dpgc+z4fsCitCatF3dkoy+FYp4c\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 16706,
    "path": "../public/art/duel/345.webp"
  },
  "/art/duel/346.webp": {
    "type": "image/webp",
    "etag": "\"50b0-xKy/fwyCX36cApaVGzS6/gzkWsQ\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20656,
    "path": "../public/art/duel/346.webp"
  },
  "/art/duel/3498.webp": {
    "type": "image/webp",
    "etag": "\"489c-fBPRG+coq3N94qwqhX6NuBopV3A\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 18588,
    "path": "../public/art/duel/3498.webp"
  },
  "/art/duel/350.webp": {
    "type": "image/webp",
    "etag": "\"5048-hLDNQQH2ti7qfWDe4gxyxNr3j9Y\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20552,
    "path": "../public/art/duel/350.webp"
  },
  "/art/duel/351.webp": {
    "type": "image/webp",
    "etag": "\"3e36-gcnH9Um3OQED2SA39pZamcyhgv4\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 15926,
    "path": "../public/art/duel/351.webp"
  },
  "/art/duel/354799.webp": {
    "type": "image/webp",
    "etag": "\"47c4-Y1RV0SGrfIV4chdNPR1Y7AwJGrk\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 18372,
    "path": "../public/art/duel/354799.webp"
  },
  "/art/duel/355.webp": {
    "type": "image/webp",
    "etag": "\"5284-i5Q4Lqg+qxAyArdjvmfYCiXxja8\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 21124,
    "path": "../public/art/duel/355.webp"
  },
  "/art/duel/3561.webp": {
    "type": "image/webp",
    "etag": "\"49e2-fSDGGunZ0PmXsSJDQu+vuefInog\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 18914,
    "path": "../public/art/duel/3561.webp"
  },
  "/art/duel/3563.webp": {
    "type": "image/webp",
    "etag": "\"34da-kxsYXiCOb5ZIqWk2HaDpqIuTQOI\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 13530,
    "path": "../public/art/duel/3563.webp"
  },
  "/art/duel/361.webp": {
    "type": "image/webp",
    "etag": "\"4c7a-iBq+GYDq5EqjBSul3XEo0qFyyKY\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 19578,
    "path": "../public/art/duel/361.webp"
  },
  "/art/duel/363.webp": {
    "type": "image/webp",
    "etag": "\"6172-XQb1C3+1LJeZNyD8W072X0pz47o\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 24946,
    "path": "../public/art/duel/363.webp"
  },
  "/art/duel/367.webp": {
    "type": "image/webp",
    "etag": "\"502c-pmhdcoCOw/43NXwJE5E6jtWb1RA\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20524,
    "path": "../public/art/duel/367.webp"
  },
  "/art/duel/368936.webp": {
    "type": "image/webp",
    "etag": "\"60d6-45urqbQgZz9czI9bTk/D2AnAjDA\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 24790,
    "path": "../public/art/duel/368936.webp"
  },
  "/art/duel/368937.webp": {
    "type": "image/webp",
    "etag": "\"4f2c-us0jLTl+F+buopE3MzWrlPF0mmk\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20268,
    "path": "../public/art/duel/368937.webp"
  },
  "/art/duel/370.webp": {
    "type": "image/webp",
    "etag": "\"4ee4-cd2CmuQtMjZti1FmLIk044Pdb54\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20196,
    "path": "../public/art/duel/370.webp"
  },
  "/art/duel/3707.webp": {
    "type": "image/webp",
    "etag": "\"312a-3ETTtIwF+nSUPPajpSxl6bxYEcU\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 12586,
    "path": "../public/art/duel/3707.webp"
  },
  "/art/duel/371.webp": {
    "type": "image/webp",
    "etag": "\"4672-cuCXUEPG09niMeHC15LzbLFTUFM\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 18034,
    "path": "../public/art/duel/371.webp"
  },
  "/art/duel/377.webp": {
    "type": "image/webp",
    "etag": "\"5f04-GsfKfWjooLv8W3T1m4U/IAnWEg4\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 24324,
    "path": "../public/art/duel/377.webp"
  },
  "/art/duel/3793.webp": {
    "type": "image/webp",
    "etag": "\"51c6-X+iN8F/JmJGiRtzgHGoI50zU6N0\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20934,
    "path": "../public/art/duel/3793.webp"
  },
  "/art/duel/3797.webp": {
    "type": "image/webp",
    "etag": "\"4bb8-5GQurWbZWqBD4c4XEM2BBA37JOM\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 19384,
    "path": "../public/art/duel/3797.webp"
  },
  "/art/duel/382.webp": {
    "type": "image/webp",
    "etag": "\"4e60-NFGkjSDyWCgLkkjPRthqRVIGhjs\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20064,
    "path": "../public/art/duel/382.webp"
  },
  "/art/duel/386.webp": {
    "type": "image/webp",
    "etag": "\"378a-TSpY+5yHsRIvz9sM3vV/eK7ifwI\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 14218,
    "path": "../public/art/duel/386.webp"
  },
  "/art/duel/387556.webp": {
    "type": "image/webp",
    "etag": "\"338e-/xcDbpYLDSs21dFUCuFnhhiuDVA\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 13198,
    "path": "../public/art/duel/387556.webp"
  },
  "/art/duel/389.webp": {
    "type": "image/webp",
    "etag": "\"4d2e-DEC+CyP5Wv1Jffztxu7T4N8gaXc\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 19758,
    "path": "../public/art/duel/389.webp"
  },
  "/art/duel/394.webp": {
    "type": "image/webp",
    "etag": "\"4f84-ianAIa14TWCVc5Y20ZDnVWReK/k\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 20356,
    "path": "../public/art/duel/394.webp"
  },
  "/art/duel/395.webp": {
    "type": "image/webp",
    "etag": "\"4dbc-VxK9JXeU6+Hc3a3j6rr2fHVDVBo\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 19900,
    "path": "../public/art/duel/395.webp"
  },
  "/art/duel/397667.webp": {
    "type": "image/webp",
    "etag": "\"386a-leQLsXTVDnroTCeRZTq7RPsSpmY\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 14442,
    "path": "../public/art/duel/397667.webp"
  },
  "/art/duel/399.webp": {
    "type": "image/webp",
    "etag": "\"3ef8-IGBqtJim2uoDKhDmy1TUPbFDbns\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 16120,
    "path": "../public/art/duel/399.webp"
  },
  "/art/duel/406.webp": {
    "type": "image/webp",
    "etag": "\"36a0-1ADqvLUM8NKJ9mbL8OjmM9mV5rA\"",
    "mtime": "2027-01-01T11:17:07.614Z",
    "size": 13984,
    "path": "../public/art/duel/406.webp"
  },
  "/art/duel/407636.webp": {
    "type": "image/webp",
    "etag": "\"485c-dCD54pq7b8xOSVUsQ+MtZndHiY8\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 18524,
    "path": "../public/art/duel/407636.webp"
  },
  "/art/duel/406408.webp": {
    "type": "image/webp",
    "etag": "\"51c0-1RACtl5FPm7pyFx96zBGka1cP2g\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20928,
    "path": "../public/art/duel/406408.webp"
  },
  "/art/duel/408876.webp": {
    "type": "image/webp",
    "etag": "\"4b52-0EAVm4TRBEd9Xb1+Ee8uHbNNiPc\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19282,
    "path": "../public/art/duel/408876.webp"
  },
  "/art/duel/40895.webp": {
    "type": "image/webp",
    "etag": "\"4956-BUZgVEJD2Fd4kVpqnMyQhl9PPD4\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 18774,
    "path": "../public/art/duel/40895.webp"
  },
  "/art/duel/413362.webp": {
    "type": "image/webp",
    "etag": "\"5184-To3Bb5eKgb09jLFWrlSHnIF/rCY\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20868,
    "path": "../public/art/duel/413362.webp"
  },
  "/art/duel/41431.webp": {
    "type": "image/webp",
    "etag": "\"3086-H5ibP4W3r7dimH0B5L2vSozeUMg\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12422,
    "path": "../public/art/duel/41431.webp"
  },
  "/art/duel/41381.webp": {
    "type": "image/webp",
    "etag": "\"40d2-45q+pSyRa4cE02bYYq30miAnlvY\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16594,
    "path": "../public/art/duel/41381.webp"
  },
  "/art/duel/41442.webp": {
    "type": "image/webp",
    "etag": "\"3e9a-hgzkx8l18mrs999XvVjXRSF1nUA\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16026,
    "path": "../public/art/duel/41442.webp"
  },
  "/art/duel/41520.webp": {
    "type": "image/webp",
    "etag": "\"5058-C+pDamzhqsAMVQUkmnYZsgNRFRA\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20568,
    "path": "../public/art/duel/41520.webp"
  },
  "/art/duel/41519.webp": {
    "type": "image/webp",
    "etag": "\"5f10-68SJv4xsmQNLEnEcbtQdI2OdKLE\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 24336,
    "path": "../public/art/duel/41519.webp"
  },
  "/art/duel/425400.webp": {
    "type": "image/webp",
    "etag": "\"3182-pjVxg4qYZZBxT4Kf8bZqMd0HOTA\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12674,
    "path": "../public/art/duel/425400.webp"
  },
  "/art/duel/42571.webp": {
    "type": "image/webp",
    "etag": "\"45a0-CmyXquUfZuBCGYiJmDeNM1K8ArQ\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 17824,
    "path": "../public/art/duel/42571.webp"
  },
  "/art/duel/42782.webp": {
    "type": "image/webp",
    "etag": "\"4396-vWv8iv0YYHxUZlv4+zOB/ynwwV0\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 17302,
    "path": "../public/art/duel/42782.webp"
  },
  "/art/duel/430.webp": {
    "type": "image/webp",
    "etag": "\"3f8a-Ik8fiTAzdjQC+b94ZSCyUGrZpMk\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16266,
    "path": "../public/art/duel/430.webp"
  },
  "/art/duel/43395.webp": {
    "type": "image/webp",
    "etag": "\"4b26-xCLyvNJ9ISJZEA7x5VoP3hSntfs\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19238,
    "path": "../public/art/duel/43395.webp"
  },
  "/art/duel/435.webp": {
    "type": "image/webp",
    "etag": "\"41be-LyOnAgsQH/HjbzSqeF+u3nDTJvI\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16830,
    "path": "../public/art/duel/435.webp"
  },
  "/art/duel/43423.webp": {
    "type": "image/webp",
    "etag": "\"5250-oB0SKhMlSABqRIlxbwVAH9Nedws\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 21072,
    "path": "../public/art/duel/43423.webp"
  },
  "/art/duel/43602.webp": {
    "type": "image/webp",
    "etag": "\"4db2-M5RPmnSVJqEs9QCj6IRiTe8EpEI\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19890,
    "path": "../public/art/duel/43602.webp"
  },
  "/art/duel/436263.webp": {
    "type": "image/webp",
    "etag": "\"4c5a-Lh/PJqI+hFMhSJbvP/WpTRVhKp0\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19546,
    "path": "../public/art/duel/436263.webp"
  },
  "/art/duel/4374.webp": {
    "type": "image/webp",
    "etag": "\"46d6-CXUUdHqqUir3/W5XF2I5TglrffA\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 18134,
    "path": "../public/art/duel/4374.webp"
  },
  "/art/duel/437410.webp": {
    "type": "image/webp",
    "etag": "\"4c50-7Zy4grtortQXKRgrumRkHBXVTGE\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19536,
    "path": "../public/art/duel/437410.webp"
  },
  "/art/duel/4384109.webp": {
    "type": "image/webp",
    "etag": "\"4250-Jgf/MoOxWHC4f9bEdDxgDz9bNVQ\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16976,
    "path": "../public/art/duel/4384109.webp"
  },
  "/art/duel/44027.webp": {
    "type": "image/webp",
    "etag": "\"3092-4K14qomSfGBq1VdB/LaeT+SpVMA\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12434,
    "path": "../public/art/duel/44027.webp"
  },
  "/art/duel/44045.webp": {
    "type": "image/webp",
    "etag": "\"3f74-E8EsUNw1NcYZSjD7/b78VYdzJOg\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16244,
    "path": "../public/art/duel/44045.webp"
  },
  "/art/duel/441.webp": {
    "type": "image/webp",
    "etag": "\"4006-fd/fdOaYAs8lHfzUbSNxUV0Q13o\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16390,
    "path": "../public/art/duel/441.webp"
  },
  "/art/duel/44156.webp": {
    "type": "image/webp",
    "etag": "\"3c46-SpBaIt8vuYolQP2QczHQ97ZGcgM\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 15430,
    "path": "../public/art/duel/44156.webp"
  },
  "/art/duel/444.webp": {
    "type": "image/webp",
    "etag": "\"39aa-7DDN7GZqIqbODipndxocYaZP8JY\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 14762,
    "path": "../public/art/duel/444.webp"
  },
  "/art/duel/44168.webp": {
    "type": "image/webp",
    "etag": "\"4d10-bJofzJ03cEMpj8HP28Sqrz3WoqQ\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19728,
    "path": "../public/art/duel/44168.webp"
  },
  "/art/duel/44720.webp": {
    "type": "image/webp",
    "etag": "\"4c4a-PvAIvSds1aCKH1hXb8opCQrnDNg\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19530,
    "path": "../public/art/duel/44720.webp"
  },
  "/art/duel/447301.webp": {
    "type": "image/webp",
    "etag": "\"50de-yCJhHt4yYtPzjSVkpydHGQdg6P0\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20702,
    "path": "../public/art/duel/447301.webp"
  },
  "/art/duel/44745.webp": {
    "type": "image/webp",
    "etag": "\"49e2-a55Y5z+pyxaKxGY1/GyDsXi/D9I\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 18914,
    "path": "../public/art/duel/44745.webp"
  },
  "/art/duel/44811.webp": {
    "type": "image/webp",
    "etag": "\"309c-XDZqo1MmSVqhtviYrQT4baT8XBM\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12444,
    "path": "../public/art/duel/44811.webp"
  },
  "/art/duel/45314.webp": {
    "type": "image/webp",
    "etag": "\"41ec-IXUv/AqzEkA5sUipxd/OIxLp19U\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16876,
    "path": "../public/art/duel/45314.webp"
  },
  "/art/duel/448.webp": {
    "type": "image/webp",
    "etag": "\"36e2-MgDdjAKlxXbu0iHImZ/ZU7ksd7o\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 14050,
    "path": "../public/art/duel/448.webp"
  },
  "/art/duel/453406.webp": {
    "type": "image/webp",
    "etag": "\"371e-59Vzt4DSmQ09ScarPnk46T8Liq8\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 14110,
    "path": "../public/art/duel/453406.webp"
  },
  "/art/duel/4540126.webp": {
    "type": "image/webp",
    "etag": "\"321a-5c0wTZQ26VkZZX7ILJtVWyAHXi0\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12826,
    "path": "../public/art/duel/4540126.webp"
  },
  "/art/duel/4541.webp": {
    "type": "image/webp",
    "etag": "\"424c-48tCwkdnxjabQotDYMvVZdMcGfY\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16972,
    "path": "../public/art/duel/4541.webp"
  },
  "/art/duel/4542189.webp": {
    "type": "image/webp",
    "etag": "\"32ba-h5XXth2YMZIMfvtf6OmGipB3Ecs\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12986,
    "path": "../public/art/duel/4542189.webp"
  },
  "/art/duel/455194.webp": {
    "type": "image/webp",
    "etag": "\"6066-Mis6HREOHvuXvRkjmiZGGbgOZBk\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 24678,
    "path": "../public/art/duel/455194.webp"
  },
  "/art/duel/456.webp": {
    "type": "image/webp",
    "etag": "\"4064-zuAEaWhjT0SoNnA6lRww5Yj6Tkc\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 16484,
    "path": "../public/art/duel/456.webp"
  },
  "/art/duel/45660.webp": {
    "type": "image/webp",
    "etag": "\"512a-C95KiruO+G3AKVIdPTU7BHCyNWE\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20778,
    "path": "../public/art/duel/45660.webp"
  },
  "/art/duel/45694.webp": {
    "type": "image/webp",
    "etag": "\"4de4-eNYvlKny4nXeBgzNrQvJyK3boMg\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 19940,
    "path": "../public/art/duel/45694.webp"
  },
  "/art/duel/45822.webp": {
    "type": "image/webp",
    "etag": "\"330c-U8mHe6h8YJZrT+rpZq2QUtgFTzQ\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 13068,
    "path": "../public/art/duel/45822.webp"
  },
  "/art/duel/46063.webp": {
    "type": "image/webp",
    "etag": "\"3188-/DmpufKJddjGE8TXZTb4Lt8D3CM\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12680,
    "path": "../public/art/duel/46063.webp"
  },
  "/art/duel/46066.webp": {
    "type": "image/webp",
    "etag": "\"3230-X/NZTQduVo8DE2YYN6kF3+yB+ng\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 12848,
    "path": "../public/art/duel/46066.webp"
  },
  "/art/duel/46089.webp": {
    "type": "image/webp",
    "etag": "\"3406-s0ihAX0sHNc5u0kx3W9J83mTOc0\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 13318,
    "path": "../public/art/duel/46089.webp"
  },
  "/art/duel/461939.webp": {
    "type": "image/webp",
    "etag": "\"4ef2-5XWb1pblOzJZzkqJ1A5PPtaURMk\"",
    "mtime": "2027-01-01T11:17:07.615Z",
    "size": 20210,
    "path": "../public/art/duel/461939.webp"
  },
  "/art/duel/46225.webp": {
    "type": "image/webp",
    "etag": "\"4744-vqq2WnVj5i7ebdWgNp3ALmIJ/0Y\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 18244,
    "path": "../public/art/duel/46225.webp"
  },
  "/art/duel/462606.webp": {
    "type": "image/webp",
    "etag": "\"4dba-oVUpwlV8ftmqOLL1omK6k7yPkHQ\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19898,
    "path": "../public/art/duel/462606.webp"
  },
  "/art/duel/46368.webp": {
    "type": "image/webp",
    "etag": "\"5178-2MVRse4cnZKWwtrw6NtQWJXwWFU\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20856,
    "path": "../public/art/duel/46368.webp"
  },
  "/art/duel/46638.webp": {
    "type": "image/webp",
    "etag": "\"4362-EDD10HbxVlUS6OgT4k9RzhZrO2w\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 17250,
    "path": "../public/art/duel/46638.webp"
  },
  "/art/duel/462682.webp": {
    "type": "image/webp",
    "etag": "\"5158-Ri86zL/xjPU7UvT5ImoWpmWq/lg\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20824,
    "path": "../public/art/duel/462682.webp"
  },
  "/art/duel/46789.webp": {
    "type": "image/webp",
    "etag": "\"3134-1bOTxMz+NM0RWTiKa75e3c8m7XM\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12596,
    "path": "../public/art/duel/46789.webp"
  },
  "/art/duel/470553.webp": {
    "type": "image/webp",
    "etag": "\"4098-hSCLN3l/cMH+Nc4ELqesq2+HIYQ\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 16536,
    "path": "../public/art/duel/470553.webp"
  },
  "/art/duel/47015.webp": {
    "type": "image/webp",
    "etag": "\"2f68-Or7N2vTQ6Oo0pzXoMuTxZ8HDGNw\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12136,
    "path": "../public/art/duel/47015.webp"
  },
  "/art/duel/469.webp": {
    "type": "image/webp",
    "etag": "\"56cc-hjbjqvBGDjYn8Vyfb84fbCIhupA\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 22220,
    "path": "../public/art/duel/469.webp"
  },
  "/art/duel/474.webp": {
    "type": "image/webp",
    "etag": "\"3336-lrKbLj0hQdF4vdxiwGVP2V2Jo4k\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 13110,
    "path": "../public/art/duel/474.webp"
  },
  "/art/duel/471.webp": {
    "type": "image/webp",
    "etag": "\"4dc6-2uwqNHBdoPvZaVO77X+qd3yOlgI\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19910,
    "path": "../public/art/duel/471.webp"
  },
  "/art/duel/4695.webp": {
    "type": "image/webp",
    "etag": "\"501e-Xy3/zAyiIwtdpPcPGl3ksl8Q+IA\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20510,
    "path": "../public/art/duel/4695.webp"
  },
  "/art/duel/485311.webp": {
    "type": "image/webp",
    "etag": "\"4eca-E2emaW7TKcM5F6EFyx4enpHdroM\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20170,
    "path": "../public/art/duel/485311.webp"
  },
  "/art/duel/476.webp": {
    "type": "image/webp",
    "etag": "\"3a82-RjIbWpeE9Gc20z8ZBCWNYhu/6Og\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 14978,
    "path": "../public/art/duel/476.webp"
  },
  "/art/duel/4871.webp": {
    "type": "image/webp",
    "etag": "\"4ed2-/+HpjKdTnEkn4Xhi60G79Jbd1E0\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20178,
    "path": "../public/art/duel/4871.webp"
  },
  "/art/duel/4996.webp": {
    "type": "image/webp",
    "etag": "\"4b06-QjJPLnF8N0kfk9OgGOu70qYzJx8\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19206,
    "path": "../public/art/duel/4996.webp"
  },
  "/art/duel/5003510.webp": {
    "type": "image/webp",
    "etag": "\"3db2-sHLxpZY2vdaS5bgos+yUs+KntQE\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 15794,
    "path": "../public/art/duel/5003510.webp"
  },
  "/art/duel/495518.webp": {
    "type": "image/webp",
    "etag": "\"5078-QKd+Me+638YLg2xpwSCEX0C+C68\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20600,
    "path": "../public/art/duel/495518.webp"
  },
  "/art/duel/5059.webp": {
    "type": "image/webp",
    "etag": "\"5202-mqE1v9CAJMNpkXMt5lOtSX+UBb4\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20994,
    "path": "../public/art/duel/5059.webp"
  },
  "/art/duel/5069690.webp": {
    "type": "image/webp",
    "etag": "\"4dc8-mZFISzZxuwaVsb+MrkUoxT/eKRM\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19912,
    "path": "../public/art/duel/5069690.webp"
  },
  "/art/duel/507.webp": {
    "type": "image/webp",
    "etag": "\"325e-Ph9Iuwhbu6lbiU3faWYouSmaS1M\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12894,
    "path": "../public/art/duel/507.webp"
  },
  "/art/duel/5089032.webp": {
    "type": "image/webp",
    "etag": "\"30f8-Z07YTQIA3bzr+RaoclGM4aayk0k\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12536,
    "path": "../public/art/duel/5089032.webp"
  },
  "/art/duel/5105855.webp": {
    "type": "image/webp",
    "etag": "\"318e-gERV2LeK4Y7F9algFcJumoHFjBo\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12686,
    "path": "../public/art/duel/5105855.webp"
  },
  "/art/duel/51481.webp": {
    "type": "image/webp",
    "etag": "\"414e-wZYJHNZEKq5tG5BINBfQ+Rp28lw\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 16718,
    "path": "../public/art/duel/51481.webp"
  },
  "/art/duel/5167.webp": {
    "type": "image/webp",
    "etag": "\"4f3c-ON+a+5YbT0ystOg7E0/dwcTxhgw\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20284,
    "path": "../public/art/duel/5167.webp"
  },
  "/art/duel/518037.webp": {
    "type": "image/webp",
    "etag": "\"42ae-4zwXEZry7+UbWTwejvkrA7zHC2g\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 17070,
    "path": "../public/art/duel/518037.webp"
  },
  "/art/duel/522.webp": {
    "type": "image/webp",
    "etag": "\"4d8a-9fLeQg4wAU+N8rfMbrHAx+RUSqM\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19850,
    "path": "../public/art/duel/522.webp"
  },
  "/art/duel/522876.webp": {
    "type": "image/webp",
    "etag": "\"516a-F7cYBqTmOncMSfimjrA7gd4i0Qk\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20842,
    "path": "../public/art/duel/522876.webp"
  },
  "/art/duel/522892.webp": {
    "type": "image/webp",
    "etag": "\"4be6-gQf+Vh3Xc3tpteNtTl74SlMEm8A\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19430,
    "path": "../public/art/duel/522892.webp"
  },
  "/art/duel/522941.webp": {
    "type": "image/webp",
    "etag": "\"4c54-/jIulJY4tn2UP5D2lIYez4fKHf0\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19540,
    "path": "../public/art/duel/522941.webp"
  },
  "/art/duel/526.webp": {
    "type": "image/webp",
    "etag": "\"5404-yxKVJUqYWSvvamK9R24tiidwwTA\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 21508,
    "path": "../public/art/duel/526.webp"
  },
  "/art/duel/527.webp": {
    "type": "image/webp",
    "etag": "\"513c-koA88J8tkYWx6z6bsVhrFHzOeng\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20796,
    "path": "../public/art/duel/527.webp"
  },
  "/art/duel/530.webp": {
    "type": "image/webp",
    "etag": "\"4ffa-2Z8KcB7GOCLx0C0MHpb2Vg53rjs\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 20474,
    "path": "../public/art/duel/530.webp"
  },
  "/art/duel/535341.webp": {
    "type": "image/webp",
    "etag": "\"5468-79R15Q5i4LwMvGR35ghKSPskdeg\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 21608,
    "path": "../public/art/duel/535341.webp"
  },
  "/art/duel/539.webp": {
    "type": "image/webp",
    "etag": "\"5452-QhFPWX4ddUbzkYVvzEbQSh2BbXE\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 21586,
    "path": "../public/art/duel/539.webp"
  },
  "/art/duel/5273.webp": {
    "type": "image/webp",
    "etag": "\"4942-WTqFpBn5pvuqrhTFsI+wNxpBywY\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 18754,
    "path": "../public/art/duel/5273.webp"
  },
  "/art/duel/5430477.webp": {
    "type": "image/webp",
    "etag": "\"3248-mVNiCpxhaJTeeONESreEOfaAcjU\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 12872,
    "path": "../public/art/duel/5430477.webp"
  },
  "/art/duel/5452393.webp": {
    "type": "image/webp",
    "etag": "\"4aa2-+8bIPSKgd2cJcrXNQNdgoF82y5g\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19106,
    "path": "../public/art/duel/5452393.webp"
  },
  "/art/duel/5457899.webp": {
    "type": "image/webp",
    "etag": "\"4b1e-ZGdVqKRcQ0xXFhCL7E0xaNswgcI\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19230,
    "path": "../public/art/duel/5457899.webp"
  },
  "/art/duel/5492.webp": {
    "type": "image/webp",
    "etag": "\"48a8-IUKTVMqtKs7jOg4NA8PoUgc/V4o\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 18600,
    "path": "../public/art/duel/5492.webp"
  },
  "/art/duel/5501397.webp": {
    "type": "image/webp",
    "etag": "\"4a8e-1yI9f3Fejk4SitDjZ9n7oaMt+Og\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 19086,
    "path": "../public/art/duel/5501397.webp"
  },
  "/art/duel/5502.webp": {
    "type": "image/webp",
    "etag": "\"3bb8-ZQ4wSg9E1OcXYLhbi6jyn3rB3wM\"",
    "mtime": "2027-01-01T11:17:07.616Z",
    "size": 15288,
    "path": "../public/art/duel/5502.webp"
  },
  "/art/duel/5505674.webp": {
    "type": "image/webp",
    "etag": "\"3c12-9Guvez0cFe4teez1RNU6O1MREr0\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 15378,
    "path": "../public/art/duel/5505674.webp"
  },
  "/art/duel/5582129.webp": {
    "type": "image/webp",
    "etag": "\"4d9e-ypObLqhxs2Ii05g7SEl5I8ird0g\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19870,
    "path": "../public/art/duel/5582129.webp"
  },
  "/art/duel/5619.webp": {
    "type": "image/webp",
    "etag": "\"353c-ekuWJCEtdvDTyYkBHrMLhZzhM+0\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 13628,
    "path": "../public/art/duel/5619.webp"
  },
  "/art/duel/567118.webp": {
    "type": "image/webp",
    "etag": "\"3fba-lrjAEu3iYMrCF8EqfZ38Er0n/fw\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 16314,
    "path": "../public/art/duel/567118.webp"
  },
  "/art/duel/571.webp": {
    "type": "image/webp",
    "etag": "\"512e-cXTPkgPYKaZOowp3l4nPgeJ8niQ\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20782,
    "path": "../public/art/duel/571.webp"
  },
  "/art/duel/586397.webp": {
    "type": "image/webp",
    "etag": "\"30a8-E5BBPYScGbTkhjJ/NlA100ZnPf8\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 12456,
    "path": "../public/art/duel/586397.webp"
  },
  "/art/duel/589290.webp": {
    "type": "image/webp",
    "etag": "\"512e-llgB2cem8/JcBjK3WXNKUg/2uz8\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20782,
    "path": "../public/art/duel/589290.webp"
  },
  "/art/duel/5928.webp": {
    "type": "image/webp",
    "etag": "\"4bea-iElRFKI2H6Z/YO1sXhpZh8H9UK8\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19434,
    "path": "../public/art/duel/5928.webp"
  },
  "/art/duel/596125.webp": {
    "type": "image/webp",
    "etag": "\"3bee-tH+f1r9uR1i9b8JalhdE9pCtm8Q\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 15342,
    "path": "../public/art/duel/596125.webp"
  },
  "/art/duel/6006.webp": {
    "type": "image/webp",
    "etag": "\"4520-Z+qk4luB0rpvFFTDzPKSWMbyCzU\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 17696,
    "path": "../public/art/duel/6006.webp"
  },
  "/art/duel/601564.webp": {
    "type": "image/webp",
    "etag": "\"4d1e-IehqQfIZFTUBIJuqnq40TXEKIag\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19742,
    "path": "../public/art/duel/601564.webp"
  },
  "/art/duel/606646.webp": {
    "type": "image/webp",
    "etag": "\"432a-qE8kDrUbR4M8L+ZRlpS8vy+rp1A\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 17194,
    "path": "../public/art/duel/606646.webp"
  },
  "/art/duel/61237.webp": {
    "type": "image/webp",
    "etag": "\"5032-K1js5VP7UcyZWbcPHQWmE+pXab0\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20530,
    "path": "../public/art/duel/61237.webp"
  },
  "/art/duel/627.webp": {
    "type": "image/webp",
    "etag": "\"4302-oTPLBKZPdsuxPxhXw9JUqsgvoQk\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 17154,
    "path": "../public/art/duel/627.webp"
  },
  "/art/duel/628328.webp": {
    "type": "image/webp",
    "etag": "\"3f20-ZJIZLQANzOQFh1s+KJkEMbtwkfg\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 16160,
    "path": "../public/art/duel/628328.webp"
  },
  "/art/duel/6385370.webp": {
    "type": "image/webp",
    "etag": "\"4868-f5WSPgyXKOMsow/THYOqe8V4OHM\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18536,
    "path": "../public/art/duel/6385370.webp"
  },
  "/art/duel/63912.webp": {
    "type": "image/webp",
    "etag": "\"4148-1ej9usbiM1lKEyTC5vn5a//xGHg\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 16712,
    "path": "../public/art/duel/63912.webp"
  },
  "/art/duel/63991.webp": {
    "type": "image/webp",
    "etag": "\"4912-zjaynXNr05g2i5dsJgJSlbmmLXI\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18706,
    "path": "../public/art/duel/63991.webp"
  },
  "/art/duel/645276.webp": {
    "type": "image/webp",
    "etag": "\"2da4-Hau/CNiklG2rgcq9GqFJnrUSuOM\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 11684,
    "path": "../public/art/duel/645276.webp"
  },
  "/art/duel/647671.webp": {
    "type": "image/webp",
    "etag": "\"49e2-rEnJ+WuHLl9y5asFTB8copHfrzM\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18914,
    "path": "../public/art/duel/647671.webp"
  },
  "/art/duel/649917.webp": {
    "type": "image/webp",
    "etag": "\"3efa-0npTnkMvpqv4b8oUhadZigPOj08\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 16122,
    "path": "../public/art/duel/649917.webp"
  },
  "/art/duel/664.webp": {
    "type": "image/webp",
    "etag": "\"5152-RDd7TzbagjStdE6652PXinY+C4w\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20818,
    "path": "../public/art/duel/664.webp"
  },
  "/art/duel/681849.webp": {
    "type": "image/webp",
    "etag": "\"441e-DDRjATbecIsU8XcP70hnLKYDD1E\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 17438,
    "path": "../public/art/duel/681849.webp"
  },
  "/art/duel/679486.webp": {
    "type": "image/webp",
    "etag": "\"500a-TVoIXNWEPMq+r71UbyJ/dw4gsDw\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20490,
    "path": "../public/art/duel/679486.webp"
  },
  "/art/duel/683999.webp": {
    "type": "image/webp",
    "etag": "\"3e2c-slOOc0q+8QNiRFpM/iZ1ViW7YBA\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 15916,
    "path": "../public/art/duel/683999.webp"
  },
  "/art/duel/688.webp": {
    "type": "image/webp",
    "etag": "\"4984-0m504R/Nd+3Cm6vlPhz9/NWhkxs\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18820,
    "path": "../public/art/duel/688.webp"
  },
  "/art/duel/6889.webp": {
    "type": "image/webp",
    "etag": "\"4f46-K7pDP7vO9pHnZBaxOHPTBmxXeeU\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20294,
    "path": "../public/art/duel/6889.webp"
  },
  "/art/duel/689.webp": {
    "type": "image/webp",
    "etag": "\"4ad6-Wf0/GDVPLjZL9gij6fYFwDEZzPw\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19158,
    "path": "../public/art/duel/689.webp"
  },
  "/art/duel/692861.webp": {
    "type": "image/webp",
    "etag": "\"4b02-w+06io1dTfnLR6hV8pEA7xSiEDQ\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19202,
    "path": "../public/art/duel/692861.webp"
  },
  "/art/duel/694633.webp": {
    "type": "image/webp",
    "etag": "\"49a2-G1m2F7nVuhp4+t0IRvohoBreOEY\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18850,
    "path": "../public/art/duel/694633.webp"
  },
  "/art/duel/7103.webp": {
    "type": "image/webp",
    "etag": "\"3c7c-Kt6Eij1FfiYhfNkscJpSDM8yKXo\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 15484,
    "path": "../public/art/duel/7103.webp"
  },
  "/art/duel/7144323.webp": {
    "type": "image/webp",
    "etag": "\"5302-SzGkRY5mKz9wt0MeWRuuu+ZImcw\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 21250,
    "path": "../public/art/duel/7144323.webp"
  },
  "/art/duel/7226.webp": {
    "type": "image/webp",
    "etag": "\"3cfa-Z7gvWlDMlUPQVLUJPvbLjWe4QjE\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 15610,
    "path": "../public/art/duel/7226.webp"
  },
  "/art/duel/723.webp": {
    "type": "image/webp",
    "etag": "\"376a-jEjCcFTlVYT2Y2gQMh48Eao9uLE\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 14186,
    "path": "../public/art/duel/723.webp"
  },
  "/art/duel/725190.webp": {
    "type": "image/webp",
    "etag": "\"517e-u1P3EqpiJaCEqDMxO/AxbZFbIi4\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20862,
    "path": "../public/art/duel/725190.webp"
  },
  "/art/duel/738.webp": {
    "type": "image/webp",
    "etag": "\"4c9e-XUE3MBG4BczV0CFitJPuj0lS91Q\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 19614,
    "path": "../public/art/duel/738.webp"
  },
  "/art/duel/7466.webp": {
    "type": "image/webp",
    "etag": "\"5134-RqJHExol3axoHXNI+OMRHuxXL4A\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 20788,
    "path": "../public/art/duel/7466.webp"
  },
  "/art/duel/7525290.webp": {
    "type": "image/webp",
    "etag": "\"487e-BJiAg4i9O8RgCzmBJzHcdVnjaZo\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 18558,
    "path": "../public/art/duel/7525290.webp"
  },
  "/art/duel/75871.webp": {
    "type": "image/webp",
    "etag": "\"5fe0-3E+ZJjVbqC3AOhtGdCYkYknQFxU\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 24544,
    "path": "../public/art/duel/75871.webp"
  },
  "/art/duel/7653.webp": {
    "type": "image/webp",
    "etag": "\"4450-HiZJrpN9P99AyVC0A617VvDaQqU\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 17488,
    "path": "../public/art/duel/7653.webp"
  },
  "/art/duel/77203.webp": {
    "type": "image/webp",
    "etag": "\"50ea-JYHLN/wdRWXbdO9l2kJdyBc10nU\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20714,
    "path": "../public/art/duel/77203.webp"
  },
  "/art/duel/7660.webp": {
    "type": "image/webp",
    "etag": "\"498c-m7IwiyxyZe1jKYZsAHEnpPeFKjY\"",
    "mtime": "2027-01-01T11:17:07.617Z",
    "size": 18828,
    "path": "../public/art/duel/7660.webp"
  },
  "/art/duel/7724.webp": {
    "type": "image/webp",
    "etag": "\"4ca2-FIGGYGk/aXxUv+yMn3MCw9TQD+s\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19618,
    "path": "../public/art/duel/7724.webp"
  },
  "/art/duel/77263.webp": {
    "type": "image/webp",
    "etag": "\"3f1c-37dD6j+fXCX1uKCRbjuTe5LMt58\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 16156,
    "path": "../public/art/duel/77263.webp"
  },
  "/art/duel/77265.webp": {
    "type": "image/webp",
    "etag": "\"6120-unMz2/pRGrdsZ0AWHO5ojYj0XvU\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 24864,
    "path": "../public/art/duel/77265.webp"
  },
  "/art/duel/77269.webp": {
    "type": "image/webp",
    "etag": "\"5eda-DtwrPPuj/L3QsFlwbPNPDFboaIo\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 24282,
    "path": "../public/art/duel/77269.webp"
  },
  "/art/duel/77335.webp": {
    "type": "image/webp",
    "etag": "\"4c5e-AIWqVw/S+do4hX340A70Ifo33Vs\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19550,
    "path": "../public/art/duel/77335.webp"
  },
  "/art/duel/775276.webp": {
    "type": "image/webp",
    "etag": "\"4e3a-bHi6JFVst8pS5obMGOzmviJ1K30\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20026,
    "path": "../public/art/duel/775276.webp"
  },
  "/art/duel/803422.webp": {
    "type": "image/webp",
    "etag": "\"3582-p9q7hJb9OPrl/XDYou1DEFGTqbc\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 13698,
    "path": "../public/art/duel/803422.webp"
  },
  "/art/duel/808639.webp": {
    "type": "image/webp",
    "etag": "\"5ff2-cUYWBH69uxxhmLjqLAEjIEG85RI\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 24562,
    "path": "../public/art/duel/808639.webp"
  },
  "/art/duel/8124.webp": {
    "type": "image/webp",
    "etag": "\"4a88-X0XjmD+Fq6AqF5K3Em/KXObpfPQ\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19080,
    "path": "../public/art/duel/8124.webp"
  },
  "/art/duel/81041.webp": {
    "type": "image/webp",
    "etag": "\"3f4c-ZOvaWzFRHYBrOxLbIKx6MT4DYzU\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 16204,
    "path": "../public/art/duel/81041.webp"
  },
  "/art/duel/81297.webp": {
    "type": "image/webp",
    "etag": "\"5150-Fs5n6/PYpfViQseYY2XwiH7IvxQ\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20816,
    "path": "../public/art/duel/81297.webp"
  },
  "/art/duel/81314.webp": {
    "type": "image/webp",
    "etag": "\"5468-V0ZZCBBRLULYMJqHNCpin435QrE\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 21608,
    "path": "../public/art/duel/81314.webp"
  },
  "/art/duel/81512.webp": {
    "type": "image/webp",
    "etag": "\"3f74-V4R2yPPHQyGE6cpzI7dydbP1c0A\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 16244,
    "path": "../public/art/duel/81512.webp"
  },
  "/art/duel/81555.webp": {
    "type": "image/webp",
    "etag": "\"44e8-SBMAMA41kBD0pOJ0BqXNWaQhWaA\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 17640,
    "path": "../public/art/duel/81555.webp"
  },
  "/art/duel/819101.webp": {
    "type": "image/webp",
    "etag": "\"4ab6-GexcFoiT8In5NfKHmuFj+kOAobA\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19126,
    "path": "../public/art/duel/819101.webp"
  },
  "/art/duel/8228.webp": {
    "type": "image/webp",
    "etag": "\"4db4-c1M2fG1ifNczxzogYYmIxU5LsFY\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19892,
    "path": "../public/art/duel/8228.webp"
  },
  "/art/duel/835086.webp": {
    "type": "image/webp",
    "etag": "\"3b74-OMff7xdgRg4K79HMOSHHwuI5gq0\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 15220,
    "path": "../public/art/duel/835086.webp"
  },
  "/art/duel/8366.webp": {
    "type": "image/webp",
    "etag": "\"4e12-wlz/xDXHZMq4WY9jnMOUw5ZqA9c\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19986,
    "path": "../public/art/duel/8366.webp"
  },
  "/art/duel/838.webp": {
    "type": "image/webp",
    "etag": "\"4ce8-cPxrXdLFOksj5DlLgKSa7SzmuAI\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19688,
    "path": "../public/art/duel/838.webp"
  },
  "/art/duel/8408.webp": {
    "type": "image/webp",
    "etag": "\"47cc-b2BON25XRzZRY8nM1E17sjXlKvk\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 18380,
    "path": "../public/art/duel/8408.webp"
  },
  "/art/duel/841081.webp": {
    "type": "image/webp",
    "etag": "\"5024-Byt1/8Ip1V/tUj7bUDl1g3IVkig\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20516,
    "path": "../public/art/duel/841081.webp"
  },
  "/art/duel/843649.webp": {
    "type": "image/webp",
    "etag": "\"3ad4-NO6MILIZNg6sEMnncZgSI2n89wg\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 15060,
    "path": "../public/art/duel/843649.webp"
  },
  "/art/duel/843650.webp": {
    "type": "image/webp",
    "etag": "\"359c-/Q4bYxBT4QGJLdRwZ4otlr05Jeo\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 13724,
    "path": "../public/art/duel/843650.webp"
  },
  "/art/duel/8472578.webp": {
    "type": "image/webp",
    "etag": "\"35be-mFsUhqJX9KthxUS7HHOSs73xCu4\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 13758,
    "path": "../public/art/duel/8472578.webp"
  },
  "/art/duel/848894.webp": {
    "type": "image/webp",
    "etag": "\"30ce-6xAutW80Lvq5pED/wRlS1tZXXEA\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 12494,
    "path": "../public/art/duel/848894.webp"
  },
  "/art/duel/854.webp": {
    "type": "image/webp",
    "etag": "\"3da0-2sKt9II0EUJTu1cMEXDlxPjTl9M\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 15776,
    "path": "../public/art/duel/854.webp"
  },
  "/art/duel/86326.webp": {
    "type": "image/webp",
    "etag": "\"5fce-v0WJ8Hkq4viNm5TvgFCS4oGl9FY\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 24526,
    "path": "../public/art/duel/86326.webp"
  },
  "/art/duel/86621.webp": {
    "type": "image/webp",
    "etag": "\"44b6-9vVNQ5zBLthD5VXrXsCF0tej5sc\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 17590,
    "path": "../public/art/duel/86621.webp"
  },
  "/art/duel/880.webp": {
    "type": "image/webp",
    "etag": "\"4fcc-NJyAegVhS0YR7+XqZuxEoUwJPJg\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20428,
    "path": "../public/art/duel/880.webp"
  },
  "/art/duel/89515.webp": {
    "type": "image/webp",
    "etag": "\"4b6a-P5bc858ZMio66KMXAdVs/eZ2TxY\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19306,
    "path": "../public/art/duel/89515.webp"
  },
  "/art/duel/893506.webp": {
    "type": "image/webp",
    "etag": "\"363e-IuqFpUPedSBBN/paFGAz2bEXc/Q\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 13886,
    "path": "../public/art/duel/893506.webp"
  },
  "/art/duel/910353.webp": {
    "type": "image/webp",
    "etag": "\"3026-eXFPPReFFBDEtBPoOxXrUg+4H/8\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 12326,
    "path": "../public/art/duel/910353.webp"
  },
  "/art/duel/933307.webp": {
    "type": "image/webp",
    "etag": "\"4f16-1CywtcKLvmUfJJ6MA1oUU3dOroI\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 20246,
    "path": "../public/art/duel/933307.webp"
  },
  "/art/duel/944098.webp": {
    "type": "image/webp",
    "etag": "\"33d2-/vCS+7ASlplJYOE62sMlAHe1T5o\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 13266,
    "path": "../public/art/duel/944098.webp"
  },
  "/art/duel/957887.webp": {
    "type": "image/webp",
    "etag": "\"4d9c-8+6fuQ0ZswpVh++a7ArVyY52onc\"",
    "mtime": "2027-01-01T11:17:07.618Z",
    "size": 19868,
    "path": "../public/art/duel/957887.webp"
  },
  "/art/duel/958519.webp": {
    "type": "image/webp",
    "etag": "\"5096-0/u72a85N7s+d84ANoNYm48eNGc\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 20630,
    "path": "../public/art/duel/958519.webp"
  },
  "/art/duel/958722.webp": {
    "type": "image/webp",
    "etag": "\"4b26-45IjiqQDZ3XH/XO8Z+98N6uWUao\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 19238,
    "path": "../public/art/duel/958722.webp"
  },
  "/art/duel/959365.webp": {
    "type": "image/webp",
    "etag": "\"41f4-mFcLT6sqEf71n9Fk9+kfcy6PQhQ\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 16884,
    "path": "../public/art/duel/959365.webp"
  },
  "/art/duel/959606.webp": {
    "type": "image/webp",
    "etag": "\"4042-Kt8BX5npUhkC/X52AB/Wfipdxj4\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 16450,
    "path": "../public/art/duel/959606.webp"
  },
  "/art/duel/965754.webp": {
    "type": "image/webp",
    "etag": "\"3f34-uerUzSuuCQH42SwS5CLQm2Ggyig\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 16180,
    "path": "../public/art/duel/965754.webp"
  },
  "/art/duel/9691.webp": {
    "type": "image/webp",
    "etag": "\"3f66-X1i2O6r4a63rGPTdJlWXYnDxdNQ\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 16230,
    "path": "../public/art/duel/9691.webp"
  },
  "/art/duel/970882.webp": {
    "type": "image/webp",
    "etag": "\"4250-p/QJf0UtnWUpLVVtHCkWA7FGsqw\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 16976,
    "path": "../public/art/duel/970882.webp"
  },
  "/art/franchises/advance.webp": {
    "type": "image/webp",
    "etag": "\"168c-4VRtua24XhJjfU8MuQJ5TEgXe2c\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 5772,
    "path": "../public/art/franchises/advance.webp"
  },
  "/art/franchises/beyond.webp": {
    "type": "image/webp",
    "etag": "\"7a34-KXtJGwejBcY/XQlnU2xWyPI+y6U\"",
    "mtime": "2027-01-01T11:17:07.608Z",
    "size": 31284,
    "path": "../public/art/franchises/beyond.webp"
  },
  "/art/franchises/casino.webp": {
    "type": "image/webp",
    "etag": "\"3376-EDjXz3j42x//X0cgndL2na6B3Fk\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 13174,
    "path": "../public/art/franchises/casino.webp"
  },
  "/art/franchises/chinatown.webp": {
    "type": "image/webp",
    "etag": "\"870e-dVoTSE1RsKw/0pNm7pbOzvE/r1Q\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 34574,
    "path": "../public/art/franchises/chinatown.webp"
  },
  "/art/franchises/definitive.webp": {
    "type": "image/webp",
    "etag": "\"7328-K9sdc4p38LxR1KJAX8M5kPzXmQ4\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 29480,
    "path": "../public/art/franchises/definitive.webp"
  },
  "/art/franchises/frozen.webp": {
    "type": "image/webp",
    "etag": "\"7310-kVlbMwCD32DmTMvG87JlsDa8hEs\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 29456,
    "path": "../public/art/franchises/frozen.webp"
  },
  "/art/franchises/gta1.webp": {
    "type": "image/webp",
    "etag": "\"7f80-p261oZSe0DTxZz+kI+S5m4p3xIM\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 32640,
    "path": "../public/art/franchises/gta1.webp"
  },
  "/art/franchises/gta2.webp": {
    "type": "image/webp",
    "etag": "\"4cb2-lnBYG4y7eX0/+h9BB6ingfbeg8E\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 19634,
    "path": "../public/art/franchises/gta2.webp"
  },
  "/art/franchises/gta4.webp": {
    "type": "image/webp",
    "etag": "\"75f2-G4BhXnGnMZrvpxZFGoV+4763T9Q\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 30194,
    "path": "../public/art/franchises/gta4.webp"
  },
  "/art/franchises/gta5.webp": {
    "type": "image/webp",
    "etag": "\"884e-7fuATmKx0WYy1TMlUJZtDB7As40\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 34894,
    "path": "../public/art/franchises/gta5.webp"
  },
  "/art/franchises/gta6.webp": {
    "type": "image/webp",
    "etag": "\"9560-EqtxqH2IUalpBKp2xALAncFzik0\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 38240,
    "path": "../public/art/franchises/gta6.webp"
  },
  "/art/franchises/london.webp": {
    "type": "image/webp",
    "etag": "\"3478-lxkXSl7XZ39oXuTsENhUHqAQDD4\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 13432,
    "path": "../public/art/franchises/london.webp"
  },
  "/art/franchises/liberty.webp": {
    "type": "image/webp",
    "etag": "\"980a-vRa1fyvhEEF3RpkDJfroGG1z/bM\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 38922,
    "path": "../public/art/franchises/liberty.webp"
  },
  "/art/franchises/lost.webp": {
    "type": "image/webp",
    "etag": "\"8152-m2wClyBOOsK9VEASUlP+HCHyH5o\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 33106,
    "path": "../public/art/franchises/lost.webp"
  },
  "/art/franchises/notime.webp": {
    "type": "image/webp",
    "etag": "\"27bc-kRrhvXoR0ni+WZkbY6L3Aws0nL8\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 10172,
    "path": "../public/art/franchises/notime.webp"
  },
  "/art/franchises/online.webp": {
    "type": "image/webp",
    "etag": "\"8df0-KVwNoErnLNOyeyjaYChdlztTM+A\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 36336,
    "path": "../public/art/franchises/online.webp"
  },
  "/art/franchises/gta3.webp": {
    "type": "image/webp",
    "etag": "\"76e6-K+sHiiaO3cHGb1CzR/RFMTXK5ZA\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 30438,
    "path": "../public/art/franchises/gta3.webp"
  },
  "/art/franchises/quantum.webp": {
    "type": "image/webp",
    "etag": "\"6186-YWPjlxG5KDvbLnHg7Ob6slk5K+c\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 24966,
    "path": "../public/art/franchises/quantum.webp"
  },
  "/art/franchises/reforged.webp": {
    "type": "image/webp",
    "etag": "\"a33e-eorMPkq4gKrVhuBQ43aJU2Pp3Wg\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 41790,
    "path": "../public/art/franchises/reforged.webp"
  },
  "/art/franchises/skyfall.webp": {
    "type": "image/webp",
    "etag": "\"4524-/1P82uSWHJy7VRhOpLEZyEEQslw\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 17700,
    "path": "../public/art/franchises/skyfall.webp"
  },
  "/art/franchises/sa.webp": {
    "type": "image/webp",
    "etag": "\"7f92-IgkNKSQVcoLial49ojB2qgcekwk\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 32658,
    "path": "../public/art/franchises/sa.webp"
  },
  "/art/franchises/spectre.webp": {
    "type": "image/webp",
    "etag": "\"2cbc-JWOIcWB2/DGsSJq4oEnGfoFIW2Q\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 11452,
    "path": "../public/art/franchises/spectre.webp"
  },
  "/art/franchises/spider1.webp": {
    "type": "image/webp",
    "etag": "\"7926-ZHxkHP0sOPU3LLb68hLKuO+VI4M\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 31014,
    "path": "../public/art/franchises/spider1.webp"
  },
  "/art/franchises/spider2.webp": {
    "type": "image/webp",
    "etag": "\"545c-iVAsor8Ly+5wdDNzgpPLmawHh6c\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 21596,
    "path": "../public/art/franchises/spider2.webp"
  },
  "/art/franchises/spider3.webp": {
    "type": "image/webp",
    "etag": "\"67fe-bJvovc/jTkVV9W/oO/IY1hIYtLI\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 26622,
    "path": "../public/art/franchises/spider3.webp"
  },
  "/art/franchises/tony.webp": {
    "type": "image/webp",
    "etag": "\"5480-KRy3aYGxryvajk4zPxJyJRHrNo8\"",
    "mtime": "2027-01-01T11:17:07.620Z",
    "size": 21632,
    "path": "../public/art/franchises/tony.webp"
  },
  "/art/franchises/vcs.webp": {
    "type": "image/webp",
    "etag": "\"7f44-RJmFwtDJNVQGjOApdYnLx0iTsXM\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 32580,
    "path": "../public/art/franchises/vcs.webp"
  },
  "/art/franchises/vice.webp": {
    "type": "image/webp",
    "etag": "\"79c6-CK8gofGYP05QJIGCnHGwqhDALes\"",
    "mtime": "2027-01-01T11:17:07.620Z",
    "size": 31174,
    "path": "../public/art/franchises/vice.webp"
  },
  "/art/franchises/war2.webp": {
    "type": "image/webp",
    "etag": "\"6e0a-wXTMMQ2RHmGD6wRvA9GUXjEDj9k\"",
    "mtime": "2027-01-01T11:17:07.620Z",
    "size": 28170,
    "path": "../public/art/franchises/war2.webp"
  },
  "/art/franchises/war1.webp": {
    "type": "image/webp",
    "etag": "\"831e-zFSuWgJUe9ILuRwOShDGBjagZwI\"",
    "mtime": "2027-01-01T11:17:07.619Z",
    "size": 33566,
    "path": "../public/art/franchises/war1.webp"
  },
  "/art/franchises/war3.webp": {
    "type": "image/webp",
    "etag": "\"764a-S/dyqR1mbgk7ZkQpy1Zsw/V6IwI\"",
    "mtime": "2027-01-01T11:17:07.620Z",
    "size": 30282,
    "path": "../public/art/franchises/war3.webp"
  },
  "/art/franchises/wow.webp": {
    "type": "image/webp",
    "etag": "\"9c36-6PgApR+ez1DBFxaG2+8ojbHSA0Y\"",
    "mtime": "2027-01-01T11:17:07.620Z",
    "size": 39990,
    "path": "../public/art/franchises/wow.webp"
  },
  "/art/heroes/0c8cc8d0f83f8e054a1b.webp": {
    "type": "image/webp",
    "etag": "\"8dca-olcVhYyBgEstlGK8x90iGp4CU2w\"",
    "mtime": "2027-01-01T11:17:07.623Z",
    "size": 36298,
    "path": "../public/art/heroes/0c8cc8d0f83f8e054a1b.webp"
  },
  "/art/heroes/0988e018cb171d49e59c.webp": {
    "type": "image/webp",
    "etag": "\"17e4e-vOmPWhy3bbr3qi9HzYmpcwT7Imk\"",
    "mtime": "2027-01-01T11:17:07.623Z",
    "size": 97870,
    "path": "../public/art/heroes/0988e018cb171d49e59c.webp"
  },
  "/art/heroes/011ab4904a0a843d188d.webp": {
    "type": "image/webp",
    "etag": "\"57944-QZRTRN22tZazglBPOtQY6HhxhBE\"",
    "mtime": "2027-01-01T11:17:07.608Z",
    "size": 358724,
    "path": "../public/art/heroes/011ab4904a0a843d188d.webp"
  },
  "/art/heroes/0f98a2f8a2ee9ea51d52.webp": {
    "type": "image/webp",
    "etag": "\"26678-WWaGtT47T8lgt4AFKbTz8SyaL3c\"",
    "mtime": "2027-01-01T11:17:07.625Z",
    "size": 157304,
    "path": "../public/art/heroes/0f98a2f8a2ee9ea51d52.webp"
  },
  "/art/heroes/43aaa8796536eecce8cd.webp": {
    "type": "image/webp",
    "etag": "\"1b5fa-hkgA0+2Obg7iYvwetsHiOVjTcR0\"",
    "mtime": "2027-01-01T11:17:07.623Z",
    "size": 112122,
    "path": "../public/art/heroes/43aaa8796536eecce8cd.webp"
  },
  "/art/heroes/96e3aa1a2e8d6be85b27.webp": {
    "type": "image/webp",
    "etag": "\"2a3a0-bJ2JvXUYY+TWms7wpTedJcDk9KE\"",
    "mtime": "2027-01-01T11:17:07.623Z",
    "size": 172960,
    "path": "../public/art/heroes/96e3aa1a2e8d6be85b27.webp"
  },
  "/art/heroes/78f4d740208e76304910.webp": {
    "type": "image/webp",
    "etag": "\"3847a-9ADP7wCEccUIMW2pM8m5wBFCIZQ\"",
    "mtime": "2027-01-01T11:17:07.623Z",
    "size": 230522,
    "path": "../public/art/heroes/78f4d740208e76304910.webp"
  },
  "/art/heroes/crash-base.webp": {
    "type": "image/webp",
    "etag": "\"247be-E09TpZQi9eS8s8Fyl1THyd7qRqQ\"",
    "mtime": "2027-01-01T11:17:07.624Z",
    "size": 149438,
    "path": "../public/art/heroes/crash-base.webp"
  },
  "/art/heroes/jimmy-base.webp": {
    "type": "image/webp",
    "etag": "\"2cc52-lf3jeE1mfkAP+KH7wcj9YFEpw60\"",
    "mtime": "2027-01-01T11:17:07.624Z",
    "size": 183378,
    "path": "../public/art/heroes/jimmy-base.webp"
  },
  "/art/heroes/baron-base.webp": {
    "type": "image/webp",
    "etag": "\"6278c-v+SpRm83mG4CCxIfJmoMb0N+B7Q\"",
    "mtime": "2027-01-01T11:17:07.625Z",
    "size": 403340,
    "path": "../public/art/heroes/baron-base.webp"
  },
  "/art/heroes/mario-base.webp": {
    "type": "image/webp",
    "etag": "\"17206-efbFNWXryvP4+u/eSLrg4MxMxyQ\"",
    "mtime": "2027-01-01T11:17:07.625Z",
    "size": 94726,
    "path": "../public/art/heroes/mario-base.webp"
  },
  "/art/heroes/kratos-base.webp": {
    "type": "image/webp",
    "etag": "\"34c2c-TYHx5DxriZ8i+vvFQ7J6RhPngDc\"",
    "mtime": "2027-01-01T11:17:07.624Z",
    "size": 216108,
    "path": "../public/art/heroes/kratos-base.webp"
  },
  "/_nuxt/builds/latest.json": {
    "type": "application/json",
    "etag": "\"47-JlQ4Kr6xxSIBpQe+SBPLKesnDRk\"",
    "mtime": "2027-01-01T11:17:07.552Z",
    "size": 71,
    "path": "../public/_nuxt/builds/latest.json"
  },
  "/_nuxt/builds/meta/f3ab6a18-c58f-4702-93d8-0f0f2b9b6f6b.json": {
    "type": "application/json",
    "etag": "\"58-k06gEsMj8DNwMPFJg0fZk+RIp1U\"",
    "mtime": "2027-01-01T11:17:07.549Z",
    "size": 88,
    "path": "../public/_nuxt/builds/meta/f3ab6a18-c58f-4702-93d8-0f0f2b9b6f6b.json"
  },
  "/art/heroes/rayman-base.webp": {
    "type": "image/webp",
    "etag": "\"16558-9MD/jhqKxV2EATHclxuRrTy2sSo\"",
    "mtime": "2027-01-01T11:17:07.624Z",
    "size": 91480,
    "path": "../public/art/heroes/rayman-base.webp"
  },
  "/art/heroes/scorpion-base.webp": {
    "type": "image/webp",
    "etag": "\"2121e-SwPEnhkQVH11quxl8Cmvlkbw8bY\"",
    "mtime": "2027-01-01T11:17:07.625Z",
    "size": 135710,
    "path": "../public/art/heroes/scorpion-base.webp"
  }
};

const _DRIVE_LETTER_START_RE = /^[A-Za-z]:\//;
function normalizeWindowsPath(input = "") {
  if (!input) {
    return input;
  }
  return input.replace(/\\/g, "/").replace(_DRIVE_LETTER_START_RE, (r) => r.toUpperCase());
}
const _IS_ABSOLUTE_RE = /^[/\\](?![/\\])|^[/\\]{2}(?!\.)|^[A-Za-z]:[/\\]/;
const _DRIVE_LETTER_RE = /^[A-Za-z]:$/;
const _ROOT_FOLDER_RE = /^\/([A-Za-z]:)?$/;
function cwd() {
  if (typeof process !== "undefined" && typeof process.cwd === "function") {
    return process.cwd().replace(/\\/g, "/");
  }
  return "/";
}
const resolve = function(...arguments_) {
  arguments_ = arguments_.map((argument) => normalizeWindowsPath(argument));
  let resolvedPath = "";
  let resolvedAbsolute = false;
  for (let index = arguments_.length - 1; index >= -1 && !resolvedAbsolute; index--) {
    const path = index >= 0 ? arguments_[index] : cwd();
    if (!path || path.length === 0) {
      continue;
    }
    resolvedPath = `${path}/${resolvedPath}`;
    resolvedAbsolute = isAbsolute(path);
  }
  resolvedPath = normalizeString(resolvedPath, !resolvedAbsolute);
  if (resolvedAbsolute && !isAbsolute(resolvedPath)) {
    return `/${resolvedPath}`;
  }
  return resolvedPath.length > 0 ? resolvedPath : ".";
};
function normalizeString(path, allowAboveRoot) {
  let res = "";
  let lastSegmentLength = 0;
  let lastSlash = -1;
  let dots = 0;
  let char = null;
  for (let index = 0; index <= path.length; ++index) {
    if (index < path.length) {
      char = path[index];
    } else if (char === "/") {
      break;
    } else {
      char = "/";
    }
    if (char === "/") {
      if (lastSlash === index - 1 || dots === 1) ; else if (dots === 2) {
        if (res.length < 2 || lastSegmentLength !== 2 || res[res.length - 1] !== "." || res[res.length - 2] !== ".") {
          if (res.length > 2) {
            const lastSlashIndex = res.lastIndexOf("/");
            if (lastSlashIndex === -1) {
              res = "";
              lastSegmentLength = 0;
            } else {
              res = res.slice(0, lastSlashIndex);
              lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
            }
            lastSlash = index;
            dots = 0;
            continue;
          } else if (res.length > 0) {
            res = "";
            lastSegmentLength = 0;
            lastSlash = index;
            dots = 0;
            continue;
          }
        }
        if (allowAboveRoot) {
          res += res.length > 0 ? "/.." : "..";
          lastSegmentLength = 2;
        }
      } else {
        if (res.length > 0) {
          res += `/${path.slice(lastSlash + 1, index)}`;
        } else {
          res = path.slice(lastSlash + 1, index);
        }
        lastSegmentLength = index - lastSlash - 1;
      }
      lastSlash = index;
      dots = 0;
    } else if (char === "." && dots !== -1) {
      ++dots;
    } else {
      dots = -1;
    }
  }
  return res;
}
const isAbsolute = function(p) {
  return _IS_ABSOLUTE_RE.test(p);
};
const relative = function(from, to) {
  const _from = resolve(from).replace(_ROOT_FOLDER_RE, "$1").split("/");
  const _to = resolve(to).replace(_ROOT_FOLDER_RE, "$1").split("/");
  if (_to[0][1] === ":" && _from[0][1] === ":" && _from[0] !== _to[0]) {
    return _to.join("/");
  }
  const _fromCopy = [..._from];
  for (const segment of _fromCopy) {
    if (_to[0] !== segment) {
      break;
    }
    _from.shift();
    _to.shift();
  }
  return [..._from.map(() => ".."), ..._to].join("/");
};
const dirname = function(p) {
  const segments = normalizeWindowsPath(p).replace(/\/$/, "").split("/").slice(0, -1);
  if (segments.length === 1 && _DRIVE_LETTER_RE.test(segments[0])) {
    segments[0] += "/";
  }
  return segments.join("/") || (isAbsolute(p) ? "/" : ".");
};

function readAsset (id) {
  const serverDir = dirname(fileURLToPath(globalThis._importMeta_.url));
  // Public dirs might be pruned after the build (uploaded to a CDN, sourcemaps
  // stripped), so a manifest entry with no file behind it reads as absent, not broken.
  return promises.readFile(resolve(serverDir, assets[id].path)).catch((error) => {
    if (error?.code !== 'ENOENT') { throw error }
  })
}

const publicAssetBases = {"/_nuxt/builds/meta/":{"maxAge":31536000},"/_nuxt/builds/":{"maxAge":1},"/_nuxt/":{"maxAge":31536000}};

function isPublicAssetURL(id = '') {
  if (assets[id]) {
    return true
  }
  for (const base in publicAssetBases) {
    if (id.startsWith(base)) { return true }
  }
  return false
}

function getAsset (id) {
  return assets[id]
}

const METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
const EncodingMap = { gzip: ".gz", br: ".br" };
const _VuSV68 = eventHandler((event) => {
  if (event.method && !METHODS.has(event.method)) {
    return;
  }
  let id = decodePath(
    withLeadingSlash(withoutTrailingSlash(parseURL(event.path).pathname))
  );
  let asset;
  const encodingHeader = String(
    getRequestHeader(event, "accept-encoding") || ""
  );
  const encodings = [
    ...encodingHeader.split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(),
    ""
  ];
  for (const encoding of encodings) {
    for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
      const _asset = getAsset(_id);
      if (_asset) {
        asset = _asset;
        id = _id;
        break;
      }
    }
  }
  if (!asset) {
    if (isPublicAssetURL(id)) {
      removeResponseHeader(event, "Cache-Control");
      throw createError$1({ statusCode: 404 });
    }
    return;
  }
  if (asset.encoding !== void 0) {
    appendResponseHeader(event, "Vary", "Accept-Encoding");
  }
  const ifNotMatch = getRequestHeader(event, "if-none-match") === asset.etag;
  if (ifNotMatch) {
    setResponseStatus(event, 304, "Not Modified");
    return "";
  }
  const ifModifiedSinceH = getRequestHeader(event, "if-modified-since");
  const mtimeDate = new Date(asset.mtime);
  if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
    setResponseStatus(event, 304, "Not Modified");
    return "";
  }
  if (asset.type && !getResponseHeader(event, "Content-Type")) {
    setResponseHeader(event, "Content-Type", asset.type);
  }
  if (asset.etag && !getResponseHeader(event, "ETag")) {
    setResponseHeader(event, "ETag", asset.etag);
  }
  if (asset.mtime && !getResponseHeader(event, "Last-Modified")) {
    setResponseHeader(event, "Last-Modified", mtimeDate.toUTCString());
  }
  if (asset.encoding && !getResponseHeader(event, "Content-Encoding")) {
    setResponseHeader(event, "Content-Encoding", asset.encoding);
  }
  if (asset.size > 0 && !getResponseHeader(event, "Content-Length")) {
    setResponseHeader(event, "Content-Length", asset.size);
  }
  const data = readAsset(id);
  return typeof data?.then === "function" ? data.then(
    (resolved) => assertAssetData(event, resolved)
  ) : assertAssetData(event, data);
});
function assertAssetData(event, data) {
  if (data === null || data === void 0) {
    removeResponseHeader(event, "Cache-Control");
    throw createError$1({ statusCode: 404 });
  }
  return data;
}

const _SxA8c9 = defineEventHandler(() => {});

const _lazy_rtv0Vn = () => import('../routes/api/availability.get.mjs');
const _lazy_nMWoBN = () => import('../routes/posters/_id_.get.mjs');
const _lazy_7zRB38 = () => import('../routes/robots.txt.mjs');
const _lazy_TszsU1 = () => import('../routes/sitemap.xml.mjs');
const _lazy_aF7VhQ = () => import('../routes/renderer.mjs').then(function (n) { return n.r; });

const handlers = [
  { route: '', handler: _VuSV68, lazy: false, middleware: true, method: undefined },
  { route: '/api/availability', handler: _lazy_rtv0Vn, lazy: true, middleware: false, method: "get" },
  { route: '/posters/:id', handler: _lazy_nMWoBN, lazy: true, middleware: false, method: "get" },
  { route: '/robots.txt', handler: _lazy_7zRB38, lazy: true, middleware: false, method: undefined },
  { route: '/sitemap.xml', handler: _lazy_TszsU1, lazy: true, middleware: false, method: undefined },
  { route: '/__nuxt_error', handler: _lazy_aF7VhQ, lazy: true, middleware: false, method: undefined },
  { route: '/__nuxt_island/**', handler: _SxA8c9, lazy: false, middleware: false, method: undefined },
  { route: '/**', handler: _lazy_aF7VhQ, lazy: true, middleware: false, method: undefined }
];

function createNitroApp() {
  const config = useRuntimeConfig();
  const hooks = createHooks();
  const captureError = (error, context = {}) => {
    const promise = hooks.callHookParallel("error", error, context).catch((error_) => {
      console.error("Error while capturing another error", error_);
    });
    if (context.event && isEvent(context.event)) {
      const errors = context.event.context.nitro?.errors;
      if (errors) {
        errors.push({ error, context });
      }
      if (context.event.waitUntil) {
        context.event.waitUntil(promise);
      }
    }
  };
  const h3App = createApp({
    debug: destr(false),
    onError: (error, event) => {
      captureError(error, { event, tags: ["request"] });
      return errorHandler(error, event);
    },
    onRequest: async (event) => {
      event.context.nitro = event.context.nitro || { errors: [] };
      const fetchContext = event.node.req?.__unenv__;
      if (fetchContext?._platform) {
        event.context = {
          _platform: fetchContext?._platform,
          // #3335
          ...fetchContext._platform,
          ...event.context
        };
      }
      if (!event.context.waitUntil && fetchContext?.waitUntil) {
        event.context.waitUntil = fetchContext.waitUntil;
      }
      event.fetch = (req, init) => fetchWithEvent(event, req, init, { fetch: localFetch });
      event.$fetch = (req, init) => fetchWithEvent(event, req, init, {
        fetch: $fetch
      });
      event.waitUntil = (promise) => {
        if (!event.context.nitro._waitUntilPromises) {
          event.context.nitro._waitUntilPromises = [];
        }
        event.context.nitro._waitUntilPromises.push(promise);
        if (event.context.waitUntil) {
          event.context.waitUntil(promise);
        }
      };
      event.captureError = (error, context) => {
        captureError(error, { event, ...context });
      };
      await nitroApp$1.hooks.callHook("request", event).catch((error) => {
        captureError(error, { event, tags: ["request"] });
      });
    },
    onBeforeResponse: async (event, response) => {
      await nitroApp$1.hooks.callHook("beforeResponse", event, response).catch((error) => {
        captureError(error, { event, tags: ["request", "response"] });
      });
    },
    onAfterResponse: async (event, response) => {
      await nitroApp$1.hooks.callHook("afterResponse", event, response).catch((error) => {
        captureError(error, { event, tags: ["request", "response"] });
      });
    }
  });
  const router = createRouter({
    preemptive: true
  });
  const nodeHandler = toNodeListener(h3App);
  const localCall = (aRequest) => b(
    nodeHandler,
    aRequest
  );
  const localFetch = (input, init) => {
    if (!input.toString().startsWith("/")) {
      return globalThis.fetch(input, init);
    }
    return C(
      nodeHandler,
      input,
      init
    ).then((response) => normalizeFetchResponse(response));
  };
  const $fetch = createFetch({
    fetch: localFetch,
    Headers: Headers$1,
    defaults: { baseURL: config.app.baseURL }
  });
  globalThis.$fetch = $fetch;
  h3App.use(createRouteRulesHandler({ localFetch }));
  const hasCacheRules = Object.values(config.nitro.routeRules || {}).some(
    (rule) => rule.cache
  );
  for (const h of handlers) {
    let handler = h.lazy ? lazyEventHandler(h.handler) : h.handler;
    if (h.middleware || !h.route) {
      const middlewareBase = (config.app.baseURL + (h.route || "/")).replace(
        /\/+/g,
        "/"
      );
      h3App.use(middlewareBase, handler);
    } else {
      if (hasCacheRules) {
        handler = withRouteRulesCache(handler);
      }
      router.use(h.route, handler, h.method);
    }
  }
  h3App.use(config.app.baseURL, router.handler);
  const app = {
    hooks,
    h3App,
    router,
    localCall,
    localFetch,
    captureError
  };
  return app;
}
function withRouteRulesCache(handler) {
  const cachedHandlers = /* @__PURE__ */ new Map();
  const _handler = eventHandler((event) => {
    const cacheRule = getRouteCacheRule(event);
    if (!cacheRule) {
      return handler(event);
    }
    const key = JSON.stringify(cacheRule);
    let cachedHandler = cachedHandlers.get(key);
    if (!cachedHandler) {
      cachedHandler = cachedEventHandler(handler, {
        group: "nitro/routes",
        ...cacheRule
      });
      cachedHandlers.set(key, cachedHandler);
    }
    return cachedHandler(event);
  });
  if (handler.__resolve__) {
    _handler.__resolve__ = handler.__resolve__;
  }
  if (handler.__websocket__) {
    _handler.__websocket__ = handler.__websocket__;
  }
  return _handler;
}
function runNitroPlugins(nitroApp2) {
  for (const plugin of plugins) {
    try {
      plugin(nitroApp2);
    } catch (error) {
      nitroApp2.captureError(error, { tags: ["plugin"] });
      throw error;
    }
  }
}
const nitroApp$1 = createNitroApp();
function useNitroApp() {
  return nitroApp$1;
}
runNitroPlugins(nitroApp$1);

function defineRenderHandler(render) {
  const runtimeConfig = useRuntimeConfig();
  return eventHandler(async (event) => {
    const nitroApp = useNitroApp();
    const ctx = { event, render, response: void 0 };
    await nitroApp.hooks.callHook("render:before", ctx);
    if (!ctx.response) {
      if (event.path === `${runtimeConfig.app.baseURL}favicon.ico`) {
        setResponseHeader(event, "Content-Type", "image/x-icon");
        return send(
          event,
          "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        );
      }
      ctx.response = await ctx.render(event);
      if (!ctx.response) {
        const _currentStatus = getResponseStatus(event);
        setResponseStatus(event, _currentStatus === 200 ? 500 : _currentStatus);
        return send(
          event,
          "No response returned from render handler: " + event.path
        );
      }
    }
    await nitroApp.hooks.callHook("render:response", ctx.response, ctx);
    if (ctx.response.headers) {
      setResponseHeaders(event, ctx.response.headers);
    }
    if (ctx.response.statusCode || ctx.response.statusMessage) {
      setResponseStatus(
        event,
        ctx.response.statusCode,
        ctx.response.statusMessage
      );
    }
    return ctx.response.body;
  });
}

const debug = (...args) => {
};
function GracefulShutdown(server, opts) {
  opts = opts || {};
  const options = Object.assign(
    {
      signals: "SIGINT SIGTERM",
      timeout: 3e4,
      development: false,
      forceExit: true,
      onShutdown: (signal) => Promise.resolve(signal),
      preShutdown: (signal) => Promise.resolve(signal)
    },
    opts
  );
  let isShuttingDown = false;
  const connections = {};
  let connectionCounter = 0;
  const secureConnections = {};
  let secureConnectionCounter = 0;
  let failed = false;
  let finalRun = false;
  function onceFactory() {
    let called = false;
    return (emitter, events, callback) => {
      function call() {
        if (!called) {
          called = true;
          return Reflect.apply(callback, this, arguments);
        }
      }
      for (const e of events) {
        emitter.on(e, call);
      }
    };
  }
  const signals = options.signals.split(" ").map((s) => s.trim()).filter((s) => s.length > 0);
  const once = onceFactory();
  once(process, signals, (signal) => {
    debug("received shut down signal", signal);
    shutdown(signal).then(() => {
      if (options.forceExit) {
        process.exit(failed ? 1 : 0);
      }
    }).catch((error) => {
      debug("server shut down error occurred", error);
      process.exit(1);
    });
  });
  function isFunction(functionToCheck) {
    const getType = Object.prototype.toString.call(functionToCheck);
    return /^\[object\s([A-Za-z]+)?Function]$/.test(getType);
  }
  function destroy(socket, force = false) {
    if (socket._isIdle && isShuttingDown || force) {
      socket.destroy();
      if (socket.server instanceof http.Server) {
        delete connections[socket._connectionId];
      } else {
        delete secureConnections[socket._connectionId];
      }
    }
  }
  function destroyAllConnections(force = false) {
    debug("Destroy Connections : " + (force ? "forced close" : "close"));
    let counter = 0;
    let secureCounter = 0;
    for (const key of Object.keys(connections)) {
      const socket = connections[key];
      const serverResponse = socket._httpMessage;
      if (serverResponse && !force) {
        if (!serverResponse.headersSent) {
          serverResponse.setHeader("connection", "close");
        }
      } else {
        counter++;
        destroy(socket);
      }
    }
    debug("Connections destroyed : " + counter);
    debug("Connection Counter    : " + connectionCounter);
    for (const key of Object.keys(secureConnections)) {
      const socket = secureConnections[key];
      const serverResponse = socket._httpMessage;
      if (serverResponse && !force) {
        if (!serverResponse.headersSent) {
          serverResponse.setHeader("connection", "close");
        }
      } else {
        secureCounter++;
        destroy(socket);
      }
    }
    debug("Secure Connections destroyed : " + secureCounter);
    debug("Secure Connection Counter    : " + secureConnectionCounter);
  }
  server.on("request", (req, res) => {
    req.socket._isIdle = false;
    if (isShuttingDown && !res.headersSent) {
      res.setHeader("connection", "close");
    }
    res.on("finish", () => {
      req.socket._isIdle = true;
      destroy(req.socket);
    });
  });
  server.on("connection", (socket) => {
    if (isShuttingDown) {
      socket.destroy();
    } else {
      const id = connectionCounter++;
      socket._isIdle = true;
      socket._connectionId = id;
      connections[id] = socket;
      socket.once("close", () => {
        delete connections[socket._connectionId];
      });
    }
  });
  server.on("secureConnection", (socket) => {
    if (isShuttingDown) {
      socket.destroy();
    } else {
      const id = secureConnectionCounter++;
      socket._isIdle = true;
      socket._connectionId = id;
      secureConnections[id] = socket;
      socket.once("close", () => {
        delete secureConnections[socket._connectionId];
      });
    }
  });
  process.on("close", () => {
    debug("closed");
  });
  function shutdown(sig) {
    function cleanupHttp() {
      destroyAllConnections();
      debug("Close http server");
      return new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) {
            return reject(err);
          }
          return resolve(true);
        });
      });
    }
    debug("shutdown signal - " + sig);
    if (options.development) {
      debug("DEV-Mode - immediate forceful shutdown");
      return process.exit(0);
    }
    function finalHandler() {
      if (!finalRun) {
        finalRun = true;
        if (options.finally && isFunction(options.finally)) {
          debug("executing finally()");
          options.finally();
        }
      }
      return Promise.resolve();
    }
    function waitForReadyToShutDown(totalNumInterval) {
      debug(`waitForReadyToShutDown... ${totalNumInterval}`);
      if (totalNumInterval === 0) {
        debug(
          `Could not close connections in time (${options.timeout}ms), will forcefully shut down`
        );
        return Promise.resolve(true);
      }
      const allConnectionsClosed = Object.keys(connections).length === 0 && Object.keys(secureConnections).length === 0;
      if (allConnectionsClosed) {
        debug("All connections closed. Continue to shutting down");
        return Promise.resolve(false);
      }
      debug("Schedule the next waitForReadyToShutdown");
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(waitForReadyToShutDown(totalNumInterval - 1));
        }, 250);
      });
    }
    if (isShuttingDown) {
      return Promise.resolve();
    }
    debug("shutting down");
    return options.preShutdown(sig).then(() => {
      isShuttingDown = true;
      cleanupHttp();
    }).then(() => {
      const pollIterations = options.timeout ? Math.round(options.timeout / 250) : 0;
      return waitForReadyToShutDown(pollIterations);
    }).then((force) => {
      debug("Do onShutdown now");
      if (force) {
        destroyAllConnections(force);
      }
      return options.onShutdown(sig);
    }).then(finalHandler).catch((error) => {
      const errString = typeof error === "string" ? error : JSON.stringify(error);
      debug(errString);
      failed = true;
      throw errString;
    });
  }
  function shutdownManual() {
    return shutdown("manual");
  }
  return shutdownManual;
}

function getGracefulShutdownConfig() {
  return {
    disabled: !!process.env.NITRO_SHUTDOWN_DISABLED,
    signals: (process.env.NITRO_SHUTDOWN_SIGNALS || "SIGTERM SIGINT").split(" ").map((s) => s.trim()),
    timeout: Number.parseInt(process.env.NITRO_SHUTDOWN_TIMEOUT || "", 10) || 3e4,
    forceExit: !process.env.NITRO_SHUTDOWN_NO_FORCE_EXIT
  };
}
function setupGracefulShutdown(listener, nitroApp) {
  const shutdownConfig = getGracefulShutdownConfig();
  if (shutdownConfig.disabled) {
    return;
  }
  GracefulShutdown(listener, {
    signals: shutdownConfig.signals.join(" "),
    timeout: shutdownConfig.timeout,
    forceExit: shutdownConfig.forceExit,
    onShutdown: async () => {
      await new Promise((resolve) => {
        const timeout = setTimeout(() => {
          console.warn("Graceful shutdown timeout, force exiting...");
          resolve();
        }, shutdownConfig.timeout);
        nitroApp.hooks.callHook("close").catch((error) => {
          console.error(error);
        }).finally(() => {
          clearTimeout(timeout);
          resolve();
        });
      });
    }
  });
}

const cert = process.env.NITRO_SSL_CERT;
const key = process.env.NITRO_SSL_KEY;
const nitroApp = useNitroApp();
const server = cert && key ? new Server({ key, cert }, toNodeListener(nitroApp.h3App)) : new Server$1(toNodeListener(nitroApp.h3App));
const _port = destr(process.env.NITRO_PORT || process.env.PORT);
const port = _port === 0 ? 0 : _port || 3e3;
const host = process.env.NITRO_HOST || process.env.HOST;
const path = process.env.NITRO_UNIX_SOCKET;
const listener = server.listen(path ? { path } : { port, host }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  const protocol = cert && key ? "https" : "http";
  const addressInfo = listener.address();
  if (typeof addressInfo === "string") {
    console.log(`Listening on unix socket ${addressInfo}`);
    return;
  }
  const baseURL = (useRuntimeConfig().app.baseURL || "").replace(/\/$/, "");
  const url = `${protocol}://${addressInfo.family === "IPv6" ? `[${addressInfo.address}]` : addressInfo.address}:${addressInfo.port}${baseURL}`;
  console.log(`Listening on ${url}`);
});
trapUnhandledNodeErrors();
setupGracefulShutdown(listener, nitroApp);
const nodeServer = {};

export { $fetch as $, writeEarlyHints as A, toPortableEvent as B, useNitroApp as C, getRouteRules as D, defineRenderHandler as E, toRequestEvent as F, setResponseStatus as G, defu as H, parseURL as I, decodePath as J, isScriptProtocol as K, stringifyParsedURL as L, sanitizeStatusCode as M, NUXT_PRERENDER_NO_SSR_ROUTES as N, hasProtocol as O, withTrailingSlash as P, withoutTrailingSlash as Q, nodeServer as R, setResponseHeaders as a, appId as b, createError$1 as c, defineEventHandler as d, unheadOptions as e, appHead as f, getRouterParam as g, createHead as h, appSpaLoaderTag as i, appSpaLoaderAttrs as j, appRootTag as k, appRootAttrs as l, appTeleportTag as m, appTeleportAttrs as n, NUXT_PAGE_PATTERNS as o, NUXT_NO_SCRIPTS_PATTERNS as p, joinURL as q, relative as r, setResponseHeader as s, getQuery as t, useRuntimeConfig as u, destr as v, appComponentHead as w, NUXT_SSR_STREAMING as x, renderSSRHeadOptions as y, joinRelativeURL as z };
//# sourceMappingURL=nitro.mjs.map

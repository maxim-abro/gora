function featureFor(path, tab) {
  var _a;
  if (path === "/shop") return "shop";
  if (path === "/inventory" && tab === "craft") return "craft";
  if (/^\/franchises(\/|$)/.test(path)) return "franchises";
  return (_a = /^\/(?:games|tests|favorites)\/([a-z-]+)$/.exec(path)) == null ? void 0 : _a[1];
}

export { featureFor as f };
//# sourceMappingURL=visibility.mjs.map

let snapshot;
let expires = 0;
let reading;
function publicControls(origin) {
  if (snapshot && expires > Date.now()) return Promise.resolve(snapshot);
  if (reading) return reading;
  reading = $fetch(origin + "/availability", { retry: 0, timeout: 1600 }).then((data) => {
    if (!Number.isInteger(data.revision) || !data.flags) throw new Error("Controls unavailable");
    snapshot = data;
    expires = Date.now() + 4e3;
    return data;
  }).catch(() => {
    snapshot != null ? snapshot : snapshot = { revision: 0, maintenance: false, flags: {} };
    expires = Date.now() + 4e3;
    return snapshot;
  }).finally(() => {
    reading = void 0;
  });
  return reading;
}

export { publicControls as p };
//# sourceMappingURL=availability.mjs.map

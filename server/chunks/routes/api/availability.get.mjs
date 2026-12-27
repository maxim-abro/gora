import { d as defineEventHandler, s as setResponseHeader, u as useRuntimeConfig } from '../../nitro/nitro.mjs';
import { p as publicControls } from '../../_/availability.mjs';
import 'unhead/server';
import '../../_/vue.mjs';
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

const availability_get = defineEventHandler((event) => {
  setResponseHeader(event, "Cache-Control", "no-store");
  return publicControls(useRuntimeConfig(event).public.apiOrigin);
});

export { availability_get as default };
//# sourceMappingURL=availability.get.mjs.map

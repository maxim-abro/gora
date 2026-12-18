import { d as defineEventHandler, s as setResponseHeader } from '../nitro/nitro.mjs';
import { o as origin } from '../_/site.mjs';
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

const robots_txt = defineEventHandler((event) => {
  setResponseHeader(event, "Content-Type", "text/plain; charset=utf-8");
  setResponseHeader(event, "Cache-Control", "public, max-age=3600");
  return ["User-agent: *", "Allow: /", "Disallow: /api/", "", "Sitemap: " + origin + "/sitemap.xml", ""].join("\n");
});

export { robots_txt as default };
//# sourceMappingURL=robots.txt.mjs.map

import { d as defineEventHandler, g as getRouterParam, c as createError, s as setResponseHeader, a as setResponseHeaders } from '../../nitro/nitro.mjs';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { stat, readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import 'unhead/server';
import '../../_/vue.mjs';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:url';

const posterIds = {
  326: "tt0111161",
  258687: "tt0816692",
  435: "tt0120689",
  3498: "tt0167260",
  535341: "tt1675434",
  1143242: "tt8367814",
  361: "tt0137523",
  448: "tt0109830",
  397667: "tt1130884",
  312: "tt0167261",
  328: "tt0120737",
  444: "tt0103064",
  456: "tt0031381",
  342: "tt0110912",
  447301: "tt1375666",
  370: "tt0245429",
  111543: "tt0468569",
  329: "tt0108052",
  474: "tt0172495",
  44168: "tt0134614",
  8472578: "tt31514146",
  42782: "tt0059550",
  430: "tt0126029",
  41519: "tt0118767",
  325: "tt0068646",
  77335: "tt0096126",
  462682: "tt0993846",
  1108577: "tt6966692",
  476: "tt0088763",
  689: "tt0241527",
  679486: "tt2380307",
  301: "tt0133093",
  526: "tt0208092",
  1382256: "tt12042730",
  41520: "tt0238883",
  4374: "tt0325980",
  46225: "tt0062759",
  3442: "tt0332452",
  461939: "tt1189340",
  195334: "tt0482571",
  81314: "tt0407887",
  2656: "tt0119116",
  2213: "tt0120338",
  324: "tt0264464",
  389: "tt0110413",
  522: "tt0120735",
  586397: "tt1853728",
  377: "tt0114369",
  41381: "tt0284595",
  251733: "tt0499549",
  567118: "tt4492666",
  9691: "tt0361748",
  725190: "tt2582802",
  44745: "tt0060584",
  42571: "tt0091251",
  1188529: "tt8946378",
  336: "tt0073486",
  77263: "tt9418428",
  43395: "tt0068161",
  322: "tt0304141",
  5273: "tt0298148",
  160977: "tt0472043",
  32898: "tt0119472",
  387556: "tt1028532",
  8124: "tt0099785",
  819101: "tt3460252",
  81297: "tt0405159",
  957887: "tt4729430",
  63912: "tt0080439",
  345: "tt0102926",
  3797: "tt0118971",
  46789: "tt0065670",
  803422: "tt0995868",
  41431: "tt0309047",
  77269: "tt6245556",
  346: "tt0050083",
  1000020: "tt6019206",
  4541: "tt0120382",
  649917: "tt2119532",
  367: "tt0180093",
  965754: "tt3829920",
  7724: "tt0050634",
  571: "tt0113277",
  688: "tt0295297",
  44811: "tt0091341",
  843649: "tt4154756",
  7660: "tt0095441",
  5619: "tt0121766",
  3563: "tt0165832",
  843650: "tt4154796",
  848894: "tt4080728",
  407636: "tt1201607",
  51481: "tt0372824",
  530: "tt0268978",
  86326: "tt0425210",
  406408: "tt1197624",
  2717: "tt0266697",
  522941: "tt1663202",
  838: "tt0145487",
  4996: "tt0097165",
  681849: "tt1924396",
  63991: "tt0383574",
  596125: "tt1979320",
  808639: "tt3560686",
  45694: "tt0057637",
  462606: "tt1219289",
  664: "tt0218967",
  606646: "tt2024544",
  77265: "tt0080263",
  46638: "tt0076391",
  5502: "tt0096874",
  46368: "tt0073442",
  41442: "tt0200267",
  7226: "tt0276919",
  3707: "tt0335345",
  14349: "tt0152930",
  44027: "tt0053317",
  6889: "tt0328107",
  692861: "tt2267998",
  738: "tt0289992",
  469: "tt0087843",
  1183599: "tt12200256",
  61237: "tt0371746",
  437410: "tt1345836",
  327: "tt0071562",
  43602: "tt0089957",
  3561: "tt0332280",
  5457899: "tt29623480",
  1043758: "tt6751668",
  970882: "tt5074352",
  5430477: "tt30472557",
  81041: "tt0415481",
  386: "tt0078748",
  195434: "tt0477348",
  6385370: "tt33764258",
  46066: "tt0066565",
  81555: "tt0421715",
  368937: "tt0459945",
  104938: "tt0454921",
  12198: "tt0119174",
  6006: "tt0351283",
  1965: "tt0117913",
  8408: "tt0330373",
  8228: "tt0113568",
  5003510: "tt16311594",
  455194: "tt1392214",
  627: "tt0162222",
  278522: "tt0903624",
  5089032: "tt29519507",
  395: "tt0167404",
  43423: "tt0072613",
  5167: "tt0289879",
  4695: "tt0086250",
  371: "tt0120815",
  841081: "tt3783958",
  425400: "tt1255953",
  958519: "tt5461944",
  1000443: "tt5951188",
  518037: "tt1649419",
  45314: "tt0090368",
  723: "tt0272152",
  45822: "tt0084873",
  470553: "tt1454029",
  350: "tt0099685",
  775276: "tt2948356",
  441: "tt0119698",
  368936: "tt0459944",
  7144323: "tt28613536",
  102124: "tt0449088",
  5501397: "tt30425537",
  1091: "tt0119654",
  45660: "tt0153489",
  647671: "tt2106476",
  399: "tt0112573",
  86621: "tt0432283",
  7525290: "tt38504885",
  382: "tt0120586",
  539: "tt0119217",
  522876: "tt1655441",
  944098: "tt5027774",
  1191022: "tt12216986",
  89515: "tt0417741",
  8366: "tt0084787",
  1345722: "tt14210088",
  233084: "tt0386792",
  47015: "tt0378194",
  436263: "tt1343703",
  485311: "tt1504320",
  75871: "tt0364569",
  5059: "tt0119643",
  406: "tt0090605",
  835086: "tt1950186",
  683999: "tt2278388",
  394: "tt0105236",
  601564: "tt2182001",
  81512: "tt0412080",
  5928: "tt0104431",
  959606: "tt5311542",
  893506: "tt6537238",
  527: "tt0107048",
  507: "tt0088247",
  1179501: "tt8739752",
  5492: "tt0338013",
  7466: "tt0106489",
  5105855: "tt13097932",
  628328: "tt2056785",
  522892: "tt1670345",
  4540126: "tt15239678",
  44720: "tt0049397",
  694633: "tt2310332",
  351: "tt0169547",
  958722: "tt5311514",
  1234939: "tt12073988",
  471: "tt0095016",
  408876: "tt1170358",
  354799: "tt0229922",
  933307: "tt4540710",
  5505674: "tt34770550",
  4871: "tt0105323",
  3793: "tt0360486",
  645276: "tt2101473",
  1309570: "tt10872600",
  4384109: "tt11068094",
  495518: "tt1563738",
  1048334: "tt7286456",
  413362: "tt1010048",
  7653: "tt0114055",
  46063: "tt0128960",
  453406: "tt1392190",
  44156: "tt0092879",
  2494: "tt0112641",
  77203: "tt0083465",
  1318972: "tt11083552",
  40895: "tt0185584",
  7103: "tt0099088",
  46089: "tt0060161",
  4542189: "tt14586118",
  589290: "tt1856101",
  854: "tt0183869",
  910353: "tt4633690",
  5069690: "tt20672356",
  959365: "tt4857264",
  1262160: "tt10272386",
  5582129: "tt11995650",
  355: "tt0253474",
  363: "tt0119488",
  1209777: "tt9738784",
  880: "tt0207201",
  44045: "tt0062323",
  5452393: "tt26446278"
};

const maxBytes = 15e5;
const refreshAfter = 60 * 24 * 60 * 60 * 1e3;
function image(bytes) {
  if (bytes.length >= 4e3 && bytes.length <= maxBytes) {
    if (bytes.toString("hex", 0, 3) === "ffd8ff" && bytes.readUInt16BE(bytes.length - 2) === 65497) {
      return { bytes, type: "image/jpeg" };
    }
    if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" && bytes.readUInt32LE(4) === bytes.length - 8) {
      return { bytes, type: "image/webp" };
    }
  }
}
async function download(imdb) {
  var _a, _b;
  const path = "/poster/medium/" + imdb + "/img";
  const options = {
    headers: { Accept: "image/webp,image/jpeg" },
    signal: AbortSignal.timeout(1e4),
    redirect: "manual"
  };
  let response = await fetch("https://images.metahub.space" + path, options);
  const live = "https://live.metahub.space" + path;
  if (response.status === 307 && response.headers.get("location") === live) {
    await ((_a = response.body) == null ? void 0 : _a.cancel());
    response = await fetch(live, options);
  }
  if (response.status !== 200 || !response.body || Number(response.headers.get("content-length")) > maxBytes) {
    await ((_b = response.body) == null ? void 0 : _b.cancel());
    throw new Error("Poster unavailable");
  }
  const reader = response.body.getReader();
  const chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > maxBytes) {
      await reader.cancel();
      throw new Error("Poster size limit exceeded");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
function createPosterCache(directory, retrieve = download) {
  const pending = /* @__PURE__ */ new Map();
  const retryAfter = /* @__PURE__ */ new Map();
  async function update(imdb, file) {
    const poster = image(await retrieve(imdb));
    if (!poster) throw new Error("Invalid poster");
    await mkdir(directory, { recursive: true });
    const temp = file + "." + randomUUID();
    try {
      await writeFile(temp, poster.bytes);
      await rename(temp, file);
    } finally {
      await rm(temp, { force: true });
    }
    return poster;
  }
  return async function posterFor(id) {
    var _a;
    if (!Object.hasOwn(posterIds, id)) return;
    const imdb = posterIds[id];
    const file = join(directory, imdb);
    let cached;
    try {
      const { mtimeMs } = await stat(file);
      cached = image(await readFile(file));
      if (cached && Date.now() - mtimeMs < refreshAfter) return cached;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (((_a = retryAfter.get(imdb)) != null ? _a : 0) > Date.now()) return cached;
    let task = pending.get(imdb);
    if (!task) {
      if (pending.size >= 8) return cached;
      task = update(imdb, file).catch((error) => {
        retryAfter.set(imdb, Date.now() + 6e4);
        throw error;
      }).finally(() => pending.delete(imdb));
      pending.set(imdb, task);
    }
    if (cached) {
      void task.catch(() => {
      });
      return cached;
    }
    return task;
  };
}

const posterFor = createPosterCache(resolve(".data/duel-posters/v1"));
const _id__get = defineEventHandler(async (event) => {
  var _a;
  const id = (_a = getRouterParam(event, "id")) != null ? _a : "";
  if (!Object.hasOwn(posterIds, id)) throw createError({ statusCode: 404 });
  const poster = await posterFor(id).catch(() => void 0);
  if (!poster) {
    setResponseHeader(event, "Cache-Control", "no-store");
    throw createError({ statusCode: 503, statusMessage: "Poster unavailable" });
  }
  setResponseHeaders(event, {
    "Content-Type": poster.type,
    "Cache-Control": "public, max-age=604800, stale-if-error=2592000",
    "Content-Length": String(poster.bytes.length)
  });
  return poster.bytes;
});

export { _id__get as default };
//# sourceMappingURL=_id_.get.mjs.map

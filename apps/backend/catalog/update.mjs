// Maintainer command. Neither the API nor the deploy script contacts Wikidata.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const file = new URL('games.jsonl', import.meta.url);
const existing = (await readFile(file, 'utf8'))
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line));
const known = new Set(existing.map((row) => row[0]));
const normalize = (name) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const key = (name, year) => normalize(name) + ':' + year;
const editions = new Set(existing.map(([, title, , year]) => key(title, year)));
const clean = (value) => value?.replace(/\s+/gu, ' ').trim() || null;
const candidates = new Map();

async function download(language, offset) {
  const url = new URL('https://query.wikidata.org/sparql');
  url.searchParams.set('format', 'json');
  url.searchParams.set(
    'query',
    `SELECT ?game ?en ?ru ?links ?date WHERE {
    ?game wdt:P31 wd:Q7889; wikibase:sitelinks ?links .
    FILTER (?links >= 4)
    ?game rdfs:label ?en. FILTER (lang(?en)="${language}")
    OPTIONAL { ?game rdfs:label ?ru. FILTER (lang(?ru)="ru") }
    OPTIONAL { ?game wdt:P577 ?date }
  } LIMIT 2000 OFFSET ${offset}`,
  );
  const response = await fetch(url, {
    headers: { 'User-Agent': 'GoraDigitalCatalog/1.0 (https://gora.digital/legal/contacts)' },
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok) throw new Error('Wikidata HTTP ' + response.status);
  return response.json();
}

function collect({ results }) {
  for (const row of results.bindings) {
    const id = row.game.value.match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9]\d+)$/)?.[1];
    const title = clean(row.en.value);
    const ru = clean(row.ru?.value);
    const links = Number(row.links.value);
    if (
      !id ||
      known.has(id) ||
      !title ||
      title.length > 180 ||
      !Number.isSafeInteger(links) ||
      links < 4 ||
      normalize(title).length < 2 ||
      /\b(soundtrack|dlc|expansion pack|season pass|demo disc|compilation|game bundle|bonus disc)\b/i.test(
        title,
      )
    )
      continue;
    const candidate = candidates.get(id) ?? [id, title, null, null, links];
    if (ru && ru.length <= 180 && normalize(ru) && normalize(title) !== normalize(ru))
      candidate[2] = ru;
    const year = Number(row.date?.value.slice(0, 4));
    if (year >= 1940 && year <= 2100 && year < (candidate[3] ?? Infinity)) candidate[3] = year;
    candidates.set(id, candidate);
  }
}

const args = process.argv.slice(2);
if (args[0] === '--fetch') {
  const offset = Number(args[1] ?? 0);
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Invalid offset');
  collect(await download('en', offset));
  await sleep(2500);
  collect(await download('mul', offset));
} else if (args.length) {
  for (const path of args) collect(JSON.parse(await readFile(path, 'utf8')));
} else {
  throw new Error('Use --fetch [offset] or supply Wikidata SPARQL JSON files');
}

const additions = [];
for (const row of [...candidates.values()].sort((a, b) => b[4] - a[4])) {
  if (existing.length + additions.length >= 15000) break;
  const edition = key(row[1], row[3]);
  if (editions.has(edition)) continue;
  editions.add(edition);
  additions.push(row);
}
if (additions.length) {
  const temp = new URL('games.jsonl.tmp', file);
  await writeFile(
    temp,
    [...existing, ...additions].map((row) => JSON.stringify(row) + '\n').join(''),
  );
  await rename(temp, file);
}
console.log('Added candidates for review:', additions.length);

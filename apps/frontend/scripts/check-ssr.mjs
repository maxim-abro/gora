import assert from 'node:assert/strict'
import releases from '../shared/releases.json' with { type: 'json' }

const origin = 'https://gora.digital'
const base = new URL(process.argv[2] || 'http://127.0.0.1:3200')
async function get(path, status = 200) {
  const url = new URL(path, base)
  assert.equal(url.origin, base.origin)
  const response = await fetch(url, {
    redirect: 'manual',
    headers: { accept: 'text/html,*/*' },
    signal: AbortSignal.timeout(12000),
  })
  assert.equal(response.status, status, path + ' returned ' + response.status)
  return response
}

const robots = await get('/robots.txt')
assert.match(robots.headers.get('content-type'), /text\/plain/)
assert.ok((await robots.text()).includes('Sitemap: ' + origin + '/sitemap.xml'))
const sitemap = await get('/sitemap.xml')
assert.match(sitemap.headers.get('content-type'), /xml/)
const xml = await sitemap.text()
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
  const { pathname } = new URL(url)
  assert.equal(url, origin + pathname)
  assert.match(
    pathname,
    /^\/(?:(?:games|tests|franchises|leaderboard|shop|versions|legal)(?:\/[a-z0-9-]+)?)?$/,
  )
  return pathname
})
assert.equal(new Set(paths).size, paths.length)
for (const path of [
  '/',
  '/games',
  '/tests',
  '/leaderboard',
  '/shop',
  '/legal/privacy',
  '/legal/terms',
  '/games/ascent',
  '/games/choices',
  '/games/duel',
  '/games/interface',
  '/tests/cinema',
  '/franchises',
  '/versions',
]) {
  assert.ok(paths.includes(path), path + ' missing from sitemap')
}

const admin = process.env.NUXT_PUBLIC_ADMIN_ORIGIN || 'https://admin.gora.digital'
for (const [from, to] of [
  ['/admin', '/'],
  ['/admin/choices', '/choices'],
  ['/admin/choices?review=id-42', '/review?review=id-42'],
  ['/admin/choices?review=//example.org', '/choices'],
]) {
  const response = await get(from, 302)
  assert.equal(response.headers.get('location'), admin + to)
}
const privatePages = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/change-password',
  '/account',
  '/privacy-settings',
  '/inventory',
  '/favorites',
]
const titles = new Set()
const descriptions = new Set()
const images = new Set()
const assets = new Set()
const links = new Set()
function pageSchema(html, path) {
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)?.[1])
  const page = schema['@graph'].find(item => item.url === origin + path && item.description)
  assert.ok(page, path + ' WebPage')
  return page
}

function checkCatalog(html, path) {
  const page = pageSchema(html, path)
  const list = page.mainEntity
  assert.equal(page['@type'], 'CollectionPage')
  assert.equal(list['@type'], 'ItemList')
  const cards = [...html.matchAll(/<a\b[^>]* href="([^"?]+)(?:\?[^"]*)?"[^>]* id="project-[^"]+"/g)]
  assert.ok(cards.length > 0, path + ' empty catalog')
  assert.equal(list.numberOfItems, cards.length)
  assert.deepEqual(
    list.itemListElement.map(item => [item.position, item.url]),
    cards.map(([, href], index) => [index + 1, origin + href]),
  )
}

function checkOpenGraph(html, path) {
  const head = html.split('</head>')[0]
  function content(key) {
    const values = [...head.matchAll(new RegExp('<meta property="og:' + key + '" content="([^"]+)"', 'g'))]
    assert.equal(values.length, 1, path + ' og:' + key)
    return values[0][1]
  }
  assert.equal(content('title'), head.match(/<title>([^<]+)<\/title>/)?.[1], path + ' og:title')
  assert.equal(
    content('description'),
    head.match(/<meta name="description" content="([^"]+)"/)?.[1],
    path + ' og:description',
  )
  assert.equal(content('url'), origin + path)
  assert.equal(content('type'), 'website')
  assert.equal(content('locale'), 'ru_RU')
  assert.equal(content('site_name'), 'GORA Labs')
  assert.equal(content('image:type'), 'image/webp')
  assert.ok(content('image:alt').trim())
  const image = new URL(content('image'))
  assert.equal(image.origin, origin)
  assert.match(image.pathname, /^\/art\/[a-z0-9-]+\.webp$/)
  images.add(image.pathname)
}
for (const path of [...paths, ...privatePages]) {
  const response = await get(path)
  const html = await response.text()
  assert.match(response.headers.get('content-type'), /text\/html/)
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(title && !titles.has(title), path + ' title')
  assert.ok(description && !descriptions.has(description), path + ' description')
  titles.add(title)
  descriptions.add(description)
  checkOpenGraph(html, path)
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path + ' H1')
  assert.match(html, /<html\b[^>]* lang="ru"/, path + ' page language')
  assert.match(html, /<a\b[^>]* href="#main"/, path + ' skip link')
  assert.match(html, /<main\b[^>]* id="main"[^>]* tabindex="-1"/, path + ' keyboard target')
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(img, /\salt(?:\s|=|>)/, path + ' missing alt')
    assert.match(img, /\swidth="\d+"/, path + ' missing image width')
    assert.match(img, /\sheight="\d+"/, path + ' missing image height')
  }
  if (privatePages.includes(path)) {
    assert.match(html, /<meta name="robots" content="noindex/)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex')
    if (path === '/register') assert.match(html, /name="nickname"/)
    if (path !== '/favorites') assert.match(response.headers.get('cache-control'), /no-store/)
    continue
  }
  assert.match(html, /<meta name="robots" content="index, follow/)
  assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex/)
  assert.doesNotMatch(html, /href="\/museum/)
  assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '"'), path + ' canonical')
  // Check catalog covers, including multi-image artwork.
  for (const [, src] of html.matchAll(/<img\b[^>]* src="(\/art\/[^"]+)"/g)) images.add(src)
  const page = pageSchema(html, path)
  if (path === '/versions') {
    const versions = [...html.matchAll(/<li\b[^>]* id="v([\d.]+)"/g)].map(match => match[1])
    assert.deepEqual(
      versions,
      releases.map(entry => entry.version),
    )
    assert.ok(html.includes('v' + versions[0]), 'current version')
  }
  if (path === '/') {
    const footer = html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1] ?? ''
    assert.match(footer, /<a\b[^>]*href="\/versions"/)
    assert.ok(footer.includes('v' + releases[0].version), 'version in footer matches latest release')
  }
  if (path === '/games' || path === '/tests') checkCatalog(html, path)
  if (/^\/(games|tests|franchises)\//.test(path)) {
    const parent = path.split('/')[1]
    assert.equal(page.breadcrumb['@type'], 'BreadcrumbList')
    assert.deepEqual(
      page.breadcrumb.itemListElement.map(item => [item.position, item.item]),
      [
        [1, origin + '/'],
        [2, origin + '/' + parent],
        [3, origin + path],
      ],
    )
  }
  for (const [, href] of html.matchAll(/<a\b[^>]* href="(\/[^"?#]*)"/g)) links.add(href)
  for (const [, asset] of html.matchAll(/(?:src|href)="(\/_nuxt\/[^"]+\.(?:js|css))"/g)) assets.add(asset)
}
// Every saved project uses the public project's preview, without personal parameters.
const projects = paths.filter(path => /^\/(?:games|tests)\//.test(path))
for (const path of projects) {
  const saved = await (await get('/favorites/' + path.split('/').at(-1))).text()
  assert.match(saved, /<meta name="robots" content="noindex/)
  assert.ok(saved.includes('<link rel="canonical" href="' + origin + path + '"'))
  checkOpenGraph(saved, path)
}
for (const path of paths) assert.ok(links.has(path), 'No HTML link to ' + path)
for (const image of images) {
  const response = await get(image)
  assert.match(response.headers.get('content-type'), /^image\//)
  await response.body.cancel()
}
assert.ok(assets.size > 1)
for (const asset of assets) {
  const response = await get(asset)
  assert.match(response.headers.get('content-type'), /javascript|css/, asset)
  await response.body.cancel()
}
const filtered = await (await get('/tests?topic=cinema')).text()
checkCatalog(filtered, '/tests')
assert.match(filtered, /rel="canonical" href="https:\/\/gora\.digital\/tests"/)
assert.match(filtered, /href="\/tests\/cinema\?topic=cinema"/)
assert.doesNotMatch(filtered, /href="\/tests\/raid/)
for (const path of [
  '/games/unknown-project',
  '/tests/unknown-project',
  '/museum',
  '/museum/1990',
  '/museum/history',
  '/games/museum',
  '/players/invalid',
  '/missing-page',
]) {
  assert.match(await (await get(path, 404)).text(), /<meta name="robots" content="noindex/)
}
for (const [path, target] of [
  ['/games/cinema', '/tests/cinema'],
  ['/tests/start', '/games/start'],
  ['/games/', '/games'],
  ['/index.html', '/'],
]) {
  assert.equal(new URL((await get(path, 301)).headers.get('location'), base).pathname, target)
}
console.log('SSR OK', {
  publicPages: paths.length,
  noindex: privatePages.length + projects.length,
  images: images.size,
  assets: assets.size,
})

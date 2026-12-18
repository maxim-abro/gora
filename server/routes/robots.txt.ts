import { origin } from '../../shared/site'

export default defineEventHandler(event => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  // Allow crawlers to see noindex directives on the login and account pages.
  return ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', 'Sitemap: ' + origin + '/sitemap.xml', ''].join('\n')
})

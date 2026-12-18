import { origin, publicPaths } from '../../shared/site'

export default defineEventHandler(event => {
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  const urls = publicPaths.map(path => '  <url><loc>' + origin + path + '</loc></url>')
  return ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, '</urlset>', ''].join('\n')
})

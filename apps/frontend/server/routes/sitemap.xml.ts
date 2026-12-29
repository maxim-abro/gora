import { featureFor } from '../../shared/visibility'
import { origin, publicPaths } from '../../shared/site'

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=60')
  const { flags } = await publicControls(useRuntimeConfig(event).public.apiOrigin)
  const paths = [...publicPaths]
  if (!flags.franchises || flags.franchises === 'everyone') {
    const catalog = await $fetch<{ slug: string }[]>(
      useRuntimeConfig(event).public.apiOrigin + '/franchises',
      { retry: 0, timeout: 2000 },
    ).catch(() => [])
    if (Array.isArray(catalog))
      for (const item of catalog)
        if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) paths.push('/franchises/' + item.slug)
  }
  const urls = paths
    .filter(path => {
      const f = featureFor(path)
      return !f || !flags[f] || flags[f] === 'everyone'
    })
    .map(path => '  <url><loc>' + origin + path + '</loc></url>')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
})

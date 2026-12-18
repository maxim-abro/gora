import { projects } from '#shared/projects'
import { eras } from '#shared/museum'
import { museumPath } from '#shared/site'

export default defineNuxtRouteMiddleware(to => {
  const path = to.path.toLowerCase().replace(/\/+$/, '') || '/'
  if (to.path !== path && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path)) {
    return navigateTo({ path, query: to.query, hash: to.hash }, { redirectCode: 301, replace: true })
  }
  if (to.name === 'museum') {
    const year = String(to.params.year || to.query.era || '2000')
    if (!eras.some(e => e.year === year)) throw createError({ statusCode: 404 })
    if ('era' in to.query || to.params.year === '2000') {
      return navigateTo(museumPath(year), { redirectCode: 301, replace: true })
    }
  }
  if (to.params.project) {
    const item = projects.find(p => p.id === to.params.project)
    if (!item) throw createError({ statusCode: 404 })
    if (item.id === 'museum') return navigateTo('/museum', { redirectCode: 301, replace: true })
    if (to.name !== 'favorites' && to.name !== item.section) {
      return navigateTo('/' + item.section + '/' + item.id, { redirectCode: 301, replace: true })
    }
  }
})

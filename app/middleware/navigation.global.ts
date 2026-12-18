export default defineNuxtRouteMiddleware(to => {
  const path = to.path.toLowerCase().replace(/\/+$/, '') || '/'
  if (to.path !== path && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path)) {
    return navigateTo({ path, query: to.query, hash: to.hash }, { redirectCode: 301, replace: true })
  }
})

import { projects, projectPath } from '#shared/projects'

export default defineNuxtRouteMiddleware(to => {
  const project = projects.find(item => item.id === to.params.project)
  if (!project) throw createError({ statusCode: 404 })
  const canonical = projectPath(project)
  if (project.id === 'museum' || (to.name !== 'favorites-project' && to.path !== canonical)) {
    return navigateTo(canonical, { redirectCode: 301, replace: true })
  }
})

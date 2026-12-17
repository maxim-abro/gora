import { createRouter, createWebHashHistory } from 'vue-router'
import HomePage from './pages/HomePage.vue'
import CatalogPage from './pages/CatalogPage.vue'
import MuseumPage from './pages/MuseumPage.vue'
import LabDesktop from './components/LabDesktop.vue'
import { projects } from './projects'

export const router = createRouter({
  // Hash routes keep shared links and hard refreshes working under /gora/ on Pages.
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/tests/:project?', name: 'tests', component: CatalogPage, meta: { title: 'Тесты' } },
    { path: '/games/:project?', name: 'games', component: CatalogPage, meta: { title: 'Мини-игры' } },
    { path: '/museum', name: 'museum', component: MuseumPage, meta: { title: 'Музей интернета' } },
    { path: '/favorites/:project?', name: 'favorites', component: CatalogPage, meta: { title: 'Избранное' } },
    { path: '/os/:project?', name: 'desktop', component: LabDesktop, meta: { title: 'GORA OS' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.name === from.name && to.fullPath !== from.fullPath) return false
    return { top: 0, behavior: 'instant' }
  },
})

router.beforeEach(to => {
  if (!to.params.project) return
  const project = projects.find(item => item.id === to.params.project)
  if (!project || project.id === 'museum') return { name: to.name, params: { project: '' } }
  if (to.name !== 'favorites' && to.name !== 'desktop' && to.name !== project.section) {
    return { name: project.section, params: { project: project.id } }
  }
})

router.afterEach(to => {
  const title = projects.find(item => item.id === to.params.project)?.title ?? to.meta.title
  document.title = title ? `${title} — GORA Labs` : 'GORA Labs — игры, тесты и эксперименты'
})

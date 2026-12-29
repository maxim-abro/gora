import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import '@fontsource-variable/montserrat'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './style.css'
import App from './App.vue'
import Dashboard from './Dashboard.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: Dashboard, meta: { title: 'Дашборд' } },
    {
      path: '/operations',
      name: 'operations',
      component: () => import('./Operations.vue'),
      meta: { title: 'Управление сайтом' },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('./Users.vue'),
      meta: { title: 'Пользователи' },
    },
    {
      path: '/editions',
      name: 'editions',
      component: () => import('./Editions.vue'),
      meta: { title: 'Тиражи легендарок' },
    },
    { path: '/ai', name: 'ai', component: () => import('./AiJobs.vue'), meta: { title: 'ИИ-запросы' } },
    { path: '/tasks', name: 'tasks', component: () => import('./Tasks.vue'), meta: { title: 'Мои задачи' } },
    {
      path: '/interface',
      name: 'interface',
      component: () => import('./InterfaceRounds.vue'),
      meta: { title: 'Угадай игру по интерфейсу' },
    },
    {
      path: '/franchises',
      name: 'franchises',
      component: () => import('./franchises/Franchises.vue'),
      meta: { title: 'Истории франшиз' },
    },
    { path: '/games', name: 'games', component: () => import('./Games.vue'), meta: { title: 'База игр' } },
    {
      path: '/legal',
      name: 'legal',
      component: () => import('./Legal.vue'),
      meta: { title: 'Документы и обращения' },
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('./History.vue'),
      meta: { title: 'Журнал изменений' },
    },
    {
      path: '/choices',
      name: 'choices',
      component: () => import('./Choices.vue'),
      meta: { title: 'Вопросы' },
    },
    {
      path: '/review',
      name: 'review',
      component: () => import('./Choices.vue'),
      meta: { title: 'Модерация' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.afterEach(to => {
  document.title = to.meta.title + ' · Админка GORA'
})
createApp(App).use(router).mount('#app')

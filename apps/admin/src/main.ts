import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import '@fontsource-variable/montserrat'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './style.css'
import App from './App.vue'
import Dashboard from './Dashboard.vue'
import Users from './Users.vue'
import Choices from './Choices.vue'
import Legal from './Legal.vue'
import History from './History.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: Dashboard, meta: { title: 'Дашборд' } },
    { path: '/users', name: 'users', component: Users, meta: { title: 'Пользователи' } },
    { path: '/editions', name: 'editions', component: () => import('./Editions.vue'), meta: { title: 'Тиражи легендарок' } },
    { path: '/tasks', name: 'tasks', component: () => import('./Tasks.vue'), meta: { title: 'Мои задачи' } },
    { path: '/interface', name: 'interface', component: () => import('./InterfaceRounds.vue'), meta: { title: 'Угадай игру по интерфейсу' } },
    { path: '/games', name: 'games', component: () => import('./Games.vue'), meta: { title: 'База игр' } },
    { path: '/legal', name: 'legal', component: Legal, meta: { title: 'Документы и обращения' } },
    { path: '/history', name: 'history', component: History, meta: { title: 'Журнал изменений' } },
    { path: '/choices', name: 'choices', component: Choices, meta: { title: 'Вопросы' } },
    { path: '/review', name: 'review', component: Choices, meta: { title: 'Модерация' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.afterEach(to => { document.title = to.meta.title + ' · Админка GORA' })
createApp(App).use(router).mount('#app')

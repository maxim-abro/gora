import { projectPath, projects } from './projects'
import { eras } from './museum'

export const origin = 'https://gora.digital'
export const sections = { tests: 'Тесты', games: 'Мини-игры', favorites: 'Избранное' }
export const legalTitles = {
  terms:'Пользовательское соглашение',privacy:'Политика обработки персональных данных',consent:'Согласие на обработку данных',
  publication:'Согласие на распространение',cookies:'Политика cookies',rights:'Правообладателям',contacts:'Контакты',
}
export const authPages = {
  'privacy-settings':'Приватность и данные',
  login: 'Вход', register: 'Регистрация', 'forgot-password': 'Восстановление пароля',
  'verify-email': 'Подтверждение почты', 'reset-password': 'Новый пароль',
  'change-password': 'Смена пароля', account: 'Мой аккаунт',
}
export const museumPath = (year: string) => year === '2000' ? '/museum' : '/museum/' + year
export const publicPaths = [
  ...Object.keys(legalTitles).map(key=>'/legal/'+key),
  '/', '/games', '/tests', '/leaderboard', '/shop', '/museum/history',
  ...projects.filter(p => p.id !== 'museum').map(projectPath),
  ...eras.map(era => museumPath(era.year)),
]

import { projectPath, projects } from './projects'

export const origin = 'https://gora.digital'
export const sections = { tests: 'Тесты', games: 'Мини-игры', favorites: 'Избранное' }
export const legalTitles = {
  terms: 'Пользовательское соглашение',
  privacy: 'Политика обработки персональных данных',
  publication: 'Профиль и рейтинги',
  cookies: 'Политика cookies',
  rights: 'Правообладателям',
  contacts: 'Контакты',
}
export const authPages = {
  'privacy-settings': 'Приватность и данные',
  login: 'Вход',
  register: 'Регистрация',
  'forgot-password': 'Восстановление пароля',
  'verify-email': 'Подтверждение почты',
  'reset-password': 'Новый пароль',
  'change-password': 'Смена пароля',
  account: 'Мой аккаунт',
}
export const publicPaths = [
  ...Object.keys(legalTitles).map(key => '/legal/' + key),
  '/',
  '/games',
  '/tests',
  '/leaderboard',
  '/shop',
  '/franchises',
  '/versions',
  ...projects.map(projectPath),
]

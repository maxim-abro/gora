import tailwindcss from '@tailwindcss/vite'
import { authPages } from './shared/site'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  ssr: true,
  devtools: { enabled: false },
  telemetry: false,
  typescript: { strict: true, tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } } },
  css: ['~/style.css'],
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: {
    public: {
      adminOrigin: process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:3001' : 'https://admin.gora.digital',
      apiOrigin: process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:3100' : 'https://api.gora.digital',
      buildNumber: process.env.GORA_BUILD || '',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      meta: [{ name: 'theme-color', content: '#090b0f' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  nitro: { preset: 'node-server' },
  routeRules: {
    '/index.html': { redirect: { to: '/', statusCode: 301 } },
    '/players/**': { headers: { 'x-robots-tag': 'noindex', 'cache-control': 'no-store' } },
    '/inventory': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    '/leaderboard': { headers: { 'cache-control': 'no-store' } },
    '/favorites': { headers: { 'x-robots-tag': 'noindex' } },
    '/favorites/**': { headers: { 'x-robots-tag': 'noindex' } },
    '/admin': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    '/admin/**': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    ...Object.fromEntries(Object.keys(authPages).map(page => ['/' + page, {
      headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' },
    }])),
  },
})

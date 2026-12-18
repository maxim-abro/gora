import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { sections, authPages } from './shared/site'

const view = (name: string) => fileURLToPath(new URL('./app/views/' + name + '.vue', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  ssr: true,
  devtools: { enabled: false },
  telemetry: false,
  typescript: { strict: true, tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } } },
  css: ['~/style.css'],
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: { public: { apiOrigin: 'https://api.gora.digital', buildNumber: process.env.GORA_BUILD || '' } },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      meta: [{ name: 'theme-color', content: '#090b0f' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  hooks: {
    'pages:extend'(pages) {
      for (const [name, title] of Object.entries(sections)) {
        pages.push({ name, path: '/' + name + '/:project?', file: view('CatalogPage'), meta: { title } })
      }
      pages.push({ name: 'museum', path: '/museum/:year?', file: view('MuseumPage') })
      for (const [name, title] of Object.entries(authPages)) {
        pages.push({ name, path: '/' + name, file: view('AuthPage'), meta: { title, auth: true } })
      }
    },
  },
  nitro: { preset: 'node-server' },
  routeRules: {
    '/index.html': { redirect: { to: '/', statusCode: 301 } },
    '/favorites': { headers: { 'x-robots-tag': 'noindex' } },
    '/favorites/**': { headers: { 'x-robots-tag': 'noindex' } },
    '/admin': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    '/admin/**': { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    ...Object.fromEntries(Object.keys(authPages).map(page => ['/' + page, {
      headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' },
    }])),
  },
})

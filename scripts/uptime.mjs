import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

const api = 'https://api.gora.digital'
async function check(url, accepts, request) {
  try {
    const response = await request(url, {
      signal: AbortSignal.timeout(8500),
      redirect: 'error',
      cache: 'no-store',
    })
    return await accepts(response)
  } catch {
    return false
  }
}
export async function inspect(request = fetch) {
  const [http, db, site] = await Promise.all([
    check(api + '/', async r => r.ok && (await r.json()).service === 'GORA API', request),
    check(api + '/health', async r => r.ok && (await r.json()).status === 'ok', request),
    check(
      'https://gora.digital/',
      async r => {
        const html = await r.text()
        if (r.ok) return /<h1\b/i.test(html) && html.includes('GORA')
        return (
          r.status === 503 &&
          html.includes('Технические работы') &&
          (await check(
            api + '/availability',
            async s => s.ok && (await s.json()).maintenance === true,
            request,
          ))
        )
      },
      request,
    ),
  ])
  return [...(!site ? ['Сайт'] : []), ...(!http ? ['API'] : !db ? ['Проверка БД через API'] : [])]
}
export function alert(previous, issues) {
  if (issues.length && previous !== 'down')
    return '🔴 GORA · Сбой подтверждён дважды. ' + issues.join(', ') + '. Проверь доступность gora.digital.'
  if (!issues.length && previous === 'down') return '🟢 GORA · Работа сайта, API и базы данных восстановлена.'
}
async function telegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chat = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chat) throw new Error('Missing Telegram configuration')
  // Do not surface the URL, token, chat or Telegram response in Actions logs.
  try {
    const result = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, ...body }),
    })
    if (!result.ok || !(await result.json()).ok) throw new Error()
  } catch {
    throw new Error('Telegram ' + method + ' failed. Check bot configuration and chat access.')
  }
}
async function main() {
  if (process.env.GITHUB_EVENT_NAME !== 'schedule' || !['up', 'down'].includes(process.env.PREVIOUS)) {
    await telegram('getChat', {})
    console.log('Telegram chat verified')
  }
  let issues = await inspect()
  if (issues.length) {
    await wait(15000)
    const again = await inspect()
    issues = issues.filter(x => again.includes(x))
  }
  const msg = alert(process.env.PREVIOUS, issues)
  if (msg) await telegram('sendMessage', { text: msg })
  const state = issues.length ? 'down' : 'up'
  console.log('Availability:', state, ...issues)
  appendFileSync(process.env.GITHUB_OUTPUT, 'state=' + state + '\n')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()

const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { randomBytes } = require('node:crypto')
const { createApp } = require(process.cwd() + '/apps/backend/dist/app')
const { Db } = require(process.cwd() + '/apps/backend/dist/database/db')
const { applicationSchemas } = require(process.cwd() + '/apps/backend/dist/database/schemas')
const { Mailer } = require(process.cwd() + '/apps/backend/dist/auth/mail')
const { migrate } = require(process.cwd() + '/apps/backend/dist/migrate')

const schema = 'test_' + randomBytes(10).toString('hex')
const password = 'Testpass123!'
const email = 'user@example.org'
let db, app, base
const messages = []
before(async () => {
  assert.match(
    process.env.TEST_PGDATABASE || '',
    /_test$/,
    'Set TEST_PGDATABASE to a local database ending in _test',
  )
  delete process.env.LEGAL_OPERATOR_FILE
  delete process.env.CHOICE_KEY_FILE
  delete process.env.CHOICE_KEY
  delete process.env.PGPASSWORD_FILE
  delete process.env.SMTP_PASSWORD_FILE
  Object.assign(process.env, {
    NODE_ENV: 'test',
    PGHOST: '127.0.0.1',
    PGPORT: process.env.TEST_PGPORT || '5432',
    PGUSER: process.env.TEST_PGUSER || 'postgres',
    PGPASSWORD: process.env.TEST_PGPASSWORD || 'postgres',
    PGDATABASE: process.env.TEST_PGDATABASE,
    PG_TLS: 'off',
    GORA_TEST_SCHEMA: schema,
    SMTP_USER: 'robot@example.org',
    SMTP_PASSWORD: 'unused',
    SMTP_HOST: '127.0.0.1',
    API_ORIGIN: 'http://127.0.0.1:3100',
    WEB_ORIGINS: 'http://127.0.0.1:3200,http://127.0.0.1:3001',
  })
  db = new Db()
  await db.pool.query('CREATE SCHEMA ' + schema)
  assert.equal((await db.pool.query('SELECT current_schema() AS name')).rows[0].name, schema)
  await migrate(db)
  await migrate(db)
  await db.pool.query(
    `INSERT INTO legal_operator(info) VALUES('{"name":"Test","email":"test@example.org","address":"Test"}')`,
  )
  app = await createApp()
  app.get(Mailer).send = async (to, purpose, token) => {
    messages.push({ to, purpose, token })
  }
  await app.listen(3100, '127.0.0.1')
  base = await app.getUrl()
})
after(async () => {
  await app?.close()
  if (db) {
    await db.pool.query('DROP SCHEMA IF EXISTS ' + applicationSchemas(schema).join(',') + ' CASCADE')
    await db.onModuleDestroy()
  }
})
const { chromium } = require('playwright')

async function checkBulkOpening(p, t) {
  const viewport = p.viewportSize()
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  const pause = await p.addStyleTag({
    content: '.opening-stage .back { animation-play-state: paused !important }',
  })
  // Five identical packs force a stacked refresh with only three distinct designs.
  const rolls = t.mock.method(require('node:crypto'), 'randomInt', () => 0)
  const refresh = p.waitForResponse('**/progress/inventory?view=stacks')
  await p.locator('dialog[open]').getByText('Открыть 5 шт.').click()
  const stage = p.locator('dialog[open] .opening-stage .stage')
  await stage.waitFor()
  rolls.mock.restore()
  assert.equal((await (await refresh).json()).items.length, 3)

  for (const width of [320, 390, viewport.width]) {
    await p.setViewportSize({ ...viewport, width })
    const cards = stage.locator('.back')
    assert.equal(await cards.count(), 5)
    const gap = await cards.evaluateAll(elements => {
      const animations = elements.map(card => card.getAnimations()[0])
      const end = Math.max(...animations.map(a => a.effect.getComputedTiming().endTime))
      let minimum = Infinity
      for (let frame = 0; frame < 24; frame++) {
        for (const animation of animations) animation.currentTime = (end * frame) / 24
        const rects = elements.map(card => card.getBoundingClientRect())
        for (let i = 1; i < rects.length; i++) {
          minimum = Math.min(minimum, rects[i].left - rects[i - 1].right)
        }
      }
      return minimum
    })
    assert.ok(gap > 0, `Card gap at ${width}px was ${gap}px`)
  }
  await pause.evaluate(style => style.remove())
  await p.getByText('Открыто 5 паков.', { exact: false }).waitFor()
  const sizes = await p
    .locator('dialog[open] .bundle')
    .evaluateAll(groups => groups.map(group => group.querySelectorAll('.reveal').length))
  assert.deepEqual(sizes, [3, 3, 3, 3, 3])
  await p.emulateMedia({ reducedMotion: 'reduce' })
}

test('navigation and scoped admin metrics', async t => {
  const { Availability } = require(process.cwd() + '/apps/backend/dist/operations/availability')
  const controls = app.get(Availability)
  const initial = await controls.read(true)
  t.after(async () => {
    await db.pool.query('UPDATE site_controls SET maintenance=$1, flags=$2, revision=revision+1 WHERE id', [
      initial.maintenance,
      initial.flags,
    ])
    await controls.read(true)
  })
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-webgl', '--disable-dev-shm-usage'],
  })
  const web = 'http://127.0.0.1:3200',
    admin = 'http://127.0.0.1:3001'
  const ctx = await b.newContext({ viewport: { width: 1366, height: 840 }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  const errs = []
  let planned = false
  p.on('response', response => {
    if (response.status() < 500) return
    if (planned && response.status() === 503 && response.request().resourceType() === 'document') return
    errs.push('HTTP ' + response.status() + ' ' + new URL(response.url()).pathname)
  })
  p.on('pageerror', err => errs.push(err.message))
  p.on('console', m => {
    if (/hydration|ReferenceError/i.test(m.text())) errs.push(m.text().slice(0, 100))
  })
  p.setDefaultTimeout(15000)
  const go = async path => {
    await p.goto(web + path, { waitUntil: 'domcontentloaded' })
    await p.waitForTimeout(600)
  }
  async function checkPortrait(guest) {
    await go('/games/hero-rgb')
    const game = p.locator('dialog[open]')
    await game.locator('.options button').first().click()
    await game.getByRole('slider').first().fill('219')
    const art = () =>
      p.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map(entry => entry.name)
          .filter(url => url.includes('/art/heroes/')),
      )
    const initial = await art()
    assert.equal(initial.length, 1)
    assert.match(initial[0], /-base\.webp$/)
    const result = p.waitForResponse(
      r => r.url() === base + '/progress/hero' + (guest ? '/guest' : '') && r.request().method() === 'POST',
    )
    await game.getByRole('button', { name: 'Проверить' }).click()
    const response = await (await result).json()
    const answer = guest ? response : response.heroResult
    assert.deepEqual(Object.keys(answer).sort(), ['accuracy', 'original'])
    await game.locator('canvas[aria-label$="оригинал"]').waitFor()
    assert.ok((await art()).some(url => url.endsWith('/' + answer.original)))
    assert.match(await game.locator('h3').innerText(), /%/)
    assert.equal(await game.locator('input, output, .compare [style]').count(), 0)
    assert.doesNotMatch(await game.locator('.compare').innerText(), /\d/)
    await game.getByRole('button', { name: 'Твой цвет' }).click()
    await game.locator('canvas[aria-label$="твой цвет"]').waitFor()
    console.log('FLOW hero comparison OK', guest ? 'guest' : 'account')
  }
  const submit = async () => p.locator('form.auth-form button[type=submit]').click()
  try {
    await go('/leaderboard?game=start')
    await p.getByText('Среднее за 5', { exact: true }).click()
    await p.getByText('Лучшее среднее за 5 успешных стартов подряд').waitFor()
    await p.locator('.boards').getByText('Опыт').click()
    await p.locator('.ranking .placeholder h2, .ranking ol').first().waitFor()
    await p.locator('.boards').getByText('Память').click()
    await p.locator('.game-board').waitFor()
    console.log('FLOW ratings OK')
    const versionLink = p.locator('footer a[href="/versions"]')
    await versionLink.focus()
    await p.keyboard.press('Enter')
    await p.waitForURL('**/versions')
    const search = p.getByRole('searchbox', { name: 'Поиск по тексту или версии' })
    await search.fill('v0.42.0')
    await p.getByRole('heading', { name: 'Крафт предметов' }).waitFor()
    assert.equal(await p.locator('.timeline > li').count(), 1)
    await p.getByRole('button', { name: 'Исправлено', exact: true }).click()
    await p.getByText('Таких выпусков не нашлось').waitFor()
    await p.getByRole('link', { name: 'К первому выпуску' }).click()
    await p.waitForURL('**/versions#v0.1.1')
    const first = p.locator('[id="v0.1.1"]')
    await first.waitFor()
    assert.equal(await first.getByRole('button').count(), 0)
    console.log('FLOW guest version link, filters and earliest release OK')
    await go('/shop')
    await p.getByText('Посмотреть пак').click()
    await p.locator('dialog[open]').getByText('Войти', { exact: false }).first().waitFor()
    await checkPortrait(true)
    await go('/register')
    await p.locator('#email').fill(email)
    await p.locator('#nickname').fill('GoraPilot')
    await p.locator('#new').fill(password)
    await p.locator('#repeat').fill(password)
    await p.locator('form input[type=checkbox]').check()
    const mailed = p.waitForResponse(
      r => r.url() === base + '/auth/register' && r.request().method() === 'POST',
    )
    await submit()
    assert.equal((await mailed).status(), 202)
    assert.equal(messages.length, 1)
    await go('/verify-email#token=' + messages[0].token)
    await p.locator('#current').fill(password)
    await submit()
    await p.waitForURL('**/login')
    await p.locator('#email').fill(email)
    await p.locator('#current').fill(password)
    await submit()
    await p.waitForURL('**/account')
    const { id, public_id } = (
      await db.pool.query('SELECT id, public_id FROM users WHERE email=$1 AND verified_at IS NOT NULL', [
        email,
      ])
    ).rows[0]
    await db.pool.query(
      "INSERT INTO progress_changes(user_id,xp_adjustment,crystal_adjustment,granted,revoked,xp_before,xp_after,balance_before,balance_after,unlocked_before,unlocked_after) VALUES($1,2700,5000,'{}','{}',0,2700,0,5000,'{}','{}')",
      [id],
    )
    console.log('FLOW signup, email verification and login OK')
    await go('/account')
    await p.locator('a.trophy[href="/inventory?frame=10"]').click()
    await p.locator('.trophies button[data-selected]').click()
    await p.locator('.trophies button[aria-pressed=true]').waitFor()
    await p.locator('.fitting .level-rim').waitFor()
    await go('/shop')
    await p.getByText('Посмотреть пак').click()
    await p.locator('dialog[open] .gifts').filter({ hasText: 'Бесплатных паков · 13' }).waitFor()
    assert.equal(await p.locator('dialog[open] .cost').filter({ hasText: 'Бесплатно' }).count(), 2)
    await checkBulkOpening(p, t)
    await p.getByText('Открыть ещё').click()
    await p.getByText('Пак открыт.', { exact: false }).waitFor()
    assert.equal(await p.locator('dialog[open] .reveal').count(), 3)
    await p.locator('dialog[open] .reveal button').first().click()
    await p.locator('dialog[open] .reveal button[aria-pressed=true]').first().waitFor()
    await p.getByText('В инвентарь →').click()
    await p.locator('.grid-items').waitFor()
    await p.setViewportSize({ width: 390, height: 844 })
    await p.locator('.inventory-tabs a[href*=collections]').click()
    await p.waitForTimeout(450)
    await p.locator('.inventory-tabs a[href*=craft]').click()
    await p.locator('.inventory-tabs a[href*=craft][aria-current=page]').waitFor()
    console.log(
      'FLOW packs, equip, inventory, collections & craft OK',
      await p
        .locator('main')
        .innerText()
        .then(s => s.slice(0, 120)),
    )
    await go('/versions#v0.1.1')
    await first.getByRole('button', { name: /Отметить как прочитанное/ }).click()
    await first.getByText(/У истоков.*10 XP/).waitFor()
    await go('/versions#v0.1.1')
    await first.getByText(/У истоков.*10 XP/).waitFor()
    assert.equal(await first.getByRole('button').count(), 0)
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    console.log('FLOW mobile first release reward persisted OK')
    const sky = []
    await p.route('**/art/ascent*.webp', r => {
      const f = r.request().url().split('/').pop()
      sky.push(f)
      if (f === 'ascent-forest.webp' || f === 'ascent-night.webp') return r.abort()
      return r.continue()
    })
    await Promise.all([p.waitForRequest('**/art/ascent-forest.webp'), go('/games/ascent')])
    await p.locator('dialog[open] canvas').waitFor()
    await p.waitForTimeout(500)
    assert.ok(!sky.includes('ascent-night.webp'))
    assert.ok(sky.includes('ascent-forest.webp'))
    await p.keyboard.press('Space')
    await p.waitForTimeout(240)
    console.log('FLOW sky fallback OK', sky)
    await checkPortrait(false)
    for (const path of ['/games/start', '/games/memory', '/games/color', '/tests/cinema']) {
      await go(path)
      // The dialog shell can render before the lazy game component.
      await p.waitForFunction(
        () => (document.querySelector('dialog[open]')?.innerText.trim().length ?? 0) > 20,
      )
      const content = await p.locator('dialog[open]').first().innerText()
      assert.ok(content.trim().length > 20, path + ':' + content)
      console.log('FLOW', path, content.length)
    }
    // Earn one colour badge and leave the other at 1/10 before hiding the game.
    const colour = await ctx.request.post(base + '/progress/color', {
      headers: { Origin: web, 'X-Gora-Client': 'web' },
      data: { goal: [20, 40, 60], mix: [20, 40, 60] },
    })
    assert.equal(colour.status(), 200)
    const snapshot = await colour.json()
    const earned = snapshot.achievements.filter(a => a.unlocked).length
    const total = snapshot.achievements.length
    const privateBadges = snapshot.achievements.filter(a => a.project === 'ascent' && !a.unlocked).length
    async function checkHiddenGame(page, expected) {
      const badges = page.locator('section[aria-labelledby="badges-title"]')
      await badges.locator('div.badge.unlocked').filter({ hasText: 'Глаз-алмаз' }).waitFor()
      assert.equal(await badges.locator('a[href="/games/color"]').count(), 0)
      assert.equal(await badges.getByText('Алхимик').count(), 0)
      assert.equal(await badges.locator('.badge').count(), expected)
      assert.equal(await badges.locator('#badges-title span').innerText(), earned + ' / ' + expected)
      assert.equal(
        await page.locator('.level-panel [role="progressbar"]').getAttribute('aria-valuenow'),
        String(snapshot.xp),
      )
      await badges.getByRole('button', { name: 'Закрытые' }).click()
      assert.equal(await badges.locator('.badge').count(), expected - earned)
      assert.equal(await badges.getByText('Алхимик').count(), 0)
    }
    await p.goto(admin)
    await p.waitForTimeout(1200)
    assert.equal(await p.locator('.health').count(), 0)
    await db.pool.query("UPDATE users SET role='admin' WHERE id=$1", [id])
    await p.reload()
    await p.locator('.health dl').waitFor({ timeout: 15000 })
    await p.locator('.health button').click()
    assert.ok(
      await p
        .locator('.health dl')
        .innerText()
        .then(t => t.includes('API')),
    )
    console.log(
      'FLOW admin OK',
      await p
        .locator('.health dl')
        .innerText()
        .then(t => t.slice(0, 155)),
    )
    await p.goto(admin + '/operations')
    await p.locator('.trends').waitFor()
    await p.getByRole('button', { name: 'Экономика', exact: true }).click()
    await p.getByText('Полученные вещи').waitFor()
    await p.getByRole('button', { name: 'Удержание', exact: true }).click()
    await p.getByText('День 30').waitFor()
    await p.getByRole('button', { name: 'Доступ', exact: true }).click()
    await p.locator('select').first().selectOption('admin')
    const colourAccess = p.locator('.features label').filter({ hasText: 'Колба RGB' }).locator('select')
    await colourAccess.selectOption('off')
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await p.getByRole('button', { name: 'Применить', exact: true }).click()
    await p.getByText('Настройки сохранены').waitFor()
    await p.waitForTimeout(4300)
    const filtered = await b.newPage()
    assert.equal((await filtered.goto(web + '/missing-page')).status(), 404)
    await filtered.getByRole('heading', { name: 'Страница не найдена' }).waitFor()
    // The 404 markup is server-rendered, and the click handler loads in a separate chunk.
    await filtered.waitForLoadState('networkidle')
    const goat = filtered.getByRole('button', { name: /Поговорить с козлом/ })
    const firstLine = await goat.innerText()
    await goat.press('Enter')
    assert.notEqual(await goat.innerText(), firstLine)
    await filtered.getByRole('link', { name: 'Мини-игры', exact: true }).click()
    await filtered.waitForURL(web + '/games')
    assert.equal((await filtered.goto(web + '/games/ascent')).status(), 404)
    await filtered.getByText('Раздел временно недоступен').waitFor()
    await filtered.goto(web + '/games')
    assert.equal(await filtered.locator('#project-ascent').count(), 0)
    await filtered.goto(web + '/players/' + public_id)
    await checkHiddenGame(filtered, total - 1 - privateBadges)
    await filtered.close()
    const owner = await ctx.newPage()
    await owner.goto(web + '/account?achievement=color')
    await owner.locator('[data-selected] .badge:focus').waitFor()
    await checkHiddenGame(owner, total - 1)
    await owner.close()
    await colourAccess.selectOption('everyone')
    planned = true
    await p.locator('.maintenance input').check()
    await p.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await p.getByRole('button', { name: 'Применить', exact: true }).click()
    await p.getByText('Настройки сохранены').waitFor()
    await p.waitForTimeout(4400)
    const guest = await b.newPage()
    const landing = await guest.goto(web)
    assert.equal(landing.status(), 503)
    assert.equal(landing.headers()['retry-after'], '120')
    await guest.getByRole('heading', { name: 'Технические работы' }).waitFor()
    assert.equal(await guest.getByRole('link', { name: 'Войти' }).getAttribute('href'), '/login')
    await guest.close()
    await go('/account')
    const restored = p.locator('a.badge[href="/games/color"]').filter({ hasText: 'Алхимик' })
    await restored.waitFor()
    assert.match(await restored.innerText(), /1 \/ 10/)
    assert.equal(await p.locator('#badges-title span').innerText(), earned + ' / ' + total)
    console.log('FLOW hidden games, achievement counts and restored progress OK')
    await go('/games/ascent')
    await p.locator('dialog[open] canvas').waitFor()
    console.log('FLOW settings, maintenance, administrator access OK')
    assert.deepEqual(errs, [])
  } catch (e) {
    console.error('Browser check failed', new URL(p.url()).pathname, errs)
    throw e
  } finally {
    await b.close()
  }
})

test('admin AI queue keeps drafts across navigation and opens both editors without publishing', async t => {
  const { AiService } = require(process.cwd() + '/apps/backend/dist/ai/ai.service')
  const { hashPassword } = require(process.cwd() + '/apps/backend/dist/auth/security')
  const owner = 'ai-browser@example.org'
  const admin = 'http://127.0.0.1:3001'
  await db.pool.query("INSERT INTO users(email,password_hash,role,verified_at) VALUES($1,$2,'admin',now())", [
    owner,
    await hashPassword(password),
  ])
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-webgl', '--disable-dev-shm-usage'],
  })
  const ctx = await b.newContext({ viewport: { width: 1366, height: 840 }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.setDefaultTimeout(15000)
  const task = Promise.withResolvers()
  const pair = { left: 'Забыть все пароли', right: 'Помнить все чужие сны' }
  const hint = 'Управляй конвейерами и строй фабрики.'
  const model = t.mock.method(app.get(AiService), 'generateJson', async (_, job) =>
    job.name === 'interface_hints' ? { easy: hint } : task.promise,
  )
  try {
    const login = await ctx.request.post(base + '/auth/login', {
      headers: { Origin: admin, 'X-Gora-Client': 'web' },
      data: { email: owner, password },
    })
    assert.equal(login.status(), 200)
    await p.goto(admin + '/choices')
    await p.getByRole('button', { name: 'Сгенерировать' }).click()
    await p.getByText('Запрос в очереди', { exact: false }).first().waitFor()
    await p.locator('nav a[href="/ai"]').click()
    await p.locator('tr .running').waitFor()
    await p.reload()
    await p.locator('tr .running').waitFor()
    await p.waitForFunction(() => document.querySelector('.active-count')?.textContent.includes('1 из 5'))
    task.resolve(pair)
    await p.locator('tr .succeeded').waitFor()
    await p.locator('.el-notification').filter({ hasText: 'готово' }).waitFor()
    assert.equal(
      (await db.pool.query('SELECT id FROM choice_questions WHERE left_text=$1', [pair.left])).rowCount,
      0,
    )
    await p.locator('tbody tr').first().click()
    const dialog = p.getByRole('dialog', { name: 'Новый вопрос' })
    await dialog.waitFor()
    assert.equal(await dialog.locator('textarea').first().inputValue(), pair.left)
    await p.reload()
    await dialog.waitFor()
    assert.equal(await dialog.locator('textarea').last().inputValue(), pair.right)
    const edited = 'Выучить все языки за ночь'
    await dialog.locator('textarea').last().fill(edited)
    await dialog.getByRole('button', { name: 'Опубликовать' }).click()
    await p.getByText(edited, { exact: true }).first().waitFor()
    await p.goto(admin + '/ai')
    await p.locator('tr .applied').waitFor()
    await p.getByText('К вопросу', { exact: true }).click()
    await p.getByRole('dialog', { name: 'Изменить вопрос' }).waitFor()
    await p.goto(admin + '/interface')
    await p.locator('button.round').first().click()
    await p.locator('.hint-field textarea').fill('Свой вариант')
    await p.getByRole('button', { name: 'Сгенерировать' }).click()
    await p.locator('.option').filter({ hasText: hint }).waitFor()
    assert.equal(await p.locator('.hint-field textarea').inputValue(), 'Свой вариант')
    await p.goto(admin + '/ai')
    await p.setViewportSize({ width: 360, height: 800 })
    await p.locator('tr .succeeded').waitFor()
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await p.getByText('Открыть форму', { exact: true }).click()
    await p.locator('.option').filter({ hasText: hint }).click()
    assert.equal(await p.locator('.hint-field textarea').inputValue(), hint)
    assert.equal(model.mock.callCount(), 2)

    const batch = Promise.withResolvers()
    let n = 0
    model.mock.mockImplementation(async () => {
      await batch.promise
      return { ...pair, right: pair.right + ' ' + ++n }
    })
    await p.goto(admin + '/choices')
    await p.locator('.generator .quantity .el-select__wrapper').click()
    await p.getByRole('option', { name: '5 вопросов', exact: true }).click()
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    const enqueued = p.waitForResponse(
      r => r.url() === base + '/admin/ai/jobs' && r.request().method() === 'POST',
    )
    try {
      await p.locator('.question-actions .magic').click()
      const response = await enqueued
      assert.equal(response.status(), 202)
      assert.equal(response.request().postDataJSON().input.count, 5)
      await p.getByText('Очередь заполнена.', { exact: false }).waitFor()
      assert.equal(await p.locator('.question-actions .magic').isDisabled(), true)
      await p.goto(admin + '/ai')
      await p.locator('tr .running').waitFor()
      assert.equal(await p.locator('tr .queued').count(), 4)
    } finally {
      batch.resolve()
    }
    await p.waitForFunction(() => document.querySelectorAll('tr .succeeded').length === 6)
    assert.equal(model.mock.callCount(), 7)
    assert.deepEqual(errors, [])
  } finally {
    task.resolve(pair)
    await b.close()
  }
})

test('franchises render on direct visits, reopen rich drafts, publish inline images and hide articles', async () => {
  const { hashPassword } = require(process.cwd() + '/apps/backend/dist/auth/security')
  const web = 'http://127.0.0.1:3200',
    admin = 'http://127.0.0.1:3001'
  const owner = 'editor-browser@example.org'
  await db.pool.query("INSERT INTO users(email,password_hash,role,verified_at) VALUES($1,$2,'admin',now())", [
    owner,
    await hashPassword(password),
  ])
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-webgl', '--disable-dev-shm-usage'],
  })
  const ctx = await b.newContext({ viewport: { width: 1366, height: 840 }, reducedMotion: 'reduce' })
  const p = await ctx.newPage(),
    errors = []
  p.setDefaultTimeout(18000)
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => {
    if (/hydration/i.test(m.text())) errors.push(m.text().slice(0, 160))
  })
  const button = (name, area = p) => area.getByRole('button', { name, exact: true })
  const fit = async () =>
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  try {
    const sitemap = await ctx.request.get(web + '/sitemap.xml')
    assert.match(await sitemap.text(), /gora\.digital\/franchises\/gta</)
    const response = await p.goto(web + '/franchises')
    assert.match(await response.text(), /href="\/franchises\/gta"/)
    await p.locator('.book img.p0').first().waitFor()
    await fit()
    await p.locator('a.book[href="/franchises/gta"]').click()
    await p.locator('.chapter').first().waitFor()
    const direct = await p.reload()
    const html = await direct.text()
    assert.match(html, /rel="canonical" href="https:\/\/gora.digital\/franchises\/gta"/)
    assert.match(html, /Grand Theft Auto III/)
    const third = p.locator('.chapter').filter({ hasText: 'Grand Theft Auto III' })
    await third.click()
    const reader = p.locator('dialog[open]')
    await reader.locator('.prose').waitFor()
    await p.reload()
    await reader.locator('.prose').waitFor()
    await button('Дальше', reader).click()
    await reader.getByRole('heading', { name: 'Grand Theft Auto: Vice City' }).waitFor()
    await p.keyboard.press('Escape')
    await reader.waitFor({ state: 'hidden' })
    await p.setViewportSize({ width: 360, height: 800 })
    await fit()
    await p.goto(web + '/franchises')
    await p.locator('a.book').first().waitFor()
    await fit()
    const login = await ctx.request.post(base + '/auth/login', {
      headers: { Origin: admin, 'X-Gora-Client': 'web' },
      data: { email: owner, password },
    })
    assert.equal(login.status(), 200)
    await p.goto(admin + '/franchises')
    await p.locator('.identity').filter({ hasText: 'Grand Theft Auto' }).click()
    await button('Новый этап').click()
    const drawer = p.locator('.franchise-drawer')
    const title = 'Тест публикации'
    await drawer.getByLabel('Название', { exact: true }).fill(title)
    await drawer.getByLabel('Год выхода').fill('1999')
    const img = process.cwd() + '/apps/frontend/public/art/franchises/gta3.webp'
    // The VPS can still use the old 16 KiB Nginx limit until its system config is reloaded.
    const padded = Buffer.alloc(5 * 1024 * 1024)
    const source = await require('sharp')(img).png().toBuffer()
    source.copy(padded)
    const chunkSizes = []
    p.on('request', r => {
      if (r.url().endsWith('/admin/franchises/chunks')) chunkSizes.push(r.postDataBuffer().length)
    })
    await drawer.locator('input[aria-label="Обложка"]').setInputFiles({
      name: 'cover.png',
      mimeType: 'image/png',
      buffer: padded,
    })
    await drawer.locator('.pick img').waitFor()
    assert.ok(chunkSizes.length && Math.max(...chunkSizes) <= 12 * 1024)
    await fit()
    await p.setViewportSize({ width: 1366, height: 840 })
    await drawer.locator('.tiptap').click()
    await button('Жирный', drawer).click()
    await p.keyboard.insertText('В начале текста')
    await p.keyboard.press('Enter')
    await drawer.locator('input[aria-label="Картинка для статьи"]').setInputFiles(img)
    await drawer.locator('.tiptap img').waitFor()
    await p.keyboard.press('Control+End')
    await p.keyboard.press('Enter')
    await p.keyboard.insertText('После изображения')
    await button('Сохранить черновик', drawer).click()
    const row = p.locator('.record').filter({ hasText: title })
    await row.getByText('Черновик', { exact: true }).waitFor()
    const draft = await ctx.request.get(web + '/franchises/gta')
    assert.ok(!(await draft.text()).includes(title))
    await button('Редактировать', row).click()
    await drawer.locator('.tiptap strong').first().waitFor()
    await drawer.locator('.tiptap img').waitFor()
    await button('Опубликовать', drawer).click()
    await row.getByText('Опубликовано', { exact: true }).waitFor()
    const timeline = await ctx.newPage()
    await timeline.goto(web + '/franchises/gta')
    await timeline.locator('.chapter').filter({ hasText: title }).click()
    await timeline.locator('.prose img').waitFor()
    await timeline.waitForFunction(() => document.querySelector('.prose img')?.naturalWidth > 0)
    const body = await timeline.locator('.prose').innerHTML()
    assert.match(body, /В начале текста.*<img.*После изображения/s)
    await button('Скрыть', row).click()
    await button('Скрыть', p.locator('.el-message-box')).click()
    await row.getByText('Скрыто', { exact: true }).waitFor()
    await timeline.reload()
    await timeline.locator('.chapter').first().waitFor()
    assert.equal(await timeline.locator('.chapter').filter({ hasText: title }).count(), 0)
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})

test('admin menu expands the active section and keeps shortcuts and pending counts reachable', async t => {
  const { hashPassword } = require(process.cwd() + '/apps/backend/dist/auth/security')
  const admin = 'http://127.0.0.1:3001'
  const owner = 'menu@example.org'
  await db.pool.query("INSERT INTO users(email,password_hash,role,verified_at) VALUES($1,$2,'admin',now())", [
    owner,
    await hashPassword(password),
  ])
  await db.pool.query(
    "INSERT INTO choice_questions(left_text,right_text,status) VALUES('Пешком','На машине','pending')",
  )
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  t.after(() => b.close())
  const p = await b.newPage({ viewport: { width: 1366, height: 840 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(12000)
  const nav = p.getByRole('navigation', { name: 'Разделы' })
  const group = name => nav.getByRole('button', { name })
  const link = path => nav.locator('a[href="' + path + '"]')
  await p.goto(admin + '/review?review=queue-1')
  const login = new URL(await p.locator('.sign-in').getAttribute('href'))
  assert.equal(login.searchParams.get('next'), 'admin-review')
  assert.equal(login.searchParams.get('review'), 'queue-1')
  assert.equal(await nav.count(), 0)
  const session = await p.request.post(base + '/auth/login', {
    headers: { Origin: admin, 'X-Gora-Client': 'web' },
    data: { email: owner, password },
  })
  assert.equal(session.status(), 200)
  await p.goto(admin + '/games')
  await link('/games').waitFor()
  assert.equal(await link('/games').getAttribute('aria-current'), 'page')
  assert.equal(await group('Игры и контент').getAttribute('aria-expanded'), 'true')
  await group('Сложные выборы').locator('b').waitFor()
  await group('Сложные выборы').press('Enter')
  await link('/review').locator('b').waitFor()
  await group('Игры и контент').click()
  await link('/games').waitFor({ state: 'hidden' })
  await link('/tasks').click()
  await p.waitForURL(admin + '/tasks')
  await p.reload()
  await link('/review').waitFor()
  assert.equal(await group('Игры и контент').getAttribute('aria-expanded'), 'false')
  await p.setViewportSize({ width: 360, height: 800 })
  await p.getByRole('button', { name: 'Открыть меню' }).click()
  await group('Сообщество').click()
  await link('/users').click()
  await p.waitForURL(admin + '/users')
  await nav.waitFor({ state: 'hidden' })
  await p.getByRole('button', { name: 'Открыть меню' }).click()
  await link('/users').waitFor()
  assert.equal(await link('/users').getAttribute('aria-current'), 'page')
  await group('Система').click()
  await group('Игры и контент').click()
  assert.equal(await nav.locator('a[href^="/"]').count(), 13)
  assert.ok(await nav.evaluate(el => el.scrollWidth <= el.clientWidth))

  await link('/operations').click()
  const catalogTab = p.getByRole('button', { name: 'Таблицы БД', exact: true })
  await catalogTab.click()
  await p.waitForURL(admin + '/operations?tab=database')
  const catalog = p.locator('.catalog')
  const search = catalog.getByRole('textbox', { name: 'Поиск таблиц' })
  await search.fill('FRANCHISE_READS')
  await catalog.getByText('franchise_reads', { exact: true }).waitFor()
  assert.equal(await catalog.locator('details').count(), 1)
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await search.fill('no-such-table')
  await catalog.getByText('Таблиц по запросу не найдено.').waitFor()
  await p.setViewportSize({ width: 1366, height: 840 })
  await p.reload()
  const inventory = catalog.locator('summary').filter({ hasText: 'Магазин и инвентарь' })
  await inventory.press('Enter')
  await catalog.getByText('legendary_editions', { exact: true }).waitFor()
  assert.equal(await catalog.locator('details').count(), 15)
  assert.equal(await p.locator('.period').count(), 0)
  await p.getByRole('button', { name: 'Мониторинг', exact: true }).click()
  await p.waitForURL(admin + '/operations')
  await p.locator('.period').waitFor()
})

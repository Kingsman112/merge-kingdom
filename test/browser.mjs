import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import assert from 'node:assert/strict'

const html = await readFile(new URL('../index.html', import.meta.url))
const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(html)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = process.env.GAME_URL || 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const errors = []
async function page(opts = {}) {
  const p = await browser.newPage(opts)
  p.setDefaultTimeout(4000)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
  p.on('requestfailed', (req) => errors.push(req.url().slice(0, 100)))
  p.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  return p
}
try {
  const p = await page()
  const click = (sel) => p.locator(sel).click()
  const cell = (i) => p.locator('.cell').nth(i)
  const saved = () => p.evaluate(() => JSON.parse(localStorage.mergeKingdom))
  const key = (ch) => p.keyboard.press(ch)
  await p.goto(url)
  await p.waitForSelector('#board')
  assert.equal(await p.locator('.cell').count(), 25)
  await cell(0).click()
  assert.equal(await p.locator('.match').count(), 5)
  await cell(3).click()
  assert.equal((await saved()).tiles[3], 2)
  await click('#undo')
  assert.equal((await saved()).moves, 0)
  await cell(6).dragTo(cell(18))
  assert.equal((await saved()).quest, 6)
  assert.equal((await saved()).coins, 108)
  await p.reload()
  assert.equal(await cell(18).getAttribute('data-tier'), '5')
  await click('#market')
  await click('[data-do=buy2]')
  assert.equal((await saved()).coins, 28)
  await key('z')
  assert.equal((await saved()).coins, 108)
  await key('j')
  await click('[data-do=lands]')
  await click('[data-do=land1]')
  assert.equal((await saved()).land, 1)
  await click('#sound')
  assert.equal(await p.locator('#sound').getAttribute('aria-label'), 'Enable sound')
  await key('m')
  await click('#settings')
  await click('[data-do=motion]')
  assert.equal(await p.locator('#world i').count(), 0)
  await click('[data-do=audio]')
  await click('[data-do=help]')
  await click('[data-do=close]')
  await key('?')
  await click('#close')
  await click('#help')
  await key('Escape')
  await click('#settings')
  await click('[data-do=reset]')
  assert.equal((await saved()).moves, 0)
  await key('z')
  assert.equal((await saved()).quest, 6)
  await click('#plant')
  await key('p')
  await key('p')
  assert.ok(await p.locator('#plant').isDisabled())
  await key('z')
  await cell(0).focus()
  await key('Enter')
  for (let j = 0; j < 3; j++) await key('ArrowRight')
  await key('Space')
  assert.equal((await saved()).tiles[3], 2)
  await cell(2).dragTo(cell(3))
  assert.equal((await saved()).tiles[2], 3)
  await cell(2).dragTo(cell(0))
  assert.equal((await saved()).tiles[0], 3)
  const box = await cell(0).boundingBox()
  await p.mouse.move(box.x + 12, box.y + 12)
  await p.mouse.down()
  await p.mouse.move(box.x + 60, box.y + 22)
  assert.equal(await p.locator('.ghost').count(), 1)
  await key('Escape')
  await p.mouse.up()
  assert.equal(await p.locator('.ghost').count(), 0)
  console.log('Mouse, drag, cancel, keyboard, quests, shop, undo, reset, settings and reload passed')

  // Drive a whole game with rapid actions through the same DOM controls.
  const turns = await p.evaluate(() => {
    const tiles = [...document.querySelectorAll('.cell')]
    let n = 0
    while (!document.querySelector('dialog').open && n++ < 450) {
      const values = tiles.map((t) => Number(t.dataset.tier))
      const from = values.findIndex((v, i) => v && values.indexOf(v) !== i)
      if (from < 0) document.querySelector('#plant').click()
      else {
        tiles[from].click()
        tiles[values.indexOf(values[from])].click()
      }
    }
    return n
  })
  assert.equal((await saved()).victories, 1)
  assert.ok(await p.locator('dialog').isVisible())
  await click('[data-do=lands]')
  await click('[data-do=land2]')
  assert.equal((await saved()).land, 2)
  await click('#journal')
  await click('[data-do=daily]')
  await click('[data-do=claim]')
  assert.equal((await saved()).claimed, true)
  await key('j')
  await click('[data-do=daily]')
  assert.ok(await p.locator('[data-do=claim]').isDisabled())
  await key('Escape')
  console.log('Fast play through victory and daily claim passed in', turns, 'actions')
  const sizes = [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [912, 712],
    [781, 680],
    [768, 1024],
    [820, 1180],
    [844, 390],
    [667, 375],
    [568, 320],
    [740, 360],
    [720, 540],
    [390, 844],
    [375, 667],
    [360, 740],
    [320, 568],
  ]
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const issues = await p.evaluate(() => {
      const problems = []
      for (const sel of [
        '.layout',
        '#plant',
        '#quest',
        '#stats',
        '.extras',
        '#wood',
        '#bar',
        '#market',
        '#task',
        '.levelRow',
        '#undo',
        '#journal',
        '#xp',
        '.moves',
      ]) {
        const el = document.querySelector(sel)
        if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)
          problems.push('overflow ' + sel)
      }
      for (const el of document.querySelectorAll('#game button')) {
        const rect = el.getBoundingClientRect()
        const center = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
        if (!el.contains(center)) problems.push('covered ' + el.id)
      }
      if (document.documentElement.scrollWidth > innerWidth) problems.push('width')
      if ([...document.images].some((img) => !img.hidden && img.src && !img.naturalWidth))
        problems.push('broken image')
      if (!document.fonts.check('16px Vale')) problems.push('font')
      return problems
    })
    if (issues.length) errors.push([width, height, issues])
  }
  console.log('Checked', sizes.length, 'viewport sizes')
  const phone = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await phone.goto(url)
  const tiles = phone.locator('.cell')
  await tiles.nth(1).tap()
  assert.notEqual(await tiles.nth(1).getAttribute('data-tier'), '0')
  await tiles.nth(0).tap()
  await tiles.nth(3).tap()
  assert.equal(await tiles.nth(3).getAttribute('data-tier'), '2')
  await phone.locator('#journal').tap()
  await phone.locator('[data-do=daily]').tap()
  await phone.locator('[data-do=journal]').tap()
  await phone.locator('#close').tap()
  const blocked = await page()
  await blocked.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked')
      },
    }),
  )
  await blocked.goto(url)
  await blocked.locator('#plant').click()
  assert.equal(await blocked.locator('#moves').textContent(), '1')
  console.log('Touch controls and storage-blocked mode passed')
  assert.deepEqual(errors, [])
  console.log('No console errors, warnings, layout failures or broken requests')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
  server.close()
}

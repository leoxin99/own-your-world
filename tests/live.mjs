// Exercise a live WebGL2 context, pointer, keyboard, motion preferences and fallback.
import { chromium } from 'playwright-core'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('test-results', { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
})
const page = await browser.newPage({ viewport: { width: 1120, height: 800 }, deviceScaleFactor: 1 })
const errors = []
page.setDefaultTimeout(25000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('WebGL context')) errors.push(m.text().slice(0, 220))
})
const html = await readFile('index.html')
const url = 'https://oyw.test/'
await page.route(url + '**', (route) =>
  route.fulfill({ contentType: 'text/html; charset=utf-8', body: html })
)
const loc = (s) => page.locator(s)
const action = (k) => loc('[data-action="' + k + '"]').click()
async function shot(name) {
  const data = await loc('.surface').screenshot({
    path: 'test-results/live-' + name + '.png',
    animations: 'disabled'
  })
  assert.ok(data.length > 14000, 'Unexpectedly blank WebGL frame')
  return data
}
try {
  await page.goto(url + '?world=island')
  await loc('.surface.live').waitFor()
  assert.equal(await loc('.surface canvas').count(), 1)
  await action('auto')
  assert.equal(await loc('[data-action=auto]').getAttribute('aria-label'), '播放动画')
  const home = await shot('home')
  const b = await loc('.surface').boundingBox()
  await page.mouse.move(b.x + b.width * 0.66, b.y + b.height * 0.46)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width * 0.37, b.y + b.height * 0.61, { steps: 4 })
  await page.mouse.up()
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let left = 8
        const step = () => (--left ? requestAnimationFrame(step) : resolve())
        step()
      })
  )
  const moved = await shot('orbit')
  assert.notDeepEqual(moved.length, home.length)
  await loc('.surface').press('Home')
  await loc('.surface').press('ArrowRight')
  await action('reset')
  for (const key of [0, 1, 2, 3, 4]) {
    await loc('[data-stop="' + key + '"]').click()
    await loc('.surface.live').waitFor()
    assert.equal(
      await loc('.surface').getAttribute('data-place'),
      ['town', 'forest', 'mill', 'stars', 'beacon'][key]
    )
    await shot('stop-' + key)
  }
  await action('expand')
  await loc('#expanded[open] .surface.live').waitFor()
  assert.match(await loc('.full-notes').innerText(), /灯塔/)
  await action('prev')
  await loc('#expanded .surface.live').waitFor()
  await page.keyboard.press('Escape')
  await loc('.hero .surface.live').waitFor()
  await action('lang')
  await loc('.hero .surface.live').waitFor()
  assert.equal(await loc('.surface canvas').count(), 1)
  await page.setViewportSize({ width: 390, height: 840 })
  await shot('mobile')
  await page.evaluate(() => {
    document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
  })
  await loc('.surface.live').waitFor({ state: 'detached' })
  assert.equal(await loc('.surface canvas').count(), 0)
  await action('prev')
  assert.equal(await loc('.poster').getAttribute('data-scene'), 'mill')
  assert.ok(await loc('.poster').isVisible())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url + '?world=island')
  await loc('.enable-3d').waitFor()
  assert.equal(await loc('.surface canvas').count(), 0)
  await action('enable3d')
  await loc('.surface.live').waitFor()
  assert.equal(await loc('[data-action=auto]').getAttribute('aria-label'), '播放动画')
  assert.deepEqual(errors, [])
  console.log('✓ WebGL2, camera, 5 scenes, expanded view, locale, resizing, context loss, reduced motion')
} finally {
  await browser.close()
}

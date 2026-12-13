// Repeatable captures for layout review. Uses a local Chromium executable.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
})
const directory = process.env.SHOTS || 'test-results'
await mkdir(directory, { recursive: true })
const widths = process.argv.slice(2).map(Number)
const page = await browser.newPage({
  deviceScaleFactor: Number(process.env.DPR || 1),
  reducedMotion: process.env.REDUCE ? 'reduce' : 'no-preference'
})
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 300))
})
page.on('pageerror', console.error)
try {
  for (const width of widths.length ? widths : [1440, 390]) {
    const h = Number(process.env.HEIGHT || (width <= 500 ? 844 : 930))
    await page.setViewportSize({ width, height: h })
    const start = Date.now()
    await page.goto(process.env.URL || 'http://localhost:3000/')
    await page.evaluate(() => document.fonts.ready)
    if (!process.env.REDUCE && !process.env.NO3D) await page.waitForSelector('.live', { timeout: 10000 })
    if (process.env.STUDIO) {
      await page.locator('.make').click()
      if (process.env.STUDIO !== 'style')
        await page.locator('[data-tab="' + process.env.STUDIO + '"]').click()
    }
    const file = directory + '/' + (process.env.PREFIX || 'portfolio') + '-' + width + '.png'
    console.log(file, Date.now() - start + 'ms', await page.title())
    await page.screenshot({ path: file, fullPage: !!process.env.FULL, animations: 'disabled' })
  }
} finally {
  await browser.close()
}

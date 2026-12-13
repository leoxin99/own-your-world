// Capture real studio, sample and theme views for the documentation.
import { chromium } from 'playwright-core'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
})
const page = await browser.newPage({ viewport: { width: 1360, height: 802 }, offline: true })
const file = await readFile('index.html')
const url = 'https://oyw.test/'
await page.route(url, (route) => route.fulfill({ body: file, contentType: 'text/html; charset=utf-8' }))
const jpg = (path) => page.screenshot({ path: 'docs/' + path + '.jpg', quality: 92, animations: 'disabled' })
try {
  await mkdir('docs', { recursive: true })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForSelector('.live')
  await jpg('preview')
  await page.setViewportSize({ width: 1460, height: 958 })
  await page.locator('.make').click()
  await page.waitForSelector('.live')
  await jpg('editor')
  await page.locator('[data-edit="close"]').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const tiles = []
  await page.setViewportSize({ width: 1120, height: 712 })
  const names = await page.evaluate(() => Object.keys(OYW.themes))
  for (const [i, key] of names.entries()) {
    const title = await page.evaluate(
      async ({ key, i }) => {
        const profile = structuredClone(OYW.site.original)
        profile.theme = key
        profile.motion = 'still'
        profile.figure = ['traveler', 'reader', 'landscape'][i % 3]
        if (OYW.themes[key][4] === 'gallery') profile.hero = 'simple'
        OYW.site.redraw(profile, i % 2 ? 'en' : 'zh', false, [4, 1, 3, 0, 2, 4, 3, 0, 1, 2][i])
        await document.fonts.ready
        return OYW.themes[key][0]
      },
      { key, i }
    )
    const png = await page.screenshot({ animations: 'disabled' })
    tiles.push({ key, title, image: png.toString('base64') })
  }
  const gallery = await browser.newPage({ viewport: { width: 1200, height: 800 }, offline: true })
  await gallery.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
   body{margin:0;padding:26px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 28px;background:#f2f2f0;color:#233448}
   figure{margin:0}img{width:100%;display:block;border-radius:9px;border:1px solid #00000013}
   figcaption{font:600 21px/1.3 sans-serif;padding:9px 0 0}span{margin-left:12px;font:17px ui-monospace,monospace;color:#596776}
  </style><body>${tiles.map((t) => '<figure><img alt="' + t.title + '" src="data:image/png;base64,' + t.image + '"><figcaption>' + t.title + '<span>' + t.key + '</span></figcaption></figure>').join('')}</body></html>`)
  await gallery.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())))
  await gallery.screenshot({ path: 'docs/styles.jpg', quality: 92, fullPage: true })
  console.log('Saved docs/preview.jpg, docs/editor.jpg and docs/styles.jpg.')
} finally {
  await browser.close()
}

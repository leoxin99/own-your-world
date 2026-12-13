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
await page.route(url + '**', (route) =>
  route.fulfill({ body: file, contentType: 'text/html; charset=utf-8' })
)
const jpg = (path) => page.screenshot({ path: 'docs/' + path + '.jpg', quality: 92, animations: 'disabled' })
try {
  await mkdir('docs', { recursive: true })
  const click = (selector) => page.locator(selector).click()
  async function ready() {
    await page.evaluate(async () => {
      await document.fonts.ready
      for (let i = 0; i < 8; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    await page.mouse.move(1, 1)
  }
  async function cover(id) {
    await page.goto(url + '?world=' + id)
    await page.waitForSelector('.live')
    if (id !== 'island') await click('[data-cam=pause]')
    else await click('[data-action=auto]')
    await ready()
  }
  await cover('room')
  await jpg('preview')
  await click('[data-walk=enter]')
  await page.waitForSelector('#walk .has-lens')
  await ready()
  await jpg('inside')
  await click('#walk [data-pin=work]')
  await ready()
  await jpg('desk')
  await click('.walk-places [data-room=home]')
  await click('#walk [data-cam=night]')
  await ready()
  await jpg('night')
  // Stand in for an authorized upload with original book artwork.
  await cover('room')
  await page.evaluate(async () => {
    const d = structuredClone(OYW.site.original)
    const art = OYW.art('book', 'wall').replace(
      '<svg ',
      '<svg width="640" height="430" style="--ink:#192f42;--accent:#ef592e;--soft:#fbf2d2" '
    )
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art)
    await img.decode()
    const c = document.createElement('canvas')
    c.width = 640
    c.height = 430
    c.getContext('2d').drawImage(img, 0, 0)
    d.works[2].image = c.toDataURL()
    d.accent = '#9850d4'
    OYW.site.redraw(d, 'zh', false)
  })
  await page.waitForSelector('.wall-art', { state: 'attached' })
  await page.waitForSelector('.live')
  await click('[data-cam=pause]')
  await click('[data-walk=enter]')
  await ready()
  await jpg('custom')
  for (const id of ['orbit', 'tape', 'island']) {
    await cover(id)
    await jpg(id)
  }
  await page.setViewportSize({ width: 1460, height: 958 })
  await cover('room')
  await click('.make')
  await page.waitForSelector('.live')
  await ready()
  await jpg('editor')
  await click('[data-edit="close"]')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url)
  await page.setViewportSize({ width: 390, height: 844 })
  const phones = []
  for (const hero of ['room', 'orbit', 'tape']) {
    await page.evaluate((hero) => {
      const profile = structuredClone(OYW.site.original)
      profile.hero = hero
      OYW.site.redraw(profile, 'zh', false)
    }, hero)
    await ready()
    phones.push((await page.screenshot({ animations: 'disabled' })).toString('base64'))
  }
  const strip = await browser.newPage({ viewport: { width: 1242, height: 896 }, offline: true })
  await strip.setContent(`<!DOCTYPE html><style>body{margin:0;display:flex;justify-content:center;align-items:center;gap:18px;height:100vh;background:#e1e5e5} img{border-radius:14px;box-shadow:0 4px 8px #1030491a}</style>
    ${phones.map((p) => '<img src="data:image/png;base64,' + p + '">').join('')}`)
  await strip.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
  await strip.screenshot({ path: 'docs/phone.jpg', quality: 93 })
  await strip.close()
  const tiles = []
  await page.setViewportSize({ width: 1120, height: 712 })
  const names = await page.evaluate(() => Object.keys(OYW.themes))
  for (const [i, key] of names.entries()) {
    const title = await page.evaluate(
      async ({ key, i }) => {
        const profile = structuredClone(OYW.site.original)
        profile.theme = key
        profile.hero = ['world', 'room', 'orbit', 'tape', 'world', 'world', 'room', 'world', 'tape', 'orbit'][
          i
        ]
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
  console.log('Captured covers, the interior tour, small screens, the editor and all ten styles in docs/.')
} finally {
  await browser.close()
}

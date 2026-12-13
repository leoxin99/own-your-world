// Responsive and accessibility checks, including every style on small screens.
import { chromium } from 'playwright-core'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('test-results', { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' })
const context = await browser.newContext({ reducedMotion: 'reduce' })
const page = await context.newPage()
const issues = []
page.on('pageerror', (e) => issues.push(e.message))
const html = await readFile('index.html')
const url = 'https://oyw.test/'
await page.route(url, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }))
async function audit(name) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  for (const v of result.violations) {
    issues.push([name, v.id, v.nodes.map((n) => [n.target.join(' '), n.failureSummary]).slice(0, 3)])
  }
}
async function measure(name) {
  const problems = await page.evaluate(async () => {
    await document.fonts.ready
    const errors = []
    const els = [
      ...document.querySelectorAll(
        '.header,.hero,.section,.exhibit,.album-header,.track-name,.space-links,.room-panel,.track-entry,.space-bio,.orbit-step,.orbit-calendar,h1,.intro,.trip-title,.moment,#editor,.ed-body,.ed-theme,.ed-places,.ed-field,.ed-tabs,.ed-switch,.ed-footer,.ed-top,.ed-row'
      )
    ]
    for (const e of els) {
      if (!e.offsetWidth) continue
      if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.hero'))
        errors.push([e.className, e.scrollWidth - e.clientWidth])
    }
    if (document.documentElement.scrollWidth > innerWidth) errors.push('page overflow')
    const name = document.querySelector('h1')?.getBoundingClientRect()
    const role = document.querySelector('.role,.space-role')?.getBoundingClientRect()
    if (name && role && name.width && name.right > role.left + 2 && name.bottom > role.top + 1)
      errors.push('title collision')
    return errors
  })
  if (problems.length) issues.push([name, problems])
}
try {
  await page.goto(url)
  await audit('portfolio')
  const styles = await page.evaluate(() => Object.keys(OYW.themes))
  const heroes = ['room', 'orbit', 'tape', 'world']
  for (const hero of heroes.slice(1)) {
    await page.evaluate((hero) => OYW.site.redraw({ ...OYW.site.original, hero }, 'zh', true), hero)
    await audit(hero)
  }
  const widths = [320, 375, 430, 620, 761, 900, 1024, 1150, 1366, 1700]
  for (const width of widths) {
    await page.setViewportSize({ width, height: 865 })
    for (const lang of ['zh', 'en']) {
      for (const hero of heroes)
        for (const theme of styles) {
          await page.evaluate(
            ({ theme, lang, hero }) => {
              const d = structuredClone(OYW.site.original)
              d.theme = theme
              d.hero = hero
              OYW.site.redraw(d, lang, true)
            },
            { theme, lang, hero }
          )
          await measure([hero, width, theme, lang])
          if (process.env.SAMPLES && lang === 'zh' && [375, 1366].includes(width))
            await page.screenshot({ path: 'test-results/' + hero + '-' + theme + '-' + width + '.png' })
        }
    }
  }
  console.log('Checked', widths.length * styles.length * 2 * heroes.length, 'portfolio layouts')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 840 })
    for (const lang of ['zh', 'en']) {
      for (const hero of heroes) {
        await page.evaluate(
          ({ lang, hero }) => {
            const d = structuredClone(OYW.site.original)
            d.hero = hero
            d.profile.name = { zh: '欧阳晓雨', en: 'Alexandra Blanchard Duclos' }
            d.profile.email = 'a.very.long.public.email.for.portfolios@example.org'
            d.journey = Array.from({ length: 30 }, (_, i) => ({
              year: String(1997 + i) + ' – ' + String(1998 + i),
              place: 'Southern Oxfordshire',
              title: 'Travelling archive for field recordings and memories of public spaces',
              scene: 'mill'
            }))
            d.works[0].title = 'Community-based storytelling for multigenerational audiences'
            d.works[0].kind = 'research'
            d.works.push({ kind: 'project', title: 'Open educational resources', year: '2026', art: 'none' })
            OYW.site.redraw(OYW.check(d), lang, false)
          },
          { lang, hero }
        )
        await measure(['long profile', hero, width, lang])
        if (process.env.SAMPLES && lang === 'zh' && [390, 1440].includes(width))
          await page.screenshot({ path: 'test-results/long-' + hero + '-' + width + '.png' })
      }
    }
  }
  console.log('Checked 40 long profiles with 30 stops')
  for (const lang of ['zh', 'en']) {
    await page.evaluate((lang) => OYW.site.redraw(OYW.site.original, lang, true), lang)
    await page.locator('.make').click()
    for (const tab of ['style', 'content', 'export']) {
      await page.locator('[data-tab="' + tab + '"]').click()
      for (const width of [320, 375, 801, 1150, 1375]) {
        await page.setViewportSize({ width, height: 892 })
        await measure([tab, width, lang])
      }
      if (lang === 'zh') await audit('editor ' + tab)
    }
    await page.locator('[data-edit=close]').click()
  }
  console.log('Checked 30 studio layouts and seven WCAG A/AA states')
  if (issues.length) console.error('Issues', issues.length, JSON.stringify(issues.slice(0, 16)))
  assert.equal(issues.length, 0)
} finally {
  await browser.close()
}

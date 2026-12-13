// End-to-end checks for the three portfolios, including the actual offline
// HTML downloaded by a student with a bilingual project from an older version.
import { launchBrowser } from './engine.mjs'
import { AxeBuilder } from '@axe-core/playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from '../scripts/build.mjs'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const browser = await launchBrowser()
await mkdir('test-results', { recursive: true })
const demo = await readFile('index.html', 'utf8')
const url = 'https://oyw.test/'
const failures = [],
  network = []
const files = { '/': demo }
const project = {
  version: 1,
  languages: 'both',
  first: 'zh',
  theme: 'coast',
  motion: 'still',
  profile: {
    name: { zh: '清河', en: 'Qing He' },
    bio: { zh: '记录城市。', en: 'I document city life.' },
    about: '独立创作者'
  },
  works: [
    {
      year: '2025',
      title: { zh: '巷口', en: 'The corner' },
      intro: '观察一条街',
      detail: '我走访了三位邻居。',
      link: 'https://example.org/corner',
      kind: 'writing',
      art: 'book'
    },
    { year: '2026', title: '<b>小书</b> & Cities', intro: '临街的书店。', kind: 'product', art: 'none' }
  ],
  journey: [
    { year: '2025', title: '开始访谈', place: '海边', note: '拜访老街的书店。', scene: 'town' },
    { year: '2026', title: '出版新书', place: '小城', note: '收集了十个口述故事。', scene: 'forest' }
  ]
}
async function open(options = {}) {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 1280, height: 822 },
    reducedMotion: 'reduce',
    ...options
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('WebGL context')) failures.push(m.text().slice(0, 240))
  })
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && !(req.isNavigationRequest() && req.url().startsWith(url)))
      network.push(req.url())
  })
  await page.route(url + '**', (r) => {
    const body = files[new URL(r.request().url()).pathname]
    return body ? r.fulfill({ body, contentType: 'text/html; charset=utf-8' }) : r.abort()
  })
  const loc = (q) => page.locator(q)
  const click = (q) => loc(q).first().click()
  const attr = (q, k) => loc(q).first().getAttribute(k)
  const html = async (q, expected) => assert.match(await loc(q).first().textContent(), expected)
  const close = () => context.close()
  return { page, loc, click, attr, html, close }
}
async function audit(page, name) {
  const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  for (const v of a.violations)
    failures.push([name, v.id, v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary])])
}
async function tour() {
  const { page, loc, click, attr, html, close } = await open()
  await page.goto(url)
  assert.equal(await attr('#site', 'data-hero'), 'room')
  assert.equal(await loc('.switch-world button').count(), 4)
  assert.equal(await loc('.model-stage canvas').count(), 0)
  await click('[data-pin=methods]')
  await html('#studio-panel', /声音地图/)
  await click('.room-jumps [data-room=work]')
  await click('.studio-index [data-work="1"]')
  await html('#details', /慢听/)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await click('[data-cam=night]')
  await click('[data-pin=journey]')
  await click('[data-post="1"]')
  await html('#studio-panel', /安吉/)
  await click('.lang')
  assert.equal(await loc('.night').count(), 1)
  await html('#studio-panel', /Anji/)
  await click('.room-back')
  await click('.room-welcome [data-action=cv]')
  await html('.cv-content', /Sound mapping/)
  await click('[data-action=close]')
  await page.goto(url + '?world=room#inside')
  await loc('#walk[open]').waitFor()
  assert.equal(await loc('#walk canvas').count(), 0)
  assert.ok(await loc('#walk [data-still=room-inside]').isVisible())
  assert.ok(!(await loc('#walk [data-still=room]').isVisible()))
  await click('#walk [data-cam=night]')
  assert.equal(
    await loc('#walk [data-still=room-inside-night]').evaluate((el) => getComputedStyle(el).opacity),
    '1'
  )
  await click('#walk [data-cam=night]')
  const interior = await loc('#walk .model-view').boundingBox()
  assert.ok(Math.abs(interior.width / interior.height - 1.5) < 0.01)
  // Select the body of the cat, well away from its label.
  await page.mouse.click(interior.x + 0.644 * interior.width, interior.y + 0.747 * interior.height)
  assert.equal(await attr('.walk-places [aria-pressed=true]', 'data-room'), 'about')
  await click('.walk-places [data-room=journey]')
  await click('[data-post="2"]')
  await html('.memory', /莱顿/)
  await click('.related-piece')
  await html('#details', /运河边/)
  await click('[data-action=close]')
  await audit(page, 'room tour')
  await page.keyboard.press('Escape')
  assert.ok(await loc('#walk[open]').count())
  await page.keyboard.press('Escape')
  await loc('#walk .exhibit').waitFor({ state: 'detached' })
  assert.ok(!page.url().endsWith('#inside'))
  await click('[data-world=orbit]')
  assert.ok(page.url().includes('world=orbit'))
  await click('[data-orbit="0"]')
  await html('.star-log', /第一趟电车/)
  await loc('[data-orbit="0"]').press('ArrowRight')
  await html('.star-log', /竹林/)
  await click('[data-step="1"]')
  await html('.star-log', /莱顿/)
  await click('.lang')
  await html('.star-log', /Leiden/)
  await click('.star-log [data-work]')
  await html('#details', /Sundays by the Canal/)
  await click('[data-action=close]')
  await click('[data-world=tape]')
  await html('.track-info', /cassette reel/)
  await click('.transport[data-deck=next]')
  await html('.tape-display text', /Slow Ear/)
  await click('.track-info [data-work]')
  await html('#details', /Slow Ear/)
  await click('[data-action=close]')
  await click('.transport[data-deck=volume]')
  assert.equal(await loc('input[type=range]').first().inputValue(), '80')
  await click('.deck-controls [data-deck=play]')
  await loc('.playing').waitFor()
  await click('[data-track="2"]')
  await html('.audio-label', /Playing/)
  await click('.transport[data-deck=play]')
  await loc('.playing').waitFor({ state: 'detached' })
  await click('.lang')
  await html('.track-info', /口袋大小/)
  await audit(page, 'tape')
  await click('[data-world=island]')
  assert.ok(await loc('.world').count())
  await click('[data-world=orbit]')
  await click('.make')
  assert.equal(await attr('[data-pick=hero][aria-pressed=true]', 'data-value'), 'orbit')
  await click('[data-fold=ai] summary')
  assert.match(await loc('.ed-prompt').inputValue(), /hero=orbit/)
  await click('[data-edit=close]')
  assert.equal(await attr('#site', 'data-hero'), 'orbit')
  await close()
  console.log(
    '✓ Studio pins and CV, room tour, night, languages, years, music, version switching and AI prompt'
  )
}
async function editor() {
  const { page, loc, click, html, attr, close } = await open()
  await page.goto(url + '?world=tape#create')
  assert.equal(await attr('[data-pick=hero][aria-pressed=true]', 'data-value'), 'tape')
  await loc('input[data-import]').setInputFiles({
    name: 'profile.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project))
  })
  const skill = '社区口述史 · 地图绘制'
  await loc('[data-field="profile.skills.zh"]').fill(skill)
  await click('[data-tab=style]')
  await click('[data-edit=compare]')
  await click('[data-world=room]')
  await click('[data-pin=methods]')
  await html('.skills-list', /社区口述史/)
  await page.keyboard.press('Escape')
  await loc('body.comparing .room-welcome').waitFor()
  await click('.make')
  assert.equal(
    await attr('[data-pick=hero][aria-pressed=true]', 'data-value'),
    'world',
    'cancel restores the original'
  )
  await click('[data-edit=compare]')
  for (const id of ['room', 'orbit', 'tape']) {
    await click('[data-world=' + id + ']')
    await html('h1', /清河/)
    await html('#work', /巷口/)
    await html('#journey', /出版新书/)
    assert.ok(!(await loc('#portfolio').innerText()).includes('林夏'))
    assert.ok(!page.url().includes('清河'))
  }
  await html('.resume-editor', /采用「随身听」/)
  await click('.resume-editor')
  assert.equal(await attr('[data-pick=hero][aria-pressed=true]', 'data-value'), 'tape')
  await click('[data-edit=preview]')
  assert.equal(await loc('.switch-world').count(), 0)
  await click('.resume-editor')
  for (const hero of ['room', 'tape', 'orbit']) {
    await click('[data-tab=style]')
    await click('[data-pick=hero][data-value=' + hero + ']')
    await click('[data-tab=export]')
    const [file] = await Promise.all([page.waitForEvent('download'), click('[data-edit=html]')])
    await file.saveAs('test-results/export-' + hero + '.html')
    const output = await readFile('test-results/export-' + hero + '.html', 'utf8')
    const input = { ...project, hero, profile: { ...project.profile, skills: { zh: skill } } }
    assert.ok(output === (await build(input)), 'Export matches CLI for ' + hero)
    assert.ok(
      !output.includes('asset-engine') && !output.includes('asset-studio') && !output.includes('林夏')
    )
    files['/' + hero] = output
  }
  await close()
  const small = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const q = small.loc
  for (const hero of ['room', 'tape', 'orbit']) {
    await small.page.goto(url + hero + '?world=island')
    assert.equal(await small.attr('#site', 'data-hero'), hero)
    assert.equal(await q('.switch-world, .make, #editor, canvas').count(), 0)
    await small.html('#skills', /口述史/)
    if (hero === 'room') {
      await q('[data-walk=enter]').tap()
      assert.ok(await q('#walk [data-still=room-inside]').isVisible())
      await q('#walk [data-pin=methods]').tap()
      assert.deepEqual(await q('#studio-panel .skills-list li').allTextContents(), skill.split(' · '))
      await q('.walk-places [data-room=work]').tap()
      await small.click('.studio-index [data-work="0"]')
      await small.html('#details', /我走访了/)
      await small.click('[data-action=close]')
      await small.click('.walk-close')
      await q('#walk .exhibit').waitFor({ state: 'detached' })
    }
    if (hero === 'tape') {
      await q('[data-track="1"]').tap()
      assert.equal(await q('.tape-display b').count(), 0)
      await small.html('.tape-display text', /<b>小书/)
    }
    if (hero === 'orbit') {
      await q('[data-orbit="0"]').tap()
      await small.html('.star-log', /开始访谈/)
    }
    await small.click('.lang')
    await small.html('h1', /Qing He/)
    await small.click('.space-links [data-action=cv]')
    await small.html('.cv-content', /社区口述史/)
    await small.click('[data-action=close]')
  }
  await small.close()
  const off = await open({ javaScriptEnabled: false })
  for (const hero of ['room', 'tape', 'orbit']) {
    await off.page.goto(url + hero)
    await off.html('h1', /清河/)
    await off.html('.moments', /出版新书/)
    await off.loc('.work summary').first().click()
    await off.html('.work details', /三位邻居/)
    assert.equal(await off.loc('.hotspot:visible,.enter-studio:visible,.space-tools:visible').count(), 0)
  }
  await off.close()
  console.log(
    '✓ Edited a v1 file and downloaded three byte-identical browser/CLI builds, phone taps and readable HTML with JS off'
  )
}
async function edge() {
  const { page, loc, click, html, close } = await open({ viewport: { width: 360, height: 760 } })
  await page.goto(url + '?world=orbit')
  await page.evaluate(() => {
    const d = structuredClone(OYW.site.original)
    d.journey = Array.from({ length: 30 }, (_, i) => ({
      ...d.journey[0],
      year: String(1997 + i),
      title: 'Stop ' + i
    }))
    d.works = Array.from({ length: 30 }, (_, i) => ({ ...d.works[0], title: 'Track ' + i }))
    d.hero = 'orbit'
    OYW.site.redraw(OYW.check(d), 'zh', false, 29)
  })
  await loc('[data-orbit="29"]').press('Home')
  await html('.star-log', /Stop 0/)
  await click('[data-step="-1"]')
  await html('.star-log', /Stop 29/)
  await page.evaluate(() => OYW.site.redraw({ ...OYW.site.state(), hero: 'tape' }, 'zh', false))
  await click('.transport[data-deck=prev]')
  await html('.tape-display text', /Track 29/)
  await click('.deck-controls [data-deck=play]')
  await loc('.playing').waitFor()
  await page.evaluate(() => OYW.site.redraw({ ...OYW.site.state(), hero: 'room' }, 'zh', false))
  await click('[data-pin=journey]')
  await loc('[data-post="29"]').press('Home')
  await html('.memory', /Stop 0/)
  for (const hero of ['room', 'orbit', 'tape']) {
    await page.evaluate(
      (hero) => OYW.site.redraw(OYW.check({ version: 1, hero, profile: { name: '山遥' } }), 'zh', false),
      hero
    )
    assert.equal(await loc('.work,.moment,.track-entry,.orbital').count(), 0)
    await click('.space-links [data-action=cv]')
    await html('#details', /山遥/)
    await click('[data-action=close]')
  }
  await close()
  console.log('✓ 30 works, paged orbits, keyboard wrap, no items and no demo residue')
}
async function insideLabels() {
  const { page, loc, close } = await open({ isMobile: true, hasTouch: true })
  const sizes = [
    [320, 568],
    [360, 740],
    [375, 812],
    [390, 844],
    [414, 896],
    [430, 932],
    [600, 880],
    [768, 1024],
    [820, 1180],
    [1024, 1366],
    [568, 320],
    [667, 375],
    [740, 360],
    [844, 390],
    [896, 414],
    [920, 550],
    [1024, 760],
    [1344, 840],
    [1580, 740]
  ]
  for (const lang of ['zh', 'en']) {
    await page.goto(url + '?world=room&lang=' + lang + '#inside')
    await loc('#walk[open]').waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      const errors = await page.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const walk = document.querySelector('#walk')
        const nodes = walk.querySelectorAll(
          '.walk-places button,.walk-close,[data-pin] span,[data-pin] i,.space-tools button:not([hidden])'
        )
        const boxes = Array.from(nodes)
          .filter((n) => n.getClientRects().length)
          .map((n) => ({
            label: n.textContent || n.dataset.cam || n.parentNode.dataset.pin,
            rect: n.getBoundingClientRect()
          }))
        const errors = []
        if (walk.scrollWidth > innerWidth + 1) errors.push('horizontal scroll')
        for (const [i, { label, rect: a }] of boxes.entries()) {
          if (a.x < -0.1 || a.right > innerWidth + 0.1 || a.top < -0.1 || a.bottom > innerHeight + 0.1)
            errors.push(label + ' outside the screen')
          for (const { label: second, rect: b } of boxes.slice(i + 1)) {
            if (a.left + 1 < b.right && b.left + 1 < a.right && a.top + 1 < b.bottom && b.top + 1 < a.bottom)
              errors.push(label + ' overlaps ' + second)
          }
        }
        return errors
      })
      if (errors.length) failures.push({ lang, width, height, errors })
    }
  }
  await close()
  console.log('Checked ' + 2 * sizes.length + ' Chinese and English room tours in portrait and landscape')
}
try {
  await tour()
  await insideLabels()
  await editor()
  await edge()
  assert.deepEqual(failures, [])
  assert.deepEqual(network, [])
  console.log('✓ No page errors or unexpected network requests')
} finally {
  await browser.close()
}

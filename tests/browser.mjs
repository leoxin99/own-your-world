// Full journey through the downloaded starter, without a local web server.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { launchBrowser } from './engine.mjs'
import { build } from '../scripts/build.mjs'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const browser = await launchBrowser()
// The managed Chromium build disallows file:// navigation. Fulfil exactly
// the entry document from disk in an offline context, never its dependencies.
const file = (f) => 'https://oyw.test/' + f
const start = file('index.html') + '?world=island'
const output = 'test-results'
await mkdir(output, { recursive: true })
const requests = [],
  errors = []
async function create(width, height, options = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
    offline: true,
    ...options
  })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !(r.isNavigationRequest() && r.url().startsWith(file(''))))
      requests.push(r.url())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('WebGL context')) errors.push(m.text().slice(0, 260))
  })
  page.on('dialog', async (d) => {
    await d.accept()
  })
  await page.route('https://oyw.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname.slice(1)
    if (!['index.html', 'test-results/mobile.html', 'test-results/offline.html'].includes(path))
      return route.abort()
    await route.fulfill({ body: await readFile(path), contentType: 'text/html; charset=utf-8' })
  })
  return page
}
function controls(page) {
  const loc = (s) => page.locator(s)
  const click = (s) => loc(s).first().click()
  const action = (k) => click('[data-action="' + k + '"]')
  const edit = (k) => click('[data-edit="' + k + '"]')
  const fill = (k, v) => loc('[data-field="' + k + '"]').fill(v)
  const pick = (k, v) => click('[data-pick="' + k + '"][data-value="' + v + '"]')
  const tab = (k) => click('[data-tab="' + k + '"]')
  const download = async (k, path) => {
    const [d] = await Promise.all([page.waitForEvent('download'), edit(k)])
    await d.saveAs(output + '/' + path)
  }
  return { loc, click, action, edit, fill, pick, tab, download }
}
const log = (msg) => console.log('✓ ' + msg)
async function demo() {
  const page = await create(1370, 930)
  const { loc, click, action } = controls(page)
  await page.clock.install()
  await page.goto(start)
  assert.equal(await loc('.work').count(), 3)
  assert.equal(await loc('.surface canvas').count(), 0)
  for (let i = 0; i < 5; i++) {
    await click('[data-stop="' + i + '"]')
    assert.equal(
      await loc('.surface').getAttribute('data-place'),
      ['town', 'forest', 'mill', 'stars', 'beacon'][i]
    )
  }
  await action('story')
  assert.match(await loc('#details').innerText(), /海岛声音档案/)
  await click('.related button')
  assert.match(await loc('#details h2').innerText(), /潮声来信/)
  await action('close')
  await action('story')
  await action('nextStory')
  assert.equal(await loc('.surface').getAttribute('data-place'), 'town')
  await action('expand')
  assert.equal(await loc('#expanded[open] .world').count(), 1)
  await action('prev')
  await action('tour')
  assert.equal(await loc('.tour').getAttribute('aria-pressed'), 'true')
  assert.equal(await loc('.surface').getAttribute('data-place'), 'town')
  await page.clock.fastForward(7000)
  assert.equal(await loc('.surface').getAttribute('data-place'), 'forest')
  await action('next')
  assert.equal(await loc('.tour').getAttribute('aria-pressed'), 'false')
  await page.clock.fastForward(8000)
  assert.equal(await loc('.surface').getAttribute('data-place'), 'mill')
  await action('prev')
  await action('tour')
  await page.keyboard.press('Escape')
  await loc('.hero .world').waitFor()
  assert.equal(await loc('.tour').getAttribute('aria-pressed'), 'false')
  await action('lang')
  assert.match(await loc('h1>span').innerText(), /Xia Lin/)
  assert.equal(await loc('.surface').getAttribute('data-place'), 'forest')
  await click('[data-filter=product]')
  assert.equal(await loc('.work:visible').count(), 1)
  await click('[data-work="1"]')
  assert.match(await loc('dialog[open]').innerText(), /Slow Ear/)
  await action('close')
  await action('cv')
  assert.equal(await loc('.cv-row').count(), 8)
  // Both engines can exercise print CSS. Playwright exposes page.pdf on Chromium.
  await page.emulateMedia({ media: 'print' })
  assert.equal(await loc('.cv-row:visible').count(), 8)
  assert.equal(await loc('.header:visible,[data-action=print]:visible').count(), 0)
  if (browser.browserType().name() === 'chromium') await page.pdf({ path: output + '/cv.pdf', format: 'A4' })
  await page.emulateMedia({ media: 'screen' })
  await action('close')
  await click('[data-visit="3"]')
  assert.equal(await loc('.surface').getAttribute('data-place'), 'stars')
  await page.context().close()
  log('five stops, related work, guided playback, manual override, language, filters and CV')
}
async function editor() {
  const page = await create(1384, 940)
  const { loc, click, action, edit, tab, fill, pick, download } = controls(page)
  await page.goto(start)
  await action('editor')
  assert.equal(await loc('.ed-theme').count(), 10)
  await pick('theme', 'journal')
  assert.equal(await loc('#site').getAttribute('data-theme'), 'journal')
  await click('[data-fold="ai"] summary')
  await pick('purpose', 'job')
  await edit('prompt')
  assert.match(await loc('.ed-prompt').inputValue(), /求职/)
  await pick('languages', 'both')
  await edit('next')
  assert.equal(await loc('.work').count(), 0)
  await fill('profile.name.zh', '闻溪')
  await fill('profile.role.zh', '写作 · 观察')
  await fill('profile.bio.zh', '我记录小镇里的日常。')
  await click('[data-fold=more] summary')
  await fill('profile.about.zh', '大海和纸张。')
  await fill('profile.email', 'writer@example.org')
  await pick('language', 'en')
  await fill('profile.name.en', 'River Wen')
  await pick('language', 'zh')
  await edit('add/works')
  await fill('works.0.title.zh', '街道的早晨')
  await fill('works.0.intro.zh', '口袋地图')
  await fill('works.0.detail.zh', '写给十年后的城市。')
  await fill('works.0.year', '2025')
  await loc('[data-field="works.0.kind"]').selectOption('writing')
  await fill('works.0.link', 'https://example.org/work')
  await loc('[data-photo="works.0.image"]').setInputFiles('public/scenes/forest.webp')
  await loc('.ed-image img').waitFor()
  await edit('add/journey')
  await fill('journey.0.title.zh', '开始散步')
  await fill('journey.0.place.zh', '绍兴')
  await fill('journey.0.note.zh', '第一次画出家门口的小路。')
  await fill('journey.0.year', '2024')
  await loc('[data-field="journey.0.scene"]').selectOption('town')
  await edit('add/journey')
  await fill('journey.1.title.zh', '一本新书')
  await fill('journey.1.year', '2026')
  await loc('[data-field="journey.1.scene"]').selectOption('mill')
  await edit('up/journey.1')
  assert.equal(await loc('[data-field="journey.0.year"]').inputValue(), '2026')
  await edit('down/journey.0')
  await edit('preview')
  assert.ok(await loc('#editor').isHidden())
  assert.match(await loc('h1').innerText(), /闻溪/)
  await click('.resume-editor')
  await tab('style')
  await edit('prompt')
  assert.doesNotMatch(await loc('.ed-prompt').inputValue(), /闻溪|writer@example|街道的早晨/)
  await download('starter', 'starter.html')
  const studioCopy = await readFile(output + '/starter.html')
  assert.ok(
    studioCopy.equals(await readFile('index.html')),
    'The shareable studio must be byte-for-byte identical to a clean copy'
  )
  log('downloaded studio has zero changes after editing private content')
  await tab('export')
  for (const r of ['mainland', 'global', 'both', 'test']) await loc('[data-region]').selectOption(r)
  await download('backup', 'backup.json')
  await download('html', 'offline.html')
  await download('zip', 'site.zip')
  const html = await readFile(output + '/offline.html', 'utf8')
  const json = JSON.parse(await readFile(output + '/backup.json', 'utf8'))
  assert.ok((await build(json)) === html, 'Browser and command line generated different HTML')
  assert.equal(json.profile.name.en, 'River Wen')
  assert.equal(json.journey.length, 2)
  assert.match(json.works[0].image, /^data:image\/webp;base64/)
  assert.match(html, /闻溪/)
  assert.doesNotMatch(html, /Xia Lin|林夏|潮声来信|id="editor"|asset-studio|data-edit="prompt"/)
  const zipHtml = execFileSync('unzip', ['-p', output + '/site.zip', 'index.html'], {
    maxBuffer: 25000000,
    encoding: 'utf-8'
  })
  assert.ok(html === zipHtml, 'HTML and ZIP content differ')
  log('blank draft → add, translate, move, upload, preview, export HTML + ZIP + JSON')
  await page.goto(file(output + '/offline.html'))
  assert.equal(await loc('.make').count(), 0)
  assert.equal(await loc('.year').count(), 2)
  assert.equal(await loc('.surface').getAttribute('data-place'), 'mill')
  assert.ok(await loc('.work-cover img').evaluate((i) => i.complete && i.naturalWidth > 0))
  await action('lang')
  assert.match(await loc('h1').innerText(), /River Wen/)
  await click('[data-work="0"]')
  assert.equal(await loc('#details a').getAttribute('href'), 'https://example.org/work')
  await action('close')
  await page.goto(start + '#create')
  await loc('input[data-import]').setInputFiles(output + '/backup.json')
  await loc('[data-field="profile.name.zh"]').waitFor()
  assert.equal(await loc('[data-field="profile.name.zh"]').inputValue(), '闻溪')
  await tab('export')
  await download('html', 'reloaded.html')
  assert.ok(
    (await readFile(output + '/reloaded.html', 'utf8')) === html,
    'Re-imported profile produced different HTML'
  )
  await page.context().close()
  log('offline file → project details, language switch, re-import, byte-identical rebuild')
}
async function noScript() {
  const page = await create(390, 844, { javaScriptEnabled: false })
  const { loc } = controls(page)
  await page.goto(file(output + '/offline.html'))
  assert.match(await loc('h1').innerText(), /闻溪/)
  assert.match(await loc('.moment').first().innerText(), /一本新书/)
  assert.match(await loc('.work h3').innerText(), /街道的早晨/)
  assert.ok(await loc('.work summary').isVisible())
  await loc('.work summary').click()
  assert.match(await loc('.work details').innerText(), /写给十年后的城市/)
  assert.equal(await loc('.work details a').getAttribute('href'), 'https://example.org/work')
  assert.equal(await loc('#site button:visible').count(), 0)
  await page.context().close()
  log('core profile, milestones, project details and link work with JavaScript disabled')
}
async function mobile() {
  const page = await create(375, 812, { isMobile: true, hasTouch: true })
  const { loc, click, action, edit, fill, pick, tab, download } = controls(page)
  await page.goto(start)
  await action('menu')
  await click('#site-nav a[href="#journey"]')
  assert.equal(await loc('#site-nav.open').count(), 0)
  await click('.visit')
  await action('editor')
  assert.equal(await loc('#portfolio').getAttribute('inert'), '')
  await pick('hero', 'simple')
  await pick('languages', 'en')
  await tab('content')
  await fill('profile.name.en', 'Ada')
  await edit('preview')
  assert.equal(await loc('.world').count(), 0)
  await click('.resume-editor')
  await edit('next')
  await download('html', 'mobile.html')
  await page.goto(file(output + '/mobile.html'))
  assert.equal(await loc('.menu-control,.world,.lang,nav,.make').count(), 0)
  assert.equal(await loc('html').getAttribute('lang'), 'en')
  assert.equal(await loc('h1').innerText(), 'Ada')
  await page.context().close()
  log('mobile navigation, pure-text English portfolio and download')
}
async function chat() {
  const page = await create(1400, 920)
  const { loc, pick, edit, tab, download } = controls(page)
  await page.goto(start + '#create')
  await pick('figure', 'reader')
  await pick('assistant', 'chat')
  await edit('prompt')
  const text = await loc('.ed-prompt').inputValue()
  const model = JSON.parse(text.split('\n').at(-1))
  assert.equal(model.figure, 'reader')
  assert.equal(model.languages, 'zh')
  await loc('.ed-paste').fill('bad json')
  await edit('useReply')
  assert.match(await loc('.ed-error').innerText(), /JSON/)
  model.profile.name = '远山'
  model.profile.role = '策展人'
  model.journey = [{ year: '2026', title: '第一次画展', scene: 'mill' }]
  model.works = [{ kind: 'project', title: '地图', art: 'none' }]
  await loc('.ed-paste').fill(JSON.stringify(model))
  await edit('useReply')
  assert.equal(await loc('[data-field="profile.name.zh"]').inputValue(), '远山')
  await tab('export')
  await download('html', 'chat.html')
  const html = await readFile(output + '/chat.html', 'utf8')
  assert.match(html, /data-figure="reader"/)
  assert.equal(html.match(/url\("data:image\/webp/g).length, 1)
  assert.match(html, /第一次画展/)
  assert.doesNotMatch(html, /潮声来信|Xia Lin/)
  await page.context().close()
  log('chat-only prompt and paste, validation errors, alternate character and export')
}
try {
  await demo()
  await editor()
  await noScript()
  await mobile()
  await chat()
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  log('no requests to HTTP services and no browser errors')
} finally {
  await browser.close()
}

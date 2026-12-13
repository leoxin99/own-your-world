// Real WebGL2 interaction in an offline page, including switches between
// three scene graphs and continued navigation after a lost context.
import { launchBrowser } from './engine.mjs'
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('test-results', { recursive: true })
const browser = await launchBrowser()
const page = await browser.newPage({
  offline: true,
  reducedMotion: 'reduce',
  viewport: { width: 1220, height: 802 }
})
const issues = []
const html = await readFile('index.html')
const url = 'https://oyw.test/'
page.setDefaultTimeout(30000)
page.on('pageerror', (e) => issues.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('WebGL context')) issues.push(m.text().slice(0, 180))
})
page.on('request', (r) => {
  if (/^https?:/.test(r.url()) && r.url() !== url) issues.push(r.url().slice(0, 125))
})
await page.route(url, (route) => route.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }))
const loc = (q) => page.locator(q)
const click = (q) => loc(q).click()
const model = loc('.model-view')
async function frame(name) {
  const data = await model.screenshot({ path: 'test-results/space-' + name + '.png', animations: 'disabled' })
  assert.ok(data.length > 18000, name + ' has no visible model')
  return data
}
async function start(hero) {
  if (hero !== 'room') {
    const canvas = await loc('.model-view canvas').elementHandle()
    await click('[data-world=' + hero + ']')
    const flags = await canvas.evaluate((element) => {
      const gl = element.getContext('webgl2')
      return [gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)]
    })
    await canvas.dispose()
    assert.deepEqual(
      flags,
      [false, false],
      'The shared context must accept 3D texture uploads in the next model'
    )
  }
  assert.equal(await loc('#site').getAttribute('data-hero'), hero)
  assert.equal(await loc('canvas').count(), 0)
  await click('[data-cam=enable]')
  await loc('.model-view.live canvas').waitFor()
  assert.equal(await loc('canvas').count(), 1)
  assert.equal(await loc('[data-cam=pause]').getAttribute('aria-label'), '播放动画')
}
async function settle() {
  // In paused mode movements are immediate, but uploads can be waiting on a
  // previous GPU frame. Wait until the scene has had a chance to paint.
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 7
        function afterFrame() {
          if (--n) requestAnimationFrame(afterFrame)
          else resolve()
        }
        requestAnimationFrame(afterFrame)
      })
  )
}
async function lose() {
  await page.evaluate(() =>
    document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
  )
  await loc('.live').waitFor({ state: 'detached' })
  assert.equal(await loc('canvas').count(), 0)
}
async function clickObject(u, v, key) {
  const { x, y, width, height } = await model.boundingBox()
  const left = x + u * width,
    top = y + v * height
  assert.ok(
    await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.model-view'), [left, top]),
    'Hit geometry, outside an HTML button'
  )
  await page.mouse.move(left, top)
  await loc('[data-pin=' + key + '].pointed').waitFor()
  await page.mouse.click(left, top)
  await loc('#studio-panel').waitFor()
}
try {
  await page.goto(url)
  await start('room')
  const before = await loc('[data-pin=work]').evaluate((b) => b.style.left)
  const moved = () =>
    page.waitForFunction((n) => document.querySelector('[data-pin=work]').style.left !== n, before)
  const centered = () =>
    page.waitForFunction((n) => document.querySelector('[data-pin=work]').style.left === n, before)
  await model.press('ArrowRight')
  await moved()
  await model.press('Home')
  await centered()
  const startFrame = await frame('room')
  const { x, y, width, height } = await model.boundingBox()
  await page.mouse.move(x + width * 0.62, y + height * 0.37)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.39, y + height * 0.52, { steps: 3 })
  await page.mouse.up()
  assert.ok(await loc('#studio-panel').isHidden(), 'Dragging across an object should not open a panel')
  await moved()
  await click('[data-cam=reset]')
  await centered()
  await clickObject(0.64, 0.75, 'about')
  await page.keyboard.press('Escape')
  await click('[data-walk=enter]')
  await loc('#walk[open] .has-lens canvas').waitFor()
  await settle()
  const interior = await frame('inside')
  assert.ok(!interior.equals(startFrame))
  const bounds = await model.boundingBox()
  assert.ok(bounds.width > 1180 && bounds.height > 600)
  await clickObject(0.748, 0.39, 'work')
  await settle()
  const first = await frame('work')
  await loc('.studio-index [data-work="1"]').hover()
  await settle()
  assert.ok(!(await frame('second')).equals(first), 'Hovering the next work changes the computer screen')
  await click('.walk-places [data-room=journey]')
  await click('[data-post="2"]')
  await settle()
  const day = await frame('post')
  assert.match(await loc('.memory').textContent(), /莱顿/)
  await click('[data-cam=night]')
  await settle()
  assert.ok(!(await frame('night')).equals(day))
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await loc('#walk[open]').waitFor({ state: 'detached' })
  await loc('#main .room-welcome').waitFor()
  console.log(
    '✓ Drag, arrow keys, reset, direct picking, first-person camera, project artwork, year and light'
  )
  await start('orbit')
  const planet = await frame('planet')
  await click('[data-orbit="1"]')
  await settle()
  assert.ok(!(await frame('other-planet')).equals(planet))
  assert.match(await loc('.star-log').innerText(), /竹林/)
  await start('tape')
  await frame('tape')
  await click('.transport[data-deck=play]')
  await loc('.playing').waitFor()
  await click('.transport[data-deck=next]')
  assert.equal(await loc('[data-track][aria-pressed=true]').getAttribute('data-track'), '1')
  await click('.transport[data-deck=volume]')
  assert.equal(await loc('.volume-slider input').inputValue(), '80')
  await click('.track-info [data-work]')
  await loc('#details[open]').waitFor()
  await loc('.playing').waitFor({ state: 'detached' })
  await page.keyboard.press('Escape')
  await click('[data-world=room]')
  // The first real upload can be on a later work. Select it directly in the
  // static room, then in the live scene, using identical coordinates.
  await page.evaluate(() => {
    const d = structuredClone(OYW.site.original)
    d.accent = '#8e41cb'
    const image = document.createElement('canvas')
    const pen = image.getContext('2d')
    pen.fillStyle = '#572bce'
    pen.fillRect(0, 0, 300, 150)
    d.works[1].image = image.toDataURL()
    OYW.site.redraw(d, 'zh', false)
    location.hash = 'inside'
  })
  await loc('#walk .wall-art').waitFor()
  const painting = async () => {
    const b = await model.boundingBox()
    await page.mouse.click(b.x + b.width * 0.31, b.y + b.height * 0.24)
    assert.equal(await loc('#details[open] .dialog-title').innerText(), '慢听')
    await page.keyboard.press('Escape')
  }
  await painting()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await loc('.model-view.live canvas').waitFor()
  await settle()
  await painting()
  await click('[data-walk=exit]')
  await loc('#main .room-welcome').waitFor()
  // Changing a preference must not resume motion the user didn't start.
  assert.equal(await loc('[data-cam=pause]').getAttribute('aria-label'), '播放动画')
  await click('[data-cam=pause]')
  assert.equal(await loc('[data-cam=pause]').getAttribute('aria-label'), '暂停动画')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await loc('[data-cam=pause][aria-label="播放动画"]').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await click('[data-walk=enter]')
  await loc('#walk[open] .has-lens canvas').waitFor()
  await settle()
  await frame('small')
  await lose()
  await loc('#walk [data-still=room-inside]').waitFor()
  await click('#walk [data-pin=methods]')
  assert.match(await loc('.skills-list').innerText(), /声音地图/)
  await click('[data-walk=exit]')
  await loc('[data-still=room]').waitFor()
  assert.deepEqual(issues, [])
  console.log(
    '✓ Actual planet materials, tape controls, audio stop, motion preferences and context loss inside the room'
  )
} finally {
  await browser.close()
}

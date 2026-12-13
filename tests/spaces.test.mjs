import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Script } from 'node:vm'
import { build } from '../scripts/build.mjs'
import '../src/editor/chat.js'
import '../src/spaces/audio.js'

const sample = JSON.parse(await readFile(new URL('../content/example.json', import.meta.url), 'utf8'))
const skills = '资料整理 · 访谈'
const person = () => ({
  version: 1,
  profile: { name: '晓禾', skills: { zh: skills, en: 'PRIVATE_METHODS' } },
  works: [{ title: 'Public item' }, { title: 'PRIVATE_WORK', private: true }],
  journey: [
    { year: '2024', title: 'Public story' },
    { year: '2025', title: 'PRIVATE_NOTE', published: false }
  ]
})
function scripts(html) {
  const result = {}
  for (const [, name, source] of html.matchAll(/<script id="asset-([a-zA-Z]+)">([\s\S]*?)<\/script>/g)) {
    const hash = createHash('sha256').update(source).digest('base64')
    assert.ok(html.includes("'sha256-" + hash + "'"), name + ' missing hash')
    new Script(source, { filename: name + '.js' })
    result[name] = true
  }
  return result
}
test('Project v1 compatibility, editor language privacy and chat-only preferences', () => {
  const d = person()
  assert.equal(OYW.check(d).hero, 'world')
  assert.equal(OYW.check(d).profile.skills.zh, skills)
  assert.equal(OYW.check(d).profile.skills.en, undefined)
  assert.equal(OYW.check(d, { draft: true }).profile.skills.en, 'PRIVATE_METHODS')
  assert.throws(() => OYW.check({ ...d, hero: 'constructor' }))
  assert.throws(() => OYW.check({ ...d, profile: { name: 'X', skills: 'x'.repeat(481) } }))
  for (const hero of Object.keys(OYW.spaces)) {
    const prompt = OYW.chatPrompt(OYW.check({ ...d, hero }), '申请', 'zh')
    assert.ok(!prompt.includes('晓禾') && !prompt.includes(skills))
    const schema = JSON.parse(prompt.split('\n').at(-1))
    assert.equal(schema.hero, hero)
    assert.ok('skills' in schema.profile)
    assert.equal(OYW.readReply(JSON.stringify({ ...d, hero })).hero, hero)
  }
})
test('Demo includes all interactive models, hashes and stills', async () => {
  const html = await build(sample, true)
  const assets = scripts(html)
  for (const id of [
    'runtime',
    'spaces',
    'audio',
    'engine',
    'kit',
    'spaceStage',
    'room',
    'orbit',
    'tape',
    'portfolio',
    'islands',
    'studio'
  ])
    assert.equal(assets[id], true, id)
  assert.ok(html.includes('data-world="island"'))
  assert.ok(html.includes('data-world="room" aria-pressed="true"'))
})
for (const hero of ['room', 'orbit', 'tape']) {
  test(hero + ' keeps one production model, a no-WebGL fallback, and only public content', async () => {
    for (const motion of ['full', 'manual', 'still']) {
      const html = await build({ ...person(), hero, motion })
      const a = scripts(html)
      assert.equal(!!a[hero], motion !== 'still')
      assert.equal(!!a.engine, motion !== 'still')
      assert.equal(!!a.kit, hero !== 'orbit' && motion !== 'still')
      assert.equal(!!a.audio, hero === 'tape')
      assert.equal(!!a.spaceStage, motion !== 'still')
      assert.ok(!a.studio && !a.islands)
      for (const id of ['room', 'tape', 'orbit']) if (id !== hero) assert.ok(!a[id])
      assert.equal(html.match(/url\("data:image\/webp/g).length, hero === 'room' ? 4 : 1)
      const initial = html.split('<div id="portfolio">')[1].split('<script type="application/json"')[0]
      assert.ok(
        initial.includes('Public item') && initial.includes('Public story') && initial.includes(skills)
      )
      assert.ok(!initial.includes('data-world=') && !initial.includes('data-action="editor"'))
      assert.ok(!/PRIVATE_|林夏|Xia Lin|https?:\/\/[^"]+\.woff2/.test(html))
      assert.ok(
        Buffer.byteLength(html) <
          (hero === 'room'
            ? motion === 'still'
              ? 1140000
              : 1790000
            : motion === 'still'
              ? 930000
              : 1630000),
        String(Buffer.byteLength(html))
      )
    }
    const onlyName = (await build({ version: 1, hero, profile: { name: '山遥' } })).split(
      '<script type="application/json"'
    )[0]
    assert.ok(
      onlyName.includes('山遥') && !onlyName.includes('id="work"') && !onlyName.includes('id="journey"')
    )
  })
}
test('New views keep hostile text as text, and sensitive fields still block publishing', async () => {
  const unsafe = '<img src=x onerror=window.x=1> & </script>'
  const d = { ...person(), profile: { name: 'Small', skills: unsafe }, hero: 'room' }
  const html = await build(d)
  assert.ok(!html.includes(unsafe) && html.includes(OYW.escape(unsafe)))
  d.profile.skills = '13800138000'
  await assert.rejects(build(d))
})
test('Anchors in the poster have the same coordinates as a Three orthographic camera', async () => {
  const context = { console, performance }
  const { runInNewContext } = await import('node:vm')
  runInNewContext(await readFile(new URL('../vendor/three.js', import.meta.url), 'utf8'), context)
  const T = context.OYWThree
  for (const id of ['room', 'tape']) {
    const {
      frame: [w, h],
      home: [yaw, p, x, y, z, zoom],
      targets
    } = OYW.views[id]
    const camera = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 110)
    camera.zoom = zoom
    camera.position.set(
      x + 25 * Math.cos(p) * Math.sin(yaw),
      y + 25 * Math.sin(p),
      z + 25 * Math.cos(p) * Math.cos(yaw)
    )
    camera.lookAt(x, y, z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    for (const [name, { point }] of Object.entries(targets)) {
      const v = new T.Vector3(...point).project(camera),
        a = OYW.project(id, point)
      assert.ok(Math.abs(a[0] - (v.x + 1) * 50) < 1e-5)
      assert.ok(Math.abs(a[1] - (1 - v.y) * 50) < 1e-5)
      assert.ok(a.every((n) => n > 6 && n < 94))
      if (id === 'room') assert.equal(OYW.roomHit(OYW.roomRay(a[0] / 100, a[1] / 100)), name)
    }
  }
})
test('Interior labels and object picking agree with the actual perspective camera on a flat poster', async () => {
  const context = { console, performance }
  const { runInNewContext } = await import('node:vm')
  runInNewContext(await readFile(new URL('../vendor/three.js', import.meta.url), 'utf8'), context)
  const T = context.OYWThree
  const {
    interior: [w, h],
    walk: {
      home: [x, y, z, u, v, m, f]
    },
    targets
  } = OYW.views.room
  const lens = new T.PerspectiveCamera(
    (360 / Math.PI) * Math.atan(((f / 61.9) * 0.98) / (w / h)),
    w / h,
    0.04,
    72
  )
  lens.position.set(x, y, z)
  lens.lookAt(u, v, m)
  lens.updateMatrixWorld()
  for (const [name, { point }] of Object.entries(targets)) {
    const p = new T.Vector3(...point).project(lens)
    const a = OYW.interior.project(point)
    assert.ok(Math.abs(a[0] - (p.x + 1) * 50) < 1e-5)
    assert.ok(Math.abs(a[1] - (1 - p.y) * 50) < 1e-5)
    const ray = OYW.interior.ray(a[0] / 100, a[1] / 100)
    assert.equal(OYW.roomHit(ray), name)
    assert.equal(OYW.roomHit(ray, []), null)
  }
  assert.equal(
    OYW.roomHit([
      [0, 12, 0],
      [0, 1, 0]
    ]),
    null
  )
})
test('Hanging a work over a flat image maps all four corners to its frame, including perspective', () => {
  const {
    center: [x, y, z],
    w,
    h
  } = OYW.views.room.picture
  for (const inside of [true, false]) {
    const width = inside ? 1200 : 1100,
      height = inside ? 800 : 960
    const m = OYW.printTransform(inside, width, height)
    for (const i of [0, 1])
      for (const j of [0, 1]) {
        const u = i * w * 300,
          v = j * h * 300
        const depth = m[3] * u + m[7] * v + m[15]
        const world = [x, y + (0.5 - j) * h, z + (0.5 - i) * w]
        const [a, b] = inside ? OYW.interior.project(world) : OYW.project('room', world)
        assert.ok(Math.abs((a * width) / 100 - (m[0] * u + m[4] * v + m[12]) / depth) < 0.001)
        assert.ok(Math.abs((b * height) / 100 - (m[1] * u + m[5] * v + m[13]) / depth) < 0.001)
      }
    const [p, q] = inside ? OYW.interior.project([x, y, z]) : OYW.project('room', [x, y, z])
    const ray = inside ? OYW.interior.ray(p / 100, q / 100) : OYW.roomRay(p / 100, q / 100)
    assert.equal(OYW.roomHit(ray), 'picture')
  }
})
test('Synthesized tracks are distinct, audible and bounded at both ends of the playlist', () => {
  const signatures = new Set()
  for (const i of [0, 1, 2, 29]) {
    const audio = OYW.score(i)
    let peak = 0,
      squares = 0
    for (const s of audio) {
      peak = Math.max(peak, Math.abs(s))
      squares += s * s
    }
    assert.ok(peak < 0.81 && peak > 0.1 && Math.sqrt(squares / audio.length) > 0.03)
    assert.ok(Math.abs(audio[0] - audio.at(-1)) < 0.02)
    signatures.add(createHash('sha256').update(audio).digest('hex'))
  }
  assert.equal(signatures.size, 4)
})

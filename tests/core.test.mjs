import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { build } from '../scripts/build.mjs'
import '../src/editor/chat.js'

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8')
const { check, blank, readReply, chatPrompt, review, safeUrl } = OYW
const minimal = () => ({ ...blank(), profile: { name: '青禾', bio: '喜欢观察蚂蚁搬家。' } })
test('Minimal profile works with plain strings and hides unknown & unpublished fields', () => {
  const d = minimal()
  d.privateMemo = 'hidden'
  d.profile.note = 'discard'
  d.works = [
    { title: 'Sketchbook', unknown: 'discard' },
    { title: 'Private', private: true }
  ]
  d.journey = [{ year: '2023', title: 'Draft', published: false }]
  const clean = check(d)
  assert.equal(clean.profile.name.zh, '青禾')
  assert.equal(clean.works.length, 1)
  assert.equal(clean.journey.length, 0)
  assert.doesNotMatch(JSON.stringify(clean), /hidden|discard|Draft|Private/)
})
test('Inactive language stays in editable backup and is removed from the public file', async () => {
  const d = minimal()
  d.profile.name = { zh: '青禾', en: 'unpublished-name' }
  d.works = [{ title: { zh: '小书', en: 'unpublished-title' } }]
  assert.match(JSON.stringify(check(d, { draft: true })), /unpublished-title/)
  assert.doesNotMatch(await build(d), /unpublished-(name|title)/)
  d.languages = 'both'
  assert.match(await build(d), /unpublished-name/)
})
test('Reject bad settings and links, guard media and prevent invisible control characters', () => {
  const d = minimal()
  assert.equal(safeUrl('http://example.org/'), '')
  assert.equal(safeUrl('https://private@example.org/'), '')
  assert.equal(safeUrl('https://example.org/path'), 'https://example.org/path')
  for (const invalid of [
    { theme: 'whatever' },
    { figure: 'custom' },
    { motion: 'slow' },
    { hero: 'photo' },
    { accent: 'rgb(1,2,3)' },
    { journey: [{ title: 'No year' }] },
    { journey: [{ title: 'A', year: '2010', scene: 'x' }] },
    { works: [{ title: 'Part 1', link: 'data:text/plain,test' }] },
    { works: [{ title: 'X', image: 'data:image/svg+xml;base64,AAAA' }] },
    { profile: { name: '\u202eHi' } },
    { profile: { name: 'x'.repeat(45) } },
    { profile: { name: 'A', email: 'abc@example.org?test' } },
    { languages: 'fr' },
    { profile: { name: '   ' } },
    { works: Array(31).fill({ title: 'A' }) }
  ])
    assert.throws(() => check({ ...d, ...invalid }))
})
test('Offline HTML escapes text, whitelists styles, hashes scripts and omits the editor', async () => {
  const d = minimal()
  d.profile.about = 'A < B & "C" </script> D'
  const html = await build(d)
  assert.match(html, /A &lt; B &amp; &quot;C&quot; &lt;\/script&gt; D/)
  assert.doesNotMatch(html, /id="asset-studio|id="editor"|林夏|Xia Lin|<script[^>]* src=/)
  assert.match(html, /content="noindex,nofollow"/)
  assert.match(html, /connect-src 'none'/)
  const sources = [...html.matchAll(/<script id="asset-(?:runtime|engine)">([\s\S]+?)<\/script>/g)]
  assert.equal(sources.length, 2)
  for (const [, code] of sources) {
    const digest = createHash('sha256').update(code).digest('base64')
    assert.ok(html.includes("'sha256-" + digest + "'"))
  }
})
test('Privacy review does not echo secrets or publish a profile with likely private data', async () => {
  const d = minimal()
  for (const sample of ['13800138000', '110101200005010011', 'test?token=sample', 'ghp_' + 'x'.repeat(22)]) {
    d.profile.bio = sample
    assert.ok(review(d).length > 0)
    assert.ok(!review(d).join('').includes(sample))
    await assert.rejects(build(d))
  }
})
test('Flag signed links and encoded parameters, without treating ordinary URLs as credentials', () => {
  const d = minimal()
  for (const query of [
    '?X-Amz-Signature=sample',
    '?X-Goog-Credential=sample',
    '?sig=sample',
    '?access%5Ftoken=sample',
    '#id_token=sample'
  ]) {
    d.profile.link = 'https://example.org/art' + query
    assert.equal(review(check(d)).length, 1)
  }
  d.profile.link = 'https://example.org/desk-illustration-archive?lang=en'
  assert.deepEqual(review(check(d)), [])
})
test('Stills, avatar options and simple layout export only necessary assets', async () => {
  const d = minimal()
  d.figure = 'reader'
  d.scene = 'mill'
  d.motion = 'still'
  const html = await build(d)
  assert.doesNotMatch(html, /id="asset-engine"/)
  assert.match(html, /\[data-figure="reader"\] \[data-scene="mill"\]/)
  assert.equal(html.match(/url\("data:image\/webp/g).length, 1)
  d.hero = 'simple'
  const lite = await build(d)
  assert.doesNotMatch(lite, /id="asset-media"|id="asset-engine"|url\("data:image\/webp/)
  assert.ok(Buffer.byteLength(lite) < 320000)
})
test('Registration numbers are optional. Only official public security links are accepted.', () => {
  const d = minimal()
  d.police = { label: '备案示例', link: 'https://example.com/query', badge: 'data:image/png;base64,AAAA' }
  assert.throws(() => check(d))
  d.police.link = 'https://beian.mps.gov.cn/#/query/webSearch?code=0000000'
  assert.equal(review(check(d)).length, 0)
})
test('Chat-only prompt contains no existing content. Plain JSON and fenced replies both import.', () => {
  const d = minimal()
  d.theme = 'orbit'
  d.profile.email = 'writer@example.org'
  d.languages = 'both'
  const prompt = chatPrompt(d, '求职', 'zh')
  assert.doesNotMatch(prompt, /青禾|蚂蚁|writer@example/)
  const skeleton = JSON.parse(prompt.split('\n').at(-1))
  assert.equal(skeleton.theme, 'orbit')
  assert.deepEqual(skeleton.profile.name, { zh: '', en: '' })
  const fromBot = readReply(
    JSON.stringify({
      ...d,
      indexable: true,
      profile: { name: '青禾', email: 'writer@example.org', link: 'https://example.org/' },
      works: [{ title: 'A', link: 'https://example.org/' }]
    })
  )
  assert.equal(fromBot.indexable, false)
  assert.equal(fromBot.profile.email, undefined)
  assert.equal(fromBot.profile.link, undefined)
  assert.equal(fromBot.works[0].link, undefined)
  assert.deepEqual(readReply('  ' + JSON.stringify(d)), readReply('```json\n' + JSON.stringify(d) + '\n```'))
  assert.throws(() => readReply('not valid JSON'))
  assert.throws(() => readReply('{"version":2}'))
})
test('The committed demo is reproducible from the example source', async () => {
  const d = JSON.parse(await read('content/example.json'))
  const html = await build(d, true)
  assert.equal(
    createHash('sha256').update(html).digest('hex'),
    createHash('sha256')
      .update(await read('index.html'))
      .digest('hex')
  )
  assert.equal(html.match(/url\("data:image\/webp/g).length, 15)
  assert.ok(Buffer.byteLength(html) < 3500000)
})
test('A one-message example can be built as documented, without leaking the demo', async () => {
  const guide = await read('START_HERE.md')
  const example = JSON.parse(guide.split('```json')[1].split('```')[0])
  const html = await build(example)
  assert.match(html, /<html lang="en">/)
  assert.match(html, /The Corner Shop/)
  assert.doesNotMatch(html, /林夏|Xia Lin|id="asset-studio"/)
})

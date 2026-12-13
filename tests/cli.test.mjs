// Exercise the public CLI in a throwaway copy, never a user's own dist/.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cp, readFile, writeFile, mkdir, mkdtemp, rm, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFile, spawn } from 'node:child_process'
import { once } from 'node:events'
import { promisify } from 'node:util'
const execute = promisify(execFile)
const source = fileURLToPath(new URL('../', import.meta.url))

test('Build only a checked profile, leave other files private and serve just the public page', async (t) => {
  const folder = await mkdtemp(resolve(tmpdir(), 'oyw-cli-'))
  const path = (name) => resolve(folder, name)
  t.after(() => rm(folder, { recursive: true, force: true }))
  for (const key of ['src', 'vendor', 'scripts', 'public', 'LICENSE']) {
    await cp(resolve(source, key), path(key), { recursive: true })
  }
  const command = (...args) => execute(process.execPath, ['scripts/build.mjs', ...args], { cwd: folder })
  await assert.rejects(command(), /Missing profile/)
  await mkdir(path('dist'))
  const data = {
    version: 1,
    profile: { name: '许言', bio: '我用纸和光做装置。' },
    hero: 'simple',
    notes: 'HiddenDraft'
  }
  await writeFile(path('my-world.json'), JSON.stringify(data))
  await writeFile(path('dist/proof.txt'), 'Not public')
  await assert.rejects(command(), /Unexpected files in dist/)
  await rm(path('dist/proof.txt'))
  await command()
  assert.deepEqual(await readdir(path('dist')), ['index.html'])
  const output = await readFile(path('dist/index.html'), 'utf8')
  assert.match(output, /我用纸和光做装置/)
  assert.doesNotMatch(output, /HiddenDraft|Xia Lin|asset-studio/)
  await writeFile(path('broken.json'), '{')
  await assert.rejects(command('broken.json'), /Invalid JSON/)
  const server = spawn(process.execPath, ['scripts/serve.mjs', '--site'], {
    cwd: folder,
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0' }
  })
  try {
    const [message] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(7000) })
    const base = message.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    assert.ok(base)
    const home = await fetch(base + '/?lang=zh')
    assert.equal(home.status, 200)
    assert.equal(home.headers.get('referrer-policy'), 'no-referrer')
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff')
    assert.ok((await home.text()) === output)
    const head = await fetch(base + '/index.html', { method: 'HEAD' })
    assert.equal(head.status, 200)
    assert.equal(await head.text(), '')
    for (const file of [
      'my-world.json',
      'content/example.json',
      'scripts/build.mjs',
      'broken.json',
      'dist/index.html',
      '.git/config'
    ]) {
      assert.equal((await fetch(base + '/' + file)).status, 404)
    }
    assert.equal((await fetch(base, { method: 'POST' })).status, 404)
  } finally {
    if (server.exitCode === null) {
      const done = once(server, 'exit')
      server.kill()
      await done
    }
  }
})

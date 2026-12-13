import { readFile, writeFile, mkdir, lstat, realpath, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { Script } from 'node:vm'
import '../src/core.js'
import '../src/art.js'
import '../src/template.js'
import '../src/spaces/locations.js'
import '../src/spaces/template.js'
import '../src/document.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (path) => readFile(resolve(root, path), 'utf8')
const base64 = async (path) => (await readFile(resolve(root, path))).toString('base64')
const joinSource = async (paths) => (await Promise.all(paths.map(read))).join('\n;\n')
export async function assets(demo = false) {
  let base = ''
  for (const [file, name, style] of [
    ['sans', 'Sans', 'normal'],
    ['display', 'Display', 'normal'],
    ['italic', 'Italic', 'italic']
  ]) {
    base +=
      '@font-face{font-family:"World ' +
      name +
      '";font-style:' +
      style +
      ';font-display:swap;font-weight:200 900;src:url(data:font/woff2;base64,' +
      (await base64('vendor/' + file + '.woff2')) +
      ') format("woff2")}\n'
  }
  const media = await Promise.all(
    Object.keys(OYW.figures).flatMap((figure) =>
      Object.keys(OYW.scenes).map(async (id) => {
        const suffix = figure === 'traveler' ? '' : '.' + figure
        const webp = await base64('public/scenes/' + id + suffix + '.webp')
        return (
          '[data-figure="' +
          figure +
          '"] [data-scene="' +
          id +
          '"]{background-image:url("data:image/webp;base64,' +
          webp +
          '")}'
        )
      })
    )
  )
  for (const id of ['room', 'room-night', 'room-inside', 'room-inside-night', 'orbit', 'tape']) {
    const image = await base64('public/scenes/' + id + '.webp')
    media.push('[data-still="' + id + '"]{background-image:url("data:image/webp;base64,' + image + '")}')
  }
  base += await read('src/site.css')
  return {
    base,
    media: media.join('\n'),
    runtime: await joinSource(['src/core.js', 'src/art.js', 'src/template.js']),
    spaces: await joinSource([
      'src/spaces/locations.js',
      'src/spaces/template.js',
      'src/spaces/camera.js',
      'src/spaces/control.js'
    ]),
    spaceCss: await read('src/spaces/space.css'),
    audio: await read('src/spaces/audio.js'),
    portfolio: await read('src/portfolio.js'),
    engine: await read('vendor/three.js'),
    kit: await joinSource(['src/world/kit.js', 'src/world/occlusion.js']),
    spaceStage: await joinSource(['src/world/lettering.js', 'src/world/space-stage.js']),
    room: await read('src/world/room.js'),
    orbit: await read('src/world/orbit.js'),
    tape: await read('src/world/tape.js'),
    islands: await joinSource(['src/world/island.js', 'src/world/stage.js', 'src/world/control.js']),
    license: (await read('LICENSE')) + '\n' + (await read('vendor/NOTICE.txt')),
    studio: demo
      ? await joinSource([
          'src/document.js',
          'src/editor/export.js',
          'src/editor/chat.js',
          'src/editor/studio.js'
        ])
      : '',
    studioCss: demo ? await read('src/editor/studio.css') : ''
  }
}
export async function build(data, demo = false) {
  return OYW.documentFor(data, await assets(demo), { demo })
}
async function main() {
  const args = process.argv.slice(2),
    demo = args[0] === '--demo'
  if (args.length > 1 || (!demo && args[0]?.startsWith('-')))
    throw new Error('Usage: node scripts/build.mjs [my-world.json | --demo]')
  const path = demo ? resolve(root, 'content/example.json') : resolve(args[0] || 'my-world.json')
  const file = await lstat(path).catch(() => null)
  if (!file)
    throw new Error(
      '还没有个人资料。双击 index.html，在「制作我的网站」里下载 my-world.json 后再构建。预览示例可用 npm run demo。\nMissing profile. Open index.html or run npm run demo.'
    )
  if (!file.isFile() || file.size > OYW.fileLimit)
    throw new Error('请选择不超过 12 MiB 的本地 JSON 文件 / Expected a local JSON file up to 12 MiB')
  let data
  try {
    data = JSON.parse((await read(path)).replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('JSON 格式有误，请检查逗号和引号 / Invalid JSON')
  }
  const html = await build(data, demo)
  // Syntax-check every generated bundle before replacing a working file.
  for (const [, name, source] of html.matchAll(/<script id="asset-([a-zA-Z]+)">([\s\S]*?)<\/script>/g))
    new Script(source, { filename: name + '.js' })
  const output = resolve(root, demo ? 'index.html' : 'dist/index.html')
  const folder = dirname(output)
  await mkdir(folder, { recursive: true })
  if ((await realpath(folder)) !== resolve(await realpath(root), demo ? '.' : 'dist'))
    throw new Error('Refusing a linked output directory')
  if (!demo && (await readdir(folder)).some((f) => f !== 'index.html'))
    throw new Error('dist 内还有其他文件。请先移至别处，以免误发布 / Unexpected files in dist')
  const old = await lstat(output).catch(() => null)
  if (old && (!old.isFile() || old.nlink > 1)) throw new Error('Refusing a linked output file')
  await writeFile(output, html)
  console.log(
    (demo ? '示例 / Demo' : '个人网页 / Portfolio') +
      ' → ' +
      output +
      ' (' +
      (Buffer.byteLength(html) / 1048576).toFixed(2) +
      ' MiB)'
  )
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main().catch((err) => {
    console.error(err.message)
    process.exitCode = 1
  })

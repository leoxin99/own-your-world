// Render the same 3D models used on the site. No external 3D assets or screenshots.
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const chromiumPath =
  process.env.CHROMIUM_PATH || (process.platform === 'linux' ? '/usr/bin/chromium' : undefined)
const browser = await chromium.launch({ executablePath: chromiumPath, args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text())
})
page.on('pageerror', console.error)
try {
  await mkdir('public/scenes', { recursive: true })
  await page.setContent('<canvas></canvas>')
  for (const path of [
    'src/core.js',
    'src/spaces/locations.js',
    'vendor/three.js',
    'src/world/space-stage.js',
    'src/world/lettering.js',
    'src/world/room.js',
    'src/world/orbit.js',
    'src/world/tape.js',
    'src/world/kit.js',
    'src/world/occlusion.js',
    'src/world/island.js',
    'src/world/stage.js'
  ]) {
    await page.addScriptTag({ path })
  }
  const requested = new Set(process.argv.slice(2))
  const scenes = ['beacon', 'forest', 'town', 'stars', 'mill'].filter(
    (id) => !requested.size || requested.has(id)
  )
  const spaces = ['room', 'orbit', 'tape'].filter((id) => !requested.size || requested.has(id))
  if (!scenes.length && !spaces.length) throw new Error('Unknown scene')
  for (const id of spaces) {
    const stills = await page.evaluate((id) => {
      const canvas = document.createElement('canvas')
      const model = OYW.spaceStage(canvas, id)
      const [w, h] = OYW.views[id].frame
      const scale = id === 'orbit' ? 98 : 116
      model.resize(Math.round(w * scale), Math.round(h * scale))
      const images = {}
      for (const night of id === 'room' ? [0, 1] : [0]) {
        model.render(0, undefined, { night, poster: true })
        images[id + (night ? '-night' : '')] = canvas.toDataURL('image/webp', 0.9).split(',')[1]
      }
      if (id === 'room') {
        const [width, height] = OYW.views.room.interior
        model.resize(width, height)
        for (const night of [0, 1]) {
          model.render(0, undefined, { night, poster: true, eye: OYW.views.room.walk.home })
          images['room-inside' + (night ? '-night' : '')] = canvas.toDataURL('image/webp', 0.81).split(',')[1]
        }
      }
      model.dispose()
      return images
    }, id)
    for (const [name, b64] of Object.entries(stills)) {
      const bytes = Buffer.from(b64, 'base64')
      await writeFile('public/scenes/' + name + '.webp', bytes)
      console.log(name, bytes.length)
    }
  }
  for (const figure of ['traveler', 'reader', 'landscape'])
    for (const scene of scenes) {
      const data = await page.evaluate(
        ({ scene, figure }) => {
          const canvas = document.querySelector('canvas')
          window.stage ||= OYWStage(canvas)
          stage.resize(1188, 900, 1)
          stage.set(scene, figure)
          stage.render(0)
          return canvas.toDataURL('image/webp', 0.91).split(',')[1]
        },
        { scene, figure }
      )
      const bytes = Buffer.from(data, 'base64')
      await writeFile('public/scenes/' + scene + (figure === 'traveler' ? '' : '.' + figure) + '.webp', bytes)
      console.log(figure, scene, bytes.length)
    }
} finally {
  await browser.close()
}

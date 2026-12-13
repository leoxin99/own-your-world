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
    'vendor/three.js',
    'src/world/kit.js',
    'src/world/occlusion.js',
    'src/world/island.js',
    'src/world/stage.js'
  ]) {
    await page.addScriptTag({ path })
  }
  const scenes = process.argv.slice(2)
  for (const figure of ['traveler', 'reader', 'landscape'])
    for (const scene of scenes.length ? scenes : ['beacon', 'forest', 'town', 'stars', 'mill']) {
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

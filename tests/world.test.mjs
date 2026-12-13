// Project the mesh vertices rather than guessing the bounds from a screenshot.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
const context = vm.createContext({ console, performance })
for (const file of [
  'vendor/three.js',
  'src/world/kit.js',
  'src/world/occlusion.js',
  'src/world/island.js',
  'src/world/stage.js'
]) {
  vm.runInContext(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), context, { filename: file })
}
const { OYWIsland, OYWStage, OYWThree } = context
const cameraPitches = [0.125, 0.31, 0.432, 0.51, 0.65, 0.78, 0.95, 1.124]
for (const island of ['beacon', 'town', 'mill', 'stars', 'forest'])
  for (const figure of ['traveler', 'reader', 'landscape']) {
    test(
      island + ' / ' + figure + ' stays in frame at 24 bearings, 8 elevations and 3 animation times',
      () => {
        const model = OYWIsland(island, figure)
        const v = new OYWThree.Vector3()
        const counts = model.root.children.map((o) => o.geometry.attributes.position.count)
        const pts = new Float32Array(3 * counts.reduce((a, b) => a + b, 0))
        for (const time of [0, 1.7, 4.6]) {
          model.tick(time)
          model.root.updateMatrixWorld()
          let offset = 0
          for (const mesh of model.root.children) {
            const p = mesh.geometry.attributes.position
            for (let j = 0; j < p.count; j++) {
              v.fromBufferAttribute(p, j).applyMatrix4(mesh.matrixWorld)
              pts[offset++] = v.x
              pts[offset++] = v.y - 2.068
              pts[offset++] = v.z
            }
          }
          for (const pitch of cameraPitches)
            for (let step = 0; step < 24; step++) {
              const yaw = 0.341 + (step / 24) * Math.PI * 2,
                sx = Math.sin(yaw),
                cz = Math.cos(yaw)
              const sc = sx * Math.sin(pitch),
                cc = cz * Math.sin(pitch),
                cos = Math.cos(pitch)
              let xMax = 0,
                yMax = 0
              for (let k = 0; k < pts.length; k += 3) {
                const y = -sc * pts[k] + cos * pts[k + 1] - cc * pts[k + 2]
                const x = cz * pts[k] - sx * pts[k + 2]
                xMax = Math.max(Math.abs(x), xMax)
                yMax = Math.max(Math.abs(y), yMax)
              }
              const zoom = OYWStage.fit(yaw, pitch)
              assert.ok(
                xMax * zoom < 5.51 && yMax * zoom < 4.17,
                'Clipping at ' + JSON.stringify({ step, pitch, time, x: xMax * zoom, y: yMax * zoom })
              )
            }
        }
        model.dispose()
      }
    )
  }

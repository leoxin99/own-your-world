// Run only to refresh third-party files. A regular site build needs no packages.
import { build } from 'esbuild'
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('vendor', { recursive: true })
const entry = `
export {
  Scene, Group, OrthographicCamera, PerspectiveCamera, Vector3, Color, BufferGeometry, Float32BufferAttribute,
  Matrix4, Quaternion, Euler, Mesh, MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial,
  WebGLRenderer, HemisphereLight, DirectionalLight, BoxGeometry, SphereGeometry, DodecahedronGeometry,
  CylinderGeometry, TorusGeometry, CatmullRomCurve3, TubeGeometry, PlaneGeometry,
  Data3DTexture, RGFormat, LinearFilter, DoubleSide, PCFShadowMap, SRGBColorSpace,
  ShaderMaterial, Points, PointsMaterial, PointLight, AdditiveBlending, BackSide, CanvasTexture,
  RingGeometry
} from 'three'
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
`
await build({
  stdin: { contents: entry, resolveDir: process.cwd() },
  bundle: true,
  format: 'iife',
  globalName: 'OYWThree',
  minify: true,
  platform: 'browser',
  target: 'es2020',
  outfile: 'vendor/three.js',
  legalComments: 'none'
})
const fonts = [
  ['dm-sans', 'normal', 'sans'],
  ['fraunces', 'normal', 'display'],
  ['newsreader', 'italic', 'italic']
]
let licenses = ''
for (const [name, style, dest] of fonts) {
  const folder = 'node_modules/@fontsource-variable/' + name
  await copyFile(folder + '/files/' + name + '-latin-wght-' + style + '.woff2', 'vendor/' + dest + '.woff2')
  licenses += '\n\n' + name + '\n' + (await readFile(folder + '/LICENSE', 'utf8'))
}
await writeFile(
  'vendor/NOTICE.txt',
  'Three.js\n' + (await readFile('node_modules/three/LICENSE', 'utf8')) + licenses
)

// Tiny modelling toolkit. Y is up and the front of a model faces +Z.
// Bake static parts into indexed vertex-colour batches, one draw per moving part.
;(() => {
  const T = OYWThree
  const TAU = Math.PI * 2
  const origin = new T.Vector3()
  const unit = new T.Vector3(1, 1, 1)
  const up = new T.Vector3(0, 1, 0)
  const vec = (p) => new T.Vector3(...p)
  function createKit(seed = 42) {
    const geometry = new Map()
    const colors = new Map()
    const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 })
    const cloudMat = new T.MeshLambertMaterial({ vertexColors: true })
    const ink = new T.MeshBasicMaterial({ vertexColors: true })
    const root = new T.Group()
    const motions = []
    let batch
    let xf = new T.Matrix4()
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 4294967296
    }
    function pick(list) {
      return list[Math.floor(random() * list.length)]
    }
    function cached(key, create) {
      if (!geometry.has(key)) geometry.set(key, create())
      return geometry.get(key)
    }
    function color(c) {
      if (!colors.has(c)) colors.set(c, new T.Color(c))
      return colors.get(c)
    }
    function roll(r) {
      return r?.isQuaternion ? r : new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]), 'YXZ'))
    }
    function transform(p, r, s) {
      return new T.Matrix4().compose(vec(p), roll(r), s ? vec(s) : unit)
    }
    function local(p, r, draw, scale) {
      const before = xf
      xf = xf.clone().multiply(transform(p, r, scale))
      draw()
      xf = before
    }
    function part(name, pos, draw, motion = null, surface = 'matte') {
      const oldBatch = batch,
        oldXf = xf
      const g = new T.BufferGeometry()
      batch = { p: [], n: [], c: [], i: [] }
      xf = new T.Matrix4()
      draw()
      g.setAttribute('position', new T.Float32BufferAttribute(batch.p, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(batch.n, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(batch.c, 3))
      g.setIndex(batch.i)
      const obj = new T.Mesh(g, surface === 'ink' ? ink : surface === 'cloud' ? cloudMat : matte)
      obj.position.set(...pos)
      obj.name = name
      obj.castShadow = surface === 'matte'
      obj.receiveShadow = surface === 'matte' || surface === 'water'
      root.add(obj)
      if (motion) motions.push((t) => motion(obj, t, pos))
      batch = oldBatch
      xf = oldXf
      return obj
    }
    const pt = new T.Vector3(),
      norm = new T.Vector3()
    function stamp(geo, c, p, r, s, shade = 0) {
      const m = xf.clone().multiply(transform(p, r, s))
      const normal = m.clone().invert().transpose()
      const base = batch.p.length / 3
      const { position, normal: ns, color: cs } = geo.attributes
      const rgb = color(c)
      for (let j = 0; j < position.count; j++) {
        pt.fromBufferAttribute(position, j).applyMatrix4(m)
        norm.fromBufferAttribute(ns, j).transformDirection(normal)
        batch.p.push(pt.x, pt.y, pt.z)
        batch.n.push(norm.x, norm.y, norm.z)
        const k = (1 - shade * Math.max(0, 0.5 - position.getY(j))) * (1 - 0.13 * Math.max(0, -norm.y))
        batch.c.push(
          rgb.r * k * (cs ? cs.getX(j) : 1),
          rgb.g * k * (cs ? cs.getY(j) : 1),
          rgb.b * k * (cs ? cs.getZ(j) : 1)
        )
      }
      if (geo.index) {
        const a = geo.index.array
        for (let j = 0; j < a.length; j++) batch.i.push(base + a[j])
      } else {
        for (let j = 0; j < position.count; j++) batch.i.push(base + j)
      }
    }
    function box(p, size, c, bevel = 0, r) {
      if (!bevel) {
        stamp(
          cached('cube', () => new T.BoxGeometry(1, 1, 1)),
          c,
          p,
          r,
          size
        )
      } else {
        const key = 'box' + size + ',' + bevel
        stamp(
          cached(key, () => new T.RoundedBoxGeometry(...size, 1, bevel)),
          c,
          p,
          r
        )
      }
    }
    function oval(p, size, c, r, quality = 10, shade = 0.21) {
      stamp(
        cached(
          'o' + quality,
          () => new T.SphereGeometry(0.5, quality, Math.max(5, Math.round(quality * 0.68)))
        ),
        c,
        p,
        r,
        size,
        shade
      )
    }
    function lump(p, size, c, r) {
      stamp(
        cached('lump', () => new T.DodecahedronGeometry(0.5, 0)),
        c,
        p,
        r,
        size,
        0.21
      )
    }
    function cyl(p, bottom, top, height, c, r, sides = 16) {
      const ratio = top / bottom
      stamp(
        cached('c' + sides + ',' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, sides)),
        c,
        p,
        r,
        [bottom, height, bottom],
        0.07
      )
    }
    function bar(a, b, radius, c, top = radius, sides = 9) {
      const dir = vec(b).sub(vec(a))
      const length = dir.length()
      const middle = vec(a).addScaledVector(dir, 0.5)
      const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize())
      cyl(middle.toArray(), radius, top, length, c, q, sides)
    }
    function hoop(p, radius, wire, c, rotation = [Math.PI / 2, 0, 0], sides = 32) {
      stamp(
        cached('h' + radius + ',' + wire + ',' + sides, () => new T.TorusGeometry(radius, wire, 6, sides)),
        c,
        p,
        rotation
      )
    }
    function line(points, radius, c, steps = 14) {
      stamp(
        new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)), steps, radius, 6, false),
        c,
        [0, 0, 0]
      )
    }
    function faceted(points, faces, c) {
      const g = new T.BufferGeometry()
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          faces.flat().flatMap((i) => points[i]),
          3
        )
      )
      g.computeVertexNormals()
      stamp(g, c, [0, 0, 0])
    }
    // Stack elliptical rings from the bottom up. Repeated radii define a bevel.
    function rings(p, rows, sides = 64, distort = () => 1) {
      const pos = [],
        indices = [],
        rgb = []
      rows.forEach(([y, rx, rz, col, dx = 0, dz = 0], j) => {
        const paint = color(col)
        for (let i = 0; i < sides; i++) {
          const a = (TAU * i) / sides,
            scale = distort(a, j)
          pos.push(dx + rx * Math.sin(a) * scale, y, dz + rz * Math.cos(a) * scale)
          rgb.push(paint.r, paint.g, paint.b)
          if (!j) continue
          const b = (j - 1) * sides + i,
            d = (j - 1) * sides + ((i + 1) % sides)
          indices.push(b, d, b + sides, b + sides, d, d + sides)
        }
      })
      const last = pos.length / 3 - sides
      for (let i = 1; i < sides - 1; i++) indices.push(0, i + 1, i, last, last + i, last + i + 1)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      g.setIndex(indices)
      g.computeVertexNormals()
      stamp(g, 0xffffff, p)
    }
    function finish() {
      geometry.clear()
      const ao = OYWOcclusion(root, matte)
      return {
        root,
        tick(t) {
          motions.forEach((f) => f(t))
        },
        dispose() {
          ao.dispose()
          root.children.forEach((obj) => obj.geometry.dispose())
          matte.dispose()
          cloudMat.dispose()
          ink.dispose()
        }
      }
    }
    return {
      root,
      TAU,
      random,
      pick,
      local,
      part,
      box,
      oval,
      lump,
      cyl,
      bar,
      hoop,
      line,
      faceted,
      rings,
      finish
    }
  }
  globalThis.OYWKit = createKit
})()

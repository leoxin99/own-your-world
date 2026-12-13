// A portable cassette player with a real tape path, capstans, four physical
// hit areas and a mechanical level meter. All labelling is drawn locally.
OYW.models.tape = function tapeDeck(scene, dye) {
  const T = OYWThree
  const { part, faceted, box, oval, cyl, bar, hoop, line, local, TAU, finish } = OYWKit(1947)
  const front = [Math.PI * 0.5, 0, 0],
    face = [0, 0, 0],
    origin = [0, 0, 0]
  const paper = 0xfff4dd,
    ivory = 0xe9e4d5,
    cream = 0xf4eace,
    milk = 0xfdfbf1,
    orange = dye(0xff5622),
    coral = dye(0xe63b14),
    vermillion = dye(0xd3340e),
    amber = dye(0xffad25),
    navy = 0x21304b,
    ink = 0x101525,
    coal = 0x181e2c,
    shadow = 0x313336,
    black = 0x090c16,
    blue = 0x263c69,
    steel = 0xadaeaa,
    chrome = 0xd1d1c7,
    smoke = 0x717778
  const cx = -1.165,
    cy = 3.164
  const disc = (x, y, z, r, c, d = 0.035, m = 48) => cyl([x, y, z], r, r, d, c, front, m)
  function screw(x, y, z, sz = 0.094, c = smoke) {
    disc(x, y, z, sz * 1.194, ink, 0.016, 18)
    disc(x, y, z + 0.013, sz, c, 0.037, 18)
    box([x, y, z + 0.038], [sz * 1.52, 0.028, 0.009], coal, 0, [0, 0, 0.784])
    box([x, y, z + 0.038], [0.028, sz * 1.52, 0.009], coal, 0, [0, 0, 0.784])
  }
  // A double-walled enamel shell, with the seams visible from the sides.
  part('enamel case', origin, () => {
    box([0, 2.762, -0.376], [8.729, 5.43, 0.985], navy, 0.266)
    box([0, 2.765, -0.276], [8.756, 5.462, 0.181], shadow, 0.087)
    box([0, 2.775, 0.091], [8.768, 5.487, 0.484], 0xe6e1d7, 0.198)
    box([0, 2.775, 0.49], [8.774, 5.487, 0.786], ivory, 0.232)
    box([0, 2.775, 0.617], [8.691, 5.399, 0.591], 0xf8f3e4, 0.214)
    box([1.868, 2.76, 0.913], [0.022, 5.042, 0.019], smoke)
    for (const x of [-4.14, 4.14]) for (const y of [0.268, 5.245]) screw(x, y, 0.902, 0.063)
    // Side details, jack socket and a cord with a loop.
    for (let i = 0; i < 11; i++) box([4.38, 1.817 + i * 0.176, 0.181], [0.044, 0.083, 0.567], navy, 0.018)
    for (const y of [0.445, 4.845]) {
      cyl([4.36, y, 0.03], 0.124, 0.124, 0.1, smoke, [0, 0, Math.PI * 0.5])
      cyl([4.413, y, 0.03], 0.081, 0.081, 0.034, ink, [0, 0, Math.PI * 0.5])
    }
    box([4.397, 4.075, 0.137], [0.073, 0.632, 0.44], coal, 0.029)
    for (let i = 0; i < 4; i++) box([4.45, 4.086 + i * 0.059, 0.14], [0.09, 0.039, 0.294], smoke, 0.012)
    box([-2.077, 5.518, 0.082], [2.866, 0.134, 0.834], ink, 0.057)
    for (let i = 0; i < 3; i++) {
      const x = -3.009 + i * 0.944
      box([x, 5.628, 0.055], [0.811, 0.203, 0.669], i === 0 ? coral : navy, 0.044)
      for (let k = 0; k < 7; k++)
        box([x + (k - 3) * 0.094, 5.734, 0.067], [0.026, 0.015, 0.49], i === 0 ? orange : shadow)
    }
    cyl([3.47, 5.529, 0.016], 0.238, 0.232, 0.097, smoke)
    cyl([3.47, 5.646, 0.016], 0.129, 0.133, 0.18, chrome)
    cyl([3.47, 5.88, 0.016], 0.177, 0.175, 0.367, navy)
    for (let i = 0; i < 4; i++)
      cyl([3.47, 5.901 + i * 0.061, 0.016], 0.182 - i * 0.015, 0.178 - i * 0.015, 0.031, ink)
    line(
      [
        [3.47, 6.106, 0.016],
        [3.452, 6.288, -0.082],
        [3.178, 6.3, -0.756],
        [2.338, 6.183, -1.145],
        [1.052, 6.087, -1.216],
        [-0.385, 5.976, -1.266],
        [-2.84, 6.072, -1.551],
        [-4.148, 5.6, -1.49],
        [-4.68, 4.667, -1.068],
        [-4.902, 3.366, -0.986],
        [-4.625, 2.643, -1.12],
        [-4.054, 2.687, -1.361],
        [-3.164, 3.503, -1.443]
      ],
      0.061,
      ink,
      70
    )
  })
  part('cassette tray', origin, () => {
    box([cx, cy, 0.926], [5.943, 3.712, 0.169], coal, 0.081)
    box([cx, cy, 0.996], [5.886, 3.661, 0.114], smoke, 0.055)
    box([cx, cy, 1.047], [5.833, 3.613, 0.103], ink, 0.044)
    box([cx, cy, 1.094], [5.671, 3.463, 0.087], navy, 0.032)
    for (const x of [cx - 1.77, cx + 1.77]) {
      box([x, 1.386, 1.127], [0.676, 0.165, 0.154], shadow, 0.039)
      box([x, 1.408, 1.159], [0.565, 0.079, 0.115], smoke, 0.017)
    }
    box([cx, cy, 1.137], [5.262, 3.275, 0.098], vermillion, 0.046)
    box([cx, cy + 0.024, 1.195], [5.219, 3.211, 0.091], orange, 0.04)
    box([cx, cy + 0.264, 1.246], [4.813, 2.168, 0.049], paper, 0.022)
    // Printed stripes across the sleeve.
    for (const [y, h, c] of [
      [2.553, 0.298, navy],
      [2.829, 0.255, orange],
      [3.012, 0.107, amber]
    ]) {
      box([cx, y, 1.274], [4.816, h, 0.019], c)
    }
    for (const x of [cx - 2.436, cx + 2.436])
      for (const y of [cy - 1.437, cy + 1.448]) screw(x, y, 1.251, 0.065, steel)
    // Tape gate with a pair of pinch rollers and the capstans.
    box([cx, 1.961, 1.273], [3.271, 0.562, 0.119], coral, 0.04)
    for (let i = 0; i < 6; i++) box([cx, 1.736 + i * 0.082, 1.337], [3.174, 0.032, 0.037], orange, 0.008)
    for (const s of [-1, 1]) {
      for (const [dx, y, r] of [
        [1.21, 1.929, 0.126],
        [0.684, 1.898, 0.083]
      ]) {
        disc(cx + s * dx, y, 1.371, r + 0.022, vermillion)
        disc(cx + s * dx, y, 1.395, r, coal)
        disc(cx + s * dx, y, 1.425, r * 0.614, black)
      }
    }
    screw(cx, 2.115, 1.357, 0.061)
    // Two tape spools, brown magnetic film and a ruled window.
    box([cx, 3.334, 1.275], [3.965, 1.251, 0.106], shadow, 0.052)
    box([cx, 3.334, 1.331], [3.884, 1.15, 0.091], ink, 0.044)
    box([cx, 3.334, 1.383], [1.402, 0.663, 0.045], 0x73757a, 0.02)
    box([cx, 3.334, 1.409], [1.39, 0.601, 0.026], 0xb5b0a4, 0.011)
    for (let i = -5; i <= 5; i++)
      box([cx + i * 0.114, 3.494, 1.441], [0.019, i % 5 === 0 ? 0.24 : 0.119, 0.016], paper)
    for (const s of [-1, 1]) {
      const x = cx + s * 1.232
      disc(x, 3.34, 1.383, 0.546, 0x453733, 0.043)
      for (let i = 0; i < 5; i++)
        hoop([x, 3.34, 1.407], 0.536 - i * 0.024, 0.009, i % 2 === 0 ? black : 0x594a42, face, 44)
      disc(x, 3.34, 1.402, 0.412, coal)
      disc(x, 3.34, 1.426, 0.381, cream)
      disc(x, 3.34, 1.447, 0.297, ink)
      disc(x, 3.34, 1.457, 0.196, black)
      disc(x, 3.34, 1.491, 0.104, 0x48463f)
      disc(x, 3.34, 1.515, 0.078, coal)
      for (let i = 0; i < 11; i++)
        box(
          [s > 0 ? cx + 2.194 : cx - 2.194, 2.544 + i * 0.073, 1.313],
          [0.196, 0.031, 0.02],
          i < 2 ? ivory : vermillion
        )
    }
  })
  const reels = []
  for (const s of [-1, 1])
    reels.push(
      part('reel ' + s, [cx + s * 1.232, 3.34, 1.466], () => {
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6
          box([Math.sin(a) * 0.274, Math.cos(a) * 0.274, 0], [0.091, 0.129, 0.071], paper, 0.021, [0, 0, -a])
          box(
            [Math.sin(a + 0.527) * 0.162, Math.cos(a + 0.527) * 0.162, 0.003],
            [0.027, 0.071, 0.036],
            smoke,
            0.006,
            [0, 0, -a - 0.527]
          )
        }
      })
    )
  part('control panel', origin, () => {
    // Three physically pressable transport keys.
    box([cx, 0.778, 0.941], [5.721, 0.924, 0.117], coal, 0.053)
    box([cx, 0.785, 0.998], [5.63, 0.871, 0.062], ink, 0.031)
    box([2.96, 2.846, 0.946], [1.705, 0.755, 0.093], shadow, 0.037)
    box([2.96, 2.846, 1.006], [1.591, 0.635, 0.069], 0x9dba9f, 0.034)
    for (let k = 0; k < 14; k++) {
      const x = 2.819 + k * 0.064
      box([x, 3.03, 1.043], [0.026, 0.064, 0.014], 0x657464)
    }
    // Punched steel speaker grille, staggered at the edge.
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 14; i++) {
        const x = (i - 6.5) * 0.145,
          y = (j - 6.5) * 0.145
        if (x * x + y * y > 1.012) continue
        disc(2.967 + x, 1.326 + y, 0.914, 0.059, steel, 0.015, 9)
        disc(2.96 + x, 1.335 + y, 0.925, 0.05, ink, 0.018, 9)
      }
    disc(2.96, 4.141, 0.95, 0.77, navy, 0.088)
    disc(2.96, 4.141, 1.052, 0.691, smoke, 0.154)
    disc(2.96, 4.141, 1.211, 0.662, chrome, 0.257)
    for (let i = 0; i < 54; i++) {
      const a = (i * TAU) / 54
      box(
        [2.96 + Math.sin(a) * 0.648, 4.141 + Math.cos(a) * 0.648, 1.214],
        [0.034, 0.044, 0.234],
        smoke,
        0.009,
        [0, 0, -a]
      )
    }
    for (let i = 0; i < 25; i++) {
      const a = (i - 12) * 0.188
      box(
        [2.96 + Math.sin(a) * 0.873, 4.141 + Math.cos(a) * 0.873, 0.92],
        [0.028, i % 3 === 0 ? 0.159 : 0.085, 0.026],
        i > 20 ? coral : navy,
        0,
        [0, 0, -a]
      )
    }
    disc(2.96, 4.141, 1.348, 0.641, ivory, 0.068)
    disc(2.96, 4.141, 1.383, 0.571, chrome)
    for (let i = 0; i < 12; i++) hoop([2.96, 4.141, 1.414], 0.562 - i * 0.031, 0.007, 0xbbbcb4, face, 48)
  })
  const dial = part('volume dial', [2.96, 4.141, 1.426], () => {
    box([0, 0.42, 0], [0.085, 0.347, 0.046], orange, 0.009)
  })
  const keys = [-3.035, -1.165, 0.705].map((x, i) =>
    part('key ' + i, [x, 0.785, 1.037], () => {
      box([0, 0, 0.02], [1.806, 0.76, 0.157], i === 1 ? vermillion : ink, 0.073)
      box([0, 0.046, 0.134], [1.757, 0.693, 0.201], i === 1 ? orange : navy, 0.072)
      const tri = (dx, s, scale = 1) => facetedArrow(dx, s, scale)
      function facetedArrow(dx, s, sz) {
        const a = [dx - 0.114 * s * sz, 0.037 + 0.142 * sz, 0.241],
          b = [dx - 0.114 * s * sz, 0.037 - 0.142 * sz, 0.241],
          c = [dx + 0.112 * s * sz, 0.037, 0.241]
        arrow([a, b, c], s)
      }
      if (i === 1) {
        tri(-0.084, 1, 0.932)
        for (const x of [0.113, 0.22]) box([x, 0.037, 0.239], [0.049, 0.271, 0.021], milk)
      } else {
        const s = i === 0 ? -1 : 1
        tri(0.119 * s, s, 0.82)
        tri(-0.078 * s, s, 0.82)
        box([s * 0.236, 0.037, 0.239], [0.038, 0.236, 0.023], milk)
      }
    })
  )
  function arrow(pts, s) {
    faceted(pts, s === 1 ? [[0, 1, 2]] : [[0, 2, 1]], milk)
  }

  const model = finish()
  const decals = []
  function label(x, y, z, w, h, text, color = '#20283d', weight = '800', family = 'sans-serif', sx = 1.0) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(w * 160)
    canvas.height = Math.ceil(h * 160)
    const g = canvas.getContext('2d')
    g.fillStyle = color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = weight + ' ' + 0.831 * canvas.height + 'px ' + family
    g.fillText(text, canvas.width * 0.5, canvas.height * 0.553, canvas.width * sx)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const geo = new T.PlaneGeometry(w, h)
    const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    scene.add(m)
    decals.push(m)
  }
  label(-3.05, 5.24, 0.938, 1.379, 0.281, 'STEREO', undefined, 'italic 1000')
  label(-1.8, 5.216, 0.938, 0.913, 0.168, 'TYPE  I', undefined, '700', 'monospace')
  label(0.864, 5.229, 0.939, 1.376, 0.184, 'O Y W — 01', '#a23c19', '700', 'monospace')
  label(2.952, 3.486, 0.963, 0.886, 0.183, 'VOLUME')
  label(cx - 1.983, 4.25, 1.302, 0.525, 0.512, 'A', '#1c3346', '1000')
  label(cx + 1.898, 4.255, 1.302, 0.733, 0.337, 'C–60', '#263145', '900')
  const tapeName = OYW.sign(scene, [cx - 0.064, 4.247, 1.302], 3.068, 0.442, 720)
  function handwritten(g, title, w, h) {
    g.fillStyle = '#fff5e1'
    g.fillRect(0, 0, w, h)
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillStyle = '#1c375a'
    g.font = 'italic 600 76px serif'
    g.fillText(title, w * 0.5, h * 0.535, 0.954 * w)
  }
  label(cx, 2.56, 1.313, 2.919, 0.19, 'N O R M A L    ·    B I A S', '#fffce9', '700', 'monospace')
  label(2.974, 0.253, 0.947, 1.501, 0.165, '•  H I  –  F I  •', undefined, '700', 'monospace')
  const lcd = []
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 7; j++) {
      const [dx, dy] = [
        [0, 2],
        [1, 1],
        [1, -1],
        [0, -2],
        [-1, -1],
        [-1, 1],
        [0, 0]
      ][j]
      const o = new T.Mesh(
        new T.BoxGeometry(dx ? 0.036 : 0.151, dx ? 0.146 : 0.036, 0.021),
        new T.MeshBasicMaterial({ color: 0x183931 })
      )
      o.position.set(2.408 + i * 0.254 + 0.087 * dx, 2.84 + 0.085 * dy, 1.056)
      lcd.push(o)
      scene.add(o)
    }
  }
  const bars = []
  for (let i = 0; i < 13; i++) {
    const bar = new T.Mesh(
      new T.BoxGeometry(0.042, 0.94, 0.026),
      new T.MeshBasicMaterial({ color: 0x234d40 })
    )
    bar.position.x = 2.829 + i * 0.069
    bar.position.z = 1.058
    bars.push(bar)
    scene.add(bar)
  }
  const sun = new T.DirectionalLight(0xfff7e4, 2.023)
  sun.position.set(-4.68, 7.882, 6.487)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8.1, bottom: -3.76, near: 0.2, far: 28 })
  sun.shadow.normalBias = 0.014
  sun.shadow.bias = -0.00029
  sun.shadow.radius = 3.24
  const fill = new T.HemisphereLight(0xfffbf4, 0xe8efff, 1.838)
  const bounce = new T.DirectionalLight(0xb3e1ff, 0.79)
  bounce.position.set(6, 5, -4)
  scene.add(sun, bounce, fill)
  const plastic = model.root.children[0].material
  plastic.roughness = 0.57
  const contact = plastic.onBeforeCompile
  plastic.onBeforeCompile = (shader) => {
    contact(shader)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(43.71,12.73)))*837.271);
 outgoingLight*=.957+.071*grain;
 #include <opaque_fragment>`
    )
  }
  const digits = ['012345', '12', '01643', '01623', '5612', '05623', '056234', '012', '0123456', '012356']
  function tick(
    t,
    { index = 0, reel = 0, power = 0, volume = 0.6, poster = false, trackTitle, key = '', press = 0 }
  ) {
    tapeName.update(poster ? null : trackTitle || '♫', handwritten)
    const count = Math.round(index) + 1
    for (let i = 0; i < lcd.length; i++) {
      const d = i < 7 ? Math.floor(count / 10) : count % 10
      lcd[i].visible = !poster && digits[d].includes(String(i % 7))
    }
    for (let i = 0; i < bars.length; i++) {
      const h =
        0.038 +
        (1 - Math.abs(i - 6) * 0.101) *
          (0.135 + 0.069 * Math.sin(i * 7.2 + index) + power * (0.146 + 0.101 * Math.sin(t * 7 + i)))
      bars[i].visible = !poster
      bars[i].scale.y = h
      bars[i].position.y = 2.638 + h * 0.5
    }
    reels.forEach((o, i) => {
      o.rotation.z = -reel * (i === 0 ? 1 : 1.34) - index * 3.81 + i * 0.42
    })
    dial.visible = !poster
    dial.rotation.z = 2.256 - 4.512 * volume
    keys.forEach((o, i) => {
      o.position.z =
        1.037 - (i === 1 ? power * 0.034 : 0) - (key === ['prev', 'play', 'next'][i] ? press * 0.115 : 0)
    })
  }
  function dispose() {
    tapeName.dispose()
    model.dispose()
    for (const m of [...decals, ...lcd, ...bars]) {
      m.geometry.dispose()
      m.material.map?.dispose()
      m.material.dispose()
    }
  }
  return { root: model.root, tick, dispose }
}

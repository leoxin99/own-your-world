// The room is built in metres. The four addresses in locations.js point to
// real objects here, so the same tour works on the still and in the scene.
OYW.models.room = function studio(scene, dye) {
  const T = OYWThree
  const { part, box, oval, cyl, bar, hoop, line, local, lump, faceted, rings, pick, random, TAU, finish } =
    OYWKit(7513)
  const pi = Math.PI,
    right = pi / 2,
    front = [right, 0, 0],
    flat = [0, 0, 0]
  const paper = 0xffedce,
    porcelain = 0xfff2db,
    wheat = 0xf9c15b,
    ochre = 0xe49629,
    orange = dye(0xf76331),
    coral = dye(0xcf462e),
    brick = dye(0xb03c2b),
    walnut = 0x874831,
    wood = 0xcd8047,
    edge = 0xe99c59,
    ash = 0xf2b877,
    iron = 0x293849,
    ink = 0x1f2730,
    teal = 0x177875,
    peacock = 0x185659,
    sky = 0x78b6cb,
    cream = 0xffe6bc,
    olive = 0x8da440
  const bookColors = [
    0xb5432b, 0x265566, 0x94b4a3, 0xeaa148, 0xfcda96, 0xe96c47, 0x415269, 0x369696, 0xf6e3c1
  ]
  const sin = Math.sin,
    cos = Math.cos
  function side(p, fn) {
    local(p, [0, right, 0], fn)
  }
  function disc(x, y, z, r, c, depth = 0.025, n = 32) {
    cyl([x, y, z], r, r, depth, c, front, n)
  }
  function frame(p, w, h, c = wood, t = 0.072) {
    local(p, null, () => {
      for (const sign of [-1, 1]) {
        box([0, (sign * (h - t)) / 2, 0], [w, t, 0.09], c, 0.016)
        box([(sign * (w - t)) / 2, 0, 0], [t, h - t * 1.8, 0.09], c, 0.016)
      }
    })
  }
  function leafy(x, y, z, s = 1, kind = 0) {
    local(
      [x, y, z],
      null,
      () => {
        cyl([0, 0.05, 0], 0.2, 0.22, 0.1, terracotta)
        cyl([0, 0.255, 0], 0.205, 0.28, 0.41, kind === 1 ? porcelain : 0xd06037)
        cyl([0, 0.435, 0], 0.298, 0.298, 0.085, kind === 1 ? paper : terracotta)
        cyl([0, 0.477, 0], 0.26, 0.26, 0.013, walnut)
        for (let i = 0; i < 14; i++) {
          const a = i * 2.399,
            r = 0.24 + random() * 0.22,
            h = 0.64 + random() * 0.39 + (i % 2) * 0.2
          const end = [cos(a) * r, h, sin(a) * r]
          bar([0, 0.44, 0], end, 0.018, 0x4b7b36, 0.012)
          oval(
            end,
            [0.22, 0.53, 0.125],
            pick([0x669439, 0x427b45, 0x7eaa42, 0x2e7251, 0x8cb53c]),
            [0.45 + random() * 0.8, right - a, 0],
            7
          )
        }
      },
      [s, s, s]
    )
  }
  const terracotta = 0xae4b2d
  function books(x, y, z, n, scale = 1) {
    local(
      [x, y, z],
      null,
      () => {
        let offset = 0
        for (let i = 0; i < n; i++) {
          const w = 0.09 + random() * 0.092,
            h = 0.31 + random() * 0.255,
            depth = 0.35 + random() * 0.12
          const color = pick(bookColors)
          local([offset + w / 2, 0, 0], null, () => {
            box([0, h / 2, 0], [w, h, depth], color, 0.011)
            box([0, h, 0], [w * 0.68, 0.007, depth * 0.84], paper)
            for (const ry of [0.09, 0.76, 0.86].slice(0, (i % 3) + 1))
              box([0, h * ry, depth / 2], [w * 0.8, 0.014, 0.009], color === paper ? teal : paper)
            if (i % 2 === 0)
              box([0, h * 0.5, depth / 2], [w * 0.48, 0.093, 0.01], color === 0xf6e3c1 ? brick : wheat)
          })
          offset += w + 0.009
        }
      },
      [scale, scale, scale]
    )
  }
  function stack(x, y, z, n, scale = 1) {
    local(
      [x, y, z],
      null,
      () => {
        for (let i = 0; i < n; i++)
          local([0, i * 0.108, 0], [0, random() * 0.42 - 0.21, 0], () => {
            const col = pick(bookColors)
            box([0, 0.055, 0], [0.61, 0.104, 0.44], col, 0.012)
            box([0.018, 0.055, 0], [0.6, 0.062, 0.447], paper)
            box([-0.286, 0.055, 0], [0.042, 0.108, 0.452], col, 0.011)
          })
      },
      [scale, scale, scale]
    )
  }
  function printPhoto(x, y, z, w, h, roll, style = 0) {
    local([x, y, z], [0, 0, roll], () => {
      box([0, 0, 0], [w, h, 0.026], porcelain)
      const H = h * 0.74,
        W = w * 0.84
      local(
        [0, 0.045 * h, 0.022],
        null,
        () => {
          box([0, 0, 0], [1, 1, 0.012], style % 2 ? 0xfbc67a : 0x8dd6e0)
          disc(0.2, 0.205, 0.013, 0.142, style % 2 ? orange : 0xfff0bc, 0.018)
          for (let i = 0; i < 3; i++) {
            const shape = [
              [-0.49, -0.38, 0.023],
              [0.49, -0.38, 0.023],
              [i === 1 ? 0.23 : -0.14, [0.18, 0.027, -0.05][i], 0.023 + i * 0.006]
            ]
            faceted(shape, [[0, 1, 2]], [0x538796, 0x387562, 0x275359][i])
          }
          box([0, -0.372, 0.046], [1, 0.256, 0.015], style % 2 ? teal : 0x467aa1)
          box([-0.27, -0.315, 0.058], [0.28, 0.029, 0.01], paper)
          box([0.16, -0.4, 0.058], [0.31, 0.028, 0.01], paper)
        },
        [W, H, 1]
      )
    })
  }
  // Wide floorboards and dovetailed cut edges. Offset grain marks avoid a grid.
  part('parquet', [0, 0, 0], () => {
    box([0, -0.3, 0], [7.81, 0.43, 6.82], walnut, 0.125)
    box([0, -0.17, 0], [7.91, 0.22, 6.94], wood, 0.088)
    box([0, -0.08, 0], [7.86, 0.12, 6.87], edge, 0.055)
    for (let j = 0; j < 17; j++) {
      const z = -3.2 + j * 0.4
      let l = -3.87
      while (l < 3.85) {
        const r = Math.min(3.87, l + (l === -3.87 ? 0.85 + (j % 3) * 0.84 : 2.74))
        const d = r - l
        box(
          [(l + r) / 2, -0.021, z],
          [d - 0.012, 0.082, 0.394],
          pick([0xe9a767, 0xe8a25e, 0xe7a15c, 0xf0b772, 0xe9a66b]),
          0.008
        )
        if (d > 0.45) {
          for (let k = 0; k < 3; k++) {
            const u = 0.12 + random() * d * 0.34
            box(
              [l + u * 0.53 + random() * (d - u), 0.024, z + (random() - 0.5) * 0.34],
              [u, 0.003, 0.008],
              pick([0xf5c07d, 0xd58f53])
            )
          }
        }
        l = r
      }
    }
  })
  part('plaster', [0, 0, 0], () => {
    const plaster = 0xffe6c7
    // Left wall, then the rear with a cutout from -.82 to 3.18.
    box([-3.735, 2.34, 0], [0.23, 4.69, 6.75], 0xf5ddbf, 0.035)
    box([-2.275, 2.34, -3.25], [2.91, 4.68, 0.218], plaster)
    box([3.5, 2.34, -3.25], [0.64, 4.68, 0.218], plaster)
    box([1.18, 0.8, -3.25], [4, 1.61, 0.218], plaster)
    box([1.18, 4.46, -3.25], [4, 0.46, 0.218], plaster)
    for (const [p, w, r] of [
      [[0.06, 0, -3.135], 7.47, 0],
      [[-3.61, 0, 0.075], 6.5, right]
    ]) {
      local(p, [0, r, 0], () => {
        box([0, 0.67, 0], [w, 1.31, 0.06], 0x8eb3a0)
        for (let i = -w / 2 + 0.075; i < w / 2; i += 0.395)
          box([i, 0.68, 0.036], [0.036, 1.24, 0.035], 0x769c8d)
        box([0, 0.15, 0.048], [w, 0.25, 0.13], 0x578f86, 0.014)
        box([0, 1.32, 0.06], [w, 0.13, 0.14], 0x658673, 0.016)
        box([0, 1.41, 0.068], [w, 0.08, 0.17], ash, 0.018)
        box([0, 4.67, -0.095], [w + 0.13, 0.15, 0.32], wood, 0.034)
        box([0, 4.56, 0.005], [w, 0.082, 0.064], ash, 0.015)
      })
    }
    for (const [x, z] of [
      [-3.728, 3.32],
      [3.77, -3.24],
      [-3.611, -3.139]
    ]) {
      box([x, 2.36, z], [0.275, 4.75, 0.285], wood, 0.034)
      box([x + 0.075, 2.33, z + 0.074], [0.15, 4.65, 0.15], edge, 0.027)
    }
  })
  part('bay window', [1.18, 2.915, -3.125], () => {
    frame([0, 0, 0], 4.24, 2.87, edge, 0.136)
    frame([0, 0, 0.025], 4, 2.63, porcelain, 0.09)
    for (const x of [-0.98, 0, 0.98])
      box([x, 0, 0.068], [x === 0 ? 0.094 : 0.065, 2.48, 0.093], porcelain, 0.014)
    box([0, 0.5, 0.069], [3.88, 0.065, 0.098], porcelain, 0.012)
    box([0, -1.371, 0.106], [4.43, 0.139, 0.48], edge, 0.035)
    box([0, -1.337, 0.118], [4.46, 0.064, 0.503], ash, 0.022)
    box([0, 1.375, 0.125], [4.72, 0.067, 0.06], walnut, 0.024)
    for (const s of [-1, 1]) {
      oval([s * 2.34, 1.375, 0.125], [0.146, 0.145, 0.144], wood)
      for (let i = 0; i < 6; i++) {
        const x = s * (1.61 + i * 0.102),
          d = (i % 2) * 0.051
        const mat = i % 2 === 0 ? 0xffecce : 0xf7be6e
        rings(
          [x, 0, 0.215 + d],
          [
            [-1.23 + 0.018 * (i % 3), 0.115, 0.084, mat, s * 0.12],
            [-0.29, 0.059, 0.057, mat, s * (0.4 - i * 0.043)],
            [0.015, 0.08, 0.061, mat, s * (0.28 - i * 0.024)],
            [1.29, 0.115, 0.072, mat]
          ],
          8
        )
        hoop([x, 1.301, 0.155], 0.084, 0.014, wood, [0, right, 0], 10)
      }
      box([s * 2.092, -0.306, 0.252], [0.484, 0.13, 0.23], wheat, 0.055)
    }
    leafy(1.406, -1.3, 0.172, 0.52, 1)
  })

  // Shallow, layered view through the window. As the camera turns the four
  // panes occlude the landscape at different angles.
  let seaside
  function outside() {
    const glass = new T.PlaneGeometry(4.32, 2.87)
    const shader = new T.ShaderMaterial({
      uniforms: { dusk: { value: 0 }, clock: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec2 v;uniform float dusk,clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(210.27,477.31)))*3527.97);}
 float shape(vec2 p,float r){return 1.-smoothstep(r-.003,r+.002,length(p));}
 void main(){
 vec2 q=v*vec2(1.53,1.);
 vec3 day=mix(vec3(1.,.90,.65),vec3(.212,.712,.98),smoothstep(.30,1.,v.y));
 vec3 night=mix(vec3(.24,.23,.41),vec3(.005,.019,.093),v.y);
 vec2 st=q*17.;float k=hash(floor(st));
 night+=vec3(.72,.84,1.)*step(.79,k)*shape((fract(st)-.5)/17.,.0038)*(.67+.23*sin(clock*2.+k*52.));
 vec2 s=q-vec2(.972,.764);
 day+=vec3(.38,.20,.035)*exp(-12.*length(s));
 day=mix(day,vec3(1.,.974,.735),shape(s,.1));
 night+=vec3(.21,.28,.64)*exp(-10.*length(s));
 night=mix(night,vec3(.89,.982,1.),shape(s,.082)*(1.-shape(s-vec2(.037,.028),.075)));
 vec3 col=mix(day,night,dusk);
 float cloud=q.x+.052*sin(.15*clock);
 float c=shape(vec2(cloud-.615,(q.y-.765)*2.7),.148)+shape(vec2(cloud-.54,(q.y-.815)*1.77),.099)+shape(vec2(cloud-.742,(q.y-.761)*2.11),.067);
 col=mix(col,vec3(1.,.989,.911),clamp(c,0.,1.)*.87*(1.-dusk));
 float isle=.449+.058*sin(q.x*8.+.8)+.012*sin(q.x*27.);
 col=mix(col,mix(vec3(.16,.6,.62),vec3(.025,.09,.19),dusk),1.-smoothstep(isle-.003,isle+.001,v.y));
 float cape=.418+.068*sin(q.x*5.+1.2)+.01*sin(q.x*18.);
 col=mix(col,mix(vec3(.044,.435,.448),vec3(.018,.045,.112),dusk),1.-smoothstep(cape-.003,cape+.001,v.y));
 if(v.y<.383){
 col=mix(vec3(.037,.55,.77),vec3(.026,.11,.221),dusk);
 vec2 u=vec2(q.x*4.+.33*sin(v.y*115.+clock*.45),q.y*29.);
 col+=step(.55,hash(floor(u)))*shape((fract(u)-.5)*vec2(1.,3.35),.32)*vec3(.6,.61,.51)*(.75-.4*dusk);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
    })
    seaside = new T.Mesh(glass, shader)
    seaside.position.set(1.19, 2.919, -3.327)
    scene.add(seaside)
  }
  outside()
  part('travel wall', [-2.2, 2.96, -3.07], () => {
    box([0, 0, 0], [2.27, 1.8, 0.105], 0xc58954, 0.03)
    frame([0, 0, 0.037], 2.34, 1.88, walnut)
    box([-0.278, 0.09, 0.069], [1.35, 1.04, 0.024], 0xe8d6a8, 0, [0, 0, -0.046])
    for (let i = 0; i < 6; i++)
      oval(
        [-0.68 + random() * 0.79, 0.35 - random() * 0.52, 0.09],
        [0.25 + random() * 0.35, 0.156 + random() * 0.34, 0.013],
        pick([0x97b39b, 0xacc4a8]),
        [0, 0, random() * 2],
        8
      )
    const dots = [
      [-0.71, -0.1],
      [-0.58, 0.23],
      [-0.165, 0.08],
      [0.12, 0.29],
      [0.61, 0.31],
      [0.63, -0.21],
      [0.27, -0.55]
    ]
    dots.forEach(([x, y], i) => {
      disc(x, y, 0.139, 0.047, i % 2 ? coral : teal, 0.067, 10)
      if (i) bar([x, y, 0.13], [...dots[i - 1], 0.13], 0.011, brick)
    })
    printPhoto(-0.61, -0.41, 0.16, 0.634, 0.613, 0.11)
    printPhoto(0.621, 0.361, 0.17, 0.597, 0.66, -0.161, 1)
    printPhoto(0.7, -0.371, 0.17, 0.55, 0.546, 0.081)
    for (const [x, y] of [
      [-0.61, -0.105],
      [0.64, 0.69],
      [0.67, -0.112]
    ])
      box([x, y, 0.232], [0.242, 0.081, 0.015], 0xf3c477, 0, [0, 0, -0.13])
    box([-0.25, -0.606, 0.12], [0.38, 0.227, 0.017], wheat, 0, [0, 0, -0.11])
    for (let i = 0; i < 3; i++) box([-0.24, -0.55 - 0.052 * i, 0.14], [0.214, 0.012, 0.01], walnut)
  })
  const lights = []
  part('string of lights', [0, 0, 0], () => {
    const wire = [
      [-3.59, 4.5, 2.92],
      [-3.48, 4.14, 1.43],
      [-3.4, 4.04, 0.08],
      [-3.49, 4.44, -2.71],
      [-2.89, 4.28, -3.01],
      [-1.96, 4.095, -3],
      [-0.69, 4.49, -3.005]
    ]
    line(wire, 0.017, walnut, 40)
    const cable = new T.CatmullRomCurve3(wire.map((p) => new T.Vector3(...p)))
    for (let i = 0; i < 19; i++) {
      const v = cable.getPointAt((i + 0.4) / 19)
      cyl([v.x, v.y - 0.064, v.z], 0.037, 0.028, 0.135, walnut, null, 7)
      lights.push([v.x, v.y - 0.15, v.z])
      oval([v.x, v.y - 0.15, v.z], [0.119, 0.16, 0.115], 0xffd077, null, 8)
    }
  })
  // An arched wooden record shelf. Books, spines and sleeves are miniature geometry.
  part('library', [-3.22, 0, 1.899], () => {
    side([0, 0, 0], () => {
      box([0, 1.645, -0.312], [2.16, 3.145, 0.11], walnut, 0.025)
      for (const s of [-1, 1]) box([s * 1.01, 1.669, 0], [0.107, 3.12, 0.766], wood, 0.022)
      for (const y of [0.15, 0.87, 1.6, 2.38, 3.196]) {
        box([0, y, 0], [2.197, 0.094, 0.79], wood, 0.016)
        box([0, y + 0.031, 0.37], [2.165, 0.044, 0.044], ash, 0.007)
      }
      for (const s of [-1, 1]) {
        box([s * 0.46, 0.474, 0.095], [0.899, 0.5, 0.56], s > 0 ? 0xe4b882 : 0x829f91, 0.029)
        box([s * 0.46, 0.72, 0.1], [0.918, 0.055, 0.6], s > 0 ? 0xf9d59c : 0x61897e, 0.015)
        box([s * 0.46, 0.557, 0.391], [0.266, 0.115, 0.032], paper, 0.008)
        box([s * 0.46, 0.557, 0.41], [0.154, 0.022, 0.006], walnut)
      }
      books(-0.88, 0.92, 0.04, 6, 1.045)
      stack(0.55, 0.918, 0.021, 4, 0.97)
      books(-0.9, 1.65, 0.03, 5, 1.14)
      box([0.51, 2.01, 0.092], [0.803, 0.681, 0.23], teal, 0.022)
      disc(0.503, 2.009, 0.223, 0.29, ink, 0.022)
      disc(0.505, 2.005, 0.243, 0.124, wheat, 0.019)
      disc(0.502, 2.012, 0.257, 0.025, paper)
      stack(-0.581, 2.429, 0, 4, 1.045)
      books(-0.077, 2.43, 0.031, 6, 1.065)
      leafy(-0.704, 3.25, 0, 0.815, 1)
      for (let j = 0; j < 3; j++) {
        const len = 0.64 + j * 0.208
        const x = -0.94 + j * 0.224
        line(
          [
            [-0.73, 3.706, 0],
            [x, 3.605, 0.361],
            [x, 3.327, 0.465],
            [x, 3.38 - len, 0.457]
          ],
          0.016,
          0x618333
        )
        for (let i = 0; i < 5 + j * 2; i++)
          oval(
            [x + 0.058 * (i % 2 === 0 ? 1 : -1), 3.473 - i * 0.124, 0.506],
            [0.139, 0.226, 0.073],
            pick([0x628d3b, 0x43773e, 0x92b344]),
            [0.2, 0, i % 2 === 0 ? 0.667 : -0.667],
            8
          )
      }
      // Two framed cards and an old camera.
      printPhoto(0.205, 3.589, -0.1, 0.55, 0.669, -0.01, 1)
      box([0.66, 3.43, 0.094], [0.535, 0.375, 0.284], iron, 0.038)
      box([0.66, 3.55, 0.11], [0.536, 0.09, 0.284], 0xc4b496, 0.025)
      disc(0.613, 3.414, 0.292, 0.148, ink, 0.161)
      disc(0.613, 3.414, 0.375, 0.118, 0xb1a684, 0.02)
      disc(0.613, 3.414, 0.39, 0.089, 0x2c3d4c, 0.016)
    })
  })
  part('wall prints', [-3.54, 0, 0], () => {
    side([0, 0, 0], () => {
      local([0.32, 2.86, 0.025], null, () => {
        box([0, 0, 0], [1.37, 1.756, 0.065], paper)
        frame([0, 0, 0.043], 1.48, 1.856, walnut)
        for (let k = 0; k < 5; k++) box([-0.41 + k * 0.126, -0.668, 0.075], [0.085, 0.074, 0.024], peacock)
      })
    })
  })
  const waves = part('default print', [-3.54, 0, 0], () => {
    side([0, 0, 0], () => {
      local([0.32, 2.86, 0.025], null, () => {
        box([0, 0.102, 0.051], [1.16, 1.238, 0.041], 0xc3decf)
        disc(0.13, 0.326, 0.081, 0.328, orange, 0.043)
        // Folding waves and a sail.
        for (let j = 0; j < 3; j++) {
          const pts = Array.from({ length: 12 }, (_, i) => [
            -0.58 + i * (1.16 / 11),
            0.083 - 0.19 * j + 0.072 * sin(i * 0.545 + j * 2),
            0.119 + j * 0.018
          ])
          for (let k = 0; k < 11; k++)
            faceted(
              [pts[k], pts[k + 1], [pts[k][0], -0.529, pts[k][2]], [pts[k + 1][0], -0.529, pts[k][2]]],
              [
                [0, 2, 1],
                [1, 2, 3]
              ],
              [teal, 0x29748c, peacock][j]
            )
        }
      })
    })
  })
  part('clock', [-3.54, 0, 0], () => {
    side([0, 0, 0], () => {
      local([1.851, 3.246, 0.056], null, () => {
        disc(0, 0, 0, 0.464, teal, 0.124)
        disc(0, 0, 0.083, 0.397, cream, 0.068)
        for (let i = 0; i < 12; i++)
          box(
            [sin((i * TAU) / 12) * 0.33, cos((i * TAU) / 12) * 0.33, 0.128],
            [0.028, 0.071, 0.025],
            iron,
            0,
            [0, 0, (-i * TAU) / 12]
          )
        bar([0, 0, 0.142], [-0.148, 0.105, 0.142], 0.023, iron)
        bar([0, 0, 0.142], [0.165, 0.202, 0.142], 0.021, iron)
        disc(0, 0, 0.155, 0.052, coral)
      })
    })
  })

  function mug(x, y, z, r = 0.114) {
    cyl([x, y + r, z], r * 0.88, r, 2 * r, porcelain)
    cyl([x, y + r * 2.01, z], r * 0.82, r * 0.82, 0.01, walnut)
    hoop([x + r * 0.95, y + r, z], r * 0.592, 0.021, porcelain, flat, 14)
  }
  function speaker(x, y, z) {
    box([x, y + 0.35, z], [0.46, 0.699, 0.42], walnut, 0.047)
    box([x, y + 0.35, z + 0.202], [0.427, 0.661, 0.075], iron, 0.034)
    for (const [h, r] of [
      [0.244, 0.16],
      [0.527, 0.075]
    ]) {
      disc(x, y + h, z + 0.24, r, ink, 0.033)
      disc(x, y + h, z + 0.258, r * 0.737, h > 0.4 ? wheat : 0x565457)
      disc(x, y + h, z + 0.279, r * 0.378, ink)
    }
  }
  part('listening desk', [0.738, 0, -2.185], () => {
    // A three-drawer pedestal and two trestle legs.
    box([0, 1.189, 0], [4.525, 0.175, 1.438], wood, 0.047)
    box([0, 1.255, 0], [4.547, 0.075, 1.443], ash, 0.029)
    box([0, 1.099, 0.602], [4.31, 0.15, 0.109], walnut, 0.014)
    for (const z of [-0.52, 0.52]) bar([-2.04, 0.05, z], [-1.901, 1.182, z * 0.83], 0.062, walnut, 0.105)
    box([-1.988, 0.391, 0], [0.11, 0.102, 0.992], wood, 0.013)
    box([1.576, 0.637, -0.025], [1.091, 1.031, 1.197], walnut, 0.025)
    for (const [x, z] of [
      [1.21, 0.469],
      [1.99, 0.469],
      [1.21, -0.486],
      [1.99, -0.486]
    ])
      box([x, 0.123, z], [0.15, 0.23, 0.138], walnut, 0.029)
    for (let i = 0; i < 3; i++) {
      const h = 0.299 + 0.32 * i
      box([1.58, h, 0.609], [1.063, 0.304, 0.129], edge, 0.019)
      box([1.58, h, 0.693], [0.333, 0.051, 0.065], walnut, 0.014)
    }
    // Small analog synthesizer and a pair of studio monitors.
    box([0, 1.314, 0.352], [1.879, 0.038, 0.603], 0x416869, 0.022)
    box([0.003, 1.358, 0.365], [1.275, 0.102, 0.458], porcelain, 0.039)
    for (let i = 0; i < 17; i++) {
      const x = -0.56 + i * 0.07
      box([x, 1.43, 0.395], [0.066, 0.059, 0.28], paper, 0.011)
      if (![2, 6].includes(i % 7) && i < 16) box([x + 0.034, 1.472, 0.327], [0.05, 0.073, 0.151], iron, 0.006)
    }
    for (let i = 0; i < 10; i++)
      cyl([-0.532 + i * 0.113, 1.44, 0.208], 0.031, 0.029, 0.058, i < 2 ? orange : ink, null, 8)
    speaker(-1.074, 1.296, -0.313)
    speaker(1.103, 1.296, -0.313)
    // Rounded beige CRT with a phosphor waveform.
    box([0, 1.403, -0.251], [0.87, 0.217, 0.67], 0xdbc5a8, 0.054)
    box([0, 1.939, -0.367], [1.215, 0.981, 0.604], 0xe4be93, 0.109)
    box([0, 1.947, -0.237], [1.519, 1.158, 0.585], porcelain, 0.113)
    box([0, 1.996, 0.062], [1.297, 0.849, 0.087], 0x715548, 0.068)
    box([0, 2.002, 0.092], [1.224, 0.782, 0.079], ink, 0.062)
    for (let i = 0; i < 9; i++) box([0.729, 1.767 + i * 0.054, -0.229], [0.066, 0.024, 0.29], 0xad8b6b)
    for (let i = 0; i < 6; i++) box([-0.577 + i * 0.033, 1.478, 0.058], [0.017, 0.053, 0.016], walnut)
    disc(0.565, 1.477, 0.068, 0.062, orange, 0.046)
    disc(0.359, 1.478, 0.057, 0.024, teal)
    // Articulated lamp.
    cyl([-1.769, 1.339, 0.094], 0.254, 0.228, 0.09, coral)
    cyl([-1.769, 1.398, 0.094], 0.164, 0.153, 0.052, orange)
    const joints = [
      [-1.769, 1.44, 0.094],
      [-2.049, 2.138, 0.147],
      [-1.43, 2.724, 0.167]
    ]
    joints.forEach((p, i) => {
      if (i)
        for (const k of [-0.033, 0.033])
          bar(
            [joints[i - 1][0] + k, joints[i - 1][1], joints[i - 1][2]],
            [p[0] + k, p[1], p[2]],
            0.023,
            coral
          )
      oval(p, [0.154, 0.154, 0.133], brick)
      disc(p[0], p[1], p[2] + 0.062, 0.036, wheat)
    })
    local([-1.386, 2.601, 0.181], [0, 0, 0.545], () => {
      rings(
        [0, 0, 0],
        [
          [-0.183, 0.287, 0.287, coral],
          [-0.15, 0.292, 0.292, orange],
          [0.126, 0.128, 0.128, orange],
          [0.142, 0.119, 0.119, orange],
          [0.21, 0.103, 0.103, brick]
        ],
        28
      )
    })
    // Coffee, pens, headphones and a paper notebook.
    mug(1.677, 1.299, 0.271, 0.126)
    stack(1.802, 1.3, -0.31, 2, 0.936)
    cyl([-1.382, 1.43, 0.356], 0.104, 0.115, 0.268, teal)
    for (let i = 0; i < 6; i++)
      bar(
        [-1.386, 1.422, 0.367],
        [-1.518 + i * 0.052, 1.68 + random() * 0.221, 0.363 + random() * 0.052],
        0.018,
        pick([orange, iron, wheat, teal])
      )
    hoop([-0.932, 1.497, 0.577], 0.259, 0.052, ink, [0.69, 0.028, 0.109], 24)
    for (const x of [-1.163, -0.707]) {
      oval([x, 1.433, 0.673], [0.139, 0.291, 0.317], iron, [0.6, 0, 0])
      disc(x, 1.425, 0.81, 0.081, ochre)
    }
  })
  part(
    'phosphor',
    [0.738, 1.982, -2.044],
    () => {
      box([0, 0.013, 0], [1.121, 0.675, 0.014], 0x113e47, 0.006)
      for (const y of [-0.124, 0.144]) box([0, y, 0.009], [1.08, 0.005, 0.005], 0x36707a)
      for (let i = 0; i < 11; i++)
        box([-0.51 + i * 0.1, 0.252, 0.009], [0.024, 0.032, 0.008], i % 3 ? 0x4a8983 : 0xffbd5c)
      box([-0.39, -0.249, 0.01], [0.249, 0.02, 0.009], 0x99dabe)
    },
    null,
    'ink'
  )
  part(
    'monitor wave',
    [0.738, 1.989, -2.024],
    () => {
      for (let i = 0; i < 47; i++) {
        const amp = Math.max(0.029, (0.097 + 0.077 * sin(i * 0.359)) * (0.7 + random() * 0.69))
        box([-0.506 + i * 0.022, 0, 0], [0.013, amp * 2, 0.008], i > 26 ? 0xffd376 : 0x87f6c8)
      }
    },
    (o, t) => {
      o.scale.y = 0.722 + 0.193 * sin(t * 3) + 0.073 * sin(t * 7.4)
    },
    'ink'
  )
  part(
    'bulb',
    [-0.542, 2.432, -1.999],
    () => {
      oval([0, 0, 0], [0.297, 0.239, 0.288], 0xfff6b8, null, 12)
    },
    null,
    'ink'
  )
  for (let j = 0; j < 2; j++)
    part(
      'coffee steam ' + j,
      [2.406 + j * 0.08, 1.55, -1.91],
      () => {
        line(
          [
            [0, 0, 0],
            [0.011, 0.135, 0],
            [-0.041, 0.26, 0.025],
            [0.039, 0.375, 0]
          ],
          0.012,
          0xffefd8,
          10
        )
      },
      (o, t, p) => {
        const a = (t * 0.442 + j * 0.38 + 0.35) % 1
        o.position.y = p[1] + 0.35 * a
        o.scale.y = 0.46 + 0.52 * sin(a * pi)
        o.position.x = p[0] + 0.025 * sin(4 * t + j)
        o.scale.z = o.scale.x = 0.9 * sin(a * pi) + 0.012
      },
      'cloud'
    )
  part('desk chair', [0.606, 0, -0.584], () => {
    local([0, 0, 0], [0, -0.38, 0], () => {
      cyl([0, 0.404, 0], 0.087, 0.102, 0.667, iron)
      for (let i = 0; i < 5; i++)
        local([0, 0, 0], [0, (i * TAU) / 5, 0], () => {
          bar([0, 0.26, 0], [0.695, 0.149, 0], 0.059, iron, 0.036)
          oval([0.671, 0.091, 0], [0.154, 0.164, 0.115], ink)
        })
      cyl([0, 0.708, 0], 0.47, 0.58, 0.16, walnut, null, 32)
      cyl([0, 0.817, 0], 0.58, 0.552, 0.168, dye(0xeb7134), null, 32)
      hoop([0, 0.798, 0], 0.568, 0.025, orange)
      for (const x of [-0.381, 0.381]) bar([x, 0.679, 0.253], [x, 1.518, 0.481], 0.052, walnut)
      box([0, 1.466, 0.511], [1.102, 0.611, 0.206], wood, 0.099, [0.129, 0, 0])
      box([0, 1.466, 0.406], [1.061, 0.574, 0.197], dye(0xf59141), 0.087, [0.13, 0, 0])
      for (const x of [-0.38, 0.38]) disc(x, 1.472, 0.63, 0.043, walnut)
    })
  })
  part('reading bench', [-2.733, 0, -0.574], () => {
    side([0, 0, 0], () => {
      for (const x of [-1.072, 1.072])
        for (const z of [-0.46, 0.485]) bar([x, 0.025, z], [x * 0.93, 0.42, z * 0.91], 0.071, walnut, 0.105)
      box([0, 0.43, 0], [2.673, 0.418, 1.267], peacock, 0.147)
      box([0, 0.986, -0.499], [2.643, 1.333, 0.489], teal, 0.205, [-0.118, 0, 0])
      for (const s of [-1, 1]) {
        box([s * 1.244, 0.787, 0], [0.322, 0.839, 1.405], 0x227b76, 0.153)
        box([s * 0.524, 0.69, 0.172], [1.071, 0.317, 1.055], 0x379289, 0.128)
        box([s * 0.558, 1.284, -0.266], [1.095, 0.827, 0.321], 0x308680, 0.145, [-0.16, 0, 0])
      }
      box([0.68, 1.125, 0.134], [0.702, 0.681, 0.252], wheat, 0.119, [-0.271, -0.06, -0.17])
      box([-0.631, 1.132, 0.087], [0.698, 0.683, 0.273], paper, 0.102, [-0.274, 0.27, 0.164])
      local([-0.631, 1.132, 0.087], [-0.274, 0.27, 0.164], () => {
        for (let i = 0; i < 3; i++) box([0, -0.14 + i * 0.14, 0.14], [0.475, 0.038, 0.013], coral)
      })
    })
  })
  part('indoor garden', [0, 0, 0], () => {
    leafy(-2.892, 0.032, -2.579, 1.525)
    leafy(3.176, 0.037, -0.693, 1.741, 1)
    // Small brass-legged table, with an open sketchbook and pencil.
    local([-1.062, 0, 0.571], [0, 0.311, 0], () => {
      for (let i = 0; i < 3; i++) {
        const a = (i * TAU) / 3
        bar(
          [cos(a) * 0.539, 0.071, sin(a) * 0.539],
          [cos(a) * 0.338, 0.782, sin(a) * 0.338],
          0.042,
          walnut,
          0.072
        )
      }
      cyl([0, 0.759, 0], 0.649, 0.666, 0.12, wood, null, 42)
      cyl([0, 0.824, 0], 0.667, 0.666, 0.038, ash, null, 42)
      box([0, 0.875, 0], [0.886, 0.05, 0.585], brick, 0.018)
      for (const i of [-1, 1]) {
        const r = [0, 0, i * 0.061]
        box([i * 0.211, 0.93, 0], [0.402, 0.068, 0.54], porcelain, 0.009, r)
        for (let j = 0; j < 4; j++)
          box([i * 0.204, 0.973, -0.119 + j * 0.086], [j === 3 ? 0.214 : 0.304, 0.006, 0.013], 0x867965, 0, r)
      }
      bar([-0.226, 0.93, 0.409], [0.301, 0.93, 0.325], 0.021, orange)
    })
  })

  part('loom rug', [0.176, 0.052, 1.268], () => {
    local(
      [0, 0, 0],
      [0, 0.056, 0],
      () => {
        cyl([0, 0, 0], 1.81, 1.813, 0.049, dye(0xd34f36), null, 82)
        for (const [r, color, width] of [
          [1.765, cream, 0.043],
          [1.682, orange, 0.032],
          [1.621, wheat, 0.042],
          [1.324, paper, 0.024],
          [1.226, cream, 0.057],
          [1.077, brick, 0.028],
          [0.711, cream, 0.036],
          [0.635, orange, 0.026],
          [0.509, wheat, 0.043],
          [0.39, porcelain, 0.038]
        ]) {
          hoop([0, 0.023, 0], r, width, color, undefined, 80)
        }
        cyl([0, 0.021, 0], 0.35, 0.35, 0.028, wheat, null, 40)
        for (let i = 0; i < 40; i++) {
          const a = (i * TAU) / 40
          local([0, 0.03, 0], [0, a, 0], () => {
            box([1.896, 0, 0], [0.24, 0.02, 0.071], cream)
            box([1.473, 0, 0], [0.126, 0.015, 0.126], paper, 0, [0, 0.78, 0])
            if (i % 2 === 0) oval([0.916, 0, 0], [0.225, 0.03, 0.095], wheat, [0, 0.21, 0], 6)
          })
        }
      },
      [1.27, 1, 0.937]
    )
  })
  part('floor cushion', [2.249, 0.1, 1.522], () => {
    rings(
      [0, 0, 0],
      [
        [-0.041, 0.722, 0.623, 0xc28a4a],
        [0.026, 0.854, 0.738, 0xe6ae60],
        [0.175, 0.922, 0.766, 0xf7c872],
        [0.252, 0.854, 0.742, peacock],
        [0.324, 0.875, 0.72, 0x51a89c],
        [0.403, 0.703, 0.595, 0x80bc99],
        [0.424, 0.545, 0.465, 0x6caaa0]
      ],
      46
    )
    local([0, 0.233, 0], null, () => hoop([0, 0, 0], 0.867, 0.034, 0x69523b), [1, 1, 0.85])
  })
  // A cat asleep on the sunny edge of the rug. Its breathing, paws and tail
  // have separate pivots, so it stays grounded while it changes pose.
  const ginger = 0xe98832,
    stripe = 0xb94721,
    white = 0xffefcb
  part(
    'dozing cat',
    [2.249, 0.511, 1.522],
    () => {
      local([0, 0, 0], [0, 0.319, 0], () => {
        oval([0.054, 0.239, -0.067], [1.261, 0.618, 0.852], ginger, [0, -0.086, 0], 24)
        for (let i = 0; i < 4; i++) {
          const dx = -0.127 + i * 0.158
          const ring = Math.sqrt(1 - (dx / 0.623) ** 2)
          const spots = []
          for (let j = 0; j < 12; j++) {
            const a = (j - 6) * 0.153 + 0.228
            const z = sin(a) * 0.417 * ring
            spots.push([
              0.054 + dx * cos(0.086) - z * sin(0.086),
              0.239 + cos(a) * 0.298 * ring,
              -0.067 + z * cos(0.086) + dx * sin(0.086)
            ])
          }
          line(spots, 0.027, stripe, 12)
        }
        oval([0.422, 0.203, 0.178], [0.441, 0.374, 0.36], ginger, null, 15)
        oval([0.179, 0.093, 0.355], [0.395, 0.185, 0.212], white)
      })
    },
    (o, t) => {
      o.scale.y = 1 + 0.034 * sin(t * 2.59)
    }
  )
  part(
    'cat face',
    [2.012, 0.781, 1.827],
    () => {
      local([0, 0, 0], [-0.3, 0.575, -0.105], () => {
        for (const s of [-1, 1])
          local([0.245 * s, 0.303, -0.058], [0, 0, -s * 0.33], () => {
            cyl([0, 0, 0], 0.177, 0.031, 0.324, ginger, null, 3)
            cyl([0, 0, 0.048], 0.118, 0.021, 0.249, 0xf39677, null, 3)
          })
        oval([0, 0, 0], [0.77, 0.64, 0.663], ginger, null, 24)
        for (const x of [-0.108, 0, 0.108])
          oval([x, 0.212, 0.17], [0.049, 0.166, 0.147], stripe, [0.57, 0, 0], 9)
        oval([0, -0.13, 0.239], [0.494, 0.31, 0.192], white, null, 14)
        for (const s of [-1, 1]) {
          line(
            [
              [s * 0.079, 0.003, 0.322],
              [s * 0.153, -0.03, 0.312],
              [s * 0.224, 0.012, 0.276]
            ],
            0.015,
            ink,
            8
          )
          oval([s * 0.213, -0.072, 0.259], [0.087, 0.042, 0.044], 0xf49876)
          line(
            [
              [0, -0.134, 0.343],
              [s * 0.036, -0.168, 0.338],
              [s * 0.082, -0.145, 0.328]
            ],
            0.009,
            walnut,
            6
          )
          for (const y of [-0.103, -0.172])
            bar([s * 0.159, y, 0.309], [s * 0.418, y - 0.02, 0.324], 0.006, walnut)
          oval([s * 0.168, -0.217, 0.266], [0.221, 0.144, 0.203], white, null, 12)
        }
        oval([0, -0.096, 0.346], [0.095, 0.067, 0.058], 0x673526)
      })
    },
    (o, t) => {
      o.rotation.z = 0.059 * Math.max(0, Math.sin(t * 0.95)) ** 16
    }
  )
  part(
    'striped tail',
    [2.708, 0.594, 1.29],
    () => {
      const curve = new T.CatmullRomCurve3(
        [
          [0, 0, 0],
          [0.25, 0.009, 0.176],
          [0.247, 0.018, 0.429],
          [0.04, 0.026, 0.698],
          [-0.191, 0.039, 0.726],
          [-0.269, 0.049, 0.79]
        ].map((p) => new T.Vector3(...p))
      )
      for (let i = 0; i < 23; i++) {
        const p = curve.getPointAt(i / 22)
        oval(p.toArray(), [0.201, 0.194, 0.196], i > 18 ? white : i % 6 > 3 ? stripe : ginger, null, 9)
      }
    },
    (o, t) => {
      o.rotation.y = 0.054 * sin(2 * t) + 0.071 * sin(0.73 * t)
      o.rotation.x = -0.061 * Math.max(0, sin(t * 1.28)) ** 9
    }
  )
  part('vinyl case', [2.892, 0, -2.565], () => {
    stack(0.12, 0.036, 0.61, 3, 1.16)
  })
  const model = finish()
  const monitor = OYW.sign(scene, [0.738, 1.992, -2.012], 1.162, 0.706, 640)
  const label = OYW.sign(scene, [-2.256, 2.844, -2.797], 0.779, 0.472, 512, -0.042)
  const mount = OYW.views.room.picture
  const print = OYW.sign(scene, mount.center, mount.w, mount.h, 512)
  print.panel.rotation.y = right
  function fillPicture(g, image, w, h) {
    const ratio = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const a = image.naturalWidth * ratio,
      b = image.naturalHeight * ratio
    g.fillStyle = '#efe7d4'
    g.fillRect(0, 0, w, h)
    g.drawImage(image, (w - a) / 2, (h - b) / 2, a, b)
  }
  function paintCover(g, card, w, h) {
    g.fillStyle = '#153b42'
    g.fillRect(0, 0, w, h)
    if (card.image) {
      fillPicture(g, card.image, w, h)
    } else {
      g.textAlign = 'center'
      g.fillStyle = '#ffbf71'
      g.font = 'bold 44px monospace'
      g.fillText(card.year, w * 0.5, h * 0.305, w * 0.86)
      g.fillStyle = '#fffcdb'
      g.font = 'bold 78px sans-serif'
      g.fillText(card.title, w * 0.5, h * 0.64, w * 0.91)
    }
    g.fillStyle = 'rgba(0,24,46,.1)'
    for (let i = 0; i < h; i += 6) g.fillRect(0, i, w, 1)
    const sheen = g.createLinearGradient(0, 0, 0, h)
    sheen.addColorStop(0, 'rgba(255,255,245,.18)')
    sheen.addColorStop(0.45, 'rgba(255,255,245,0)')
    sheen.addColorStop(1, 'rgba(0,28,31,.19)')
    g.fillStyle = sheen
    g.fillRect(0, 0, w, h)
  }
  function dateNote(g, stop, w, h) {
    g.fillStyle = '#ffdf9d'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ab4426'
    g.beginPath()
    g.arc(0.5 * w, 31, 19, 0, TAU)
    g.fill()
    g.textAlign = 'center'
    g.font = 'italic bold 119px serif'
    g.fillStyle = '#46312a'
    g.fillText(stop.year, w * 0.5, h * (stop.place ? 0.58 : 0.69), w * 0.85)
    g.font = 'bold 57px sans-serif'
    g.fillText(stop.place, w * 0.5, h * 0.868, w * 0.86)
  }
  const dusk = { value: 0 },
    second = { value: 0 }
  // Reproject the window, including its muntins, onto the warm side of the
  // interior. Keep the edges soft and the occlusion around the furniture.
  const plaster = model.root.children[0].material
  const contact = plaster.onBeforeCompile
  plaster.onBeforeCompile = (shader) => {
    contact(shader)
    shader.uniforms.dusk = dusk
    shader.fragmentShader =
      'uniform float dusk;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 locationInRoom=(islandPos-vec3(64.,9.,52.))/12.;
 float depth=locationInRoom.z+3.22;
 vec2 ray=locationInRoom.xy+vec2(.46,.642)*depth;
 vec2 edge=abs(ray-vec2(1.18,2.91));
 float spread=.055+max(depth,0.)*.019;
 vec2 lit=1.-smoothstep(vec2(1.8,1.21)-spread,vec2(1.8,1.21)+spread,edge);
 float panes=smoothstep(.018,.112+spread,min(abs(edge.x-.98),edge.x))*
 smoothstep(.016,.112+spread,abs(ray.y-3.415));
 float beam=lit.x*lit.y*(.17+.83*panes)*smoothstep(.312,1.43,depth)*smoothstep(-.01,.021,locationInRoom.y);
 float warm=beam*(1.-dusk);
 outgoingLight*=vec3(.931,.927,.942)+vec3(.35,.294,.17)*warm;
 outgoingLight+=vec3(.108,.065,.022)*warm*(.68+.32*normalOffset.y);
 outgoingLight+=vec3(.012,.039,.091)*beam*dusk;
 #include <opaque_fragment>`
      )
  }
  const hats = [],
    corners = [],
    dimensions = [],
    detail = []
  function glowAt(p, r, g, type) {
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      hats.push(...p)
      corners.push(x, y)
      dimensions.push(r, g)
      detail.push(type, random())
    }
  }
  lights.forEach((p) => glowAt(p, 0.349, 0.19, 0))
  glowAt([-0.54, 2.411, -1.97], 0.726, 0.073, 1)
  glowAt([0.734, 1.985, -1.92], 0.69, 0.025, 2)
  for (let i = 0; i < 46; i++)
    glowAt(
      [-2.381 + random() * 5.55, 0.739 + random() * 3.38, -2.247 + random() * 4],
      0.015 + random() * 0.014,
      0.04,
      3
    )
  const haze = new T.BufferGeometry()
  for (const [key, data, size] of [
    ['position', hats, 3],
    ['corner', corners, 2],
    ['sizing', dimensions, 2],
    ['kind', detail, 2]
  ])
    haze.setAttribute(key, new T.Float32BufferAttribute(data, size))
  const shimmer = new T.ShaderMaterial({
    uniforms: { dusk, second },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute vec2 corner,sizing,kind;
 uniform float second;
 varying vec2 v;
 varying float k,phase;
 void main(){
 v=corner;k=kind.x;phase=position.y*96.+position.z*5.;
 vec3 p=position;
 if(k>2.5)p+=vec3(.155*sin(second*.58+phase),.183*sin(.441*second+phase),.091*cos(.44*second+phase));
 vec4 eye=modelViewMatrix*vec4(p,1.);
 eye.xyz+=vec3(corner*sizing.x,sizing.y);
 gl_Position=projectionMatrix*eye;
 }`,
    fragmentShader: `
 uniform float dusk,second;
 varying vec2 v;
 varying float k,phase;
 void main(){
 float r=dot(v,v);
 float intensity=.77*exp(-5.*r);
 vec3 tint=vec3(1.,.485,.117);
 if(k<.5){intensity+=.9*(1.-smoothstep(.016,.032,r));intensity*=.28+.85*dusk;tint+=vec3(.0,.26,.425)*exp(-31.*r);}
 else if(k<1.5)intensity*=.21+.55*dusk;
 else if(k<2.5){intensity*=.06+.46*dusk;tint=vec3(.12,.791,1.);}
 else{intensity*=.73+.59*sin(second*.61+phase);tint=mix(vec3(1.,.902,.638),vec3(.77,.676,.335),dusk);}
 gl_FragColor=vec4(tint,intensity);
 }`
  })
  scene.add(new T.Mesh(haze, shimmer))
  // A visitor who steps into the model sees the inside of the room, including
  // the ceiling. Cut these pieces away in the tabletop view.
  const enclosure = new T.Mesh(
    new T.BoxGeometry(7.79, 4.72, 6.93),
    new T.MeshLambertMaterial({ color: 0xf6d7af, side: T.BackSide })
  )
  enclosure.position.set(0, 2.344, 0)
  scene.add(enclosure)
  const skyLight = new T.HemisphereLight(0xfff9ee, 0xe4deff, 1.67)
  const sun = new T.DirectionalLight(0xfff0d7, 1.88)
  sun.position.set(5.6, 9.2, 4.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6.9, bottom: -5.4, near: 0.1, far: 30 })
  sun.shadow.normalBias = 0.014
  sun.shadow.bias = -0.00031
  sun.shadow.radius = 4.5
  const bounce = new T.DirectionalLight(0xffdfa8, 0.939)
  bounce.position.set(-3, 4.1, -4.6)
  const lamp = new T.PointLight(0xffb350, 1.82, 5.4, 1.65)
  lamp.position.set(-0.527, 2.244, -1.769)
  const shelfLight = new T.PointLight(0xffbd60, 0.21, 5.02, 1.653)
  shelfLight.position.set(-2.15, 3.52, 0.484)
  const screen = new T.PointLight(0x59daea, 0.135, 2.48, 1.401)
  screen.position.set(0.784, 1.93, -1.57)
  scene.add(skyLight, sun, bounce, lamp, shelfLight, screen)
  return {
    root: model.root,
    tick(t, { night = 0, eye, card, postcard, picture }) {
      waves.visible = !picture
      print.update(picture, fillPicture)
      print.panel.material.color.setRGB(0.92 - 0.57 * night, 0.88 - 0.5 * night, 0.82 - 0.361 * night)
      monitor.update(card, paintCover)
      label.update(postcard, dateNote)
      enclosure.visible = !!eye
      model.tick(t)
      dusk.value = night
      second.value = t
      seaside.material.uniforms.dusk.value = night
      seaside.material.uniforms.clock.value = t
      skyLight.color.set(0xfff9ee).lerp(new T.Color(0x90afff), night)
      skyLight.groundColor.set(0xe4deff).lerp(new T.Color(0x7885be), night)
      sun.color.set(0xffefd1).lerp(new T.Color(0x91b1ff), night)
      bounce.color.set(0xffdfa8).lerp(new T.Color(0x7a91ff), night)
      skyLight.intensity = 1.51 - night * 0.86
      sun.intensity = 1.849 - night * 1.276
      bounce.intensity = 1.101 + night * 0.26
      lamp.intensity = 0.49 + night * (4.416 + 0.087 * sin(t * 2.1))
      shelfLight.intensity = 0.15 + night * 2.29
      screen.intensity = 0.09 + night * 0.398
    },
    dispose() {
      monitor.dispose()
      label.dispose()
      print.dispose()
      enclosure.geometry.dispose()
      enclosure.material.dispose()
      haze.dispose()
      shimmer.dispose()
      seaside.geometry.dispose()
      seaside.material.dispose()
      model.dispose()
    }
  }
}

// The still renderer, keyboard navigation and WebGL camera share one set of landmarks.
// A camera faces the origin from +Z, then moves by yaw (y) and elevation (p).
;(() => {
  const views = {
    room: {
      name: ['午后工作室', 'The studio'],
      frame: [11, 9.6],
      interior: [1200, 800],
      picture: { center: [-3.432, 2.962, -0.32], w: 1.2, h: 1.27 },
      home: [0.686, 0.46, 0, 2.1, 0, 1],
      limits: [0.18, 1.35, 0.2, 0.82],
      // Eye, look-at point and vertical lens angle for the interior tour.
      walk: {
        home: [3.68, 1.865, 3.274, -0.506, 0.967, -0.925, 57.3],
        work: [1.3, 2.411, 0.515, 0.768, 1.905, -2.07, 52],
        journey: [-1.354, 2.923, -0.605, -2.165, 3.024, -3.07, 54],
        methods: [-0.056, 2.183, 2.475, -3.045, 1.998, 1.76, 66],
        about: [3.539, 1.3, 2.923, 2.186, 0.736, 1.643, 57]
      },
      targets: {
        work: { point: [0.76, 2, -2.14], view: [0.29, 0.29, 0.85, 1.92, -2.14, 1.86] },
        journey: { point: [-2.16, 3.03, -3.07], view: [0.26, 0.235, -1.76, 2.91, -2.35, 2.12] },
        methods: { point: [-3.02, 2.31, 1.92], view: [1.31, 0.25, -2.5, 2.05, 1.72, 1.97] },
        about: { point: [2.25, 0.72, 1.52], view: [0.89, 0.35, 1.64, 0.94, 1.04, 1.99] }
      }
    },
    orbit: {
      name: ['轨道年表', 'Orbits'],
      frame: [11, 9.2],
      home: [0, 0, 0, 0, 0, 1],
      limits: [-9, 9, -0.85, 0.85]
    },
    tape: {
      name: ['随身听', 'Tape deck'],
      frame: [11, 8.2],
      home: [0.275, 0.33, 0, 2.74, 0, 1],
      limits: [-0.7, 0.7, -0.41, 0.72],
      targets: {
        prev: { point: [-3.035, 0.79, 1.17] },
        play: { point: [-1.166, 0.79, 1.17] },
        next: { point: [0.706, 0.79, 1.17] },
        volume: { point: [2.96, 4.141, 1.314] }
      }
    }
  }
  function project(id, point, view = views[id].home) {
    const [yaw, pitch, tx, ty, tz, zoom] = view
    const [w, h] = views[id].frame
    const x = point[0] - tx,
      y = point[1] - ty,
      z = point[2] - tz
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const dx = ((c * x - s * z) * zoom) / w,
      dy = ((Math.cos(pitch) * y - Math.sin(pitch) * (s * x + c * z)) * zoom) / h
    return [50 + 100 * dx, 50 - 100 * dy]
  }
  // Perspective coordinates for the pre-rendered room. These stay usable even
  // when a device cannot create a WebGL context or has no 3D library at all.
  function interiorCamera() {
    const [x, y, z, u, v, w, fov] = views.room.walk.home
    const [width, height] = views.room.interior
    const yaw = Math.atan2(x - u, z - w),
      pitch = Math.atan2(y - v, Math.hypot(x - u, z - w))
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      a = Math.cos(pitch),
      b = Math.sin(pitch)
    const eye = [x, y, z],
      across = [c, 0, -s],
      up = [-s * b, a, -c * b],
      forward = [-s * a, -b, -c * a]
    const horizontal = (fov / 61.9) * 0.98,
      vertical = (horizontal * height) / width
    function project(point) {
      const delta = point.map((p, i) => p - eye[i])
      const dot = (axis) => axis.reduce((sum, n, i) => sum + delta[i] * n, 0)
      const depth = dot(forward)
      return [50 + (50 * dot(across)) / depth / horizontal, 50 - (50 * dot(up)) / depth / vertical, depth]
    }
    function ray(x, y) {
      const r = (2 * x - 1) * horizontal,
        t = (1 - 2 * y) * vertical
      return [eye, forward.map((n, i) => n + r * across[i] + t * up[i])]
    }
    return { project, ray }
  }
  // Map the first public cover onto the oblique wall in an offline still.
  // Each corner carries camera depth so the far edge also scales correctly.
  const interior = interiorCamera()
  function printTransform(inside, width, height) {
    const {
      center: [x, y, z],
      w,
      h
    } = views.room.picture
    function corner(dx, dy) {
      const p = [x, y + dy * h, z - dx * w]
      const [u, v, depth = 1] = inside ? interior.project(p) : project('room', p)
      return [(u * width) / 100, (v * height) / 100, depth]
    }
    const [a, b, start] = corner(-0.5, 0.5)
    function column([u, v, d], length) {
      const q = d / start
      return [(u * q - a) / length, (v * q - b) / length, 0, (q - 1) / length]
    }
    return [
      ...column(corner(0.5, 0.5), w * 300),
      ...column(corner(-0.5, -0.5), h * 300),
      0,
      0,
      1,
      0,
      a,
      b,
      0,
      1
    ]
  }
  // Use simple pick volumes rather than testing every book spine on each
  // pointer move. The closest visible object wins if two silhouettes cross.
  const volumes = {
    picture: [
      [-3.48, 2.325, -0.92],
      [-3.416, 3.599, 0.28]
    ],
    work: [
      [-1.52, 1.07, -2.91],
      [2.99, 2.58, -1.491]
    ],
    journey: [
      [-3.36, 2.051, -3.141],
      [-1.041, 3.901, -2.761]
    ],
    methods: [
      [-3.61, 0.103, 0.781],
      [-2.807, 3.366, 3.014]
    ],
    about: [
      [1.383, 0.102, 0.786],
      [3.043, 1.224, 2.283]
    ]
  }
  function roomRay(x, y, pose = views.room.home) {
    const [yaw, pitch, tx, ty, tz, zoom] = pose
    const [w, h] = views.room.frame
    const u = ((x - 0.5) * w) / zoom,
      v = ((0.5 - y) * h) / zoom
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      a = Math.cos(pitch),
      b = Math.sin(pitch)
    return [
      [tx + c * u - s * b * v + 23 * s * a, ty + v * a + 23 * b, tz - s * u - c * b * v + 23 * c * a],
      [-s * a, -b, -c * a]
    ]
  }
  function roomHit([start, dir], allowed = Object.keys(volumes)) {
    let distance = Infinity,
      hit = null
    for (const id of allowed) {
      const [lo, hi] = volumes[id]
      let near = 0,
        far = Infinity
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dir[k]) < 1e-8) {
          if (start[k] < lo[k] || start[k] > hi[k]) {
            far = -1
            break
          }
          continue
        }
        const a = (lo[k] - start[k]) / dir[k],
          b = (hi[k] - start[k]) / dir[k]
        near = Math.max(near, Math.min(a, b))
        far = Math.min(far, Math.max(a, b))
      }
      if (near <= far && near < distance) {
        hit = id
        distance = near
      }
    }
    return hit
  }
  Object.assign(OYW, { views, project, roomHit, roomRay, interior, printTransform, models: {} })
})()

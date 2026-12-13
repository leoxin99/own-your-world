;(() => {
  const T = OYWThree
  const home = { yaw: 0.341, pitch: 0.432 }
  // Keep the waterline and the moving skyline inside a 1.32 viewport.
  // This only sets the starting frame. A visitor can still zoom into details.
  function fit(yaw, pitch) {
    const sx = Math.sin(yaw),
      cz = Math.cos(yaw),
      c = Math.cos(pitch),
      s = Math.sin(pitch)
    const water = 2.49 * c + (4.09 + 1.12 * sx * sx) * s
    const gull = 2.86 * c + (3.02 * sx - 0.7 * cz + 0.76) * s
    const kite = 2.37 * c + (-3.08 * sx + 1.59 * cz + 0.23) * s + 0.71
    const cloud = 1.05 * c + 4.57 * s
    const far = 3.73 * c + 2.91 * s
    const distance = 1 - Math.cos(yaw - home.yaw)
    const stars = 4.04 + Math.min(0.7, distance * 0.46) + Math.max(0, pitch - 0.43) * 1.04
    const edge = Math.max(water, gull, kite, cloud, Math.min(stars, far))
    return Math.min(1, 4.075 / edge)
  }
  function stage(canvas) {
    const renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power'
    })
    renderer.setClearColor(0, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.outputColorSpace = T.SRGBColorSpace
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-5.4, 5.4, 4.08, -4.08, 0.1, 100)
    const sky = new T.HemisphereLight('#fff9f0', '#d7e0ff', 1.69)
    scene.add(sky)
    const sun = new T.DirectionalLight('#fff1d8', 1.93)
    sun.position.set(-6.4, 10, 5.4)
    sun.castShadow = true
    sun.shadow.mapSize.set(1536, 1536)
    Object.assign(sun.shadow.camera, { left: -5.8, right: 5.8, top: 6.3, bottom: -5.3, near: 0.2, far: 30 })
    sun.shadow.normalBias = 0.018
    sun.shadow.bias = -0.00032
    sun.shadow.radius = 6.2
    const rim = new T.DirectionalLight('#ffe6bc', 0.81)
    rim.position.set(2.7, 4.1, -4.5)
    const fill = new T.DirectionalLight('#cde5ff', 0.783)
    fill.position.set(7, 3, 4)
    scene.add(sun, rim, fill)
    const target = new T.Vector3(0, 2.068, 0)
    let current,
      id,
      shadowTime = -1
    function resize(w, h, ratio) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
      const width = Math.max(11.02, (8.34 * w) / h)
      camera.right = width / 2
      camera.left = -width / 2
      camera.top = (width * h) / w / 2
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
    }
    function set(place, figure = 'traveler') {
      if (place === id && current.figure === figure) return
      const next = OYWIsland(place, figure)
      next.figure = figure
      if (current) {
        scene.remove(current.root)
        current.dispose()
      }
      current = next
      renderer.shadowMap.needsUpdate = true
      scene.add(current.root)
      id = place
    }
    function render(t, yaw = home.yaw, pitch = home.pitch, zoom = 1) {
      current.tick(t)
      // Most of the island never moves. Refresh distant shadow details sparingly.
      if (Math.abs(t - shadowTime) > (id === 'mill' ? 0.095 : 0.26)) {
        renderer.shadowMap.needsUpdate = true
        shadowTime = t
      }
      zoom *= fit(yaw, pitch)
      const d = 22 * Math.cos(pitch)
      camera.position.set(d * Math.sin(yaw), target.y + 22 * Math.sin(pitch), d * Math.cos(yaw))
      camera.lookAt(target)
      if (zoom !== camera.zoom) {
        camera.zoom = zoom
        camera.updateProjectionMatrix()
      }
      renderer.render(scene, camera)
    }
    function dispose() {
      current?.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    }
    return { resize, set, render, dispose, home }
  }
  stage.fit = fit
  globalThis.OYWStage = stage
})()

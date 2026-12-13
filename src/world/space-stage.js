// Thin, shared renderer for the interactive front pages. All models own their
// materials and their lighting. No global scene state survives a switch.
;(() => {
  const T = OYWThree
  // Shift selected materials on the hue wheel, preserving lighter and
  // darker shades. Neutral accents make the enamel nearly monochrome.
  function dyes(id, accent) {
    if (!accent) return (c) => c
    const swatch = (c) => new T.Color(c).getHSL({}, T.SRGBColorSpace)
    const target = swatch(accent),
      reference = swatch(id === 'orbit' ? 0x5beace : 0xff5622)
    return (c) => {
      const { h, s, l } = swatch(c)
      return new T.Color()
        .setHSL(h + target.h - reference.h, s * (0.12 + 0.88 * target.s), l, T.SRGBColorSpace)
        .getHex()
    }
  }
  function stage(canvas, id, accent) {
    const view = OYW.views[id]
    const [w, h] = view.frame
    const renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power'
    })
    renderer.setClearColor(0, 0)
    renderer.outputColorSpace = T.SRGBColorSpace
    renderer.shadowMap.enabled = id !== 'orbit'
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 110)
    const lens = new T.PerspectiveCamera(62, w / h, 0.04, 72)
    const model = OYW.models[id](scene, dyes(id, accent))
    scene.add(model.root)
    let dirty = true,
      fence
    const gl = renderer.getContext()
    // Keep at most one frame in flight on slow and software WebGL devices.
    // A status check never blocks the main thread or waits for a GPU readback.
    function available() {
      if (!fence) return true
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return false
      gl.deleteSync(fence)
      fence = null
      return true
    }
    function resize(width, height, ratio = 1) {
      lens.aspect = width / height
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
    }
    function render(t, pose = view.home, state = {}) {
      const [yaw, pitch, x, y, z, zoom] = pose
      const d = 25 * Math.cos(pitch)
      camera.position.set(x + d * Math.sin(yaw), y + 25 * Math.sin(pitch), z + d * Math.cos(yaw))
      camera.lookAt(x, y, z)
      if (zoom !== camera.zoom) {
        camera.zoom = zoom
        camera.updateProjectionMatrix()
      }
      if (state.eye) {
        const [a, b, c, u, v, w, fov] = state.eye
        lens.position.set(a, b, c)
        lens.lookAt(u, v, w)
        // The narrower mobile viewport can pan across the room.
        lens.fov = Math.min(
          91,
          Math.max(43, (360 / Math.PI) * Math.atan(((fov / 61.9) * 0.98) / Math.max(0.878, lens.aspect)))
        )
        lens.rotateY(state.look?.[0] || 0)
        lens.rotateX(state.look?.[1] || 0)
        lens.updateProjectionMatrix()
      }
      model.tick(t, state, state.eye ? lens : camera)
      if (dirty) {
        renderer.shadowMap.needsUpdate = true
        dirty = false
      }
      renderer.render(scene, state.eye ? lens : camera)
      if (state.limitQueue && gl.fenceSync) {
        fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        gl.flush()
      }
    }
    function ray(x, y) {
      const origin = lens.position.clone()
      const diff = new T.Vector3(2 * x - 1, 1 - 2 * y, 0.5).unproject(lens).sub(origin).normalize()
      return [origin.toArray(), diff.toArray()]
    }
    function insidePoint(point) {
      const v = new T.Vector3(...point).project(lens)
      return [(v.x + 1) * 50, (1 - v.y) * 50, v.z < 1 && v.z > -1]
    }
    function dispose() {
      if (fence) gl.deleteSync(fence)
      model.dispose()
      scene.traverse((o) => o.shadow?.dispose())
      // The canvas can pass from a 2D cover texture to the next scene's
      // volume textures. WebKit rejects texImage3D while flipY is still set.
      if (!gl.isContextLost()) renderer.resetState()
      renderer.dispose()
    }
    return { resize, render, dispose, ray, insidePoint, available, model, renderer }
  }
  OYW.spaceStage = stage
})()

// An ephemeral sign on a physical object. Only this visitor's browser paints
// the already-public site text and locally embedded project artwork to it.
;(() => {
  const T = OYWThree
  function sign(scene, at, w, h, width, angle = 0) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = Math.round((width * h) / w)
    const ctx = canvas.getContext('2d')
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    panel.position.set(...at)
    panel.rotation.z = angle
    panel.visible = false
    scene.add(panel)
    let last
    function update(data, paint) {
      if (data === last) return
      last = data
      panel.visible = !!data
      if (!data) return
      ctx.save()
      paint(ctx, data, canvas.width, canvas.height)
      ctx.restore()
      map.needsUpdate = true
    }
    function dispose() {
      map.dispose()
      panel.material.dispose()
      panel.geometry.dispose()
      last = null
    }
    return { update, dispose, panel }
  }
  OYW.sign = sign
})()

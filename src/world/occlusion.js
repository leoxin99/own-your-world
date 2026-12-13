// A small occupancy volume gives the model soft contact shadows at every angle.
// It is built once per island, independent of the drawing resolution.
;(() => {
  const W = 128,
    H = 88,
    D = 104,
    scale = 12,
    N = W * H * D,
    plane = W * H
  const glsl = 'vec3(128.,88.,104.)'
  function occupancy(root) {
    const field = new Uint8Array(N)
    const row = new Float32Array(9)
    for (const obj of root.children) {
      if (!obj.castShadow || ['balloon', 'sails', 'eyes', 'sailboat'].includes(obj.name)) continue
      const geo = obj.geometry,
        pos = geo.attributes.position.array,
        idx = geo.index.array
      const ox = W / 2 + obj.position.x * scale,
        oy = 9 + obj.position.y * scale,
        oz = D / 2 + obj.position.z * scale
      for (let j = 0; j < idx.length; j += 3) {
        for (let a = 0; a < 3; a++) {
          const i = idx[j + a] * 3
          row[a * 3] = pos[i] * scale + ox
          row[a * 3 + 1] = pos[i + 1] * scale + oy
          row[a * 3 + 2] = pos[i + 2] * scale + oz
        }
        const ax = row[0],
          ay = row[1],
          az = row[2]
        const bx = row[3] - ax,
          by = row[4] - ay,
          bz = row[5] - az
        const cx = row[6] - ax,
          cy = row[7] - ay,
          cz = row[8] - az
        const rows = Math.ceil(Math.max(Math.abs(bx), Math.abs(by), Math.abs(bz)) * 1.34)
        const columns = Math.ceil(Math.max(Math.abs(cx), Math.abs(cy), Math.abs(cz)) * 1.34)
        for (let v = 0; v <= rows; v++) {
          const y = rows === 0 ? 0 : v / rows
          const x0 = ax + y * bx,
            y0 = ay + y * by,
            z0 = az + y * bz
          const count = Math.ceil(columns * (1 - y))
          const dx = count ? (1 - y) / count : 0
          for (let u = 0; u <= count; u++) {
            const x = u * dx
            field[((x0 + x * cx) | 0) + ((y0 + x * cy) | 0) * W + ((z0 + x * cz) | 0) * plane] = 255
          }
        }
      }
    }
    return field
  }
  function soften(src, dst, stride) {
    for (let i = stride; i < N - stride; i++)
      dst[i] = (src[i - stride] + 2 * src[i] + src[i + stride] + 2) >> 2
  }
  function addOcclusion(root, material) {
    const T = OYWThree,
      a = occupancy(root),
      b = new Uint8Array(N),
      pixels = new Uint8Array(N * 2)
    for (const d of [1, 2, 3]) {
      for (const stride of [d, d * W, d * plane]) {
        soften(a, b, stride)
        soften(b, a, stride)
      }
      if (d === 2) continue
      for (let i = 0; i < N; i++) pixels[i * 2 + (d === 1 ? 0 : 1)] = a[i]
    }
    const tex = new T.Data3DTexture(pixels, W, H, D)
    tex.format = T.RGFormat
    tex.minFilter = tex.magFilter = T.LinearFilter
    tex.needsUpdate = true
    material.onBeforeCompile = (shader) => {
      const shared = 'varying vec3 islandPos; varying vec3 islandNormal;\n'
      shader.uniforms.occupancy = { value: tex }
      shader.vertexShader =
        shared +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        islandPos = (modelMatrix * vec4(transformed,1.)).xyz * 12. + vec3(64.,9.,52.);
        islandNormal = mat3(modelMatrix) * objectNormal;`
        )
      shader.fragmentShader =
        shared +
        'uniform highp sampler3D occupancy;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 normalOffset = normalize(islandNormal);
        float nearAO = texture(occupancy,(islandPos+normalOffset*1.7)/${glsl}).r;
        float farAO = texture(occupancy,(islandPos+normalOffset*3.9)/${glsl}).g;
        float contact = max(0.,nearAO-.15)*.82 + max(0.,farAO-.067)*1.39;
        diffuseColor.rgb *= 1. - min(.55,contact)*vec3(1.,.94,.78);`
        )
    }
    return tex
  }
  globalThis.OYWOcclusion = addOcclusion
})()

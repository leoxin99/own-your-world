// A one-file, uncompressed ZIP. The fixed filename cannot contain a path.
;(() => {
  function siteArchive(html) {
    const encode = (s) => new TextEncoder().encode(s)
    const bytes = encode(html),
      name = encode('index.html')
    const table = Uint32Array.from({ length: 256 }, (_, c) => {
      for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      return c >>> 0
    })
    let crc = 0xffffffff
    for (const c of bytes) crc = (crc >>> 8) ^ table[(crc ^ c) & 255]
    crc = (crc ^ 0xffffffff) >>> 0
    const localSize = 30 + name.length + bytes.length,
      centralSize = 46 + name.length
    const file = new Uint8Array(localSize + centralSize + 22)
    const view = new DataView(file.buffer)
    let offset = 0
    const short = (n) => {
      view.setUint16(offset, n, true)
      offset += 2
    }
    const long = (n) => {
      view.setUint32(offset, n, true)
      offset += 4
    }
    function writeHeader() {
      short(20)
      short(0)
      short(0)
      short(0)
      short(0x21)
      long(crc)
      long(bytes.length)
      long(bytes.length)
      short(name.length)
      short(0)
    }
    long(0x04034b50)
    writeHeader()
    file.set(name, offset)
    offset += name.length
    file.set(bytes, offset)
    offset += bytes.length
    long(0x02014b50)
    short(20)
    writeHeader()
    short(0)
    short(0)
    short(0)
    long(0)
    long(0)
    file.set(name, offset)
    offset += name.length
    long(0x06054b50)
    short(0)
    short(0)
    short(1)
    short(1)
    long(centralSize)
    long(localSize)
    short(0)
    return file
  }
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const a = document.createElement('a')
    a.download = name
    a.href = url
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  async function photo(file) {
    if (!['image/webp', 'image/png', 'image/jpeg'].includes(file.type) || file.size > 12 * 1024 * 1024)
      throw new Error('选择 12 MiB 以内的 JPG、PNG 或 WebP / Select a JPG, PNG or WebP under 12 MiB')
    const url = URL.createObjectURL(file)
    const img = new Image()
    try {
      img.src = url
      await img.decode()
      const w = img.naturalWidth,
        h = img.naturalHeight
      if (!w || !h || w * h > 50000000) throw new Error()
      const scale = Math.min(1, 1440 / Math.max(w, h))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      let data = canvas.toDataURL('image/webp', 0.84)
      if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', 0.85)
      if (!OYW.safeImage(data)) throw new Error()
      return data
    } catch {
      throw new Error('请换一张较小的有效图片 / Please use a smaller, valid image')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  async function copy(text, field) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      if (!field) return false
      field.focus()
      field.select()
      try {
        return document.execCommand('copy')
      } catch {
        return false
      }
    }
  }
  Object.assign(OYW, { siteArchive, download, photo, copy })
})()

// Shared publishing path. No network calls, CSS imports, or remote fonts.
;(() => {
  const { page, check, choose, escape, review, json } = OYW
  const b64 = (bytes) => {
    if (typeof btoa === 'function') return btoa(String.fromCharCode(...bytes))
    return Buffer.from(bytes).toString('base64')
  }
  async function sha(text) {
    if (!globalThis.crypto?.subtle)
      throw new Error(
        '请在 HTTPS、本机 localhost 或浏览器本地文件中使用导出。 / Use HTTPS, localhost or a local browser file to export.'
      )
    const data = new TextEncoder().encode(text)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return "'sha256-" + b64(new Uint8Array(digest)) + "'"
  }
  const sectionKeys = [
    'base',
    'media',
    'runtime',
    'spaces',
    'spaceCss',
    'audio',
    'portfolio',
    'engine',
    'kit',
    'spaceStage',
    'room',
    'orbit',
    'tape',
    'islands',
    'license',
    'studio',
    'studioCss'
  ]
  function readAssets(doc) {
    const assets = {}
    for (const id of sectionKeys) assets[id] = doc.getElementById('asset-' + id)?.textContent || ''
    return assets
  }
  function mediaFor(d, css, demo) {
    if (demo) return css
    if (OYW.immersive(d.hero))
      return css
        .split('\n')
        .filter(
          (line) =>
            line.startsWith('[data-still="' + d.hero + '"') ||
            (d.hero === 'room' && line.startsWith('[data-still="room-'))
        )
        .join('\n')
    if (d.hero !== 'world') return ''
    const places = new Set(d.journey.map((s) => s.scene))
    if (!places.size) places.add(d.scene)
    return css
      .split('\n')
      .filter(
        (line) =>
          line.startsWith('[data-figure="' + d.figure + '"]') &&
          places.has(line.match(/data-scene="(\w+)"/)?.[1])
      )
      .join('\n')
  }
  const cleanText = (s) => s.replace(/\r\n?/g, '\n')
  async function documentFor(input, assets, { demo = false } = {}) {
    const d = check(input)
    const alerts = review(d)
    if (alerts.length) throw new Error(alerts.join(' · '))
    const title = escape(
      [choose(d.profile.name, d.first), choose(d.profile.role, d.first)].filter(Boolean).join(' · ')
    )
    const styles = { base: assets.base, media: mediaFor(d, assets.media, demo) }
    const scripts = { runtime: assets.runtime }
    const space = demo || OYW.immersive(d.hero)
    const islands = demo || d.hero === 'world'
    const play = demo || d.motion !== 'still'
    if (space) {
      styles.spaceCss = assets.spaceCss
      scripts.spaces = assets.spaces
      if (demo || d.hero === 'tape') scripts.audio = assets.audio
    }
    if (play && (space || islands)) {
      scripts.engine = assets.engine
      if (demo || d.hero !== 'orbit') scripts.kit = assets.kit
      if (space) {
        scripts.spaceStage = assets.spaceStage
        for (const key of ['room', 'orbit', 'tape']) if (demo || d.hero === key) scripts[key] = assets[key]
      }
    }
    scripts.portfolio = assets.portfolio
    if (play && islands) scripts.islands = assets.islands
    if (demo) {
      scripts.studio = assets.studio
      styles.studioCss = assets.studioCss
    }
    let scriptTags = '',
      hashes = []
    for (const [id, source] of Object.entries(scripts)) {
      const text = cleanText(source).replace(/<\/script/gi, '<\\/script')
      if (!text.trim()) continue
      hashes.push(await sha(text))
      scriptTags += '<script id="asset-' + id + '">' + text + '<\/script>\n'
    }
    const styleTags = Object.entries(styles)
      .map(([id, s]) => (s ? '<style id="asset-' + id + '">' + s + '<\/style>' : ''))
      .join('\n')
    const csp =
      "default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src " +
      hashes.join(' ') +
      "; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    const favicon =
      'data:image/svg+xml,' +
      encodeURIComponent(
        OYW.stamp
          .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" color="#193245" ')
          .replace('var(--accent)', '#ef592e')
      )
    const out = `<!doctype html>
<html lang="${d.first === 'zh' ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="${d.indexable ? 'index,follow' : 'noindex,nofollow'}">
<title>${title}${demo ? ' · Own Your World' : ''}</title>
<meta name="description" content="${escape(choose(d.profile.bio, d.first))}">
<meta name="theme-color" content="${OYW.themeFor(d)[5]}">
<link rel="icon" href="${favicon}">
${styleTags}
<noscript><style>.header-actions,.switch-world,.enter-studio,.space-tools,.hotspot,.related-piece,.year-orbit,.track-list,.track-heading,.deck-controls,.orbit-step,.room-back,.spot-tips,.album-link,.tools,.track,.visit,.filters,.site button[data-action],.foot-link,.work h3 button {display:none!important}.work h3{margin-top:.4em}.work details{margin-top:1em}.work summary{cursor:pointer;color:var(--accentText)}.work details p{white-space:pre-line}</style></noscript>
</head>
<body>
<div id="portfolio">${page(d, d.first, demo)}</div>
${demo ? '<aside id="editor" hidden></aside>' : ''}
<script type="application/json" id="profile-data" data-demo="${demo}">${json(d)}<\/script>
<script type="text/plain" id="asset-license">${assets.license}<\/script>
${scriptTags}</body></html>`
    if (new TextEncoder().encode(out).byteLength > 24 * 1024 * 1024)
      throw new Error('网页超过 24 MiB，请精简图片 / Reduce the image size')
    return out
  }
  Object.assign(OYW, { documentFor, readAssets })
})()

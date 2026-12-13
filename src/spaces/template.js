;(() => {
  const { escape: e, choose, icon, word, project, tag, cvAction, ext, views } = OYW
  const num = (n) => String(n).padStart(2, '0')
  const objectNames = {
    work: ['作品', 'Work', '书桌', 'Desk'],
    journey: ['经历', 'Journey', '照片墙', 'Postcards'],
    methods: ['技能', 'Skills', '书架', 'Bookshelf'],
    about: ['关于我', 'About', '橘猫', 'Ginger cat']
  }
  const planetColors = { beacon: 0, town: 1, forest: 2, mill: 3, stars: 4 }
  function spaceIcon(id) {
    const drawings = {
      room: `<path d="M6 23 22 9l16 14v16H7v-16" fill="var(--accent)"/><path d="m3 22 19-17 19 17M9 25v15h28V25M30 11V6h5v9" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 39V27c2-6 10-6 12 0v12Z" fill="var(--paper)"/><path d="m23 32 2-.4" stroke="currentColor" stroke-width="2"/>`,
      orbit: `<circle cx="21" cy="22" r="14" fill="var(--accent)"/><circle cx="21" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="21" cy="22" rx="22" ry="6" transform="rotate(-37 21 22)" fill="none" stroke="var(--paper)" stroke-width="4"/><ellipse cx="21" cy="22" rx="22" ry="6" transform="rotate(-37 21 22)" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 6v8m-4-4h8" stroke="currentColor" stroke-width="2"/>`,
      tape: `<g transform="rotate(-9 22 22)"><rect x="2" y="7" width="40" height="30" rx="4" fill="var(--accent)" stroke="currentColor" stroke-width="2.5"/><rect x="6" y="11" width="32" height="16" rx="2" fill="var(--paper)"/><rect x="9" y="16" width="26" height="10" rx="5" fill="currentColor"/><g fill="var(--paper)"><circle cx="15" cy="21" r="3"/><circle cx="29" cy="21" r="3"/></g><path d="m10 37 2-6h20l2 6" stroke="currentColor" stroke-width="2" fill="none"/></g>`
    }
    return `<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true" class="mark">${drawings[id]}</svg>`
  }
  function identity(d, lang) {
    const p = d.profile,
      cn = lang === 'zh',
      other = cn ? 'en' : 'zh'
    const name = choose(p.name, lang) || (cn ? '你的名字' : 'Your name')
    const alias = d.languages === 'both' && p.name[other] !== name ? p.name[other] : ''
    return `<h1 class="space-name${name.length > (cn ? 3 : 11) ? ' wide-name' : ''}"><span>${e(name)}</span>${alias ? `<em lang="${other}">${e(alias)}</em>` : ''}</h1>
      ${tag(choose(p.role, lang), 'space-role')}
      ${tag(choose(p.bio, lang), 'space-bio')}`
  }
  function links(d, lang) {
    const cn = lang === 'zh',
      work = !!d.works.length
    return `<div class="space-links">
      ${d.hero === 'room' ? `<button class="button enter-studio" data-walk="enter">${icon('room', 19)}${cn ? '走进房间' : 'Step inside'}</button>` : ''}
      ${work || d.journey.length ? `<a class="${d.hero === 'room' ? 'text-link room-direct' : 'button'}" href="${work ? '#work' : '#journey'}">${work ? (cn ? '浏览作品' : 'View work') : cn ? '查看经历' : 'Journey'}${icon('down', 17)}</a>` : ''}
      ${cvAction(d.profile, cn)}
    </div>`
  }
  function tools(d, lang) {
    const cn = lang === 'zh'
    const button = (what, symbol, label, hidden = true, cls = '') =>
      `<button type="button" data-cam="${what}" title="${label}" aria-label="${label}" class="icon-button ${cls}" ${hidden ? 'hidden' : ''}>${icon(symbol, 17)}</button>`
    return `<div class="space-tools">
      ${d.hero === 'room' ? button('night', 'moon', cn ? '切到夜晚' : 'Switch to night', false, 'light-switch') : ''}
      ${
        d.motion !== 'still'
          ? `
        <button data-cam="enable" class="small-button" hidden>${icon('hand', 15)}${cn ? '开启 3D' : 'Enable 3D'}</button>
        <span class="drag-note" hidden>${icon('hand', 15)} ${cn ? '拖动旋转' : 'Drag to rotate'}</span>
        ${button('pause', 'pause', cn ? '暂停动画' : 'Pause motion')}
        ${button('reset', 'reset', cn ? '视角复位' : 'Reset camera')}`
          : ''
      }
      <span class="sr-only" role="status" data-gl-status></span>
    </div>`
  }
  function model(d, lang, pins = '') {
    const id = d.hero,
      [w, h] = views[id].frame
    const label = word(views[id].name, lang)
    return `<div class="model-stage">
      <div class="model-frame" style="aspect-ratio:${w}/${h}">
        <div class="model-view" role="img" aria-label="${label}">
          <div class="still" data-still="${id}"></div>${id === 'room' ? '<div class="still" data-still="room-night"></div><div class="still" data-still="room-inside"></div><div class="still" data-still="room-inside-night"></div>' : ''}
        </div>
        ${pins}
      </div>
      ${tools(d, lang)}
    </div>`
  }
  function place(id, key) {
    const [x, y] = project(id, views[id].targets[key].point)
    return `left:${x.toFixed(4)}%;top:${y.toFixed(4)}%`
  }
  function availableRooms(d, lang) {
    return ['work', 'journey', 'methods', 'about'].filter((p) =>
      p === 'work'
        ? d.works.length
        : p === 'journey'
          ? d.journey.length
          : p === 'methods'
            ? choose(d.profile.skills, lang)
            : true
    )
  }
  function room(d, lang) {
    const cn = lang === 'zh'
    const pins = availableRooms(d, lang)
      .map((key) => {
        const names = objectNames[key]
        const label = word(names, lang)
        return `<button data-pin="${key}" class="hotspot room-pin" style="${place('room', key)}" aria-label="${word(names.slice(2), lang)} · ${label}" aria-controls="studio-panel"><span>${label}${icon('plus', 12)}</span><i></i></button>`
      })
      .join('')
    const options = ['home', ...availableRooms(d, lang)]
      .map(
        (key) =>
          `<button data-room="${key}" aria-pressed="${key === 'home'}">${key === 'home' ? (cn ? '全景' : 'Room') : word(objectNames[key], lang)}</button>`
      )
      .join('')
    return `<div class="walk-nav" hidden>
      <button class="walk-close" data-walk="exit">${icon('back', 18)}${cn ? '退出房间' : 'Leave room'}</button>
      <div role="group" class="walk-places" aria-label="${cn ? '参观路线' : 'Explore the room'}">${options}</div>
      <span class="walk-brand"><b>${e(choose(d.profile.name, lang))}</b>${cvAction(d.profile, cn)}</span>
    </div>
    <div class="room-copy">
      <div class="room-welcome">
        <p class="welcome">${OYW.rays}${cn ? '欢迎来我的工作室' : 'Welcome to my studio'}</p>
        ${identity(d, lang)}
        ${links(d, lang)}
      </div>
      <div id="studio-panel" class="room-panel" hidden></div>
    </div>
    ${model(d, lang, pins)}`
  }
  function roomPanel(d, lang, key, stop) {
    const cn = lang === 'zh',
      t = (v) => choose(v, lang),
      p = d.profile
    let body = ''
    if (key === 'work') {
      body = `<div class="studio-index">${d.works.map((w, i) => `<button data-work="${i}"><small>${e(w.year || num(i + 1))}</small><span>${e(t(w.title))}<small>${e(t(w.role) || word(OYW.kinds[w.kind], lang))}</small></span>${icon('out', 18)}</button>`).join('')}</div>`
    } else if (key === 'journey') {
      const s = d.journey[stop]
      body = `<div class="postcards" role="group" aria-label="${cn ? '经历年份' : 'Milestones'}">${d.journey.map((j, i) => `<button data-post="${i}" aria-pressed="${i === stop}" aria-label="${e(j.year + ' · ' + t(j.title))}">${e(j.year)}</button>`).join('')}</div>
        <div class="memory" aria-live="polite"><h3>${e(t(s.title))}</h3>${tag(t(s.place), 'where')}${tag(t(s.note))}${related(d, lang, s)}</div>`
    } else if (key === 'methods') {
      const skills = t(p.skills)
        .split(/\s*[·、,，\n]\s*/)
        .filter(Boolean)
      const roles = d.works
        .map((w, i) =>
          t(w.role)
            ? `<button data-work="${i}" class="text-link">${e(t(w.role))} ${icon('out', 15)}</button>`
            : ''
        )
        .filter(Boolean)
        .slice(0, 5)
      body = `<ul class="skills-list">${skills.map((s) => `<li>${e(s)}</li>`).join('')}</ul>${roles.length ? `<p class="where">${cn ? '在作品中看看' : 'In practice'}</p>${roles.join('')}` : ''}`
    } else {
      body = `${tag(t(p.about) || t(p.bio) || t(p.role) || t(p.name))}<div class="about-links">
        ${p.email ? `<a class="text-link" href="mailto:${e(p.email)}">${e(p.email)}</a>` : ''}
        ${ext(p.link, (cn ? '个人链接' : 'Elsewhere') + icon('out', 16))}${cvAction(p, cn)}</div>`
    }
    return `<button data-room="home" class="room-back">${icon('back', 18)}${cn ? '回到工作室' : 'Back to studio'}</button>
      <div class="panel-heading"><h2>${word(objectNames[key], lang)}</h2>
      <span>${word(objectNames[key].slice(2), lang)}</span></div>
      <div class="room-reading">${body}</div>
      <div class="room-jumps">${availableRooms(d, lang)
        .filter((r) => r !== key)
        .map((r) => `<button data-room="${r}">${word(objectNames[r], lang)}${icon('arrow', 14)}</button>`)
        .join('')}</div>`
  }
  function related(d, lang, s) {
    return d.works
      .map((w, i) =>
        s.year && s.year === w.year
          ? `<button class="text-link related-piece" data-work="${i}">${lang === 'zh' ? '同年作品' : 'Work'} · ${e(choose(w.title, lang))}${icon('out', 14)}</button>`
          : ''
      )
      .join('')
  }
  // Keep long biographies navigable without condensing multiple years into one label.
  function orbitPins(d, lang, index) {
    const n = d.journey.length
    if (!n) return ''
    const limit = 6,
      start = Math.floor(index / limit) * limit,
      len = Math.min(limit, n - start)
    const fixed = (v) => v.toFixed(3)
    const ticks = Array.from({ length: 84 }, (_, i) => {
      const a = (i * Math.PI) / 42,
        k = i % 7 === 0 ? 2.2 : 1
      return `<path d="M${fixed(50 + Math.cos(a) * 43.3)} ${fixed(50 + Math.sin(a) * 43.3)}l${fixed(-k * Math.cos(a))} ${fixed(-k * Math.sin(a))}"/>`
    }).join('')
    return `<svg aria-hidden="true" class="astral-path" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <ellipse cx="50" cy="50" rx="44" ry="44" stroke-width=".09"/><g stroke-width=".085">${ticks}</g></svg>
      ${d.journey
        .slice(start, start + len)
        .map((s, i) => {
          const a = (len === 1 ? 1.5 : 1.119 + (2 * i) / len) * Math.PI
          const x = 50 + Math.cos(a) * 44,
            y = 50 + Math.sin(a) * 44
          return `<button class="hotspot orbital" data-orbit="${start + i}" aria-pressed="${index === start + i}" aria-label="${e(s.year + ' · ' + choose(s.title, lang))}" style="left:${fixed(x)}%;top:${fixed(y)}%"><i></i><span>${e(s.year)}</span></button>`
        })
        .join('')}`
  }
  function orbitNote(d, lang, index) {
    const s = d.journey[index],
      cn = lang === 'zh',
      t = (v) => choose(v, lang)
    if (!s) return `${tag(t(d.profile.skills), 'space-role')}${tag(t(d.profile.about), 'space-bio')}`
    return `<div class="orbit-step"><span>${num(index + 1)} <b>/</b> ${num(d.journey.length)}</span>
      ${d.journey.length > 1 ? `<button class="icon-button" data-step="-1" aria-label="${cn ? '上一段经历' : 'Previous milestone'}">${icon('prev', 17)}</button><button class="icon-button" data-step="1" aria-label="${cn ? '下一段经历' : 'Next milestone'}">${icon('next', 17)}</button>` : ''}</div>
      <div aria-live="polite" class="orbit-chapter">
        <div class="orbit-calendar"><time>${e(s.year)}</time>${t(s.place) ? `<span>${icon('pin', 15)}${e(t(s.place))}</span>` : ''}</div>
        <h2>${e(t(s.title))}</h2>${tag(t(s.note))}${related(d, lang, s)}
      </div>`
  }
  function orbit(d, lang, index) {
    const has = d.journey.length > 0,
      cn = lang === 'zh'
    return `<div class="pilot">
      <div class="constellation-title"><i></i>${cn ? '轨道年表' : 'Orbital journal'}</div>
      ${identity(d, lang)}${links(d, lang)}
    </div>
    ${model(d, lang, has ? `<div class="year-orbit" role="group" aria-label="${cn ? '选择经历' : 'Choose a milestone'}">${orbitPins(d, lang, index)}</div>` : '')}
    <div class="star-log">${orbitNote(d, lang, index)}</div>`
  }
  function trackList(d, lang, index = 0) {
    const cn = lang === 'zh',
      t = (v) => choose(v, lang)
    if (!d.works.length)
      return `${tag(t(d.profile.skills), 'space-role')}${tag(t(d.profile.about), 'space-bio')}`
    return `<h2 class="track-heading">${cn ? '作品曲目' : 'Track list'}<small>${num(d.works.length)} ${cn ? '首' : 'tracks'}</small></h2>
      <div class="track-list">${d.works
        .map(
          (w, i) => `<div class="track-entry">
        <button class="track-name" data-track="${i}" aria-pressed="${index === i}">
          <span class="track-no">${i === index ? icon('audio', 20) : num(i + 1)}</span>
          <strong>${e(t(w.title))}</strong><small>${e(w.year)}</small>
        </button>
        ${index === i ? `<div class="track-info" aria-live="polite">${tag(t(w.intro) || t(w.role))}<button class="text-link" data-work="${i}">${cn ? '查看作品' : 'View project'}${icon('out', 16)}</button></div>` : ''}
      </div>`
        )
        .join('')}</div>`
  }
  function tape(d, lang) {
    const cn = lang === 'zh'
    const titles = {
      prev: cn ? '上一首' : 'Previous track',
      next: cn ? '下一首' : 'Next track',
      play: cn ? '播放合成配乐' : 'Play generated music',
      volume: cn ? '调节音量' : 'Change volume'
    }
    const controls = Object.keys(titles).filter((k) => d.works.length > 1 || !['prev', 'next'].includes(k))
    const hot = controls
      .map(
        (k) =>
          `<button class="hotspot transport" data-deck="${k}" style="${place('tape', k)}" title="${titles[k]}" aria-label="${titles[k]}"></button>`
      )
      .join('')
    const button = (id, symbol) =>
      controls.includes(id)
        ? `<button class="icon-button" data-deck="${id}" aria-label="${titles[id]}" title="${titles[id]}">${icon(symbol, 18)}</button>`
        : ''
    const pins = `<svg class="tape-display" viewBox="0 0 1100 820" aria-hidden="true"></svg>${hot}`
    return `<div class="album-header">${identity(d, lang)}${links(d, lang)}</div>
      <div class="device">${model(d, lang, pins)}
        <div class="deck-controls">
          ${button('prev', 'prevTrack')}${button('play', 'play')}${button('next', 'nextTrack')}
          <span class="audio-label" role="status">${cn ? '合成配乐' : 'Generated music'}</span>
          <label class="volume-slider">${icon('volume', 17)}<input type="range" min="0" max="100" value="60" step="5" aria-label="${titles.volume}"></label>
        </div>
      </div>
      <div class="playlist">${trackList(d, lang)}</div>`
  }
  function spaceIntro(d, lang, current) {
    return `<section class="exhibit exhibit-${d.hero}" aria-label="${word(views[d.hero].name, lang)}">
      ${d.hero === 'room' ? room(d, lang) : d.hero === 'orbit' ? orbit(d, lang, current) : tape(d, lang)}
    </section>`
  }
  Object.assign(OYW, { spaceIntro, spaceIcon, roomPanel, orbitPins, orbitNote, trackList, planetColors })
})()

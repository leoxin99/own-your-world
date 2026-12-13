;(() => {
  const { icon, planetColors } = OYW
  // Project a flat readout onto the still cassette when WebGL is unavailable.
  function lcd(state) {
    const [y, p] = OYW.views.tape.home
    function matrix(x, h, z) {
      const [a, b] = OYW.project('tape', [x, h, z])
      return `matrix(${100 * Math.cos(y)} ${100 * Math.sin(y) * Math.sin(p)} 0 ${100 * Math.cos(p)} ${11 * a} ${8.2 * b})`
    }
    return `<g transform="${matrix(-1.229, 4.246, 1.302)}" fill="#183351">
     <text font-family="serif" font-style="italic" font-size="${Math.min(0.33, 2.89 / Math.max(1, Array.from(state.trackTitle).length * 0.91))}" text-anchor="middle" font-weight="600" x="0" y=".115">${OYW.escape(state.trackTitle)}</text>
     </g><g transform="${matrix(2.466, 2.688, 1.067)}" fill="#183931">
     <text font-family="monospace" font-size=".44" font-weight="700" x="-.228" y="0">${String(state.index + 1).padStart(2, '0')}</text>
     ${Array.from({ length: 13 }, (_, i) => {
       const h = 0.06 + (1 - Math.abs(i - 6) * 0.101) * (0.135 + 0.069 * Math.sin(i * 7.2 + state.index))
       return `<rect x="${0.372 + i * 0.067}" y="${0.021 - h}" width=".041" height="${h}"/>`
     }).join('')}
     </g><g transform="${matrix(2.96, 4.141, 1.426)}"><rect transform="rotate(${(state.volume - 0.5) * 258})" x="-.044" y="-.61" width=".088" height=".37" fill="#ef491a" rx=".019"/></g>`
  }
  function bindSpace(d, lang, stop, remember, previous) {
    if (!OYW.immersive(d.hero)) {
      OYW.clearSpace()
      return
    }
    const container = document.getElementById('site'),
      el = container.querySelector('.exhibit')
    const $ = (s) => el.querySelector(s),
      all = (s) => el.querySelectorAll(s)
    const controller = new AbortController(),
      { signal } = controller
    const tr = (cn, en) => (lang === 'zh' ? cn : en)
    const dlen = d.journey.length,
      wlen = d.works.length
    const orbit = d.hero === 'orbit',
      room = d.hero === 'room',
      tape = d.hero === 'tape'
    const state = {
      key: '',
      pressedUntil: 0,
      reel: 0,
      volume: previous?.volume ?? 0.6,
      power: 0,
      room: '',
      night: previous?.night || 0,
      style: orbit ? planetColors[d.journey[stop]?.scene || d.scene] : 0,
      index: orbit ? Math.max(0, dlen - 1 - stop) : previous?.index || 0,
      paused: previous?.paused
    }
    const player = tape ? OYW.player() : null
    let request = 0,
      pending = false
    function quiet() {
      if (!player || (!state.power && !pending)) return
      ++request
      pending = false
      player.stop()
      state.power = 0
      syncAudio()
    }
    const cam = OYW.camera(el, d, lang, signal, state, quiet)
    function snapshot() {
      return {
        index: state.index,
        room: state.room,
        night: state.night,
        volume: state.volume,
        paused: cam.paused()
      }
    }
    function focus(selector) {
      const target = $(selector)
      if (!target) return
      target.focus({ preventScroll: true })
      const box = target.getBoundingClientRect()
      if (box.y < 2 || box.bottom > innerHeight - 2)
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
    function light() {
      container.classList.toggle('night', !!state.night)
      const button = $('[data-cam="night"]')
      button.title = state.night ? tr('切到白天', 'Switch to day') : tr('切到夜晚', 'Switch to night')
      button.setAttribute('aria-label', button.title)
      button.innerHTML = icon(state.night ? 'sun' : 'moon', 18)
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', state.night ? '#151e2e' : OYW.themeFor(d)[5])
      cam.wake()
    }
    let cardIndex = -1
    function displayCard(i) {
      if (i === cardIndex) return
      cardIndex = i
      const w = d.works[i]
      if (!w) {
        state.card = null
        cam.wake()
        return
      }
      const title = OYW.choose(w.title, lang)
      state.card = { title, year: w.year }
      cam.wake()
      if (!w.image && w.art === 'none') return
      const image = new Image()
      image.onload = () => {
        if (signal.aborted || cardIndex !== i || !image.naturalWidth) return
        state.card = { title, year: w.year, image }
        cam.wake()
      }
      const art = OYW.art(w.art, 'screen').replace(
        '<svg ',
        '<svg width="640" height="430" style="--ink:#2b3446;--accent:#e06134;--soft:#fff5dc" '
      )
      image.src = w.image || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art)
    }
    function visit(key, moveFocus = true, chosenPost = false) {
      const last = state.room
      const panel = $('#studio-panel')
      if (key === 'home') key = ''
      state.room = key
      state.postcard =
        key === 'journey'
          ? { year: d.journey[stop].year, place: OYW.choose(d.journey[stop].place, lang) }
          : null
      displayCard(key === 'work' ? 0 : -1)
      cam.wake()
      all('.walk-places [data-room]').forEach((button) =>
        button.setAttribute('aria-pressed', String(button.dataset.room === (key || 'home')))
      )
      el.classList.toggle('inside', !!key)
      $('.room-welcome').hidden = !!key
      panel.hidden = !key
      all('[data-pin]').forEach((b) => (b.hidden = !!key))
      if (key) panel.innerHTML = OYW.roomPanel(d, lang, key, stop)
      else panel.replaceChildren()
      if (!chosenPost) cam.goal()
      if (state.walk) cam.resize()
      if (moveFocus) {
        if (!key && state.walk) focus('.walk-places [data-room="home"]')
        else if (!key) focus(`[data-pin="${last}"]`)
        else focus(chosenPost ? `[data-post="${stop}"]` : '.room-back')
      }
    }
    const walk = container.querySelector('#walk')
    let placeholder
    function walkAddress(inside) {
      if (OYW.studio?.editing()) return
      try {
        const url = new URL(location.href)
        if (!inside && url.hash !== '#inside') return
        url.hash = inside ? 'inside' : ''
        history.replaceState(null, '', url)
      } catch {
        /* A local file can disallow updating its address. */
      }
    }
    function enter(direct = false) {
      if (!walk || walk.open) return
      placeholder = document.createElement('div')
      placeholder.style.height = el.getBoundingClientRect().height + 'px'
      el.replaceWith(placeholder)
      walk.append(el)
      state.walk = true
      $('.walk-nav').hidden = false
      walk.showModal()
      if (!direct) {
        walkAddress(true)
        if (!$('.model-view').classList.contains('live') && d.motion !== 'still') cam.action('enable')
      }
      cam.goal()
      cam.resize()
      focus('[data-walk="exit"]')
    }
    function leave() {
      if (!state.walk || !placeholder?.isConnected) return
      state.walk = false
      walkAddress(false)
      $('.walk-nav').hidden = true
      placeholder.replaceWith(el)
      placeholder = null
      visit('home', false)
      cam.resize()
      focus('[data-walk="enter"]')
    }
    walk?.addEventListener('close', leave, { signal })
    walk?.addEventListener(
      'cancel',
      (event) => {
        if (state.room) {
          event.preventDefault()
          visit('home')
        }
      },
      { signal }
    )
    function paintOrbit() {
      el.style.setProperty('--planet-tint', [0, 173, -41, 73, 46][state.style] + 'deg')
    }
    function milestone(i, which) {
      if (!dlen) return
      stop = (i + dlen) % dlen
      remember(stop)
      if (room) {
        visit('journey', true, true)
        return
      }
      state.index = dlen - 1 - stop
      state.style = planetColors[d.journey[stop].scene]
      paintOrbit()
      $('.year-orbit').innerHTML = OYW.orbitPins(d, lang, stop)
      $('.star-log').innerHTML = OYW.orbitNote(d, lang, stop)
      focus(which ? `[data-step="${which}"]` : `[data-orbit="${stop}"]`)
      cam.wake()
    }
    function syncAudio(error = false) {
      const on = !!state.power
      const title = on ? tr('暂停配乐', 'Pause music') : tr('播放合成配乐', 'Play generated music')
      el.classList.toggle('playing', on)
      for (const b of all('[data-deck="play"]')) {
        b.title = title
        b.setAttribute('aria-label', title)
        if (!b.classList.contains('transport')) b.innerHTML = icon(on ? 'pause' : 'play', 18)
      }
      $('.audio-label').textContent = error
        ? tr('音频不可用', 'Audio unavailable')
        : on
          ? tr('播放中 · 合成配乐', 'Playing · Generated')
          : tr('合成配乐', 'Generated music')
      $('.volume-slider input').value = Math.round(state.volume * 100)
      const trackText = Array.from(
        OYW.choose(d.works[state.index]?.title, lang) || OYW.choose(d.profile.name, lang) || '♫'
      )
      state.trackTitle = trackText.length > 15 ? trackText.slice(0, 14).join('') + '…' : trackText.join('')
      $('.tape-display').innerHTML = lcd(state)
      const knob = $('[data-deck="volume"]')
      knob.title =
        tr('音量 ', 'Volume ') + Math.round(state.volume * 100) + '% · ' + tr('点击调节', 'Click to adjust')
      knob.setAttribute('aria-label', knob.title)
      cam.wake()
    }
    function volume(amount) {
      state.volume = amount
      player.set(amount)
      syncAudio()
    }
    async function play() {
      const turn = ++request
      pending = true
      try {
        const ok = await player.play(state.index)
        if (turn !== request) {
          if (!pending && !state.power) player.stop()
          return
        }
        pending = false
        state.power = ok ? 1 : 0
        syncAudio(!ok)
      } catch {
        if (turn !== request) return
        pending = false
        state.power = 0
        player.stop()
        syncAudio(true)
      }
    }
    function track(i, focusTrack = false) {
      if (!wlen) return
      state.index = (i + wlen) % wlen
      const list = $('.track-list')
      const scroll = list?.scrollTop || 0
      $('.playlist').innerHTML = OYW.trackList(d, lang, state.index)
      const current = $('.track-entry:has([aria-pressed=true])')
      const rail = $('.track-list')
      rail.scrollTop = scroll
      if (current && rail.scrollHeight > rail.clientHeight) {
        const a = current.getBoundingClientRect(),
          b = rail.getBoundingClientRect()
        if (a.bottom > b.bottom) rail.scrollTop += a.bottom - b.bottom
        if (a.top < b.top) rail.scrollTop += a.top - b.top
      }
      if (focusTrack) focus(`[data-track="${state.index}"]`)
      if (state.power || pending) play()
      syncAudio()
    }
    function transport(key) {
      state.key = key
      state.pressedUntil = performance.now() + 205
      if (key === 'next' || key === 'prev') track(state.index + (key === 'next' ? 1 : -1))
      else if (key === 'play') {
        if (state.power || pending) quiet()
        else play()
      } else if (key === 'volume')
        volume(state.volume >= 1 ? 0 : Math.min(1, (Math.floor(state.volume * 5 + 0.001) + 1) / 5))
      cam.wake()
    }
    el.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest('button')
        if (!b) return
        const a = b.dataset
        if ('walk' in a) {
          if (a.walk === 'enter') enter()
          else walk.close()
        } else if ('cam' in a) {
          if (a.cam === 'night') {
            state.night = 1 - state.night
            light()
          } else cam.action(a.cam)
        } else if ('pin' in a || 'room' in a) visit(a.pin || a.room)
        else if ('post' in a) milestone(+a.post)
        else if ('orbit' in a) milestone(+a.orbit)
        else if ('step' in a) milestone(stop + +a.step, a.step)
        else if ('deck' in a) transport(a.deck)
        else if ('track' in a) track(+a.track, true)
      },
      { signal }
    )
    document.addEventListener(
      'keydown',
      (ev) => {
        if (
          ev.defaultPrevented ||
          document.querySelector('#details[open],#expanded[open]') ||
          ev.target.closest?.('#editor')
        )
          return
        if (ev.key === 'Escape' && state.room && !state.walk) {
          ev.preventDefault()
          visit('home')
          return
        }
        if (!ev.target.closest?.('[data-track],[data-post],[data-orbit]')) return
        const count = tape ? wlen : dlen
        const i = tape ? state.index : stop
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: count - 1 }
        if (!Object.hasOwn(next, ev.key)) return
        ev.preventDefault()
        if (tape) track(next[ev.key], true)
        else milestone(next[ev.key])
      },
      { signal }
    )
    if (room) {
      // The first uploaded cover has already passed the same image and
      // publication checks as a gallery item. Reuse it without a second URL.
      const chosen = d.works.findIndex((w) => w.image)
      if (chosen !== -1) {
        const photo = new Image()
        photo.className = 'wall-art'
        photo.alt = ''
        photo.draggable = false
        photo.onload = () => {
          if (signal.aborted || !photo.naturalWidth) return
          state.picture = photo
          state.feature = chosen
          $('.model-view').append(photo)
          cam.resize()
        }
        photo.src = d.works[chosen].image
      }
      for (const event of ['focusin', 'pointerover']) {
        el.addEventListener(
          event,
          (ev) => {
            const item = ev.target.closest('.studio-index [data-work]')
            if (item) displayCard(Number(item.dataset.work))
          },
          { signal }
        )
      }
      light()
      if (previous?.room) visit(previous.room, false)
      window.addEventListener(
        'hashchange',
        () => {
          if (location.hash === '#inside' && !OYW.studio?.editing()) enter(true)
          else if (walk.open) walk.close()
        },
        { signal }
      )
      if (location.hash === '#inside' && !OYW.studio?.editing()) enter(true)
    }
    if (orbit) paintOrbit()
    if (tape) {
      $('.volume-slider input').addEventListener('input', (ev) => volume(+ev.target.value / 100), { signal })
      if (state.index) track(state.index)
      volume(state.volume)
      document.querySelector('#details').addEventListener(
        'beforetoggle',
        (ev) => {
          if (ev.newState === 'open') quiet()
        },
        { signal }
      )
    }
    function detach() {
      controller.abort()
      ++request
      player?.dispose()
    }
    return { wake: cam.wake, resize: cam.resize, snapshot, detach }
  }
  OYW.bindSpace = bindSpace
})()

// One reusable context, even when changing languages and editing the site.
;(() => {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const saveData = !!navigator.connection?.saveData
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
  let stage,
    frame = 0,
    scale = 1,
    t = 0,
    last = 0,
    visible = false,
    active = false,
    failed = false
  let world, surface, motion, lang, observer, dimensions, controller, drag
  let paused = false,
    chosen = false,
    forced = false,
    scheduled = false
  let yaw = 0.341,
    pitch = 0.432,
    zoom = 1,
    goalY = yaw,
    goalP = pitch,
    goalZ = zoom
  const text = (zh, en) => (lang === 'zh' ? zh : en)
  const $ = (q) => world?.querySelector(q)
  function render(time) {
    frame = 0
    if (
      !active ||
      !visible ||
      document.hidden ||
      document.querySelector('#details[open]') ||
      document.getElementById('portfolio')?.inert
    )
      return
    const busy = Math.abs(yaw - goalY) + Math.abs(pitch - goalP) + Math.abs(zoom - goalZ) > 0.0005
    const elapsed = time - last
    if (last && elapsed < (busy || drag ? 14 : 37)) {
      wake()
      return
    }
    const dt = Math.min(0.09, elapsed / 1000)
    const ease = reduce.matches || motion === 'manual' || !busy ? 1 : 1 - Math.exp(-dt * 14)
    yaw += (goalY - yaw) * ease
    pitch += (goalP - pitch) * ease
    zoom += (goalZ - zoom) * ease
    last = time
    if (!paused) t += dt
    try {
      stage.render(t, yaw, pitch, zoom)
    } catch {
      fallback()
      return
    }
    surface.classList.add('live')
    if (!paused || busy) wake()
  }
  function wake() {
    if (active && visible && !frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    if (!active) {
      if (visible && !document.getElementById('portfolio')?.inert) schedule()
      return
    }
    const { clientWidth: w, clientHeight: h } = surface
    if (w < 1 || h < 1) return
    scale = Math.min(1.85, Math.max(devicePixelRatio, 1.35), 1440 / w)
    stage.resize(w, h, scale)
    last = 0
    wake()
  }
  function controls() {
    if (!world) return
    const toggle = $('[data-action="auto"]'),
      reset = $('[data-action="reset"]')
    if (!toggle) return
    toggle.hidden = reset.hidden = !active
    toggle.title = paused ? text('播放动画', 'Play motion') : text('暂停动画', 'Pause motion')
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = OYW.icon(paused ? 'play' : 'pause')
    $('.invite').hidden = !active
    $('.enable-3d').hidden = !!(active || failed)
    if (active) {
      surface.setAttribute('tabindex', '0')
      surface.setAttribute(
        'aria-label',
        OYW.word(OYW.scenes[surface.dataset.place], lang) +
          ' · ' +
          text('拖动或使用方向键旋转，Home 复位', 'Drag or use arrow keys to rotate. Home resets.')
      )
    } else surface.removeAttribute('tabindex')
  }
  function reset(snap = false) {
    if (!stage) return
    goalY = stage.home.yaw
    goalP = stage.home.pitch
    goalZ = 1
    yaw = goalY + Math.atan2(Math.sin(yaw - goalY), Math.cos(yaw - goalY))
    if (snap) {
      yaw = goalY
      pitch = goalP
      zoom = 1
    }
    wake()
  }
  function fallback() {
    active = false
    failed = true
    surface?.classList.remove('live')
    surface?.removeAttribute('aria-busy')
    canvas.remove()
    stage?.dispose()
    stage = null
    controls()
    const note = $('[data-live]')
    if (note)
      note.textContent = text(
        '当前显示静帧，仍可切换经历。',
        'Still view. You can still explore all the years.'
      )
  }
  function change() {
    if (!active) return
    try {
      surface.classList.remove('live')
      stage.set(surface.dataset.place, world.closest('[data-figure]').dataset.figure)
      reset(true)
      controls()
    } catch {
      fallback()
    }
  }
  function begin() {
    scheduled = false
    if (document.getElementById('portfolio')?.inert) return
    if (
      failed ||
      active ||
      !visible ||
      !surface ||
      motion === 'still' ||
      (!forced && (reduce.matches || saveData || motion === 'manual'))
    )
      return
    surface.setAttribute('aria-busy', 'true')
    try {
      if (!stage) stage = OYWStage(canvas)
      surface.append(canvas)
      active = true
      if (!chosen) paused = motion !== 'full' || reduce.matches || saveData
      change()
      resize()
      surface.removeAttribute('aria-busy')
    } catch {
      fallback()
    }
  }
  function schedule() {
    if (active) {
      wake()
      return
    }
    if (scheduled || failed || motion === 'still') return
    if (!forced && (reduce.matches || saveData || motion === 'manual')) {
      controls()
      return
    }
    scheduled = true
    if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 700 })
    else requestAnimationFrame(begin)
  }
  function listen() {
    const opts = { signal: controller.signal }
    surface.addEventListener(
      'pointerdown',
      (ev) => {
        if (!active || drag || ev.button !== 0 || !ev.isPrimary) return
        drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, yaw: goalY, pitch: goalP }
        surface.setPointerCapture(ev.pointerId)
      },
      opts
    )
    surface.addEventListener(
      'pointermove',
      (ev) => {
        if (drag?.id !== ev.pointerId) return
        goalY = drag.yaw - ((ev.clientX - drag.x) * 5.7) / Math.max(surface.clientWidth, 240)
        goalP = clamp(drag.pitch + ((ev.clientY - drag.y) * 3.5) / surface.clientHeight, 0.125, 1.124)
        wake()
      },
      opts
    )
    for (const type of ['lostpointercapture', 'pointercancel', 'pointerup'])
      surface.addEventListener(
        type,
        (ev) => {
          if (drag?.id === ev.pointerId) drag = null
        },
        opts
      )
    surface.addEventListener(
      'keydown',
      (ev) => {
        if (!active) return
        switch (ev.key) {
          case 'ArrowLeft':
            goalY += 0.28
            break
          case 'ArrowRight':
            goalY -= 0.28
            break
          case 'ArrowUp':
            goalP = clamp(goalP + 0.12, 0.125, 1.124)
            break
          case 'ArrowDown':
            goalP = clamp(goalP - 0.12, 0.125, 1.124)
            break
          case 'Home':
            reset()
            break
          case '+':
          case '=':
            goalZ = clamp(goalZ + 0.12, 0.82, 1.55)
            break
          case '-':
            goalZ = clamp(goalZ - 0.12, 0.82, 1.55)
            break
          default:
            return
        }
        ev.preventDefault()
        wake()
      },
      opts
    )
    surface.addEventListener(
      'wheel',
      (ev) => {
        if (!active || !surface.closest('#expanded') || ev.ctrlKey) return
        ev.preventDefault()
        goalZ = clamp(goalZ - ev.deltaY * 0.001, 0.82, 1.55)
        wake()
      },
      { ...opts, passive: false }
    )
  }
  function attach(element, mode, locale) {
    controller?.abort()
    observer?.disconnect()
    dimensions?.disconnect()
    canvas.remove()
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    drag = null
    visible = false
    active = false
    if (motion !== mode) {
      forced = false
      chosen = false
    }
    world = element
    motion = mode
    lang = locale
    surface = $('.surface')
    if (!surface || mode === 'still') return
    controller = new AbortController()
    listen()
    if ('ResizeObserver' in window) {
      dimensions = new ResizeObserver(resize)
      dimensions.observe(surface)
    } else window.addEventListener('resize', resize, { signal: controller.signal })
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting
          if (visible) {
            last = 0
            schedule()
          }
        },
        { rootMargin: '60px' }
      )
      observer.observe(surface)
    } else {
      visible = true
      schedule()
    }
  }
  canvas.addEventListener('webglcontextlost', fallback)
  document.addEventListener('visibilitychange', () => {
    last = 0
    wake()
  })
  reduce.addEventListener?.('change', () => {
    if (reduce.matches) {
      paused = true
      chosen = false
      controls()
    } else if (!active) schedule()
  })
  OYW.viewer = {
    attach,
    resize,
    wake,
    change,
    reset: () => reset(),
    enable() {
      forced = true
      begin()
      surface?.focus({ preventScroll: true })
    },
    toggle() {
      paused = !paused
      chosen = true
      last = 0
      controls()
      wake()
    }
  }
  attach(document.querySelector('.world'), OYW.site.state().motion, OYW.site.lang())
})()

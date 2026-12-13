// One reusable WebGL canvas for the studio, orbital journal and tape deck.
// The page and its text controls work before this first frame and after loss.
;(() => {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  let stage,
    which,
    failed = false
  function clear() {
    stage?.dispose()
    stage = null
    which = null
  }
  function camera(element, d, lang, signal, state, onHide) {
    const id = d.hero,
      config = OYW.views[id],
      v = element.querySelector('.model-view')
    const accent = d.accent || (d.theme === 'coast' ? '' : OYW.themeFor(d)[7])
    const signature = id + accent
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const tr = (zh, en) => (lang === 'zh' ? zh : en)
    const opts = { signal },
      $ = (q) => element.querySelector(q),
      all = (q) => element.querySelectorAll(q)
    const control = (key) => $(`[data-cam="${key}"]`)
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
    let active = false,
      visible = false,
      frame = 0,
      last = 0,
      t = 0,
      drag,
      observer,
      sizing,
      idle = 0,
      scale = 1,
      slow = 0
    let forced = false,
      paused = state.paused ?? (reduce.matches || d.motion !== 'full' || !!navigator.connection?.saveData)
    let inside,
      angle = [0, 0],
      gaze = [0, 0]
    let pose = [...config.home],
      goal = pose.slice()
    const renderState = { ...state, limitQueue: true }
    const anchors = [...all('[data-pin],[data-deck].transport')].map((b) => [
      b,
      config.targets[b.dataset.pin || b.dataset.deck].point
    ])
    const pos = () =>
      anchors.forEach(([button, point]) => {
        const [x, y, shown = true] =
          active && inside
            ? stage.insidePoint(point)
            : state.walk
              ? OYW.interior.project(point)
              : OYW.project(id, point, pose)
        const occluded = active && inside && (!shown || x < 4 || x > 96 || y < 10 || y > 95)
        button.style.visibility = occluded ? 'hidden' : ''
        button.style.left = x.toFixed(4) + '%'
        button.style.top = y.toFixed(4) + '%'
        if (id === 'tape')
          button.style.setProperty(
            '--angle',
            Math.atan2(Math.sin(pose[0]) * Math.sin(pose[1]), Math.cos(pose[0])) + 'rad'
          )
      })
    function update() {
      if (d.motion === 'still') return
      control('enable').hidden = active || failed
      control('pause').hidden = control('reset').hidden = $('.drag-note').hidden = !active
      const b = control('pause')
      b.title = paused ? tr('播放动画', 'Play motion') : tr('暂停动画', 'Pause motion')
      b.setAttribute('aria-label', b.title)
      b.innerHTML = OYW.icon(paused ? 'play' : 'pause', 17)
      const name = OYW.word(config.name, lang)
      if (active) {
        v.tabIndex = 0
        v.setAttribute('role', 'group')
        v.setAttribute(
          'aria-label',
          name + ' · ' + tr('拖动或用方向键旋转，Home 复位', 'Drag or use arrow keys to rotate. Home resets.')
        )
      } else {
        v.removeAttribute('tabindex')
        v.setAttribute('role', 'img')
        v.setAttribute('aria-label', name)
      }
    }
    function fail() {
      active = false
      failed = true
      canvas.remove()
      v.classList.remove('live')
      v.removeAttribute('aria-busy')
      clear()
      pose = config.home.slice()
      inside = null
      element.classList.remove('has-lens')
      pos()
      size()
      update()
      $('[data-gl-status]').textContent = tr(
        '当前显示静帧，仍可使用各个入口。',
        'Still image. All content remains available.'
      )
    }
    function draw(now) {
      frame = 0
      if (
        !active ||
        !visible ||
        document.hidden ||
        document.querySelector('#details[open]') ||
        element.closest('#portfolio')?.inert
      )
        return
      if (!stage.available()) {
        wake()
        return
      }
      let changing = false
      const elapsed = last ? now - last : 17
      if (last && elapsed < (drag ? 13 : 31)) {
        wake()
        return
      }
      last = now
      const dt = clamp(elapsed / 1000, 0, 0.17)
      const ease = paused || reduce.matches ? 1 : 1 - Math.exp(-dt * (drag ? 22 : 6.8))
      if (!paused) t += dt
      function approach(from, to) {
        if (Math.abs(from - to) < 0.00065) return to
        changing = true
        return from + (to - from) * ease
      }
      let moved = false
      pose = pose.map((val, i) => {
        if (val !== goal[i]) moved = true
        return approach(val, goal[i])
      })
      if (inside) {
        inside = inside.map((a, i) => approach(a, config.walk[state.room || 'home'][i]))
        angle = angle.map((a, i) => approach(a, gaze[i]))
        renderState.eye = inside
        renderState.look = angle
      } else renderState.eye = null
      for (const k of ['night', 'index', 'style', 'volume', 'power'])
        renderState[k] = approach(renderState[k], state[k])
      if (state.power && !paused) renderState.reel += dt * 1.61
      renderState.picture = state.picture
      renderState.card = state.card
      renderState.postcard = state.postcard
      renderState.trackTitle = state.trackTitle
      renderState.key = state.key
      renderState.press = paused ? 0 : clamp((state.pressedUntil - now) / 205, 0, 1)
      try {
        stage.render(t, pose, renderState)
        if (moved || inside) pos()
      } catch {
        fail()
        return
      }
      v.classList.add('live')
      v.removeAttribute('aria-busy')
      // Limit work on software renderers and power-constrained devices.
      if (!paused && elapsed > 118 && scale > 0.83 && ++slow >= 3) {
        slow = 0
        scale = Math.max(0.82, scale * 0.736)
        size()
      }
      if (!paused || changing || renderState.press) wake()
    }
    function wake() {
      if (!frame && active && visible && !signal.aborted) frame = requestAnimationFrame(draw)
    }
    function size() {
      const w = v.clientWidth,
        h = v.clientHeight
      if (state.picture && w && h) {
        const matrix = OYW.printTransform(state.walk, w, h)
        state.picture.style.transform = 'matrix3d(' + matrix.join(',') + ')'
      }
      if (!active) {
        schedule()
        return
      }
      if (!w || !h) return
      stage.resize(w, h, Math.min(scale, 1450 / w, 1250 / h))
      last = 0
      wake()
    }
    function begin() {
      idle = 0
      if (
        failed ||
        active ||
        !visible ||
        signal.aborted ||
        d.motion === 'still' ||
        element.closest('#portfolio')?.inert
      )
        return
      v.setAttribute('aria-busy', 'true')
      try {
        if (which !== signature) {
          clear()
          stage = OYW.spaceStage(canvas, id, accent)
          which = signature
        }
        v.append(canvas)
        active = true
        home()
        scale = clamp(devicePixelRatio, 1.28, 1.9)
        size()
        update()
        if (forced) v.focus({ preventScroll: true })
      } catch {
        fail()
      }
    }
    function schedule() {
      if (signal.aborted || failed || d.motion === 'still' || !visible || !OYW.spaceStage) return
      if (active) {
        wake()
        return
      }
      if (!forced && (reduce.matches || d.motion === 'manual' || navigator.connection?.saveData)) {
        update()
        return
      }
      if (!idle) idle = requestAnimationFrame(begin)
    }
    function home() {
      if (state.walk && active) {
        if (!inside) inside = [3.764, 2.813, 3.36, -0.24, 1.032, -0.494, 70]
        gaze = [0, 0]
        element.classList.add('has-lens')
      } else {
        inside = null
        angle = gaze = [0, 0]
        element.classList.remove('has-lens')
        goal = (state.room ? config.targets[state.room].view : config.home).slice()
        pos()
      }
      wake()
    }
    function tilt(y, p) {
      if (inside) {
        gaze = [clamp(y, -0.35, 0.35), clamp(p, -0.255, 0.235)]
        wake()
        return
      }
      const [minY, maxY, minP, maxP] = config.limits
      goal[0] = clamp(y, minY, maxY)
      goal[1] = clamp(p, minP, maxP)
      if (id === 'room' && !state.room)
        goal[5] = Math.min(1, 4.7 / (2.66 * Math.cos(goal[1]) + 5.26 * Math.sin(goal[1])))
      if (id === 'tape')
        goal[5] = Math.min(
          1,
          3.99 /
            (3.56 * Math.cos(goal[1]) +
              Math.abs(Math.sin(goal[1])) * (1.55 + 4.32 * Math.abs(Math.sin(goal[0]))))
        )
      wake()
    }
    function action(name) {
      if (name === 'enable') {
        forced = true
        paused = true
        begin()
      }
      if (name === 'pause') {
        paused = !paused
        update()
        last = 0
        wake()
      }
      if (name === 'reset') home()
    }
    v.addEventListener(
      'keydown',
      (ev) => {
        if (!active || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(ev.key)) return
        ev.preventDefault()
        if (ev.key === 'Home') home()
        else
          tilt(
            (inside ? gaze[0] : goal[0]) +
              (ev.key === 'ArrowLeft' ? 0.17 : ev.key === 'ArrowRight' ? -0.17 : 0),
            (inside ? gaze[1] : goal[1]) +
              (ev.key === 'ArrowUp' ? 0.112 : ev.key === 'ArrowDown' ? -0.112 : 0)
          )
      },
      opts
    )
    if (id === 'room') {
      const keys = anchors.map(([b]) => b.dataset.pin)
      let pressed, hover
      function aim(ev) {
        if (state.room) return null
        const r = v.getBoundingClientRect(),
          x = (ev.clientX - r.x) / r.width,
          y = (ev.clientY - r.y) / r.height
        if (x < 0 || x > 1 || y < 0 || y > 1) return null
        const ray =
          active && inside ? stage.ray(x, y) : state.walk ? OYW.interior.ray(x, y) : OYW.roomRay(x, y, pose)
        return OYW.roomHit(ray, state.picture ? [...keys, 'picture'] : keys)
      }
      function highlight(key) {
        if (key === hover) return
        hover = key
        v.classList.toggle('pointing', !!key)
        for (const [b] of anchors)
          b.classList.toggle('pointed', (key === 'picture' ? 'work' : key) === b.dataset.pin)
      }
      v.addEventListener(
        'pointerdown',
        (ev) => {
          if (ev.button === 0 && ev.isPrimary)
            pressed = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, key: aim(ev) }
        },
        opts
      )
      v.addEventListener(
        'pointermove',
        (ev) => {
          if (pressed && Math.hypot(ev.clientX - pressed.x, ev.clientY - pressed.y) > 6) pressed = null
          if (!drag && ev.pointerType !== 'touch') highlight(aim(ev))
          else highlight(null)
        },
        opts
      )
      v.addEventListener('pointerleave', () => highlight(null), opts)
      v.addEventListener(
        'pointercancel',
        () => {
          pressed = null
          highlight(null)
        },
        opts
      )
      v.addEventListener(
        'pointerup',
        (ev) => {
          const current = pressed
          pressed = null
          if (current?.id !== ev.pointerId || !current.key || aim(ev) !== current.key) return
          highlight(null)
          if (current.key === 'picture') OYW.site.openWork(state.feature)
          else $('[data-pin="' + current.key + '"]')?.click()
        },
        opts
      )
    }
    v.addEventListener(
      'pointerdown',
      (ev) => {
        if (!active || drag || !ev.isPrimary || ev.button !== 0) return
        drag = {
          id: ev.pointerId,
          x: ev.clientX,
          y: ev.clientY,
          yaw: inside ? gaze[0] : goal[0],
          pitch: inside ? gaze[1] : goal[1]
        }
        v.setPointerCapture(ev.pointerId)
      },
      opts
    )
    v.addEventListener(
      'pointermove',
      (ev) => {
        if (ev.pointerId !== drag?.id) return
        tilt(
          drag.yaw - ((ev.clientX - drag.x) * (inside ? -1.14 : id === 'orbit' ? 4.3 : 2.03)) / v.clientWidth,
          drag.pitch + ((ev.clientY - drag.y) * (inside ? 0.753 : 1.35)) / v.clientHeight
        )
      },
      opts
    )
    for (const key of ['lostpointercapture', 'pointercancel', 'pointerup'])
      v.addEventListener(
        key,
        (ev) => {
          if (ev.pointerId === drag?.id) drag = null
        },
        opts
      )
    const hide = () => {
      last = 0
      onHide()
    }
    function show(yes) {
      visible = yes
      if (visible) {
        last = 0
        schedule()
      } else hide()
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => show(entry.isIntersecting), { rootMargin: '100px' })
      observer.observe(element)
    } else show(true)
    if ('ResizeObserver' in window) {
      sizing = new ResizeObserver(size)
      sizing.observe(v)
    } else window.addEventListener('resize', size, opts)
    canvas.addEventListener('webglcontextlost', fail, opts)
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) hide()
        else schedule()
      },
      opts
    )
    window.addEventListener('pagehide', hide, opts)
    reduce.addEventListener?.(
      'change',
      () => {
        if (reduce.matches) {
          paused = true
          update()
          wake()
        } else if (!active) schedule()
      },
      opts
    )
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(idle)
      cancelAnimationFrame(frame)
      observer?.disconnect()
      sizing?.disconnect()
      canvas.remove()
    })
    if (which && (which !== signature || d.motion === 'still')) clear()
    return { goal: home, action, wake, resize: size, paused: () => paused }
  }
  Object.assign(OYW, { camera, clearSpace: clear })
})()

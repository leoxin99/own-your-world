;(() => {
  const { icon, escape: e, choose, word, page, action, tag, cover, ext } = OYW
  const dataTag = document.getElementById('profile-data')
  const demo = dataTag.dataset.demo === 'true'
  const original = JSON.parse(dataTag.textContent)
  const mount = document.getElementById('portfolio')
  const query = new URLSearchParams(location.search)
  const locale = query.get('lang')
  const knownWorld = (value) => Object.keys(OYW.spaces).find((id) => OYW.spaces[id][2] === value)
  let chosen = (demo && knownWorld(query.get('world'))) || original.hero
  const demoState = () => (chosen === original.hero ? original : { ...original, hero: chosen })
  let experience
  let d = original,
    lang = d.languages === 'both' && ['zh', 'en'].includes(locale) ? locale : d.first
  let current = d.journey.length - 1,
    filter = 'all',
    sample = demo,
    watch
  let details, expanded, world, anchor, journeyTimer
  const $ = (selector) => mount.querySelector(selector)
  const all = (selector) => [...mount.querySelectorAll(selector)]
  const t = (v) => choose(v, lang)
  const cn = () => lang === 'zh'
  const tr = (a, b) => (cn() ? a : b)
  const reduced = () => d.motion !== 'full' || matchMedia('(prefers-reduced-motion: reduce)').matches
  function observe() {
    watch?.disconnect()
    if (!('IntersectionObserver' in window)) return
    watch = new IntersectionObserver(
      (entries) => {
        const entry = entries.filter((e) => e.isIntersecting).at(-1)
        if (!entry) return
        all('nav a').forEach((a) => {
          if (a.hash === '#' + entry.target.id) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        })
      },
      { rootMargin: '0px 0px -58% 0px' }
    )
    all('#home,main>section[id]').forEach((s) => watch.observe(s))
  }
  function activeYear(scroll = false) {
    const selected = $('.year[aria-pressed=true]')
    if (!selected) return
    const rail = selected.parentElement
    if (rail.scrollWidth <= rail.clientWidth) return
    const bounds = rail.getBoundingClientRect(),
      target = selected.getBoundingClientRect()
    rail.scrollTo({
      left: rail.scrollLeft + target.left - bounds.left + (target.width - bounds.width) / 2,
      behavior: scroll && !reduced() ? 'smooth' : 'instant'
    })
  }
  function connect(previous) {
    document.documentElement.lang = tr('zh-CN', 'en')
    document.title =
      [t(d.profile.name), t(d.profile.role), sample ? 'Own Your World' : ''].filter(Boolean).join(' · ') ||
      'Own Your World'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', OYW.themeFor(d)[5])
    world = $('.world')
    details = $('#details')
    expanded = $('#expanded')
    anchor = null
    expanded.addEventListener('close', shrink)
    details.addEventListener('close', () => {
      details.replaceChildren()
      experience?.wake()
      OYW.viewer?.wake()
    })
    for (const dialog of [details, expanded])
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          dialog.close()
      })
    observe()
    activeYear()
    OYW.viewer?.attach(world, d.motion, lang)
    experience = OYW.bindSpace?.(
      d,
      lang,
      current,
      (i) => {
        current = i
      },
      previous
    )
  }
  function redraw(data = d, newLang = lang, isSample = sample, stop = current) {
    stopTour()
    const previous = d === data ? experience?.snapshot() : null
    experience?.detach()
    d = data
    lang = d.languages === 'both' ? newLang : d.languages
    current = stop >= 0 && stop < d.journey.length ? stop : d.journey.length - 1
    sample = isSample
    mount.innerHTML = page(d, lang, sample, current, OYW.studio?.comparing())
    connect(previous)
    if (filter !== 'all') filterWorks(d.works.some((w) => w.kind === filter) ? filter : 'all')
  }
  function chooseWorld(value) {
    const id = knownWorld(value)
    if (!id || !demo || d.hero === id) return
    if (OYW.studio?.comparing()) {
      OYW.studio.tryCover(id)
      $('[data-world="' + value + '"]')?.focus({ preventScroll: true })
      return
    }
    if (OYW.studio?.editing()) return
    chosen = id
    try {
      const url = new URL(location.href)
      url.searchParams.set('world', value)
      url.hash = ''
      history.replaceState(null, '', url)
    } catch {
      /* Some local files cannot update their address. */
    }
    filter = 'all'
    redraw(demoState(), lang, true, original.journey.length - 1)
    $('[data-world="' + value + '"]')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function move(delta) {
    if (d.journey.length) select((current + delta + d.journey.length) % d.journey.length)
  }
  function stopTour() {
    clearTimeout(journeyTimer)
    journeyTimer = null
    const b = $('.tour')
    if (!b) return
    b.setAttribute('aria-pressed', 'false')
    b.innerHTML = icon('play', 15) + tr('播放旅程', 'Play journey')
  }
  function tour() {
    if (journeyTimer) {
      stopTour()
      return
    }
    const b = $('.tour')
    if (!b || !expanded.open) return
    b.setAttribute('aria-pressed', 'true')
    b.innerHTML = icon('pause', 15) + tr('暂停旅程', 'Pause journey')
    const go = (i) => {
      if (document.hidden || !expanded.open || i >= d.journey.length) {
        stopTour()
        return
      }
      select(i, true)
      const note = t(d.journey[i].note)
      const duration = Math.max(6300, Math.min(26000, note.length * (cn() ? 135 : 52)))
      journeyTimer = setTimeout(() => go(i + 1), duration)
    }
    go(current === d.journey.length - 1 ? 0 : current)
  }
  function select(index, playing = false) {
    if (!playing) stopTour()
    const s = d.journey[index]
    if (!world || !s) return
    current = index
    const surface = $('.surface')
    surface.dataset.place = s.scene
    const poster = surface.querySelector('.poster')
    poster.dataset.scene = s.scene
    poster.setAttribute('aria-label', word(OYW.scenes[s.scene], lang))
    $('.trip-title').innerHTML = OYW.storyCaption(s, lang)
    $('.full-notes').innerHTML = tag(t(s.note))
    all('.year').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    activeYear(true)
    OYW.viewer?.change()
    if (!reduced()) {
      surface.classList.remove('enter')
      void surface.offsetWidth
      surface.classList.add('enter')
    }
  }
  function setExpanded(on) {
    const b = $('[data-action="expand"]')
    if (!b) return
    b.innerHTML = icon(on ? 'closeFull' : 'full')
    b.title = on ? tr('退出大图', 'Close expanded view') : tr('放大探索', 'Explore in a larger view')
    b.setAttribute('aria-label', b.title)
    $('.full-notes').hidden = !on
    if ($('.tour')) $('.tour').hidden = !on
    requestAnimationFrame(() => {
      activeYear()
      OYW.viewer?.resize()
    })
  }
  function expand() {
    if (!world) return
    if (expanded.open) {
      expanded.close()
      return
    }
    anchor = document.createComment('world')
    world.replaceWith(anchor)
    expanded.append(world)
    expanded.showModal()
    setExpanded(true)
    $('[data-action="expand"]').focus({ preventScroll: true })
  }
  function shrink() {
    stopTour()
    if (!anchor?.isConnected) return
    anchor.replaceWith(world)
    anchor = null
    setExpanded(false)
    $('[data-action="expand"]').focus({ preventScroll: true })
  }
  function modal(title, body) {
    stopTour()
    details.innerHTML = `<div class="dialog-bar"><span id="dialog-heading">${e(title)}</span>${action('close', 'x', tr('关闭', 'Close'))}</div><div class="dialog-body">${body}</div>`
    if (!details.open) details.showModal()
    else details.querySelector('[data-action="close"]').focus({ preventScroll: true })
    details.scrollTop = 0
    OYW.viewer?.wake()
  }
  function story() {
    const s = d.journey[current]
    if (!s) return
    const related = d.works
      .map((w, i) =>
        w.year && w.year === s.year
          ? `<button data-work="${i}" class="text-link">${tr('同年作品', 'Work that year')} · ${e(t(w.title))}${icon('out', 16)}</button>`
          : ''
      )
      .join('')
    modal(
      [s.year, t(s.place)].filter(Boolean).join(' · '),
      `
      <div class="detail-scene poster-image" data-scene="${s.scene}" aria-hidden="true"></div>
      <h2 class="dialog-title">${e(t(s.title))}</h2>${tag(t(s.note))}
      ${related ? `<div class="related">${related}</div>` : ''}
      ${d.journey.length > 1 ? `<button class="button" data-action="nextStory">${tr('下一站', 'Next stop')}${icon('arrow', 18)}</button>` : ''}`
    )
  }
  function work(i) {
    const w = d.works[i]
    if (!w) return
    modal(
      [word(OYW.kinds[w.kind], lang), w.year].filter(Boolean).join(' · '),
      `
      ${cover(w, 'detail')}${tag(t(w.role), 'work-meta')}
      <h2 class="dialog-title">${e(t(w.title))}</h2>
      ${tag(t(w.intro), 'lead')}${tag(t(w.detail))}
      ${ext(w.link, tr('打开作品', 'Visit project') + icon('out', 17), 'button')}`
    )
  }
  function cv() {
    modal(
      tr('个人简历', 'Curriculum vitae') + (sample ? tr(' · 虚构示例', ' · Fictional example') : ''),
      OYW.resume(d, lang) +
        `<button class="button" data-action="print">${tr('打印或保存为 PDF', 'Print or save PDF')}${icon('download', 18)}</button>`
    )
  }
  function filterWorks(type) {
    filter = type
    all('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === type)))
    all('.work').forEach((card) => {
      card.hidden = type !== 'all' && card.dataset.kind !== type
    })
  }
  function menu(on) {
    const el = $('#site-nav'),
      button = $('.menu-control')
    if (!el || !button) return
    el.classList.toggle('open', on)
    button.setAttribute('aria-expanded', String(on))
    button.innerHTML = icon(on ? 'x' : 'menu')
  }
  const actions = {
    lang: () => {
      const next = tr('en', 'zh')
      if (!OYW.studio?.editing()) {
        try {
          const url = new URL(location.href)
          url.searchParams.set('lang', next)
          history.replaceState(null, '', url)
        } catch {
          /* Local files can disallow URL changes. */
        }
      }
      redraw(d, next)
      $('.lang')?.focus({ preventScroll: true })
    },
    menu: () => menu(!$('#site-nav')?.classList.contains('open')),
    prev: () => move(-1),
    next: () => move(1),
    story,
    cv,
    expand,
    tour,
    nextStory: () => {
      details.close()
      move(1)
      $('.trip-title')?.focus({ preventScroll: true })
    },
    print: () => window.print(),
    close: () => details.close(),
    reset: () => OYW.viewer?.reset(),
    auto: () => OYW.viewer?.toggle(),
    enable3d: () => OYW.viewer?.enable(),
    editor: () => OYW.studio?.open()
  }
  mount.addEventListener('click', (ev) => {
    const target = ev.target.closest('button,a')
    if (!target?.closest('.menu-control')) menu(false)
    if (!target) return
    const a = target.dataset
    if ('world' in a) chooseWorld(a.world)
    else if (Object.hasOwn(actions, a.action)) actions[a.action]()
    else if ('stop' in a) select(Number(a.stop))
    else if ('filter' in a) filterWorks(a.filter)
    else if ('work' in a) work(Number(a.work))
    else if ('visit' in a) {
      select(Number(a.visit))
      world.scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' })
      $('.trip-title')?.focus({ preventScroll: true })
    }
  })
  mount.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && $('#site-nav')?.classList.contains('open')) {
      menu(false)
      $('.menu-control').focus()
    }
    if (!ev.target.closest('.year')) return
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) {
      ev.preventDefault()
      if (ev.key === 'Home') select(0)
      else if (ev.key === 'End') select(d.journey.length - 1)
      else move(ev.key === 'ArrowLeft' ? -1 : 1)
      $('.year[aria-pressed=true]')?.focus({ preventScroll: true })
    }
  })
  mount.addEventListener('pointerdown', (ev) => {
    if (journeyTimer && ev.target.closest('.surface')) stopTour()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTour()
  })
  window.addEventListener('resize', () => activeYear())
  const api = {
    original,
    demoState,
    redraw,
    openWork: work,
    resize: () => experience?.resize(),
    lang: () => lang,
    state: () => d,
    stop: () => current
  }
  OYW.site = api
  if (lang !== original.first || chosen !== original.hero) redraw(demoState())
  else connect()
})()

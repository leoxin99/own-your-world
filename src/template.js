;(() => {
  const { escape: e, choose, word, icon, stamp, rays, underline, art, themes, kinds, scenes } = OYW
  const tag = (value, cls = '') => (value ? `<p class="${cls}">${e(value)}</p>` : '')
  const ext = (url, content, cls = 'text-link') =>
    url ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${content}</a>` : ''
  const cvAction = (profile, cn) =>
    profile.cv
      ? ext(profile.cv, (cn ? '查看简历' : 'View CV') + icon('out', 16))
      : `<button class="text-link" data-action="cv">${cn ? '查看简历' : 'View CV'}${icon('out', 16)}</button>`
  function palette(data) {
    const [, , , , layout, bg, ink, raw] = OYW.themeFor(data)
    const accent = data.accent || raw
    const rgb = (paint) => [1, 3, 5].map((i) => parseInt(paint.slice(i, i + 2), 16))
    const luminance = (r, g, b) =>
      [r, g, b].reduce(
        (sum, v, i) =>
          sum + [0.2126, 0.7152, 0.0722][i] * (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
        0
      )
    const mix = (a, b, k) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k))
    const l = luminance(...rgb(bg))
    const dark = l < 0.3
    function accessible(paint, min) {
      const x = rgb(paint)
      for (let i = 0; i <= 20; i++) {
        const a = mix(x, rgb(ink), i / 20)
        const aL = luminance(...a)
        if ((Math.max(aL, l) + 0.05) / (Math.min(aL, l) + 0.05) >= min) return 'rgb(' + a.join(',') + ')'
      }
      return ink
    }
    return {
      layout,
      dark,
      style: `--paper:${bg};--ink:${ink};--accent:${accent};--accentText:${accessible(accent, 4.6)};--accentLarge:${accessible(accent, 3.14)};--soft:rgb(${mix(rgb(bg), rgb(ink), 0.067).join(',')});--muted:rgb(${mix(rgb(bg), rgb(ink), 0.714).join(',')});--line:rgb(${mix(rgb(bg), rgb(ink), 0.194).join(',')})`
    }
  }
  function action(key, symbol, title, cls = '', extra = '') {
    return `<button type="button" class="icon-button ${cls}" data-action="${key}" title="${e(title)}" aria-label="${e(title)}" ${extra}>${icon(symbol)}</button>`
  }
  function world(d, lang, current) {
    const cn = lang === 'zh',
      stops = d.journey,
      story = stops[current],
      place = story?.scene || d.scene
    const label = word(scenes[place], lang)
    const active = d.motion !== 'still'
    const title = cn
      ? '拖动旋转，方向键调整视角，Home 复位'
      : 'Drag or use arrow keys to rotate. Home resets the view.'
    const controls = `
      <div class="tools">
        ${active ? action('auto', 'pause', cn ? '暂停动画' : 'Pause motion', 'motion-control', 'hidden') : ''}
        ${active ? action('reset', 'reset', cn ? '视角复位' : 'Reset camera', 'reset-control', 'hidden') : ''}
        ${action('expand', 'full', cn ? '放大探索' : 'Explore in a larger view')}
      </div>`
    return `<div class="world" aria-label="${cn ? '我的世界' : 'My world'}" role="group">
      ${stops.length > 1 ? `<button class="tour small-button" data-action="tour" aria-pressed="false" hidden>${icon('play', 15)}${cn ? '播放旅程' : 'Play journey'}</button>` : ''}
      <div class="world-stage">
        <div class="sky" aria-hidden="true"></div>
        <div class="surface" data-place="${place}" aria-label="${label}" role="group">
          <div class="poster" role="img" aria-label="${e(label)}" data-scene="${place}"></div>
        </div>
        ${active ? `<button class="enable-3d small-button" data-action="enable3d" hidden>${icon('hand', 16)}${cn ? '开启 3D' : 'Enable 3D'}</button>` : ''}
        <div class="invite" hidden title="${title}">${icon('hand', 16)}<span>${cn ? '拖动旋转' : 'Drag to rotate'}</span></div>
        ${controls}
        <span class="sr-only" role="status" data-live></span>
      </div>
      ${
        stops.length
          ? `<div class="navigator">
        <div class="trip-caption" aria-live="polite">
          <button class="trip-title" data-action="story">${storyCaption(story, lang)}</button>
        </div>
        ${
          stops.length > 1
            ? `<div class="track" role="group" aria-label="${cn ? '按时间探索' : 'Explore by year'}">
          ${action('prev', 'prev', cn ? '上一站' : 'Previous stop')}
          <div class="rail">${stops
            .map(
              (
                s,
                i
              ) => `<button class="year" data-stop="${i}" aria-pressed="${current === i}" aria-label="${e([s.year, choose(s.place, lang), choose(s.title, lang)].filter(Boolean).join(' · '))}">
          <i></i><span>${e(s.year)}</span></button>`
            )
            .join('')}</div>
          ${action('next', 'next', cn ? '下一站' : 'Next stop')}
        </div>`
            : ''
        }
      </div>`
          : ''
      }
      <div class="full-notes" hidden>${tag(choose(story?.note, lang))}</div>
    </div>`
  }
  function storyCaption(story, lang) {
    return (
      icon('pin', 17) +
      '<span>' +
      [choose(story.place, lang), choose(story.title, lang)].filter(Boolean).map(e).join(' · ') +
      '</span>' +
      icon('out', 14)
    )
  }
  function cover(w, i) {
    if (w.image) return `<img class="art" loading="lazy" alt="" src="${w.image}">`
    return art(w.art, i)
  }
  function workCard(w, i, lang) {
    const t = (v) => choose(v, lang)
    const picture = cover(w, i)
    const offlineLink = ext(w.link, lang === 'zh' ? '打开作品' : 'Visit project')
    const more =
      t(w.detail) || offlineLink
        ? `<details><summary>${lang === 'zh' ? '作品详情' : 'Project details'}</summary>${tag(t(w.detail))}${offlineLink}</details>`
        : ''
    return `<article class="work ${picture ? 'pictured' : 'plain'}" data-kind="${w.kind}">
      ${picture ? `<div class="work-cover">${picture}</div>` : ''}
      <div class="work-info">
        <div class="work-meta">${e([t(w.role) || word(kinds[w.kind], lang), w.year].filter(Boolean).join('  /  '))}</div>
        <h3><button class="bare" data-work="${i}">${e(t(w.title))}${icon('out', 21)}</button><noscript>${e(t(w.title))}</noscript></h3>
        ${tag(t(w.intro))}
        ${more ? `<noscript>${more}</noscript>` : ''}
      </div></article>`
  }
  function sectionHead(title, suffix, extra = '') {
    return `<div class="section-top"><h2>${title}<span>${suffix}</span></h2>${extra}</div>`
  }
  function resume(d, lang) {
    const cn = lang === 'zh',
      p = d.profile,
      t = (v) => choose(v, lang)
    const row = (a, b, c) =>
      `<div class="cv-row"><time>${e(a)}</time><div><h3>${e(b)}</h3>${tag(c)}</div></div>`
    return `<div class="cv-content">
      <h2 class="dialog-title">${e(t(p.name))}</h2>
      <strong>${e(t(p.role))}</strong>
      ${tag(t(p.bio))}${t(p.skills) ? `<h3 class="cv-group">${cn ? '研究与技能' : 'Fields & skills'}</h3>${tag(t(p.skills))}` : ''}${tag(p.email)}${ext(p.link, e(p.link))}
      ${
        d.journey.length
          ? `<h3 class="cv-group">${cn ? '我的经历' : 'Experience'}</h3>${[...d.journey]
              .reverse()
              .map((s) => row(s.year, [t(s.title), t(s.place)].filter(Boolean).join(' · '), t(s.note)))
              .join('')}`
          : ''
      }
      ${d.works.length ? `<h3 class="cv-group">${cn ? '精选作品' : 'Selected work'}</h3>${d.works.map((w) => row(w.year, [t(w.title), t(w.role)].filter(Boolean).join(' · '), t(w.intro)) + ext(w.link, e(w.link))).join('')}` : ''}
      </div>`
  }
  function page(d, lang, demo = false, current = d.journey.length - 1, compare = false) {
    const p = d.profile,
      cn = lang === 'zh',
      t = (v) => choose(v, lang)
    const other = cn ? 'en' : 'zh',
      name = t(p.name) || (cn ? '你的名字' : 'Your name')
    const alias = d.languages === 'both' && p.name[other] !== name ? p.name[other] : ''
    const markName = d.languages === 'both' && p.name.en && p.name.en.length <= 15 ? p.name.en : name
    const longAlias = alias && alias.length > (cn ? 13 : 5)
    const hasWork = !!d.works.length,
      hasStory = !!d.journey.length
    const hasWorld = d.hero === 'world',
      minimal = d.hero === 'simple' || (d.hero === 'photo' && !p.portrait)
    const special = OYW.immersive(d.hero)
    const hasAbout = !!(t(p.skills) || t(p.about) || p.email || p.link || p.portrait || p.cv)
    const nav = [
      ['home', cn ? (hasWorld ? '我的世界' : '主页') : hasWorld ? 'My world' : 'Home'],
      hasWork && ['work', cn ? '作品' : 'Work'],
      hasStory && ['journey', cn ? '经历' : 'Journey'],
      hasAbout && ['about', cn ? '关于我' : 'About']
    ].filter(Boolean)
    const categories = Array.from(new Set(d.works.map((w) => w.kind)))
    const filters =
      categories.length < 2
        ? ''
        : `<div class="filters" role="group" aria-label="${cn ? '筛选作品' : 'Filter work'}">${[
            'all',
            ...categories
          ]
            .map(
              (kind) =>
                `<button data-filter="${kind}" aria-pressed="${kind === 'all'}">${word(kinds[kind] || ['全部', 'All'], lang)}</button>`
            )
            .join('')}</div>`
    const visual = palette(d)
    const picker = (demo || compare) && (special || hasWorld)
    const pickerHTML = picker
      ? `<div class="switch-world" role="group" aria-label="${compare ? (cn ? '用相同内容比较首页' : 'Compare covers with the same content') : cn ? '切换示例网站' : 'Switch example portfolio'}">${Object.entries(
          OYW.spaces
        )
          .map(
            ([id, s]) =>
              `<button data-world="${s[2]}" aria-pressed="${d.hero === id}">${icon(s[2], 17)}<span>${word(s, lang)}</span></button>`
          )
          .join('')}</div>`
      : ''
    const space = special ? OYW.spaceIntro(d, lang, current) : ''
    return `<div id="site" data-hero="${d.hero}" class="site${special ? ' in-space' : ''}${picker ? ' demo-picker' : ''} layout-${visual.layout}${visual.dark ? ' dark' : ''}${minimal ? ' minimal' : ''}" lang="${cn ? 'zh-CN' : 'en'}" data-theme="${d.theme}" data-figure="${d.figure}" data-motion="${d.motion}" style="${visual.style}">
      <a class="skip" href="#main">${cn ? '跳到正文' : 'Skip to content'}</a>
      <header id="home" class="container header">
        <a href="#home" class="brand">${special ? OYW.spaceIcon(d.hero) : stamp}<span>${e(markName)}</span></a>
        ${pickerHTML}
        ${nav.length > 1 ? `<nav id="site-nav" aria-label="${cn ? '主导航' : 'Main navigation'}">${nav.map(([id, label], i) => `<a href="#${id}" ${i === 0 ? 'aria-current="location"' : ''}>${label}</a>`).join('')}</nav>` : ''}
        <div class="header-actions">
          ${d.languages === 'both' ? `<button class="lang" data-action="lang" aria-label="${cn ? 'Switch to English' : '切换至中文'}">${icon('globe', 17)}${cn ? 'EN' : '中文'}</button>` : ''}
          ${compare ? `<button class="make" data-action="editor">${icon('back', 17)}<span>${cn ? '取消比较' : 'Cancel'}</span></button>` : demo ? `<button class="make" data-action="editor">${icon('spark', 17)}<span>${cn ? '制作我的网站' : 'Make yours'}</span></button>` : ''}
          ${nav.length > 1 ? action('menu', 'menu', cn ? '菜单' : 'Menu', 'menu-control', 'aria-controls="site-nav" aria-expanded="false"') : ''}
        </div>
      </header>
      <main id="main" class="container">
        ${
          special
            ? space
            : `<section class="hero" aria-label="${cn ? '个人介绍' : 'Introduction'}">
          <div class="intro">
            <p class="hello">${rays}${cn ? '你好，我是' : 'Hello, I’m'}</p>
            <h1 class="${name.length > (cn ? 3 : 12) ? 'long-name' : ''}"><span>${e(name)}</span>
              ${alias ? `<em lang="${other}" class="${longAlias ? 'long-alias' : ''}">${e(alias)}${longAlias ? '' : underline}</em>` : ''}</h1>
            ${tag(t(p.role), 'role')}${tag(t(p.bio), 'bio')}
            <div class="hero-links">
              ${hasWork || hasStory ? `<a class="button" href="#${hasWork ? 'work' : 'journey'}">${hasWork ? (cn ? '浏览作品' : 'Explore work') : cn ? '我的经历' : 'My journey'}${icon('down', 18)}</a>` : ''}
              ${cvAction(p, cn)}
            </div>
          </div>
          ${hasWorld ? world(d, lang, current) : !minimal ? `<div class="portrait"><img src="${p.portrait}" alt="${e(name)}"></div>` : ''}
        </section>`
        }
        ${
          hasWork
            ? `<section class="section" id="work">
          ${sectionHead(cn ? '精选作品' : 'Selected work', cn ? 'Selected work' : '', filters)}
          <div class="work-grid">${d.works.map((w, i) => workCard(w, i, lang)).join('')}</div></section>`
            : ''
        }
        ${
          hasStory
            ? `<section class="section" id="journey">
          ${sectionHead(cn ? '我的经历' : 'My journey', cn ? 'My journey' : '')}
          <div class="moments">${d.journey
            .map(
              (s, i) => `
            <article class="moment">
              <div class="date">${e(s.year)}</div>
              <div class="moment-info"><h3>${e(t(s.title))}</h3>${tag(t(s.place), 'place')}</div>
              ${tag(t(s.note), 'moment-note')}
              ${hasWorld ? `<button class="visit" data-visit="${i}" aria-label="${(cn ? '前往' : 'Visit ') + e(t(s.title))}"><span class="thumb" data-scene="${s.scene}"></span>${icon('out', 16)}</button>` : ''}
            </article>`
            )
            .reverse()
            .join('')}</div></section>`
            : ''
        }
        ${
          hasAbout
            ? `<section class="section about" id="about">
          ${sectionHead(cn ? '关于我' : 'About me', cn ? 'About me' : '')}
          <div class="about-inner">
            ${p.portrait && d.hero !== 'photo' ? `<img src="${p.portrait}" alt="${e(name)}" class="profile-photo" loading="lazy">` : ''}
            <div>${t(p.skills) ? `<div class="skills" id="skills"><h3>${cn ? '研究与技能' : 'Fields & skills'}</h3>${tag(t(p.skills))}</div>` : ''}${tag(t(p.about))}<div class="about-links">
              ${p.email ? `<a class="text-link" href="mailto:${e(p.email)}">${icon('mail', 18)}${e(p.email)}</a>` : ''}
              ${ext(p.link, (cn ? '个人链接' : 'Elsewhere') + icon('out', 16))}
              ${cvAction(p, cn)}
            </div></div>
          </div></section>`
            : ''
        }
      </main>
      <footer class="container foot">
        <span>© ${e(name)}${demo ? (cn ? ' · 虚构示例' : ' · Fictional example') : ''}</span>
        ${d.filing ? ext('https://beian.miit.gov.cn/', e(d.filing)) : ''}
        ${d.police?.link ? ext(d.police.link, (d.police.badge ? '<img class="police-badge" width="18" height="18" alt="" src="' + d.police.badge + '">' : '') + e(d.police.label)) : ''}
        ${demo ? `<button data-action="editor" class="foot-link">Own Your World ${icon('spark', 15)}</button>` : ''}
        <a href="#home">${cn ? '回到顶部' : 'Back to top'}${icon('up', 15)}</a>
      </footer>
      <dialog id="details" aria-labelledby="dialog-heading"></dialog>
      ${d.hero === 'room' ? `<dialog id="walk" aria-label="${cn ? '室内参观' : 'Inside the studio'}"></dialog>` : ''}
      <dialog id="expanded" aria-label="${cn ? '放大我的世界' : 'Explore my world'}"></dialog>
    </div>`
  }
  Object.assign(OYW, { palette, action, tag, ext, cvAction, page, storyCaption, resume, cover })
})()

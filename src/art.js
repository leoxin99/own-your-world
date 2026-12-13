// Original, resolution-independent marks and cover illustrations.
;(() => {
  const paths = {
    room: 'M3 21V10l9-7 9 7v11H3ZM8 21v-8h5v8m3-9v3h2v-3h-2Z',
    orbit: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM4 12q-9 11 9 2T20 9M9 9h.2',
    tape: 'M2 5h20v14H2zM6 19l1-4h10l1 4M9 10a1.9 1.9 0 1 1-3.8 0A1.9 1.9 0 1 1 9 10Zm10 0a1.9 1.9 0 1 1-3.8 0A1.9 1.9 0 1 1 19 10Z',
    island:
      'M2 19q2-2 5 0t5 0t5 0t5 0M4 15q7-5 16 0M11 13Q12 8 9 6m-6 2Q5 4 9 6q2-4 6-2M5 3q3 0 4 3 4-1 6 2M7 10l2-4m13 1a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4',
    moon: 'M21 14a9.3 9.3 0 0 1-11-11 9.4 9.4 0 1 0 11 11Zm-3-9v4m-2-2h4',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
    prevTrack: 'M5 5v14m14-14L9 12l10 7Z',
    nextTrack: 'M19 5v14M5 5l10 7-10 7Z',
    volume: 'M2 9h4l5-4v14l-5-4H2zM15 8q4 4 0 8M18 5q7 7 0 14',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    back: 'M20 12H4m6-6-6 6 6 6',
    down: 'M12 3v17m-6-6 6 6 6-6',
    up: 'M12 21V4m-6 6 6-6 6 6',
    out: 'M5 19 19 5M5 5h14v14',
    x: 'm5 5 14 14M5 19 19 5',
    menu: 'M3 7h18M3 16h18',
    plus: 'M12 4v16M4 12h16',
    tick: 'M3 13l6 6L21 5',
    minus: 'M4 12h16',
    copy: 'M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM3 16V5a2 2 0 0 1 2-2h11',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    closeFull: 'M9 3v6H3m12-6v6h6m0 6h-6v6M9 21v-6H3',
    reset: 'M4 3v6h6M4 9a8.6 8.6 0 1 1 0 7',
    play: 'M6 3v18l15-9Z',
    pause: 'M8 5v14m8-14v14',
    audio: 'M3 10v4m4.5-7v10M12 3v18m4.5-13v8M21 10v4',
    mute: 'M2 10v4h4l5 4V6l-5 4zM16 10l5 5m-5 0 5-5',
    hand: 'M9 10V4a1.5 1.5 0 0 1 3 0v5m0-3a1.5 1.5 0 0 1 3 0v4m0-2a1.5 1.5 0 0 1 3 0v4m0-2a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1c-3 0-4-1-6-3l-4-5c-1-1.5 1-3 2.5-2l3.5 2Z',
    cv: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
    mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
    spark: 'M10 3C9 10 8 11 2 12c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9ZM19 2v6m-3-3h6',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20Q21 12 12 2Z',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    load: 'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
    sliders: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4ZM13 14v6h4v-6Z',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    pencil: 'M3 21l4-1L21 6l-3-3L4 17l-1 4ZM15 6l3 3',
    chevron: 'm6 9 6 6 6-6',
    prev: 'm15 5-7 7 7 7',
    next: 'm9 5 7 7-7 7'
  }
  function icon(key, sz = 20) {
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
  }
  const stamp = `<svg width="46" height="43" viewBox="0 0 52 48" aria-hidden="true" class="mark">
    <path d="M3 29C5 17 12 10 23 10s18 10 18 18c-5-1-9 4-16 3-11-3-13-6-22-2Z" fill="var(--accent)"/>
    <path d="M3 33c10-9 16 6 28 0 5-3 9-4 17-2M7 40c8-5 14 6 25 0 4-2 7-3 12-2" stroke="currentColor" fill="none" stroke-width="3.2" stroke-linecap="round"/>
    <path d="m33 7 3 3 5-5m0 10 3 2 4-4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`
  const rays = `<svg viewBox="0 0 42 42" aria-hidden="true" class="rays" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3.6">
    <path d="M20 3l1 9m12-4-6 7m12 6-9 1m4 12-7-6m-5 11-1-9M9 34l6-7M3 22l9-1M8 9l7 6"/>
    <circle cx="21" cy="21" r="4.8" fill="currentColor" stroke="none"/></svg>`
  const underline = `<svg viewBox="0 0 230 28" preserveAspectRatio="none" class="underline" aria-hidden="true">
    <path d="M3 22C48 3 152 -2 225 9M54 23C104 12 173 11 225 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"/></svg>`
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
  function art(key, n) {
    if (key === 'none') return ''
    const id = 'cover-' + n + '-'
    const grad = (name, c1, c2) =>
      `<linearGradient id="${id + name}" x1="0" x2=".7" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
    let body = ''
    if (key === 'tape')
      body = `
      <rect width="640" height="430" fill="#a3d7e5"/>
      <path d="M-21 24C85 225 330 3 471 118S283 388 680 401" stroke="#e6f8ed" stroke-width="3" fill="none" opacity=".55"/>
      <path d="M50 451C15 347 178 370 104 267S-8 152 66 124Q145 96 234 226M483 291Q705 233 614 124T700 -10" stroke="#2c3438" stroke-width="10" fill="none"/>
      <g transform="translate(310 215) rotate(-11)" filter="url(#${id}drop)">
        <rect x="-208" y="-121" width="416" height="266" rx="21" fill="#c44b27"/>
        <rect x="-208" y="-132" width="416" height="261" rx="21" fill="url(#${id}coral)"/>
        <rect x="-184" y="-111" width="368" height="165" rx="12" fill="#fff1c9"/>
        <rect x="-162" y="-92" width="40" height="35" rx="5" fill="#273749"/>
        <text x="-142" y="-65" fill="#fff2cc" font-size="27" font-weight="800" text-anchor="middle">A</text>
        <path d="M-105-64H162M-105-80H162" stroke="#363f42" stroke-width="2"/>
        <path d="M-184 4h368v35h-368Z" fill="#e7aa36"/><path d="M-184 17h368v9h-368Z" fill="#df512a"/>
        <rect x="-134" y="-42" width="268" height="81" rx="40" fill="#373437"/>
        <rect x="-47" y="-19" width="94" height="34" rx="4" fill="#807c72"/>
        ${repeat(
          2,
          (j) => `<g transform="translate(${j ? 92 : -92} -2)">
          <circle r="32" fill="#f9dcaa"/><circle r="22" fill="#223240"/>
          ${repeat(7, (i) => `<rect x="-4" y="-24" width="8" height="8" fill="#f9dcaa" transform="rotate(${i * 51})"/>`)}
        </g>`
        )}
        <path d="M-151 129l18-57h266l18 57Z" fill="#db4b27" stroke="#f98c42" stroke-width="3"/>
        ${repeat(15, (i) => `<path d="M-119 ${77 + 3 * i}h238" stroke="#f97a45"/>`)}
        ${repeat(4, (i) => `<circle cx="${[-110, -61, 61, 110][i]}" cy="108" r="9" fill="#753e34"/><circle cx="${i % 2 ? 190 : -190}" cy="${i >= 2 ? 110 : -114}" r="5" fill="#9f4427"/>`)}
      </g>`
    else if (key === 'phone')
      body = `
      <rect width="640" height="430" fill="#e2eac6"/>
      ${repeat(12, (i) => `<ellipse cx="550" cy="140" rx="${60 + 48 * i}" ry="${54 + 40 * i}" fill="none" stroke="#fcf9df" stroke-width="2" transform="rotate(-21 350 200)"/>`)}
      <g transform="translate(322 241) rotate(12)" filter="url(#${id}drop)">
        <rect x="-132" y="-191" width="264" height="514" rx="41" fill="#7c8b77" stroke="#b7b7a6" stroke-width="4"/>
        <rect x="-128" y="-196" width="264" height="510" rx="41" fill="#1e322e"/>
        <rect x="-117" y="-185" width="242" height="492" rx="34" fill="#fff9e7"/>
        <rect x="-32" y="-178" width="71" height="18" rx="9" fill="#11231d"/>
        <text x="5" y="-111" font-family="serif" font-size="24" font-style="italic" fill="#183a31" text-anchor="middle">♪</text>
        <circle r="89" cx="4" cy="-5" fill="#f4d881"/>
        <circle r="30" cx="27" cy="-36" fill="#f8793a"/>
        <path d="M-83 5Q-24-73 91-4c-9 114-161 120-174 9" fill="#72874a"/>
        <path d="M-78 24Q-23-1 89 8C71 102-49 114-78 24" fill="#256345"/>
        <path d="M-52 61Q84 36 3 17Q-46 5 24-4Q-24 5 32 16Q109 29-10 82Z" fill="#ffeec9"/>
        ${repeat(34, (i) => {
          // Quantise the waveform for repeatable SVG across JavaScript engines.
          const amplitude = Math.round(Math.sin(i * 2) ** 2 * 130)
          return `<rect x="${(i * 53 - 850) / 10}" y="${(1190 - amplitude) / 10}" width="2.6" height="${(40 + amplitude) / 5}" rx="1" fill="${i < 16 ? '#db692d' : '#8ea580'}"/>`
        })}
        <circle cx="5" cy="188" r="31" fill="#264535"/>
        <path d="M-2 175v26l20-13Z" fill="#fff4d5"/>
      </g>`
    else if (key === 'book')
      body = `
      <rect width="640" height="430" fill="#f5c574"/>
      <g transform="translate(324 206) rotate(-12)" filter="url(#${id}drop)">
        <g transform="rotate(21)"><rect x="-123" y="-146" width="261" height="348" fill="#f6eee4"/>
        <rect x="-123" y="-161" width="261" height="349" fill="#384b77"/></g>
        <rect x="-156" y="-153" width="268" height="344" fill="#bf5531"/>
        <rect x="-150" y="-160" width="273" height="346" fill="#eee2cc"/>
        <rect x="-156" y="-167" width="276" height="343" fill="#fff6df"/>
        <path d="M-139-167v343" stroke="#cec8ae" stroke-width="2"/>
        <g fill="#19457b"><circle cx="-83" cy="-119" r="17"/><circle cx="-53" cy="-119" r="17"/>
        <path d="M-66-137h78v35h-78Z"/><rect x="30" y="-136" width="37" height="34" rx="17"/></g>
        <circle cx="21" cy="-29" r="63" fill="#f86133"/>
        <path d="M-125 77V4l29-41 29 41V-8l26-49 27 49v-8l31-31 31 31v12l25-22 27 22v81" fill="#224582"/>
        ${repeat(4, (i) => repeat(3, (j) => `<rect x="${-111 + i * 56 + j * 12}" y="13" width="6" height="23" fill="#ffc355"/>`))}
        ${repeat(5, (i) => `<path d="M-124 ${91 + i * 12}q26 -10 55 0t59 0t55 0t55 0" fill="none" stroke="#274977" stroke-width="${6 - i}"/>`)}
      </g>`
    else
      body = `
      <rect width="640" height="430" fill="var(--soft)"/>
      <g transform="translate(320 215) rotate(${(Number(n) || 0) * 19 - 19})">
        ${repeat(14, (i) => `<ellipse rx="208" ry="81" fill="none" stroke="var(--accent)" stroke-width="6" transform="rotate(${i * 13})"/>`)}
        <circle r="46" fill="var(--ink)"/>
      </g>`
    return `<svg class="art" viewBox="0 0 640 430" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>${grad('coral', '#ff8b4e', '#ee5129')}<filter id="${id}drop" x="-55%" y="-50%" width="230%" height="230%">
      <feDropShadow dx="4" dy="19" stdDeviation="14" flood-color="#47311d" flood-opacity=".27"/></filter></defs>${body}</svg>`
  }
  Object.assign(OYW, { icon, stamp, rays, underline, art })
})()

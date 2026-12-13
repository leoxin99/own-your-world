// Shared by the no-install Node builder and the browser editor.
// Only fields listed here can reach an exported site.
;(() => {
  const scenes = {
    town: ['电车老城', 'Tram town'],
    forest: ['林间营地', 'Forest camp'],
    mill: ['风车花田', 'Windmill garden'],
    stars: ['山顶天文台', 'Observatory'],
    beacon: ['海岛灯塔', 'Lighthouse']
  }
  const figures = {
    traveler: ['旅行者和猫', 'Traveller & cat'],
    reader: ['读者和狗', 'Reader & dog'],
    landscape: ['只看风景', 'Scenery']
  }
  const themes = {
    coast: [
      '海岸来信',
      'Coastal letters',
      '奶油纸、海蓝墨水和手绘橘色笔触',
      'Cream paper, navy ink and a tangerine flourish',
      'classic',
      '#faf9f5',
      '#192f42',
      '#ef592e'
    ],
    journal: [
      '苔色手记',
      'Field journal',
      '像一本有页码的自然笔记，适合人文田野',
      'Serif type, generous margins and field notes',
      'reverse',
      '#f2f1e4',
      '#253f32',
      '#547339'
    ],
    orbit: [
      '深夜电台',
      'Late-night radio',
      '深色舞台和发光刻度，适合声音与技术',
      'A night sky and lit dials for sound or code',
      'classic',
      '#11172a',
      '#f6f5ee',
      '#80deed'
    ],
    print: [
      '独立刊物',
      'Indie press',
      '大字、分栏和红色切线，像小众杂志',
      'Broad headlines and red lines, like a printed zine',
      'poster',
      '#fffdf6',
      '#21211f',
      '#d53927'
    ],
    bloom: [
      '樱桃汽水',
      'Cherry soda',
      '柔和粉色、圆角和轻快的动效',
      'Soft pink, rounded edges and a buoyant rhythm',
      'reverse',
      '#fff0ed',
      '#4a2637',
      '#c43762'
    ],
    gallery: [
      '留白画廊',
      'Quiet gallery',
      '黑白标签和舒展的大图，作品优先',
      'Black labels and large exhibits take the lead',
      'gallery',
      '#ffffff',
      '#191919',
      '#333333'
    ],
    blueprint: [
      '蓝图档案',
      'Blueprint',
      '网格、等宽字和档案式的索引',
      'Grid paper, monospaced labels and a compact index',
      'poster',
      '#ebf2ff',
      '#112f65',
      '#2558d0'
    ],
    clay: [
      '陶土书房',
      'Clay studio',
      '暖棕和亚麻色，适合长文和手工艺',
      'Warm umber, linen, and space for essays or craft',
      'reverse',
      '#f7eddb',
      '#432e25',
      '#ab4828'
    ],
    lilac: [
      '紫藤花园',
      'Wisteria',
      '淡紫背景和松弛的居中排版',
      'A lilac backdrop with a centred composition',
      'gallery',
      '#f4efff',
      '#2e284e',
      '#7440c2'
    ],
    signal: [
      '荧光现场',
      'Live signal',
      '高对比海报和醒目的项目清单',
      'A high-contrast poster with a bright index',
      'poster',
      '#18251f',
      '#f6ffe7',
      '#d2f868'
    ]
  }
  const kinds = {
    project: ['项目', 'Project'],
    product: ['产品', 'Product'],
    research: ['研究', 'Research'],
    writing: ['创作', 'Writing']
  }
  const arts = {
    tape: ['磁带', 'Tape'],
    phone: ['手机', 'Phone'],
    book: ['手册', 'Book'],
    shapes: ['几何', 'Shapes'],
    none: ['纯文字', 'Text']
  }
  const MB = 1024 * 1024
  const fileLimit = 12 * MB
  const spaces = {
    room: [
      '工作室',
      'Studio',
      'room',
      '点书桌、照片、书架或猫，了解作品与经历。',
      'Visit the desk, photos, books or cat to explore the portfolio.',
      '#faf5e9',
      '#302e28',
      '#cc4721'
    ],
    orbit: [
      '星轨',
      'Orbit',
      'orbit',
      '每段经历都有一颗星，选择年份切换行星与记忆。',
      'Travel between memories on an orbital timeline.',
      '#080f21',
      '#edf4ff',
      '#89ece0'
    ],
    tape: [
      '随身听',
      'Tape',
      'tape',
      '一件作品一首曲子。按播放键试听本机合成的配乐。',
      'Each project has a track. Press play to hear locally generated music.',
      '#fff2cc',
      '#182640',
      '#e14318'
    ],
    world: [
      '小岛',
      'Islands',
      'island',
      '给不同年份选择岛屿、角色与故事。',
      'Choose an island and character for your journey.'
    ]
  }
  const heroOptions = [...Object.keys(spaces), 'simple', 'photo']
  const immersive = (hero) => hero === 'room' || hero === 'tape' || hero === 'orbit'
  function themeFor(d) {
    const s = spaces[d.hero]
    return d.theme === 'coast' && immersive(d.hero)
      ? [s[0], s[1], s[3], s[4], 'classic', s[5], s[6], s[7]]
      : themes[d.theme]
  }
  const motions = ['full', 'manual', 'still']
  const inputLimit = {
    name: 44,
    year: 16,
    role: 100,
    place: 52,
    title: 110,
    bio: 300,
    skills: 480,
    intro: 300,
    note: 600,
    about: 2400,
    detail: 5000
  }
  const own = (obj, key) => Object.hasOwn(obj, key)
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    )
  const json = (data) =>
    JSON.stringify(data)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029')
  const choose = (value, lang) =>
    typeof value === 'string' ? value : value?.[lang] || value?.[lang === 'zh' ? 'en' : 'zh'] || ''
  const word = (pair, lang) => pair[lang === 'zh' ? 0 : 1]
  const blank = () => ({
    version: 1,
    languages: 'zh',
    first: 'zh',
    theme: 'coast',
    figure: 'traveler',
    scene: 'beacon',
    motion: 'full',
    hero: 'world',
    indexable: false,
    profile: { name: {}, role: {}, bio: {}, skills: {}, about: {} },
    journey: [],
    works: []
  })
  function safeUrl(value) {
    if (
      typeof value !== 'string' ||
      !/^https:\/\//i.test(value) ||
      /[\u0000-\u0020\\]/.test(value) ||
      value.length > 1500
    )
      return ''
    try {
      const url = new URL(value)
      if (url.username || url.password || url.protocol !== 'https:') return ''
      return url.href
    } catch {
      return ''
    }
  }
  function policeLink(value) {
    const url = safeUrl(value)
    if (!url) return ''
    return ['beian.mps.gov.cn', 'www.beian.gov.cn', 'beian.gov.cn'].includes(new URL(url).host) ? url : ''
  }
  function safeEmail(value) {
    return typeof value === 'string' && value.length <= 180 && /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(value)
      ? value
      : ''
  }
  function safeImage(value) {
    return typeof value === 'string' &&
      value.length < 2 * MB &&
      /^data:image\/(?:webp|png|jpeg);base64,[a-z0-9+/]+=*$/i.test(value)
      ? value
      : ''
  }
  const requireIt = (test, msg) => {
    if (!test) throw new Error(msg)
  }
  const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  function textField(value, key) {
    if (value == null) return ''
    requireIt(typeof value === 'string', key + ' 需要文字 / expected text')
    const s = value.trim().normalize('NFC')
    requireIt(s.length <= inputLimit[key], key + ' 最多 ' + inputLimit[key] + ' 个字符 / too long')
    requireIt(
      !/[\x00-\x08\x0b\x0c\x0e-\x1f\u202a-\u202e\u2066-\u2069]/.test(s),
      key + ' 含不可见控制符 / control character'
    )
    return s
  }
  function check(data, { draft = false } = {}) {
    requireIt(
      record(data) && data.version === 1 && record(data.profile),
      '请使用版本 1 的 my-world.json / Expected a v1 project file'
    )
    const out = blank()
    const one = (k, options, fallback) => {
      const v = data[k] ?? fallback
      requireIt(options.includes(v), '不支持的选项 / Unsupported ' + k)
      return v
    }
    out.languages = one('languages', ['both', 'zh', 'en'], 'zh')
    out.first = out.languages === 'both' ? one('first', ['zh', 'en'], 'zh') : out.languages
    out.theme = one('theme', Object.keys(themes), 'coast')
    out.figure = one('figure', Object.keys(figures), 'traveler')
    out.scene = one('scene', Object.keys(scenes), 'beacon')
    out.motion = one('motion', motions, 'full')
    out.hero = one('hero', heroOptions, 'world')
    out.indexable = data.indexable === true
    if (data.accent) {
      requireIt(
        typeof data.accent === 'string' && /^#[0-9a-f]{6}$/i.test(data.accent),
        '请输入六位颜色值 / Expected #rrggbb'
      )
      out.accent = data.accent
    }
    const text = (value, key, required = false, description = '名字或笔名 / Public name') => {
      if (typeof value === 'string') value = { [out.first]: value }
      requireIt(value == null || record(value), key + ' 应为纯文字或中英文字段 / expected text or {zh,en}')
      const result = {}
      for (const lang of ['zh', 'en']) {
        const t = textField(value?.[lang], key)
        if (t && (draft || out.languages === 'both' || lang === out.first)) result[lang] = t
      }
      if (required && !draft) requireIt(Object.keys(result).length, '请填写 ' + description + ' is required')
      return result
    }
    const optional = (obj, k, src, validator, help) => {
      if (!src[k]) return
      const v = validator(src[k])
      requireIt(v, k + ' ' + help)
      obj[k] = v
    }
    const optURL = (dest, k, src) =>
      optional(dest, k, src, safeUrl, '请使用无账号密码的 HTTPS 链接 / Use an HTTPS URL without credentials')
    const optImage = (dest, k, src) =>
      optional(dest, k, src, safeImage, '请在编辑器内重新选择图片 / Select image again')
    for (const key of ['name', 'role', 'bio', 'skills', 'about'])
      out.profile[key] = text(data.profile[key], key, key === 'name')
    optURL(out.profile, 'link', data.profile)
    optURL(out.profile, 'cv', data.profile)
    optional(out.profile, 'email', data.profile, safeEmail, '请输入有效的公开邮箱 / Invalid email')
    optImage(out.profile, 'portrait', data.profile)
    if (out.hero === 'photo' && !draft)
      requireIt(out.profile.portrait, '请添加肖像或更换首屏 / A photo is required for this layout')
    if (data.filing) {
      requireIt(
        typeof data.filing === 'string' && /^[\u4e00-\u9fa5A-Za-z0-9 号-]{4,50}$/.test(data.filing),
        '备案号格式不正确 / Invalid filing number'
      )
      out.filing = data.filing
    }
    if (data.police && (data.police.label || data.police.link || data.police.badge)) {
      const p = data.police
      requireIt(record(p), '请核对公安备案信息 / Check registration data')
      const label = textField(p.label, 'role')
      if (!draft)
        requireIt(
          label && p.link && p.badge,
          '请补齐公安备案号、官方查询链接及标识 / Check the registration label, URL and badge'
        )
      out.police = { label }
      optional(
        out.police,
        'link',
        p,
        policeLink,
        '请粘贴官方 HTTPS 查询链接 / Use the official registration URL'
      )
      optImage(out.police, 'badge', p)
    }
    for (const key of ['journey', 'works']) {
      const list = data[key] ?? []
      requireIt(Array.isArray(list) && list.length <= 30, key + ' 最多 30 项 / Up to 30 entries')
      const isWork = key === 'works'
      for (const [i, entry] of list.entries()) {
        requireIt(record(entry), key + ' #' + (i + 1) + ' 格式有误 / Invalid item')
        if (entry.private === true || entry.published === false) continue
        const item = { year: textField(entry.year, 'year') }
        const title = isWork
          ? '第 ' + (i + 1) + ' 件作品的名称 / Work ' + (i + 1) + ' title'
          : '第 ' + (i + 1) + ' 段经历的标题 / Milestone ' + (i + 1) + ' title'
        for (const field of isWork ? ['title', 'role', 'intro', 'detail'] : ['title', 'note', 'place'])
          item[field] = text(entry[field], field, field === 'title', title)
        if (isWork) {
          item.kind = entry.kind ?? 'project'
          item.art = entry.art ?? 'shapes'
          requireIt(
            typeof item.kind === 'string' &&
              own(kinds, item.kind) &&
              typeof item.art === 'string' &&
              own(arts, item.art),
            '作品分类或封面有误 / Invalid work type or cover'
          )
          optURL(item, 'link', entry)
          optImage(item, 'image', entry)
        } else {
          item.scene = entry.scene ?? 'beacon'
          requireIt(typeof item.scene === 'string' && own(scenes, item.scene), '未知场景 / Unknown scene')
          requireIt(
            draft || item.year,
            '请给第 ' + (i + 1) + ' 段经历添加时间 / Add a date to milestone ' + (i + 1)
          )
        }
        out[key].push(item)
      }
    }
    const serialized = JSON.stringify(out, null, 2)
    requireIt(
      serialized.length < fileLimit / 3 || new TextEncoder().encode(serialized).byteLength <= fileLimit,
      '备份超过 12 MiB，请精简图片 / Use fewer images to keep the backup under 12 MiB'
    )
    return out
  }

  // Only reports categories. Never echo private values to logs.
  function review(data) {
    const findings = new Set()
    const inspect = (value) => {
      if (typeof value === 'object' && value) {
        Object.values(value).forEach(inspect)
        return
      }
      if (typeof value !== 'string' || safeImage(value)) return
      // Official registration queries have a public numeric code. Ignore that
      // one parameter, and still check the rest of the link.
      if (policeLink(value)) value = value.replace(/[?&]code=\d+$/, '')
      if (value.includes('%')) {
        try {
          value = decodeURIComponent(value)
        } catch {
          /* Check the original text instead. */
        }
      }
      if (/(?:^|\D)1[3-9]\d[ -]?\d{4}[ -]?\d{4}(?!\d)/.test(value))
        findings.add('可能的手机号码 / Possible phone number')
      if (/(?:^|\D)\d{6}(?:19|20)\d{9}[\dXx](?!\w)/.test(value))
        findings.add('可能的身份证号 / Possible ID number')
      if (
        /\b(?:github_pat_|gh[pousr]_|sk-(?:proj-)?|AKIA|ASIA)[a-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|[?&#](?:(?:access|refresh|auth|id)?[-_]?token|(?:x-(?:amz|goog|oss)-)?(?:signature|credential)|sig|awsaccesskeyid|ossaccesskeyid|key|code|api[-_]?key|secret|password)=/i.test(
          value
        )
      )
        findings.add('可能的密钥或带凭证链接 / Possible secret or signed URL')
    }
    inspect(data)
    return [...findings]
  }

  globalThis.OYW = {
    spaces,
    immersive,
    themeFor,
    figures,
    scenes,
    themes,
    kinds,
    arts,
    blank,
    escape,
    json,
    choose,
    word,
    check,
    review,
    safeUrl,
    policeLink,
    safeEmail,
    safeImage,
    inputLimit,
    fileLimit
  }
})()

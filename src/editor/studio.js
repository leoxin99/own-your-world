// Local editing is voluntary. The demo is never used as the initial personal draft.
;(() => {
  const { site, icon, escape: e, choose, word, themes, scenes, arts, kinds, inputLimit } = OYW
  const panel = document.getElementById('editor')
  if (!panel) return
  const resume = document.createElement('button')
  const notice = document.createElement('div')
  const portfolio = document.getElementById('portfolio')
  const narrow = matchMedia('(max-width: 1149px)')
  const assets = OYW.readAssets(document)
  let draft = OYW.blank(),
    ui = 'zh',
    tab = 'style',
    region = 'test',
    purpose = 'apply',
    dirty = false
  let chatOnly = false,
    pasted = ''
  let isOpen = false,
    usingExample = true,
    previewing = false,
    comparing = false,
    timer,
    flashTimer
  let language = 'zh',
    focusStop = -1,
    previous,
    paletteStop = false
  const folds = new Set()
  resume.className = 'resume-editor'
  resume.hidden = true
  notice.className = 'editor-notice'
  notice.setAttribute('role', 'status')
  notice.hidden = true
  document.body.append(resume, notice)
  const $ = (q) => panel.querySelector(q)
  const tr = (zh, en) => (ui === 'zh' ? zh : en)
  const txt = (pair) => word(pair, ui)
  const tabs = () => ({
    style: tr('选风格', 'Style'),
    content: tr('写内容', 'Content'),
    export: tr('导出网站', 'Export')
  })
  const publicLink = 'https://github.com/leoxin99/own-your-world'
  const themeFields = ['theme', 'hero', 'accent', 'motion', 'scene', 'figure']
  const labelFor = (dict, id) => txt(dict[id])
  const get = (key) => key.split('.').reduce((obj, k) => obj?.[k], draft)
  const set = (path, v) => {
    const keys = path.split('.'),
      key = keys.pop()
    let obj = draft
    for (const k of keys) {
      if (!Object.hasOwn(obj, k)) obj[k] = {}
      obj = obj[k]
    }
    obj[key] = v
  }
  function flash(message) {
    notice.textContent = message
    notice.hidden = false
    clearTimeout(flashTimer)
    flashTimer = setTimeout(() => (notice.hidden = true), 3900)
  }
  function showError(error) {
    const area = $('[data-notice]')
    if (area) {
      area.hidden = false
      area.textContent = error.message
      area.focus()
    } else flash(error.message)
  }
  function pill(action, content, cls = '') {
    return `<button data-edit="${action}" class="ed-btn ${cls}">${content}</button>`
  }
  function control(key, ic, title) {
    return `<button class="ed-icon" data-edit="${key}" aria-label="${e(title)}" title="${e(title)}">${icon(ic, 17)}</button>`
  }
  function options(path, dict, desc) {
    const current = get(path)
    return `<label class="ed-field"><span>${desc}</span><select data-field="${path}">${Object.entries(dict)
      .map(
        ([k, v]) =>
          `<option value="${k}" ${k === current ? 'selected' : ''}>${e(typeof v === 'string' ? v : txt(v))}</option>`
      )
      .join('')}</select></label>`
  }
  function group(field, entries, selected) {
    return `<div class="ed-switch">${Object.entries(entries)
      .map(
        ([k, v]) =>
          `<button data-pick="${field}" data-value="${k}" aria-pressed="${selected === k}">${v}</button>`
      )
      .join('')}</div>`
  }
  function field(key, label, placeholder = '', multiline = 0, localized = true) {
    const path = key + (localized ? '.' + language : '')
    const value = e(get(path) || '')
    const limit = inputLimit[key.split('.').at(-1)] || 1500
    const attrs = `data-field="${path}" maxlength="${limit}" placeholder="${e(placeholder)}" autocomplete="off"`
    return `<label class="ed-field"><span>${label}${localized && draft.languages === 'both' ? '<small>' + language.toUpperCase() + '</small>' : ''}</span>
      ${multiline ? `<textarea ${attrs} rows="${multiline}">${value}</textarea>` : `<input type="text" ${attrs} value="${value}">`}</label>`
  }
  function disclosure(id, label, content, cls = '') {
    return `<details class="ed-details ${cls}" data-fold="${id}" ${folds.has(id) ? 'open' : ''}>
      <summary>${label}${icon('chevron', 17)}</summary><div class="ed-in">${content}</div></details>`
  }
  function imageField(path, desc) {
    return `<div class="ed-image">
      ${get(path) ? `<img src="${get(path)}" alt="">` : ''}
      <label class="ed-btn file-label">${icon('load', 16)}${desc}<input type="file" accept="image/jpeg,image/png,image/webp" data-photo="${path}"></label>
      ${get(path) ? control('clear/' + path, 'x', tr('移除图片', 'Remove photo')) : ''}
    </div>`
  }
  const goals = {
    apply: ['申请学校', 'School applications'],
    job: ['求职', 'Job applications'],
    life: ['长期创作', 'Ongoing practice']
  }
  function prompt() {
    if (chatOnly) return OYW.chatPrompt(draft, labelFor(goals, purpose), ui)
    const style = OYW.themeFor(draft)
    const motion = {
      full: ['轻量动效', 'subtle motion'],
      manual: ['手动开启 3D', 'on-demand 3D'],
      still: ['静止画面', 'still images']
    }
    const description = tr(style[0] + '（' + style[2] + '）', style[1] + ' (' + style[3] + ')')
    const choice = [description, labelFor(motion, draft.motion), draft.accent].filter(Boolean).join(' / ')
    const format = labelFor(
      {
        room: ['午后工作室（hero=room）', 'interactive studio (hero=room)'],
        orbit: ['轨道年表（hero=orbit）', 'orbital timeline (hero=orbit)'],
        tape: ['随身听（hero=tape）', 'cassette player (hero=tape)'],
        world: ['微缩岛屿（hero=world）', 'miniature islands (hero=world)'],
        photo: ['肖像', 'portrait'],
        simple: ['纯文字', 'typography']
      },
      draft.hero
    )
    const languages = labelFor(
      { zh: ['中文', 'Chinese'], en: ['英文', 'English'], both: ['中英双语', 'Chinese and English'] },
      draft.languages
    )
    const focus = labelFor(goals, purpose)
    const firstPlace =
      draft.hero === 'world'
        ? ' · ' + labelFor(scenes, draft.scene) + ' · ' + labelFor(OYW.figures, draft.figure)
        : ''
    return tr(
      `请用 Own Your World（${publicLink} 或我附上的项目包），先读 START_HERE.md，只问一次，最多三个问题，帮我做一个用于${focus}的${languages}个人网站，按「${choice}」设计首屏（${format}${firstPlace}），先给我可离线打开的预览，只用我同意公开的内容，未经确认不要上传、发布或付费。`,
      `Use Own Your World (${publicLink} or the attached project), read START_HERE.md and ask me three essentials together to build a ${languages} portfolio for ${focus.toLowerCase()} with a ${format}${firstPlace} hero in the style of ${choice}, show an offline preview first, use only approved public information, and do not upload, publish or spend money without my confirmation.`
    )
  }
  function aiSection() {
    return `<div class="ed-ai">
      <div class="ed-row"><b>${icon('spark', 17)}${tr('想让 AI 帮你做？', 'Building with AI?')}</b>
      ${pill('prompt', icon('copy', 15) + (chatOnly ? tr('复制提示词', 'Copy prompt') : tr('复制一句话', 'Copy prompt')), 'ed-small')}</div>
      <p>${tr('把它发给你的 AI，会带上当前风格，不含你的个人资料。', 'Send it to your AI. It includes the style, never your personal details.')}</p>
      ${group('assistant', { files: tr('AI 能读项目', 'Can open files'), chat: tr('AI 只能聊天', 'Chat only') }, chatOnly ? 'chat' : 'files')}
      ${chatOnly ? replyBox() : ''}
      ${disclosure(
        'ai',
        tr('用途和提示词', 'Goal and prompt'),
        `
        ${group('purpose', { apply: tr('申请学校', 'School'), job: tr('求职', 'Jobs'), life: tr('长期创作', 'Personal') }, purpose)}
        <textarea readonly class="ed-prompt" rows="6" aria-label="${tr('提示词', 'AI prompt')}">${e(prompt())}</textarea>
        <p>${tr('AI 读不到仓库时，可附上项目 ZIP 或选择「AI 只能聊天」。发送资料前请先脱敏。', 'Attach the project ZIP or START_HERE.md if the repo is unreachable. Chat-only AI can write copy to paste here.')}</p>`,
        'flat'
      )}
    </div>`
  }
  function replyBox() {
    return disclosure(
      'reply',
      tr('粘贴 AI 回复，自动填入', 'Paste AI reply to fill the site'),
      `
      <p>${tr('先把提示词发给 AI，回答它的问题。把返回的整段 JSON 粘到下面。这里只导入文字和风格，图片、联系方式与链接请自己添加。', 'Send the prompt and answer the questions. Paste the full JSON here for text and style. Add photos, contact details and links yourself.')}</p>
      <textarea class="ed-paste" rows="4" placeholder="${tr('粘贴完整回复…', 'Paste the complete reply…')}" aria-label="${tr('AI 回复', 'AI reply')}">${e(pasted)}</textarea>
      ${pill('useReply', tr('填入我的内容', 'Apply reply') + icon('arrow', 15), 'ed-small')}`,
      'flat'
    )
  }
  function styles() {
    const available = { ...themes, coast: OYW.themeFor({ ...draft, theme: 'coast' }) }
    return `${aiSection()}
        <div class="ed-h ed-row"><h3>${tr('选择你的首页', 'Choose your cover')}</h3>${pill('compare', icon('full', 14) + tr('比较四版', 'Compare 4'), 'ed-small')}</div>
        <div class="ed-covers">${group('hero', { ...Object.fromEntries(Object.entries(OYW.spaces).map(([k, v]) => [k, icon(v[2], 17) + txt(v)])), photo: icon('load', 17) + tr('照片', 'Photo'), simple: icon('book', 17) + tr('纯文字', 'Text') }, draft.hero)}</div>
        ${OYW.spaces[draft.hero] ? `<p class="ed-hint">${OYW.spaces[draft.hero][ui === 'zh' ? 3 : 4]}</p>` : ''}
      <div class="ed-row ed-h"><h3>${tr('选一种喜欢的感觉', 'Find your style')}</h3><small>10 ${tr('种方向', 'directions')}</small></div>
      <div class="ed-themes">${Object.entries(available)
        .map(
          ([key, v]) =>
            `<button class="ed-theme" data-pick="theme" data-value="${key}" aria-pressed="${draft.theme === key}" title="${e(v[ui === 'zh' ? 2 : 3])}" style="--eb:${v[5]};--ei:${v[6]};--ea:${v[7]}">
          <span class="ed-swatch ${v[4]}" aria-hidden="true"><i>Aa</i><span></span></span>
          <span>${txt(v)}</span>${draft.theme === key ? icon('tick', 16) : ''}</button>`
        )
        .join('')}</div>
      <p class="ed-hint">${available[draft.theme][ui === 'zh' ? 2 : 3]}</p>
      <div class="ed-row ed-accent"><b>${tr('强调色', 'Accent')}</b>
        <label><input type="color" aria-label="${tr('强调色', 'Accent colour')}" data-field="accent" value="${draft.accent || available[draft.theme][7]}"></label>
        ${pill('colorReset', tr('还原', 'Reset'), 'ed-small')}</div>
        ${OYW.immersive(draft.hero) && draft.motion !== 'still' ? '<p class="ed-hint">' + tr('实时 3D 也会跟随强调色换色，静帧保留原色。', 'Accent colours also tint the live 3D model. Stills keep the original colours.') + '</p>' : ''}

      ${
        draft.hero === 'world'
          ? `
        <div class="ed-figures">
          ${group('figure', Object.fromEntries(Object.entries(OYW.figures).map(([key, pair]) => [key, txt(pair)])), draft.figure)}
        </div>
        <div class="ed-places">${Object.entries(scenes)
          .map(
            ([
              id,
              label
            ]) => `<button data-pick="scene" data-value="${id}" aria-pressed="${draft.scene === id}">
          <span class="thumb" data-scene="${id}"></span><span>${txt(label)}</span></button>`
          )
          .join('')}</div>
        <p class="ed-hint">${tr('添加经历后，首页显示最后一站。每一站都能单独选场景。', 'When milestones are added, the last stop opens first. Each stop has its own scene.')}</p>`
          : draft.hero === 'photo'
            ? imageField('profile.portrait', tr('选择肖像', 'Choose portrait'))
            : ''
      }
      <h3 class="ed-h">${tr('动效', 'Motion')}</h3>
      ${group('motion', { full: tr('轻快', 'Play'), manual: tr('手动开启', 'Manual'), still: tr('静止', 'Still') }, draft.motion)}
      <p class="ed-hint">${tr('尊重设备的减少动态效果设置。静止模式仍能按年份切换。', 'Reduced motion is respected. The stills also change with the year.')}</p>
      ${languageSettings()}
      ${importControl()}
      ${pill('starter', icon('download', 16) + tr('下载原版工具', 'Download original studio'))}
      <p class="ed-hint">${tr('这一份可以转给朋友。只带虚构示例和编辑器，不含你的草稿。', 'Share this file with friends. It contains only the fictional example and studio, without your draft.')}</p>`
  }
  function languageSettings() {
    return `<h3 class="ed-h">${tr('网站语言', 'Site language')}</h3>
      ${group('languages', { zh: '中文', en: 'English', both: tr('中英双语', 'Both') }, draft.languages)}`
  }
  function entry(key, i) {
    const item = draft[key][i],
      work = key === 'works',
      id = key + '.' + i
    const label = work ? tr('作品', 'Work') : tr('经历', 'Milestone')
    const title = choose(item.title, language) || label + ' ' + (i + 1)
    return disclosure(
      id,
      `<span class="item-name">${e(title)}</span>`,
      `
      <div class="ed-row ed-item-tools"><div>
      ${i ? control('up/' + id, 'up', tr('上移', 'Move up')) : ''}
      ${i < draft[key].length - 1 ? control('down/' + id, 'down', tr('下移', 'Move down')) : ''}</div>
      ${pill('remove/' + id, icon('minus', 15) + tr('移除', 'Remove'), 'ed-small')}</div>
      ${field(id + '.title', work ? tr('作品名 *', 'Title *') : tr('经历标题 *', 'Milestone *'), work ? tr('你的项目或产品名', 'Name of your project') : tr('在……完成第一场展览', 'My first exhibition'))}
      <div class="ed-cols">${field(id + '.year', tr('时间', 'Date') + (work ? '' : ' *'), '2026', 0, false)}
        ${work ? options(id + '.kind', kinds, tr('分类', 'Category')) : field(id + '.place', tr('地点', 'Place'), tr('可留空', 'Optional'))}
      </div>
      ${
        work
          ? `
        ${field(id + '.role', tr('你的角色 / 媒介', 'Role / Medium'), tr('交互设计、写作……', 'Design, writing…'))}
        ${field(id + '.intro', tr('用一句话介绍', 'One-line introduction'), tr('为谁解决了什么问题？', 'Whose problem did you solve?'), 2)}
        ${field(id + '.detail', tr('项目故事', 'The story'), tr('我的具体贡献，最难的一次取舍，结果或反思。', 'Your contribution, a difficult choice and what you learned.'), 4)}
        ${field(id + '.link', tr('公开链接', 'Public link'), 'https://…', 0, false)}
        ${options(id + '.art', arts, tr('默认封面', 'Default cover'))}
        ${imageField(id + '.image', tr('换成自己的图', 'Use your own image'))}
        ${draft.hero === 'room' && (i === 0 || item.image) ? '<p class="ed-hint">' + tr('第一张自选作品图会挂在工作室墙上，点击画框能打开这件作品。', 'The first uploaded project image hangs on the studio wall. Select it to open that project.') + '</p>' : ''}
      `
          : `
        ${field(id + '.note', tr('这段经历改变了什么？', 'What changed for you?'), tr('不必像写简历，讲一个具体的瞬间。', 'Try telling one specific moment.'), 3)}
        ${options(id + '.scene', scenes, tr('对应的小世界', 'Miniature scene'))}
        ${draft.hero === 'world' ? pill('look/' + i, icon('pin', 15) + tr('看这一站', 'See this stop'), 'ed-small') : ''}`
      }
    `,
      'ed-item'
    )
  }
  function collection(key) {
    const work = key === 'works'
    const title = work ? tr('作品与产品', 'Work & products') : tr('我的经历', 'Milestones')
    const add = work ? tr('添加作品', 'Add work') : tr('添加经历', 'Add a milestone')
    return `<section class="ed-collection" id="ed-${key}"><h3>${title}</h3>
      <p class="ed-hint">${work ? tr('写清楚你做了什么，选填链接或封面。', 'Explain your role. A link and cover are optional.') : tr('从早到晚添加，首页默认停在最后一站。', 'Add in chronological order. The latest opens first.')}</p>
      ${draft[key].map((_, i) => entry(key, i)).join('')}
      ${draft[key].length < 30 ? pill('add/' + key, icon('plus', 16) + add, 'ed-add') : ''}</section>`
  }
  function importControl() {
    return `<div class="ed-import"><label class="ed-btn file-label">${icon('load', 16)}${tr('导入已有的 my-world.json', 'Load my-world.json')}<input type="file" accept=".json,application/json" data-import></label></div>`
  }
  function content() {
    return `<h3>${tr('先从名字开始', 'Start with your name')}</h3>
      <p class="ed-hint">${tr('只填想公开的内容。示例资料不会跟着导出。', 'Only enter what you want to share. Sample content stays out of your export.')}</p>
      ${replyBox()}
      ${languageSettings()}
      ${
        draft.languages === 'both'
          ? `
        <div class="ed-row ed-h"><span>${tr('当前编辑', 'Editing')}</span>
         ${group('language', { zh: '中文', en: 'English' }, language)}</div>
        <p class="ed-hint">${tr('两种语言分别填写。留空的翻译会显示另一语言的原文。', 'Edit each language separately. Missing translations use the original text.')}</p>
        ${options('first', { zh: '中文', en: 'English' }, tr('打开网页时先显示', 'Default language'))}`
          : ''
      }
      ${field('profile.name', tr('名字或笔名 *', 'Name or pseudonym *'), tr('你希望别人怎么称呼你？', 'What should we call you?'))}
      ${field('profile.role', tr('身份或兴趣', 'Role or interests'), tr('城市研究 · 纪录片创作', 'Urban studies · Documentary film'))}
      ${field('profile.skills', tr('研究与技能', 'Fields & skills'), tr('口述史 · 访谈 · 交互原型', 'Oral history · Interviews · Prototyping'), 2)}
      ${field('profile.bio', tr('首页介绍', 'Introduction'), tr('说说让你着迷的事情。', 'What keeps you curious?'), 3)}
      ${disclosure(
        'more',
        tr('关于我、头像和公开联系方式', 'About, portrait and public contact'),
        `
        ${field('profile.about', tr('关于我', 'About me'), tr('一个具体的小故事……', 'One small story…'), 4)}
        ${imageField('profile.portrait', tr('上传头像', 'Add portrait'))}
        <p class="ed-hint">${tr('图片在本机缩小重绘。发布前检查背景、姓名、位置和肖像授权。', 'Images are resized locally. Check backgrounds, visible names, location and consent.')}</p>
        ${field('profile.email', tr('公开邮箱', 'Public email'), tr('可选，建议用专用邮箱', 'Optional, use a public alias'), 0, false)}
        ${field('profile.link', tr('个人链接', 'Website'), 'https://…', 0, false)}
        ${field('profile.cv', tr('公开简历链接', 'Public CV URL'), tr('留空时从网站内容生成简历', 'Blank uses the built-in CV'), 0, false)}`
      )}
      ${collection('works')}${collection('journey')}
      ${importControl()}`
  }
  const destinations = {
    test: ['先给自己和朋友看', 'Preview or short review'],
    global: ['主要给海外读者', 'Primarily international'],
    mainland: ['主要给中国内地读者', 'Mainland China first'],
    both: ['内地和海外都要访问', 'Mainland and abroad']
  }
  function advice() {
    const link = (url, label) => OYW.ext(url, label + icon('out', 13), 'ed-link')
    const cf = link('https://developers.cloudflare.com/pages/get-started/direct-upload/', 'Cloudflare Pages')
    const icp = link(
      'https://help.aliyun.com/zh/icp-filing/basic-icp-service/product-overview/icp-filing-requirements-for-a-regular-website',
      tr('备案要求', 'ICP rules')
    )
    const ali = link(
      'https://help.aliyun.com/zh/oss/user-guide/hosting-static-websites',
      tr('阿里云 OSS', 'Alibaba Cloud OSS')
    )
    const tcb = link('https://docs.cloudbase.net/icp/', tr('云开发备案条件', 'CloudBase filing'))
    const tcbUpload = link('https://docs.cloudbase.net/hosting/quick-start', tr('直接上传', 'Direct upload'))
    const quick = link('https://app.netlify.com/drop', 'Netlify Drop')
    const tc = link(
      'https://docs.cloudbase.net/service/alias',
      tr('云开发测试域名限制', 'CloudBase restrictions')
    )
    const choices = {
      test: [
        tr('离线即可看效果', 'Open it offline'),
        tr(
          '双击 index.html 即可。若要临时网址，把它单独放进文件夹，再将文件夹拖到 Netlify Drop。链接可能公开，按平台提示认领或删除。',
          'Open index.html directly. For a quick URL, put just this file in a folder and drop the folder on Netlify Drop. Links may be public. Check ownership and removal options.'
        ),
        tr(
          '在内地做开发测试可用腾讯云开发的静态托管。默认域名有中间提示页，不宜放进简历。',
          'For tests in mainland China, CloudBase hosting has a default domain with a warning page. Keep it off your CV.'
        ),
        quick + tc
      ],
      global: [
        tr('先用平台网址', 'Start with a platform URL'),
        tr(
          '将网站 ZIP 拖入 Cloudflare Pages 的 Direct Upload，部署后获得 pages.dev 地址。更新时向同一项目上传新版。',
          'Drag the website ZIP into Cloudflare Pages Direct Upload. Re-upload to the same project to keep your pages.dev address.'
        ),
        tr(
          '需要自己的网址时再购买域名。在项目内先添加自定义域名，再设置 DNS 和 HTTPS。',
          'Buy a domain later if needed. Add it in the project first, then set DNS and verify HTTPS.'
        ),
        cf
      ],
      mainland: [
        tr('先核实备案条件', 'Check ICP requirements first'),
        tr(
          '先核实域名和备案资格。腾讯云开发可用个人版及以上、剩余至少 6 个月且开启云托管固定 IP 的环境申请 ICP 备案。购买前核对官方最新要求。',
          'Check domain and ICP eligibility first. Tencent CloudBase requires a Personal or higher plan, at least six months remaining and a fixed IP during filing. Verify terms before buying.'
        ),
        tr(
          '备案通过后，将 index.html 放到静态托管根目录，绑定自有域名和 HTTPS。也可以选 OSS，但默认地址可能下载网页。核实公安联网备案和页脚展示要求。',
          'After filing, upload index.html to the hosting root. Bind your domain and HTTPS. OSS may force a download on the default URL. Check police registration and footer rules.'
        ),
        tcb + tcbUpload + icp + ali
      ],
      both: [
        tr('同一份文件，两边实测', 'One file, tested from both regions'),
        tr(
          '可以先在境外托管，请两地朋友用手机流量和校园网实测。普通 Cloudflare 套餐不保证内地访问。',
          'Start outside mainland China and test on mobile data and campus networks in both regions. Regular Cloudflare plans do not guarantee mainland availability.'
        ),
        tr(
          '需要更稳定的内地体验时，按规定备案，在内地和境外各部署同一份文件，分别给出两个网址。',
          'For stronger mainland coverage, complete applicable filings, deploy the same file to both regions and provide both URLs.'
        ),
        cf + icp
      ]
    }
    const [title, a, b, links] = choices[region]
    return `<div class="ed-guide"><h4>${title}</h4><p>${a}</p><p>${b}</p><div>${links}</div></div>`
  }
  function publish() {
    let blocked
    try {
      blocked = OYW.review(OYW.check(draft))
    } catch (err) {
      blocked = [err.message]
    }
    const name =
      draft.languages === 'both' ? choose(draft.profile.name, draft.first) : draft.profile.name[draft.first]
    const incomplete = !name?.trim()
    const contacts = !!(
      draft.profile.email ||
      draft.profile.link ||
      draft.profile.cv ||
      draft.works.some((w) => w.link)
    )
    return `<h3>${tr('发布前，先看一眼', 'Review before sharing')}</h3>
      <p class="ed-hint">${tr('下载文件不会自动上线。导出的网页里只有你的作品集，没有编辑器。', 'Downloading does not publish anything. Your website contains your portfolio without the editor.')}</p>
      <div class="ed-check">
        <strong>${incomplete ? tr('还没有名字', 'Name missing') : e(choose(draft.profile.name, draft.first))}</strong>
        <p>${draft.works.length} ${tr('件作品', 'works')} · ${draft.journey.length} ${tr('段经历', 'milestones')} · ${e(txt(OYW.themeFor(draft)))}</p>
        ${incomplete ? pill('write', tr('去填写名字', 'Add your name') + icon('arrow', 14), 'ed-small') : ''}
        ${contacts ? `<p>${tr('已包含邮箱或外链，发布后任何访客都能看到。', 'Your email or links will be visible to visitors.')}</p>` : ''}
        ${blocked.length ? `<p class="warning">${e(blocked.join(' · '))}</p>` : ''}
      </div>
      <label class="ed-checkline"><input type="checkbox" data-field="indexable" ${draft.indexable ? 'checked' : ''}><span>${tr('允许搜索引擎收录', 'Allow search engine indexing')}</span></label>
      <p class="ed-hint">${tr('关闭收录不能加密网页。上线后，任何拿到网址的人仍能访问。', 'Opting out does not protect a public URL. Anyone with the link can still read the site.')}</p>
      ${pill('html', icon('download', 17) + tr('下载网页 · index.html', 'Save website · index.html'), 'ed-main ed-wide')}
      <div class="ed-dual">
        ${pill('zip', tr('网站 ZIP', 'Site ZIP') + icon('download', 15))}
        ${pill('backup', tr('可编辑备份', 'Project file') + icon('download', 15))}
      </div>
      <p class="ed-hint">${tr('备份 my-world.json 留在自己手里，之后可重新导入。不要把备份放到托管目录。', 'Keep my-world.json private to edit again. Never place your backup in your hosting folder.')}</p>
      <h3 class="ed-h">${tr('谁需要看到它？', 'Who will visit?')}</h3>
      <label class="ed-field"><select data-region aria-label="${tr('访问地区', 'Audience region')}">${Object.keys(
        destinations
      )
        .map(
          (id) => `<option value="${id}" ${region === id ? 'selected' : ''}>${txt(destinations[id])}</option>`
        )
        .join('')}</select></label>
      ${advice()}
      ${disclosure(
        'filing',
        tr('中国内地备案信息（如有）', 'Mainland filing details, if any'),
        field(
          'filing',
          tr('工信部备案号', 'ICP number'),
          tr('仅填写自己的真实备案号', 'Your verified filing number'),
          0,
          false
        ) +
          field(
            'police.label',
            tr('公安联网备案号', 'Public security registration'),
            tr('请按官方核发的文字填写', 'Official registration label'),
            0,
            false
          ) +
          field(
            'police.link',
            tr('公安备案查询链接', 'Official registration URL'),
            'https://beian.mps.gov.cn/…',
            0,
            false
          ) +
          imageField('police.badge', tr('选择官方提供的图标', 'Select official badge')) +
          '<p>' +
          tr(
            '仅填写核发给本站的编号、官方查询链接与图标。以主管部门要求为准。',
            'Only enter a verified number, link and badge issued to this site. Check local requirements.'
          ) +
          '</p>'
      )}
      <p class="ed-hint">${tr('动效和 3D 由浏览器运行。收留言、登录或多人保存才需要后端。', 'Animation and 3D run in the browser. Accounts, shared data and inboxes need a backend.')}</p>`
  }
  function render({ restore = false, focus = false } = {}) {
    const scroll = $('.ed-body')?.scrollTop || 0
    panel.dataset.figure = draft.figure
    panel.lang = ui === 'zh' ? 'zh-CN' : 'en'
    panel.setAttribute('aria-label', tr('制作我的网站', 'Portfolio studio'))
    panel.innerHTML = `
      <header class="ed-top"><strong>${OYW.stamp}Own Your World</strong><div>
        ${control('backup', 'download', tr('下载可编辑备份', 'Save a project file'))}
        ${control('close', 'x', tr('关闭编辑器，返回示例', 'Close editor and return to sample'))}
      </div></header>
      <div class="ed-tabs">${Object.entries(tabs())
        .map(
          ([k, v], i) =>
            `<button data-tab="${k}" aria-pressed="${tab === k}"><span>0${i + 1}</span>${v}</button>`
        )
        .join('')}</div>
      <div class="ed-body">
        <div role="alert" class="ed-error" tabindex="-1" data-notice hidden></div>
        ${tab === 'style' ? styles() : tab === 'content' ? content() : publish()}
        <p class="ed-footnote">${icon('lock', 14)}${tr('本页不上传、不自动保存。刷新前请下载备份。', 'Local only. Save a backup before refreshing.')}</p>
      </div>
      <footer class="ed-footer">
        ${pill('preview', icon('full', 15) + tr('看效果', 'Preview'), 'ed-preview')}
        ${
          tab === 'export'
            ? pill('backup', tr('保存备份', 'Save project') + icon('download', 16), 'ed-main')
            : pill(
                'next',
                (tab === 'style' ? tr('填写内容', 'Add content') : tr('准备导出', 'Review export')) +
                  icon('arrow', 17),
                'ed-main'
              )
        }
      </footer>`
    if (restore) $('.ed-body').scrollTop = scroll
    if (focus) $('[data-tab="' + tab + '"]').focus({ preventScroll: true })
    if (narrow.matches) panel.setAttribute('role', 'dialog')
    else panel.removeAttribute('role')
  }
  function refresh(initial = false) {
    clearTimeout(timer)
    try {
      let view, lang, index
      if (usingExample) {
        view = structuredClone(site.original)
        for (const key of themeFields) if (draft[key] !== undefined) view[key] = draft[key]
        lang = language
        index = paletteStop ? view.journey.findIndex((s) => s.scene === draft.scene) : view.journey.length - 1
      } else {
        const clean = structuredClone(draft)
        for (const key of ['link', 'cv']) if (!OYW.safeUrl(clean.profile[key])) delete clean.profile[key]
        if (!OYW.safeEmail(clean.profile.email)) delete clean.profile.email
        for (const work of clean.works) if (!OYW.safeUrl(work.link)) delete work.link
        if (clean.filing && !/^[\u4e00-\u9fa5A-Za-z0-9 号-]{4,50}$/.test(clean.filing)) delete clean.filing
        if (clean.police && !OYW.policeLink(clean.police.link)) delete clean.police.link
        view = OYW.check(clean, { draft: true })
        if (view.languages !== 'both') {
          for (const item of [view.profile, ...view.works, ...view.journey]) {
            for (const v of Object.values(item))
              if (v && typeof v === 'object') delete v[view.first === 'zh' ? 'en' : 'zh']
          }
        }
        lang = view.languages === 'both' ? language : view.first
        index = focusStop >= 0 ? focusStop : view.journey.length - 1
      }
      if (comparing && !Object.hasOwn(OYW.spaces, view.hero)) view.hero = 'room'
      site.redraw(view, lang, usingExample, index)
      if (initial) window.scrollTo({ top: 0, behavior: 'instant' })
    } catch (err) {
      showError(err)
    }
  }
  function stateChanged(delayed = false) {
    dirty = true
    clearTimeout(timer)
    if (delayed) timer = setTimeout(() => refresh(), 260)
    else refresh()
  }
  function syncLayout() {
    portfolio.inert = !!(isOpen && narrow.matches)
    if (!portfolio.inert)
      requestAnimationFrame(() => {
        OYW.viewer?.resize()
        site.resize()
      })
    if (isOpen && narrow.matches) {
      panel.setAttribute('role', 'dialog')
      panel.setAttribute('aria-modal', 'true')
    } else {
      panel.removeAttribute('aria-modal')
      panel.removeAttribute('role')
    }
  }
  function open() {
    if (!previewing && !isOpen) {
      ui = site.lang()
      if (usingExample && !dirty) {
        draft.hero = site.state().hero
        draft.languages = draft.first = ui
        language = ui
        if (site.stop() >= 0) draft.scene = site.original.journey[site.stop()].scene
        paletteStop = true
      }
      previous = document.activeElement
    }
    isOpen = true
    previewing = false
    comparing = false
    document.body.classList.remove('comparing')
    panel.hidden = false
    resume.hidden = true
    document.body.classList.add('editing')
    syncLayout()
    render({ focus: true })
    refresh(true)
  }
  // Comparing is temporary. Only accepting a cover writes to the draft.
  function coverButton() {
    const label = txt(OYW.spaces[site.state().hero])
    resume.innerHTML = icon('tick', 17) + e(tr('采用「' + label + '」', 'Use ' + label))
  }
  function tryCover(id) {
    if (!comparing || !Object.hasOwn(OYW.spaces, id)) return
    site.redraw({ ...site.state(), hero: id }, site.lang(), usingExample, site.stop())
    coverButton()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function close(preview = false, compare = false) {
    clearTimeout(timer)
    isOpen = false
    previewing = preview
    comparing = compare
    document.body.classList.toggle('comparing', compare)
    document.body.classList.remove('editing')
    panel.hidden = true
    panel.replaceChildren()
    syncLayout()
    if (preview) {
      refresh(true)
      if (comparing) coverButton()
      else resume.innerHTML = icon('pencil', 17) + tr('继续编辑', 'Back to editor')
      resume.hidden = false
      resume.focus({ preventScroll: true })
    } else {
      resume.hidden = true
      site.redraw(site.demoState(), ui, true, site.original.journey.length - 1)
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (previous?.isConnected) previous.focus({ preventScroll: true })
      else document.querySelector('.make')?.focus({ preventScroll: true })
      if (dirty)
        flash(
          tr(
            '草稿在本页保留，再次点击即可继续。刷新前请下载备份。',
            'Reopen to resume. Save a backup before reloading.'
          )
        )
    }
  }
  function showTab(id) {
    tab = id
    if (tab !== 'style') usingExample = false
    if (tab === 'export') {
      focusStop = -1
      language = draft.first
    }
    render({ focus: true })
    refresh(true)
  }
  function pick(path, value) {
    if (path === 'assistant') {
      chatOnly = value === 'chat'
      if (chatOnly) folds.add('reply')
      else folds.delete('reply')
    } else if (path === 'purpose') purpose = value
    else if (path === 'language') language = value
    else {
      if (path === 'theme') delete draft.accent
      if (path === 'scene') paletteStop = true
      if (path === 'hero' && value === 'photo') usingExample = false
      if (path === 'languages') {
        if (value !== 'both') draft.first = value
        language = draft.first
      }
      draft[path] = value
      dirty = true
    }
    render({ restore: true })
    refresh()
    $(`[data-pick="${path}"][data-value="${value}"]`)?.focus({ preventScroll: true })
  }
  function changeList(action, arg) {
    const [key, raw] = arg.split('.'),
      pos = Number(raw)
    const list = draft[key]
    const work = key === 'works'
    let next
    if (action === 'add') {
      if (list.length >= 30) return
      next = list.length
      list.push(
        work
          ? { title: {}, role: {}, intro: {}, detail: {}, year: '', art: 'shapes', kind: 'project' }
          : { title: {}, note: {}, place: {}, year: '', scene: draft.scene }
      )
    } else if (action === 'remove') {
      const item = list[pos]
      if (
        (Object.keys(item.title).length ||
          item.year ||
          item.image ||
          item.link ||
          ['detail', 'role', 'intro', 'place', 'note'].some((k) => Object.keys(item[k] || {}).length)) &&
        !confirm(tr('从草稿中移除这一项？', 'Remove this item from the draft?'))
      )
        return
      list.splice(pos, 1)
    } else {
      next = pos + (action === 'up' ? -1 : 1)
      if (next < 0 || next >= list.length) return
      ;[list[next], list[pos]] = [list[pos], list[next]]
    }
    if (!work) focusStop = next ?? -1
    for (const k of [...folds]) if (k.startsWith(key + '.')) folds.delete(k)
    if (next !== undefined) folds.add(key + '.' + next)
    render({ restore: true })
    stateChanged()
    const keyEl = next === undefined ? $('#ed-' + key) : $('[data-fold="' + key + '.' + next + '"]')
    keyEl?.scrollIntoView({ block: next === undefined ? 'nearest' : 'start', behavior: 'instant' })
    if (next !== undefined) keyEl.querySelector('[data-field]')?.focus({ preventScroll: true })
    if (work && !narrow.matches)
      document.getElementById('work')?.scrollIntoView({ block: 'start', behavior: 'instant' })
    else if (!work) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  async function save(action) {
    if (action === 'starter') {
      // Always rebuild from the original example. The live DOM contains form
      // data, the preview and sometimes the user's pasted message.
      const starter = await OYW.documentFor(site.original, assets, { demo: true })
      OYW.download('Own-Your-World.html', starter, 'text/html;charset=utf-8')
      flash(tr('已生成原版建站工具，不含你的草稿。', 'The original studio is ready. Your draft stays here.'))
      return
    }
    if (action === 'backup') {
      const fresh = OYW.check(draft, { draft: true })
      OYW.download('my-world.json', JSON.stringify(fresh, null, 2), 'application/json')
      dirty = false
      flash(tr('已生成可编辑备份。请在下载目录确认保存。', 'Project file prepared. Check your downloads.'))
      return
    }
    const page = await OYW.documentFor(draft, assets)
    if (action === 'zip') OYW.download('my-site.zip', OYW.siteArchive(page), 'application/zip')
    else OYW.download('index.html', page, 'text/html;charset=utf-8')
    flash(
      tr('网站文件已生成。仅下载到本机，没有发布。', 'Website prepared for download. Nothing was published.')
    )
  }
  async function promptCopy() {
    folds.add('ai')
    $('[data-fold="ai"]').open = true
    const field = $('.ed-prompt')
    field.value = prompt()
    const success = await OYW.copy(field.value, field)
    flash(
      success
        ? tr('已复制，发给你的 AI 即可。', 'Copied. Send it to your AI.')
        : tr('已选中提示词，请手动复制。', 'Select and copy the prompt.')
    )
    if (!success) {
      field.focus()
      field.select()
    } else if (chatOnly) {
      folds.delete('ai')
      $('[data-fold="ai"]').open = false
    }
  }
  async function importFile(file) {
    if (!file) return
    if (file.size > OYW.fileLimit) throw new Error(tr('文件超过 12 MiB。', 'File exceeds 12 MiB.'))
    let input
    try {
      input = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
    } catch {
      throw new Error(tr('请选择 JSON 备份文件。', 'Choose a JSON project file.'))
    }
    const copy = OYW.check(input, { draft: true })
    applyDraft(copy, false)
  }
  function applyDraft(copy, fromChat) {
    const hasData =
      draft.works.length ||
      draft.journey.length ||
      Object.values(draft.profile).some((v) => (typeof v === 'object' ? Object.keys(v).length : !!v))
    if (
      dirty &&
      hasData &&
      !confirm(
        tr('导入会替换当前未保存的草稿，继续吗？', 'Replace your unsaved draft with the imported one?')
      )
    )
      return
    draft = copy
    focusStop = -1
    language = draft.first
    usingExample = false
    dirty = fromChat
    pasted = ''
    folds.clear()
    showTab('content')
    flash(
      fromChat
        ? tr('已填入，请核对事实和公开范围。', 'Review the details before sharing.')
        : tr('已在本机载入备份。', 'Project loaded locally.')
    )
  }
  panel.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button')
    if (!b) return
    try {
      const area = $('[data-notice]')
      if (area) area.hidden = true
      if (b.dataset.tab) return showTab(b.dataset.tab)
      if (b.dataset.pick) return pick(b.dataset.pick, b.dataset.value)
      const [act, arg] = (b.dataset.edit || '').split('/')
      if (act === 'close') close()
      else if (act === 'preview') close(true)
      else if (act === 'compare') close(true, true)
      else if (act === 'write') showTab('content')
      else if (act === 'next') showTab(tab === 'style' ? 'content' : 'export')
      else if (act === 'prompt') await promptCopy()
      else if (act === 'useReply') applyDraft(OYW.readReply(pasted), true)
      else if (['html', 'zip', 'backup', 'starter'].includes(act)) await save(act)
      else if (['add', 'up', 'down', 'remove'].includes(act)) changeList(act, arg)
      else if (act === 'look') {
        focusStop = Number(arg)
        refresh(true)
        if (narrow.matches) close(true)
      } else if (act === 'clear') {
        set(arg, '')
        render({ restore: true })
        stateChanged()
      } else if (act === 'colorReset') {
        delete draft.accent
        render({ restore: true })
        stateChanged()
      }
    } catch (err) {
      showError(err)
    }
  })
  panel.addEventListener(
    'toggle',
    (ev) => {
      const key = ev.target.dataset.fold
      if (!key) return
      if (ev.target.open) folds.add(key)
      else folds.delete(key)
    },
    true
  )
  panel.addEventListener('input', (ev) => {
    const el = ev.target
    if (el.classList.contains('ed-paste')) {
      pasted = el.value
      return
    }
    const key = el.dataset.field
    if (!key) return
    set(key, el.type === 'checkbox' ? el.checked : el.value)
    if (key.startsWith('journey.')) focusStop = Number(key.split('.')[1])
    if (key === 'first') language = el.value
    if (key === 'accent' && $('.ed-prompt')) $('.ed-prompt').value = prompt()
    if (key.includes('.title.')) {
      const name = el.closest('details')?.querySelector('.item-name')
      if (name) name.textContent = el.value || '…'
    }
    if (key === 'first') render({ restore: true })
    stateChanged(el.nodeName !== 'SELECT' && el.type !== 'checkbox')
  })
  panel.addEventListener('change', async (ev) => {
    const el = ev.target
    if ('region' in el.dataset) {
      region = el.value
      render({ restore: true })
      $('[data-region]')?.focus({ preventScroll: true })
      return
    }
    if (el.type !== 'file' || !el.files.length) return
    const file = el.files[0]
    el.value = ''
    try {
      if ('import' in el.dataset) await importFile(file)
      else if (el.dataset.photo) {
        const path = el.dataset.photo,
          loaded = await OYW.photo(file)
        if (!el.isConnected) return
        const old = get(path)
        set(path, loaded)
        try {
          OYW.check(draft, { draft: true })
        } catch (err) {
          set(path, old)
          throw err
        }
        usingExample = false
        render({ restore: true })
        stateChanged()
      }
    } catch (err) {
      showError(err)
    }
  })
  document.addEventListener('keydown', (ev) => {
    if (
      ev.defaultPrevented ||
      document.querySelector('dialog[open]') ||
      (previewing && document.querySelector('.exhibit-room.inside'))
    )
      return
    if (ev.key === 'Escape' && isOpen) close()
    else if (ev.key === 'Escape' && previewing) open()
    else if (ev.key === 'Tab' && isOpen && narrow.matches) {
      const nodes = [...panel.querySelectorAll('input,button,select,summary,textarea,a')].filter(
        (el) => !el.disabled && el.getClientRects().length
      )
      const start = nodes[0],
        end = nodes.at(-1)
      if (ev.shiftKey && document.activeElement === start) {
        ev.preventDefault()
        end.focus()
      } else if (!ev.shiftKey && document.activeElement === end) {
        ev.preventDefault()
        start.focus()
      }
    }
  })
  window.addEventListener('beforeunload', (ev) => {
    if (dirty) {
      ev.preventDefault()
      ev.returnValue = ''
    }
  })
  narrow.addEventListener('change', syncLayout)
  resume.addEventListener('click', () => {
    if (comparing && site.state().hero !== draft.hero) {
      draft.hero = site.state().hero
      dirty = true
    }
    open()
  })
  OYW.studio = { open, editing: () => isOpen || previewing, comparing: () => comparing, tryCover }
  if (location.hash === '#create') open()
})()

// Portable prompt for chat-only assistants. Copy preferences, never the profile.
;(() => {
  function chatPrompt(d, goal, lang) {
    const both = d.languages === 'both'
    const empty = both ? { zh: '', en: '' } : ''
    const schema = {
      version: 1,
      theme: d.theme,
      languages: d.languages,
      first: d.first,
      scene: d.scene,
      figure: d.figure,
      motion: d.motion,
      hero: d.hero,
      profile: { name: empty, role: empty, bio: empty, skills: empty, about: empty },
      works: [
        { kind: 'project', year: '', title: empty, role: empty, intro: empty, detail: empty, art: 'shapes' }
      ],
      journey: [{ year: '', place: empty, title: empty, note: empty, scene: d.scene }]
    }
    if (d.accent) schema.accent = d.accent
    const hint =
      lang === 'zh'
        ? `帮我写用于${goal}的个人网站。先一次问我三件事（公开署名和定位、最想分享的经历或作品、语气和不公开的内容），已经知道就跳过。回答后请仅用明确可公开的真实信息填好下面的 JSON 原样结构，不要代码框、解释或占位内容。未知项留空，没有经历或作品就返回空数组，可以添加多项。经历从早到晚排序，年份写成字符串。项目分类 kind 选 project、product、research 或 writing，场景 scene 选 town、forest、mill、stars 或 beacon。语言按 languages 写，both 时给中英文。skills 填我实际用过的方法或掌握的知识，用「 · 」分隔。用具体行动说明个人贡献，不编造经历、数字或链接。不要写联系方式和私人信息。\n`
        : `Help me write a portfolio for ${goal.toLowerCase()}. Ask three questions together about my public name and focus, work or milestones to share, and tone and privacy limits. Skip what you know. Then fill in this exact JSON structure and output only JSON, no fences. Use only true facts I approve for sharing. Leave unknown fields blank and use empty arrays rather than placeholders. Include multiple entries as needed. Sort milestones earliest first and quote years. Choose kind from project, product, research or writing and scene from town, forest, mill, stars or beacon. Follow languages, with both meaning English and Chinese. For skills, use actual fields or methods separated by “ · ”. Describe my actual role. Never invent results or links. Exclude contact and private information.\n`
    return hint + JSON.stringify(schema)
  }
  function readReply(text) {
    const value = text.trim()
    if (!value || value.length > OYW.fileLimit)
      throw new Error('请粘贴完整的 AI 回复 / Paste the complete reply')
    const block = value.match(/\x60{3}(?:json)?\s*([\s\S]*?)\x60{3}/i)
    let parsed
    try {
      parsed = JSON.parse((block?.[1] ?? value).trim())
    } catch {
      throw new Error(
        '这段回复不是完整的 JSON。请让 AI 只返回完整 JSON。 / Ask the AI to return complete JSON only.'
      )
    }
    // A chat reply supplies writing and style. Contact and consent settings
    // belong to the site owner, even if the model adds fields to its reply.
    if (parsed && typeof parsed === 'object') {
      parsed.indexable = false
      delete parsed.filing
      delete parsed.police
      if (parsed.profile && typeof parsed.profile === 'object') {
        for (const k of ['portrait', 'email', 'link', 'cv']) delete parsed.profile[k]
      }
      if (Array.isArray(parsed.works))
        for (const work of parsed.works) {
          if (work && typeof work === 'object') {
            delete work.image
            delete work.link
          }
        }
    }
    return OYW.check(parsed, { draft: true })
  }
  Object.assign(OYW, { chatPrompt, readReply })
})()

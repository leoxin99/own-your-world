# 把这个项目交给 AI

把下面这句发给能读项目的 AI，或者连同下载的项目包一起发。

> 请按 Own Your World 的 START_HERE.md 帮我做个人网站，最多问我三个问题，先用我同意公开的材料做一份能离线打开的预览，等我看完再决定是否上线。

**只会聊天的 AI 也可以用。** 打开项目里的 `index.html`，点「制作我的网站 → AI 只能聊天 → 复制提示词」。发给 AI，回答问题，把它最后那段回复完整粘进「粘贴 AI 回复，自动填入」。不用注册网站账号，不用写代码。AI 不需要访问 GitHub。

下文给接手的 AI。用用户的语言交流，不必把这份指南逐条复述给用户。

## 1　一次问清，先做预览

先读用户提供且允许使用的材料。只问还缺的内容，一次合并，最多三个问题。问题要像聊天，允许跳过。能先做就先做。

1. 你想把网站给谁看？他们看完最应该记住什么？怎么称呼你，要中文、英文还是双语？
2. 选一两个想给他们看的作品或时刻。你亲手做了什么，有什么改变？你愿意公开哪些文字、图片和链接，哪些要保留？
3. 你希望网站像什么？可以说「像一本海边捡到的小书」，或从海岸来信、独立刊物、深夜电台里选。想用会动的小世界、照片，还是纯文字？

默认只在本机预览，关闭搜索收录。如果没有审美偏好，先做海岸来信，给出一种气质明显不同的备选。留学申请优先考虑给海外读者可直接打开的英文版本，先征求用户对译名和专有名词的意见。只有名字也能开始。名字未确定时可以用明确标注的预览笔名。不要把推测、示例人物、虚构成果、未发表内容或未获准的引用放进个人成品。

## 2　选择执行方式

### 可以读写文件和运行命令

1. 在本机工作副本中查看已有 `my-world.json`，有就先保留副本再更新，没有则基于 [content/starter.json](content/starter.json) 新建。不要把原简历、推荐信或证件放进仓库。不要直接改生成的 `index.html`。
2. 按下方结构写入同意展示的内容。改风格只改需要的字段。项目图和肖像优先让用户通过编辑器本地选取。需要自定义交互时，先在独立的私有副本改源码，保留键盘、手机操作和静帧。
3. 在项目根目录用 Node.js 20 或更新版运行。普通构建无需安装依赖。

```sh
node scripts/build.mjs my-world.json
```

只把 `dist/index.html` 作为待发布网页。若构建报错，按提示改资料后重试，不要把旧产物当作本次结果。若浏览器限制本地文件，可运行 `node scripts/serve.mjs --site`，本机打开 `http://127.0.0.1:3000/`。此服务只返回这一份 HTML。不要把整个项目目录当成服务器根目录。

4. 用浏览器检查首页、有内容的栏目、年份切换、英文、手机宽度、简历和链接。检查导出内容是否只有允许公开的信息，没有示例、草稿、跟踪器和个人路径。工具不能运行时说明未验证项。
5. 把 **个人网页** 和 **本人保管的可编辑备份** 分别交付。告知改动的位置和一个值得再打磨的地方。除非已获授权，否则不推送、不上传、不购买、不改 DNS。

### 能生成文件，不能运行命令

只生成 `my-world.json`，说明在原版 `index.html` 中选「制作我的网站 → 导入已有的 my-world.json → 导出网站」。使用者还可以在导出前换图和试风格。

### 只能聊天

先收集回答，再返回**一个完整 JSON 对象**。不写执行过的承诺。用户可以粘贴到编辑器的「写内容 → 粘贴 AI 回复，自动填入」。没有完整资料就省略可选项，不能伪造经历。

## 3　最小可用资料

下例所有名字和内容均为演示，实际生成时替换。没有作品时用 `"works": []`，没有年份时用 `"journey": []`。单语文本可以直接写字符串。年份必须是字符串。

```json
{
  "version": 1,
  "languages": "both",
  "first": "en",
  "theme": "journal",
  "hero": "world",
  "scene": "town",
  "figure": "reader",
  "motion": "manual",
  "indexable": false,
  "profile": {
    "name": {"zh":"小林","en":"Lin"},
    "role": {"zh":"口述史与独立出版","en":"Oral history and publishing"},
    "bio": {"zh":"我把长辈讲的家乡故事装订成小书。","en":"I bind family stories into little books."}
  },
  "works": [{
    "kind":"writing", "art":"book", "year":"2026",
    "title":{"zh":"街角的老店","en":"The Corner Shop"},
    "role":{"zh":"采访与编辑","en":"Interviews and editing"},
    "intro":{"zh":"在街坊同意后，整理了他们关于搬迁的回忆。","en":"With permission, I edited neighbours’ stories of moving away."}
  }],
  "journey":[{
    "year":"2025", "scene":"town",
    "title":{"zh":"第一次独立采访","en":"My first solo interview"},
    "note":{"zh":"我学会了在按下录音键之前先问对方的意愿。","en":"I learned to ask before pressing record."}
  }]
}
```

| 字段 | 选项与含义 |
| --- | --- |
| `languages`、`first` | `zh`、`en`、`both`。双语时用 `first` 设默认语言，可给申请人链接加 `?lang=en`。缺译时显示原文。 |
| `theme`、`accent` | [十个风格与自由创作方向](docs/DESIGN.md)。可选 `accent` 形如 `#eb6037`。 |
| `hero`、`motion` | `world`、`photo`、`simple`。照片需有肖像。动效选 `full`、`manual` 或 `still`。 |
| `figure` | `traveler` 旅行者和猫，`reader` 读者和狗，`landscape` 只看景色。 |
| `scene` | `town` 电车、`forest` 林地、`mill` 风车、`stars` 天文台、`beacon` 灯塔。无经历时用顶层设置，否则默认显示最后一站。 |
| `profile` | 仅 `name` 必填。可选 `role`、`bio`、`about`。公开 `email`、个人链接 `link`、简历外链 `cv` 都要明确获准。不提供 `cv` 则由网页生成可打印简历。 |
| `works[]` | 标题 `title` 必填，其他可选 `year`、`intro`、`role`、`detail`、`link`。分类 `kind` 选 `project`、`product`、`research` 或 `writing`。封面 `art` 选 `tape`、`phone`、`book`、`shapes`、`none`。 |
| `journey[]` | 从早到晚，每项填 `year`、`title`，可选 `place`、`note`、`scene`。可以重复年份，最多 30 段。 |
| 图片 | 用编辑器选择本地图片生成 `profile.portrait` 和 `works[].image`。不把外部图片 URL、脚本或 HTML 写进资料。 |
| 国内备案 | 按实际情况在编辑器「导出网站」中填写 `filing` 和 `police`，不要编造备案号。 |

**写作标准**　用「我做了什么 → 做过哪一次取舍 → 结果或反思」写作品。多人项目说清本人贡献，区分原型、上线产品和研究结论。没有真实数据就讲清过程。只有公开 HTTPS 链接能写进链接字段。所有文字可中英分开润色，尊重原意。

## 4　用户准备好上线时

问清读者所在地区、有效期、有无域名和预算，按 [发布指南](docs/DEPLOY.md) 推荐一条路径。先说明是否公开、是否计费、是否需要备案。让本人完成账号登录和实名，不要索取令牌。只有明确授权后才能发布，并实测最终 URL。后续改动从 `my-world.json` 开始，换掉同一地址的 `index.html`。

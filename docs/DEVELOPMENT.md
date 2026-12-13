# 开发与维护

首次给某个人做网站时，先读 [START_HERE.md](../START_HERE.md)。不改框架就能在浏览器里完成编辑和导出。以下说明用于命令行、定制和框架开发。

## 两种输出

在根目录使用 Node.js 20 或更新版。框架运行时用到的资源已经放在仓库里。普通构建没有联网或安装依赖的步骤。

| 命令 | 结果 |
| --- | --- |
| `node scripts/build.mjs --demo` | 根据虚构示例重建根目录 `index.html`，包含编辑器、全部场景和风格 |
| `node scripts/build.mjs my-world.json` | 校验本地资料，只生成 `dist/index.html`，不包含编辑器 |
| `node scripts/serve.mjs` | 预览根目录示例 |
| `node scripts/serve.mjs --site` | 只预览导出的个人网站 |

在 [http://127.0.0.1:3000/](http://127.0.0.1:3000/) 查看。浏览器可直接打开本地 HTML 时可以跳过服务。示例地址加 `#create` 可直接进编辑器，双语站点加 `?lang=en` 可以先显示英文。启动时可通过环境变量 `PORT` 修改端口。默认 `HOST=127.0.0.1` 仅供本机使用。手动改成所有接口会增加可访问范围。

示例有四个预览入口，分别用 `?world=room`、`?world=orbit`、`?world=tape` 和 `?world=island` 打开。再加 `&lang=en` 可以预览英文。工作室可从 `?world=room#inside` 直接进屋。导出的工作室支持 `#inside`，其他成品忽略这个锚点。个人成品只使用资料选择的 `hero`，忽略示例中的 `world` 参数。

个人构建的输入可用绝对路径或相对当前工作目录的路径。省略文件名会读取 `my-world.json`，找不到会停止。项目目录中不要放个人机密。构建前确认输出文件可替换，`dist/` 含其他文件或为链接时会被拒绝。构建失败后可能仍有旧版成品，请检查退出状态和浏览器中的最新内容。

### 最小示例

将下面的示例改成获准公开的资料，单独存为 UTF-8 编码的 `my-world.json`。

```json
{
  "version": 1,
  "hero": "room",
  "profile": { "name": "山岚", "bio": "我为城市里的小书店画地图。", "skills": "访谈 · 版画 · 编辑" },
  "journey": [{ "year": "2026", "title": "第一次独立出版", "scene": "town" }]
}
```

[空白结构](../content/starter.json)可以导入编辑器，正式导出前需填写名字。参照[虚构双语示例](../content/example.json)添加多语言文本、项目与经历。字段范围见[内容约定](../START_HERE.md)。显式的草稿条目与未知字段会被丢弃，保留原始私有资料的独立副本。

## 代码地图

| 路径 | 负责的内容 |
| --- | --- |
| [src/core.js](../src/core.js) | 枚举、默认值、校验、语言回退、文本转义和常见隐私风险提示 |
| [src/art.js](../src/art.js) | 原创 SVG 标志、图标和作品封面 |
| [src/template.js](../src/template.js)、[src/site.css](../src/site.css) | 首屏 HTML、主题、对比度、响应式排版和打印样式 |
| [src/portfolio.js](../src/portfolio.js) | 语言切换、作品筛选、对话框、时间轴及旅程播放 |
| [src/document.js](../src/document.js) | 浏览器与 Node 共用的单文件输出、资源选择、脚本哈希和许可证 |
| [src/editor/](../src/editor/) | 本地表单、聊天提示和导入、图片缩放、ZIP、下载 |
| [src/spaces/](../src/spaces/) | 三个新首页的模板、投影、命中判断、相机输入、配乐和样式 |
| [src/world/](../src/world/) | 3D 模型、场景、光照、着色器和小岛控制 |
| [scripts/](../scripts/) | 构建、预览、第三方文件打包、静帧与文档截图 |
| [public/scenes/](../public/scenes/) | 五个小岛各三种角色，房间内外各两种光线，行星和磁带机各一张，共 21 张 WebP 静帧 |
| [vendor/](../vendor/) | 固定版本的 Three.js 子集、拉丁字体文件与版权说明 |

脚本作为普通脚本依次执行，共享 `OYW` 命名空间。用这个结构可以在本地文件和 HTTPS 下运行相同的成品。构建已经输出默认语言的个人简介、作品概述和经历正文。禁用 JavaScript 时可以阅读这些内容，仍可展开作品详情和访问链接。换语言、操作 3D 和编辑需要 JavaScript。

### 三个新增首页的实现

- [工作室](../src/world/room.js)使用同一套几何体和两台相机。正交视角用于看整个房间，透视视角用于全景和四处物件。相机路径、点击区域、物体位置和挂画投影在 [locations.js](../src/spaces/locations.js)。修改家具时要同步改交互位置，核对静帧和实时画面。作品图和便签只在浏览器本地绘制。
- [星轨](../src/world/orbit.js)在球体的局部坐标中生成云带和大气，环、行星和卫星分别计算光照。经历的 `scene` 对应一组颜色，年份按钮在 HTML 中实现。每页最多六个，前后切换能跨页。
- [随身听](../src/world/tape.js)用立体按键对应投影到页面的原生按钮。离线配乐由 [audio.js](../src/spaces/audio.js)生成。仅在访客发起播放时创建音频上下文，切换网站时断开音源并释放上下文。曲目和作品按索引对应。
- [space-stage.js](../src/world/space-stage.js)和 [camera.js](../src/spaces/camera.js)在新首页之间复用一个画布，根据用户动效偏好及可见性决定何时渲染。遇到上下文丢失会换回静帧。个人站的脚本、模型、静帧和字体通过 [document.js](../src/document.js)在导出时筛选。新首页和小岛使用不同的渲染入口，添加脚本需同时更新构建和浏览器资源读取。
- 内容文件仍是 `version: 1`。旧数据没有 `hero` 时按小岛解析，新建空白文件示例选择工作室。`profile.skills` 是可选本地化文本。比较模式只存在于原版工具中，临时切换不会把示例写进草稿。

### 修改风格与场景

- 加风格时在 `themes` 注册中英文名称、描述、布局、背景色、墨色和强调色。配合 `data-theme` 写专属 CSS，检查长姓名、长标题、窄屏、深浅模式及文字对比度。新增风格时同步修改界面数量、示例截图和测试。
- 小岛 3D 几何由 [kit.js](../src/world/kit.js) 构建并合批，[island.js](../src/world/island.js) 组织地点、角色和动画，[occlusion.js](../src/world/occlusion.js) 生成环境遮蔽数据。[stage.js](../src/world/stage.js) 调整灯光、正交相机和取景。[control.js](../src/world/control.js) 维护单个画布，处理触摸、键盘、失去上下文、不可见页面和减少动效偏好。
- 修改模型后运行 `npm run posters`。只重绘部分模型可用 `npm run posters -- room orbit tape` 或 `npm run posters -- mill`。添加地点还应更新枚举、渲染列表、提示词、静帧和投影测试。检查人物头顶、岛屿边缘、云朵、船和气球有没有被裁切。
- 个人网站只带实际用到的场景和角色对应的静帧。纯文字、照片或静止模式会省去 WebGL 引擎。若添加功能需要网络请求，先考虑单独做成可选的扩展并披露数据流向。
- 自定义内容保留在资料文件中，定制源码保留在个人副本里。重新导入 JSON 会恢复受支持的内容字段和风格选项，无法还原另一个项目里的源码改动。

## 开发依赖与验证

只运行 Node 测试可以直接用 `node --test tests/*.test.mjs`。浏览器测试和资源生成需要 `npm ci`、一个可用的 Chrome 或 Chromium，以及校验 ZIP 用的 `unzip` 命令。默认浏览器路径为 `/usr/bin/chromium`，其他安装位置请设置环境变量 `CHROMIUM_PATH`。测试使用软件 WebGL，普通访客不用修改浏览器配置。

```sh
npm ci
npm run format:check
npm run check
```

- `npm run check` 重新构建虚构示例，运行 Node 和浏览器测试。它会覆盖根目录的生成文件。要单独检查已提交的示例能否复现，先运行 `npm test`。
- `npm test` 检查资料校验、转义、隐私、资源裁剪、命令行、预览服务器与模型取景。小岛取景覆盖 5 个场景、3 种角色设置、24 个水平方位、8 个俯仰角和 3 个动画时刻。新模型测试还会比对正交与透视投影、四角挂画映射、命中位置、配乐范围、内容过滤和脚本哈希。
- `npm run test:browser` 检查真实表单、预览、保存、再次导入、ZIP、简历、布局、键盘、滚动、WebGL 及降级。测试用本地文件响应虚拟 HTTPS 页面，无需外部站点或已登录账号。包含 800 组中英文主题和宽度组合、40 组长资料、30 组编辑器布局、38 组室内横竖屏与中英文标签检查，以及新旧个人资料导出一致性。自动无障碍检查只覆盖部分页面与规则，仍需人工复核。
- `npm run vendor` 使用锁定的 Three.js、esbuild 和 Fontsource 包再生成 `vendor/`。升级后核对[第三方许可](../vendor/NOTICE.txt)，重新渲染静帧、构建、测试。
- `npm run screens` 从刚构建好的示例采集文档截图。运行本地示例服务后，`node tests/capture.mjs 1440 390` 可将额外截图写到本地 `test-results/`。
- `npm run format` 仅整理源码、脚本和测试。修改源码后再次运行 `npm run demo`，将根目录示例与源码一起提交。

### 复查 WebKit 兼容性

浏览器测试默认使用 Chromium。可选用 Playwright 的 WebKit 引擎重复测试，检查相机切换、触控、CSS、声音和下载。具备系统依赖时可在项目目录执行以下命令。下载测试浏览器会联网。

```sh
npm exec -- playwright-core install webkit
OYW_BROWSER=webkit npm run test:browser
```

需要兼容 Playwright 的 WebKit 构建，已有本地版本时可以设置 `WEBKIT_PATH`。脚本会检查两种引擎下的打印样式，Playwright 仅支持在无头 Chromium 中写出 PDF。模拟的手机视口不能代替真机。提交申请前，仍建议在真实手机上复查字体、触控和网络。

页面在不同模型之间复用画布。从画有作品封面的 2D 纹理切回 3D 纹理时，释放上一场景前要重置 WebGL 的像素上传状态。否则 WebKit 会拒绝带有上下翻转或预乘透明度的体纹理上传。对应的回归测试在 [spaces-live.mjs](../tests/spaces-live.mjs)。

## 发布边界

HTML 内附图片、字体、脚本和许可证，默认无跟踪、不联网请求第三方资源。脚本哈希由生成器计算，直接改导出文件里的脚本或让托管服务自动改写、注入脚本可能触发浏览器拦截。应修改源码再生成，并验证线上版本。

单张输入图上限 12 MiB、5,000 万像素，本地缩放到长边至多 1,440 像素。编辑器的备份上限 12 MiB，网页上限 24 MiB。照片会以数据 URL 内嵌，作品多时优先压缩图片。只把 `dist/index.html` 或编辑器导出的个人网站交给托管商。托管商、域名与两地访问请查阅[发布指南](DEPLOY.md)。开源提交前检查暂存区，只纳入框架、虚构示例、许可、测试和文档。

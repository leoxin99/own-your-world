# 把个人网站放到网上

核对日期为 2026 年 12 月 13 日。以下是针对学生与个人作品集的选路建议，依据文末及各段链接中的服务商官方说明。没有购买或实测各地公网线路。定价、资格和控制台界面会变，办理前请以服务商、工信部门和属地公安机关的当前要求为准。

## 先决定谁要看

**第一步永远可以免费。** 在编辑器里点「导出网站 → 下载网页」，得到一份 `index.html`。电脑用浏览器打开，确认内容后再决定是否给别人看。手机系统的文件预览器可能不运行脚本，请使用浏览器或托管后的 HTTPS 地址。

| 读者和用途 | 建议先做 | 什么时候花钱 |
| --- | --- | --- |
| 只有自己或指导老师 | 本地打开，或私下交付 HTML 文件 | 不需要域名、主机或 AI API |
| 临时给朋友试看 | 在境外可选 Netlify Drop。在内地开发测试可用腾讯云开发的默认域名 | 先核实临时链接期限和套餐。内容可能公开 |
| 海外申请、求职 | Cloudflare Pages 直接上传，先用 `pages.dev`。已有 GitHub 习惯可用 GitHub Pages | 想要长期独立网址再买域名。静态托管可从免费档开始 |
| 中国内地长期展示 | 腾讯云开发 CloudBase 静态托管，先查备案资格和域名，再开通合适的环境 | 域名、符合备案条件的资源、流量及可能的附加服务 |
| 内地及海外都很重要 | 初期先用同一份文件做两地实测。要求更稳时，用内地合规托管和境外托管两份部署 | 同时承担两边资源成本与更新工作，按需再配智能解析 |

**准备发布的东西只有一个文件。** 如果平台收文件夹，新建空目录，仅放 `index.html`。如果收 ZIP，下载「网站 ZIP」，解开后第一层就是 `index.html`。不要上传项目源码包、示例编辑器、原始简历、备份 JSON、.git、密钥或同目录其他文件。编辑器的「下载网页」只保存到本地。

## 先分清三件东西

- **域名**是好记的地址，例如 `www.example.com`。可按年续费，能在换托管商时保留。平台自带的地址也能交付，域名不是第一笔必需开销。
- **静态托管**负责把 HTML、CSS、脚本等文件送到浏览器。本项目把所需图片、字体和模型代码打包在一份 HTML 里，不依赖外部 CDN。托管商运行基础设施，你不用自己维护一台虚拟机。
- **后端**负责登录、共享状态、验证数据、保管密钥等。可以只加一小段云函数和托管数据库，不必为此整站迁移。

| 需要的体验 | 静态站够用吗 | 本项目的做法或扩展方向 |
| --- | --- | --- |
| 照片、文字、项目和简历 | 够 | 直接打开与打印，或链接本人授权的 PDF |
| 3D 房间、星轨、随身听、小岛、滚动动画、语言切换 | 够 | 浏览器运行脚本和 WebGL。音乐等多媒体应由用户主动开启 |
| 不定期改经历、发新作品 | 够 | 导入备份，改完重新导出，替换同一站点文件 |
| 点击发邮件 | 够 | 邮箱会公开，建议用专门的公开别名。没有站内收件箱 |
| 站内留言、预约、登录、多设备同步 | 需要接收和保存数据的服务 | 后续可接 Pages Functions / Workers 或云开发云函数、数据库。加服务端校验、权限、限流、删除和留存规则 |
| 网页直接调用收费 AI | 需要安全的后端 | 凭据只进服务端的秘密存储。设置额度、滥用防护、数据告知与授权 |

“动态效果”描述画面怎么动。“动态网站”通常指响应会随用户身份、请求或数据库而变化。动画多，优先检查图片、模型、显卡和手机性能。购买更大的服务器并不能让浏览器每秒画更多帧。**本项目本身是静态站**，编辑时使用 AI 与访客在线调用 AI 是两回事。

## 路径 A　短期预览

### 不会用命令行

1. 内容未获准公开时，留在本地。需要限制访问时选带身份验证的分享服务，并验证未登录者确实进不去。
2. 可以公开时，访问 [Netlify Drop](https://app.netlify.com/drop)，将只含 `index.html` 的文件夹拖入，按页面提示取得预览网址。无账号也可开始，长期保留前要确认认领、配额和移除方式。不要把临时网址写进申请材料。[官方上传说明](https://docs.netlify.com/deploy/create-deploys/) · [套餐](https://www.netlify.com/pricing/)
3. 中国内地测试可按[云开发静态托管快速开始](https://docs.cloudbase.net/hosting/quick-start)完成账号实名认证，创建环境，选「静态网站托管 → 文件管理」，将文件传到根目录。默认域名有[访问提示中间页和风控限制](https://docs.cloudbase.net/service/alias)，只用于开发测试。核实环境费用，用完清理不再使用的资源。

### 本地 AI 有命令行，但没有云服务器

能生成文件就能交付。先让 AI 把成品构建到 `dist/`，只预览这一份文件。

```sh
node scripts/serve.mjs --site
```

在本机浏览器打开 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。这个地址只能在服务所在的电脑上用。若 AI 运行在远程沙箱，让它提供成品下载或该环境的预览入口。

确实需要临时外部链接，且已确认这份内容可共享时，可在已安装官方 `cloudflared` 的同一台机器另开终端运行下列命令。它将这个端口对外暴露，先确认 3000 上只运行本项目的单文件预览。

```sh
cloudflared tunnel --url http://127.0.0.1:3000
```

[Quick Tunnels 官方说明](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)列出了可用版本及邮箱白名单选项。默认随机网址可能被转发，不保证持续在线。关闭隧道后链接失效，换一次地址也会变。不要暴露个人文件夹、管理面板或携带凭据的服务。这里不替你启动隧道。

## 路径 B　海外长期网址

### Cloudflare Pages

1. 用本人账号进入 Cloudflare 控制台的 **Workers & Pages**，找到 **Create application → Get started → Drag and drop your files**。选择 Pages 的 Direct Upload。
2. 填站点名称，拖入「网站 ZIP」或只含成品的文件夹，点 **Deploy site**。确认 `https://项目名.pages.dev/` 能在未登录浏览器打开。已有成品无需构建命令。
3. 更新时回到**同一项目**，新建生产部署，上传新文件。保留上一份 HTML 以便回退。Direct Upload 项目不能原地切成 Git 集成，若确定要每次提交自动部署，一开始就选择 Git 集成。
4. 需要独立域名时，在 Pages 项目里先添加 **Custom domains**。使用 `www.example.com` 时，按提示到 DNS 服务商添加 `www` 的 CNAME 指向 `项目名.pages.dev`。使用根域名 `example.com` 需要将区域接入同一 Cloudflare 账号，并按要求改 Nameserver。等域名和证书激活再发给别人。

[直接上传](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [绑定域名](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [大小限制](https://developers.cloudflare.com/pages/platform/limits/) · [静态与函数计费](https://developers.cloudflare.com/pages/functions/pricing/)

核对时，纯静态请求免费且不计请求次数。面板拖放每次最多 1,000 个文件，单文件上限 25 MiB。本项目把成品限制在 24 MiB，给托管留出余量。域名注册、Functions、储存等单独看价格。只有未来需要后端才需评估 [Workers 价格和用量](https://developers.cloudflare.com/workers/platform/pricing/)。

### GitHub Pages

适合已经在维护代码、愿意公开站点源文件的人。GitHub Free 可以从公开仓库发布。**另建仅用于个人网页的仓库**，将导出的 `index.html` 放在 `main` 根目录。进入 **Settings → Pages → Build and deployment → Deploy from a branch**，选择 `main` 和 `/(root)`，保存。用 Pages 页面显示的地址验证。项目站点常有仓库名子路径，本项目没有绝对资源路径依赖。

使用独立域名时，先验证域名归属，在 Settings → Pages 中设置域名，再按官方指南配 DNS。子域 CNAME 指向 `用户名.github.io`，不要附加仓库路径。证书生效后启用 **Enforce HTTPS**。停止使用前先清理旧 DNS，避免悬空记录。免费 Pages 有服务和流量限制，不适合经营交易、处理密码或收款。

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [自定义域名](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) · [限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 路径 C　中国内地长期托管

**先确认可备案，再付款。** 个人作品集通常属于非经营性展示。使用中国内地接入资源对外提供网站服务，通常需要先完成 ICP 备案。不同地区、主体、网站名称、产品形态可能有额外要求。已有备案换接入商时还要确认接入备案。使用境外接入资源通常无需为该接入办理 ICP 备案，面向内地服务仍需核实公安联网备案等适用义务。

1. 在目标接入商处确认学生或个人主体能否办理、所需材料和可备案套餐。核对域名后缀、注册服务机构、实名信息与主体一致性，避免先买了不符合要求的海外注册商域名。[域名要求](https://help.aliyun.com/zh/icp-filing/basic-icp-service/user-guide/prepare-and-check-the-domain-name) · [备案场景](https://help.aliyun.com/zh/icp-filing/basic-icp-service/product-overview/icp-filing-requirements-for-a-regular-website)
2. 一条路径是[腾讯云开发 CloudBase](https://docs.cloudbase.net/icp/)。官方说明符合条件的环境可直接作为备案资源。核对时要求**个人版及以上、剩余有效期至少 6 个月、开启云托管固定 IP**，免费体验环境不支持备案。核算环境、固定 IP、流量和续费，再由本人通过备案管理入口办理。审核期间保持固定 IP 开启，通过后可按需关闭。变更备案时要重新满足当时的条件，建议给剩余期限留出余量。
3. 备案通过后，在[静态网站托管](https://docs.cloudbase.net/hosting/quick-start)的文件管理中上传 `index.html`，按[绑定域名指引](https://docs.cloudbase.net/service/access-static-hosting)把自有域名映射到静态站，使用控制台给出的解析值，配好 HTTPS 证书。只需要上传成品，选择文件管理即可。
4. 已经在阿里云具备合适接入条件时，也可用 [OSS 静态网站托管](https://help.aliyun.com/zh/oss/user-guide/hosting-static-websites)。先看[哪些资源能用于备案](https://help.aliyun.com/zh/icp-filing/basic-icp-service/user-guide/icp-filing-server-access-information-check)，不能假设购买存储桶就有备案资格。单独建站点桶，只放公开成品，配置静态首页 `index.html`，按官方方案设置只读公开访问或通过 CDN 安全回源，禁用公共写入。默认桶域名访问 HTML 可能强制下载，需[绑定自定义域名](https://help.aliyun.com/zh/oss/user-guide/access-buckets-via-custom-domain-names)。存储、请求和外网流出流量等[分别计费](https://help.aliyun.com/zh/oss/billing-overview)。
5. 在编辑器「导出网站 → 中国内地备案信息」填入本站真实的 ICP 备案号。按要求在开通服务后办理公安联网备案、展示官方标识及查询链接。阿里云的[公安联网备案说明](https://help.aliyun.com/zh/icp-filing/basic-icp-service/the-public-security-network-for-record-and-cancellation)列出其适用情形及开通之日起 30 日内申请的要求。最终向属地部门确认。[工信部备案系统](https://beian.miit.gov.cn/) · [全国互联网安全管理服务平台](https://beian.mps.gov.cn/)

从部分网络访问备案网站可能失败。遇到打不开的情况，保留官网链接，通过接入商备案控制台核实办理入口及进度。不要把证件上传到来源不明的代办网站。

## 路径 D　中国内地与海外同时访问

**只买一个域名或开普通 Cloudflare 套餐，不能保证两地都快、都稳定。** [Cloudflare 中国网络官方说明](https://developers.cloudflare.com/china-network/)显示，内地网络是企业版客户单独订阅的服务，接入根域名有 ICP 要求，产品能力也有差异。不能把普通 Pages 理解为已接入中国内地节点。

- 学生初期可先用境外静态站，不依赖外部字体或脚本，邀请内地手机流量、校园网及目标海外地区的朋友实际打开。香港等非内地节点也需要实测。网页申请截止前，另留 PDF 简历作为备选。
- 两地都重要且内地访问不理想时，先按路径 C 办好接入。用同一份 HTML 在两端更新，例如海外用 `www.example.com`，内地用 `cn.example.com`。可以先给两个清楚的链接，按主要读者在 CV 上放合适的那个。向接入商确认同一主域的备案、证书和解析安排。
- 若一定要同一个地址，选择支持分线路解析或跨区域加速的服务商。两端必须同时支持该主机名、正确的 Host 路由和有效 HTTPS 证书。先查看平台对 CNAME、域名验证和证书续签的限制。不要在同一个名字下直接堆两条冲突记录。
- 使用全球托管、跨境处理个人信息或引入动态表单时，还要认真考虑数据存放、跨境传输、授权范围与删除机制。纯展示时可只公开本人愿意分享的作品。

## 域名与交付清单

购买前比较后缀可用性、首年价和续费价、转出条件、实名要求及账户归属。申请材料上建议用能长期续费的短域名。用本人邮箱注册，开双重验证、续费提醒和注册锁，妥善保管恢复码。境外使用可参考 [Cloudflare Registrar](https://www.cloudflare.com/domains/) 的注册与续费报价。通过它注册的域名[必须使用其 Nameserver](https://developers.cloudflare.com/registrar/get-started/register-domain/)。预期以后要在内地备案时，先查接入商认可的域名与注册机构。

- [ ] 本人确认网址可公开，核对姓名拼写、联系方式、署名与合作授权。删除含住址、学号、证件和私密链接的材料。
- [ ] 保留当前网页和备份 JSON。修改现有域名之前备份全部 DNS 记录，尤其是邮箱的 MX、SPF、DKIM、DMARC。不要把个人网站配到正在使用的其他项目上。
- [ ] 用未登录窗口检查 HTTPS、首页、英文 `?lang=en`、项目详情、简历打印、外链和手机布局。没有 JS 或没有 WebGL 时也检查核心内容。
- [ ] 在目标地区分别测试实际网址和证书。不能用上传成功或单个机房的 HTTP 200 代替跨地区验收。
- [ ] 更新同一地址后检查缓存，必要时刷新 CDN。出现问题时重新上传上一份 HTML。下线时撤掉域名解析、预览和计费资源。

# 作品集进度交接

## 清理未引用组件与过期素材（2026-12-04）
- 删除 11 组未被任何入口或动态引用使用的组件：AboutSection、AstroZoom、CategoryCapsule、GooeyNav、GradientText、IconTicker、Particles、SplitText、TagButton、TextPressure，以及 `PaintProgress/paintEngine.js`；共 18 个源码文件，未改运行时逻辑。
- 删除根目录调试与导出产物：3 张旧截图、`image.png`、`jimeng-2026-05-26-9727-补全两侧.png`、`figma-data.json`、`figma-help.txt`、`node-239-10.json`、`node-295-100.json`、`node-239-10.txt`、`node-136-13.json`、`mobile-preview.html`、`test-align.mjs`、`test-smooth.mjs`、`首页背景视频.mp4`、`Kaychuu - Midnight Rendezvous.mp3`、`头像/` 源图、`julilaoshi-design/`。
- 删除已被替代的公开素材：旧 K1 封面 `k1-1.webp`、`k1-1.1b67fa6f39d7.webp`、`k1-1.89a9ec4481c1.webp`，旧 V3 封面 `V3 video cover.webp`，以及 `v1/detail` 25 张旧详情图（现用 `v1/overseas`）。
- 合计 106 个跟踪文件，工作区减少约 81.4 MiB。
- 验证：`node --test scripts/release-assets.test.mjs` 6 组通过；`git diff --check` 通过；生产构建 Exit 0，发布集合仍为 1582 文件 / 1692.51 MiB，入口仍 `assets/main-DHAGmK2a.js`，说明清理项都未进入发布集合。
- 保留：`public/` 下约 2.6 GiB 构建未引用素材是刻意保留的源文件/母版，`release-assets.test.mjs` 明确要求部分原片留在仓库（如 `10月3日(8)-smooth.mp4`、`K1-7.12(2).mp4`、`V3 video_x264.mp4`、`bgm.mp3`），本轮未删。
- 体积说明：普通删除只减小当前分支检出体积，不会减少 GitHub 历史包体（本机 `.git` pack 约 3.25 GiB）；要显著缩小仓库需重写历史并强推，风险高且与现有交接约束冲突，本轮未做。另本机 `.git/objects/pack` 存在大量孤儿 `.idx` 与 `tmp_pack_*` 垃圾，git 会告警，但不影响本次提交与推送。

## 圆环性能优化、高清预览、去胶片与 V3 视频封面（2026-12-04，本节优先）
- 问题：上一节「视频制作圆环封面自动播放」上线后桌面端明显卡顿。自动化实测（1440×900 Chromium）：10 个隐藏 video 全部播放、81 个 canvas 以 30fps 重绘，3 秒仅 47 帧，平均 66.4ms（约 15fps），全部帧超过 34ms。
- 性能方案（`CircularCarousel.jsx`）：只为当前居中卡片创建播放器，左右各一张仅预加载不解码，其余保持静态封面；只有当前卡片挂 canvas，绘制循环跳过非当前卡片；离开窗口立即暂停并释放解码器。改后线上实测：3 个 video（1 个播放）、9 个 canvas、3 秒 225 帧，平均 13.4ms，0 帧超过 34ms，无控制台报错。
- 模糊修复：原预览片仅 432×324。按原配方（原片 1.0s 起截 5 秒、中心裁 4:3、无音轨）重制为原生裁切分辨率：竖屏源 1080×810，F1 1440×1080，TG01-1 960×720；10 个共约 11 MiB。与旧预览片逐帧 SSIM 0.93–0.96，确认构图与起止时间一致。线上 videoWidth 验证为 1080×810（F1 1440×1080）。画布 DPR 恢复 2，并开启 `imageSmoothingQuality='high'`。
- 去胶片：`PlaygroundPage.jsx` 不再传 `film`，卡片改为普通圆角卡片，图片/视频铺满 4:3；线上 `.circular-carousel__film` 数量为 0。
- V3 视频封面：用 `E:\泛歌作品整理\V3\V3.png`（1600×800）转 WebP q86，96,330 字节，文件 `public/projects/v3/viede/V3-video-cover.75c1de6fa790.webp`，更新 `projects.js` 的 `videoCover`。线上 bundle 新路径 1 处、旧路径 0 处；旧封面对象保留在 OSS。
- CDN 刷新注意：中文路径必须用 percent-encoded URL（`/%E8%A7%86%E9%A2%91/...`）提交；用原始中文路径时任务显示 Complete 但缓存不失效。10 个预览片与 `runtime-assets.json` 已按编码路径刷新，双域生效。
- 最终构建：内置 Node v24.14.0，发布集合 1582 文件 / 1692.51 MiB；`index.html` 引用 `assets/main-DHAGmK2a.js`。上传未加 `-Delete`；Bucket 现为 4441 对象 / 2,120,312,974 字节，旧对象全部保留。
- 验收：`verify-site.mjs` 双域各 13/13；新 V3 封面返回 200、image/webp、96,330 字节；预览片新尺寸已生效（如 h22-1 714,739 字节）；圆环 3 video / 1 播放 / 9 canvas / 0 胶片元素。
- 风险与待办：无头 Chromium 软件解码下高清预览约 35–44fps，真实显卡与真机观感待用户复核；若仍模糊可再提高预览分辨率，若卡顿可降到 864×648 或画布 DPR 1.5。
- 本次改动文件：`CircularCarousel.jsx`、`PlaygroundPage.jsx`、`src/data/projects.js`、10 个 `public/视频/preview/*.mp4`、新增 V3 封面 WebP。`docs/runtime-assets-report.json` 构建后已恢复。本机此前 12 个未推送提交（V1 回补、K1 顺序、自动播放等）随本次一并推送。

## 视频制作圆环封面自动播放（2026-12-04）
- 创意空间 → 视频制作：圆环卡片封面改为自动播放。为 10 个 TVC/短视频生成 432×324、5 秒、无音轨的轻量预览片，合计约 1.1 MiB，放在 `public/视频/preview/<id>.mp4`，已提交。
- `CircularCarousel` 新增 `autoplayVideos`：每个作品只创建一个隐藏的 `<video>`，正面 8 个圆柱切片用 canvas 约 30fps 从同一预览片取帧绘制；背面继续用静态图；静态封面保留在 canvas 下方作为加载兜底。点击卡片仍播放原完整视频，未改动。
- 构建：内置 Node v24.14.0，1582 文件 / 1683.26 MiB；`index.html` 引用 `assets/main-CCOkk5Kz.js`，MD5 `167DE63C92C24F9BAB53B9843D17BDCA`。
- 上传：Bucket 现为 4192 对象 / 2,090,517,176 字节；CDN 刷新任务 33950255380、33950257053。
- 验收：`verify-site.mjs` 两个域名各 13/13；预览片 `/视频/preview/h22-1.mp4`（URL 编码后）返回 200、`video/mp4`、73,994 字节；`PlaygroundPage-D7aaaKxQ.js` 线上 200。自动播放的实际观感待浏览器复核。
- 提交 `0197da0 视频制作圆环封面改为自动播放`。

## 正式站发布：回补 V1 海外视觉、更换 K1 封面、TG01 置顶（2026-12-04）
- 发布前核实：线上 2026-11-17 的部署（`assets/main-DB1FXZye.js`）包含一份从未提交的 V1 更新：`public/projects/v1/overseas/` 34 张长图与 34 张缩略图（38.5 MiB），以及 `src/data/projects.js` 中 V1 的「V1 海外视觉 / V1蓝牙音响海外项目 / 海外视觉适配提案」数据和 34 张 overseas 详情图。该更新已于 11-12 上传图片、11-17 上线，但不在 Git 历史中。
- 若直接构建 `c3851b7` 会把 V1 退回旧的 25 张 `v1/detail`，因此先从线上回补 68 个文件并逐项核对字节数（68/68 一致），修改 `projects.js` V1 条目，提交 `2521b0a 同步线上 V1 海外视觉更新`。
- K1 主页面封面替换为用户提供的 `E:\泛歌作品整理\K1\K1.png`（1600×800，全不透明 alpha）。转为无损 WebP（去除 alpha 通道）后 846,450 字节，文件名 `k1-1.89a9ec4481c1.webp`，更新引用并提交 `a19aed7`。
- 主页面顺序最终方案：列表仍按 `PROJECTS` 数组顺序显示，为 `TG01 → K1 → H26 → V3 → V1海外视觉 → H22 → 泛歌VI → 泛歌APP`（K1 第二项）。螺旋卡槽改用反向索引 `slotOfCard`（项目 j 的首个卡槽为 `(N-j)%N`），正面仍是 TG01，K1 落在其正下方；`pitch` 保持 `1.27`，未镜像螺旋。`active`、`focusCard`、hover、点击与入场恢复同步改为槽位映射，滚轮/拖拽方向相应反转。提交 `f405e39`、`66851e9`、`1ab02cc`。
- K1 主封面第二次替换为用户提供的 `E:\泛歌作品整理\K1\K1 (1).png`（1600×800，全不透明）。转无损 WebP 后 849,198 字节，文件名 `k1-1.8522598aef9e.webp`，引用已更新并随 `1ab02cc` 提交。
- 构建（最终）：内置 Node v24.14.0，发布集合 1572 文件 / 1682.26 MiB；`index.html` 引用 `assets/main-UjWsV0Ha.js`，MD5 `36FC1DEEFFE9DE7147EE3C15D31285E2`。构建会改写 `docs/runtime-assets-report.json`，已恢复。
- 上传：`ossutil v1.7.19` + `deploy/oss-cdn/upload-to-oss.ps1 -Bucket sansheng-site`，未加 `-Delete`；Bucket 现为 4119 对象 / 2,084,492,948 字节。旧对象保留，包括 `k1-1.webp`、`k1-1.1b67fa6f39d7.webp`、`k1-1.89a9ec4481c1.webp` 与 `v1/detail/*`。
- CDN：`sansheng.art` 与 `www.sansheng.art` 的 `/` 与 `/index.html` 已刷新（最终刷新任务 33950046354、33950046475）。
- 验收：`verify-site.mjs` 两个域名各 13/13 通过；线上 index ETag 与本地 MD5 一致；手机视频 `/intro-mobile-scrub-540p.mp4` 返回 206；线上 bundle 中 `v1/overseas` 34 处、`v1/detail` 0 处；bundle 顺序为 TG01 → K1 → H26；新 K1 封面 `/projects/k1-1.8522598aef9e.webp` 返回 200 且 849,198 字节。
- 本地提交 `2521b0a`、`a19aed7`、`f405e39`、`997a9c6`、`66851e9`、`1ab02cc` 尚未推送远端；旧 `dist` 备份在 `.git/oss-release/dist-before-*`。

## 手机开屏滑动优化（2026-11-08）
- 基于 b1fc02d 优化首页手机端视频滑动。新增 `public/intro-mobile-scrub-540p.mp4`，H.264 960×540、30 fps、GOP 3、无音轨，时长 11.566667 秒，3,998,108 字节。手机按现有布局判断选取此版本，桌面继续使用原 1920×1080、60 fps 视频。原视频保留。
- `useIntroVideo` 按视频路径分别缓存完整下载后的 Blob。`useVideoScroll` 在手机端等待当前 seek 完成再追赶最新目标，最小推进约一帧，减少连续请求打断解码。保留滑动快进、回退、进入作品及原有加载门槛。
- 19 项 Node 测试通过。390×844 Chromium 触摸模拟验证向前与反向滑动，1440×900 验证桌面仍用 1080p。项目自带 Node 24 运行时生产构建通过，安装的 Node 25 首次构建异常退出。真机流畅度待复核。
- 发布包已生成，1556 文件、1653.00 MiB，清单在本机 `.git/oss-release/manifest.json`。手机视频 SHA-256 为 `9fe544ce707fae059f826d7e31f5a82ca31d977031ec712e85e2d186f7000845`。测试改写的派生报告已恢复。
- 用户要求上线。本机缺少 OSS 上传工具与阿里云发布认证，线上部署待完成。取得可用认证后按既有 `sansheng-site` OSS/CDN 流程增量部署，刷新双域入口，再核对线上入口、新手机视频哈希及移动滑动。当前生产基线见下节。


## 开屏 12 帧与语言按钮（2026-11-07，本节优先）
- 开屏在第 10 帧后接入第 11、12 帧。两张素材以带内容哈希的无损 WebP 接入，保留源图分辨率和透明通道，解码像素与 PNG 一致。第 12 帧源图比画布宽 1px，播放时适配原画布，源图留本机。
- 桌面 EN/CN 字号缩小 15%，与黑白切换图标水平居中。1440、1920、2560px 的黑白主题验证通过。390px Chromium 验证开屏依次绘制 1–12 帧，手机菜单语言按钮仍为 12px。
- 构建、19 项 Node 测试及 git diff --check 通过。应用提交 b3a1058 已推送 origin/feature/project-showcase，并部署 OSS sansheng-site，发布包 1555 文件、1649.18 MiB。
- 双域 CDN 刷新 8/8 完成，双域站点检查各 13/13，合计 136 项发布文件哈希与本地一致。双域 390px Chromium 实际播放 1–12 帧，主域另验证三个桌面宽度下语言按钮字号与黑白图标对齐。未做真实设备验收。
- 本次运行用 WebP 已提交，源 PNG 和诊断文件留本机。换电脑时拉取当前分支并读取本节，依赖无变更。

## 中英切换与开场调整（2026-11-07，本节优先）
- 中文导航最终为“精选项目、关于我、创意空间、联系我”；英文为 WORK / ABOUT / PLAYGROUND / CONTACT。英文画廊卡片文案已翻译，作品图保留原样。
- 桌面语言按钮只显示目标语言 EN 或 CN，与音乐 On/Off 同字号；音乐保留喇叭、状态字和波形/短横线。顶部邮箱及控件以返回键为水平基准。Cases 与左侧小字保留英文。
- 开场不显示语言按钮；进度标题“三生作品集”水平居中对齐动画矩形。视频上的 VISUAL DESIGNER、PORTFOLIO 保留英文，其余开场文案固定中文。进入作品后可继续切换语言。
- 手机保持黑色，插画画廊留白跟随桌面主题。本轮无依赖变更；19 项 Node 测试及 1440/390px 开场浏览器检查通过。未做真实 iPhone/Safari 验收。
- 应用提交 c1316a5 已推送 origin/feature/project-showcase，并已部署 OSS sansheng-site；发布包 1553 文件 / 1649.10 MiB。既有源素材和诊断文件未提交，发布包中引用的运行素材全部已跟踪。
- 双域 CDN 刷新 6/6 完成；双域 verify-site 各 13/13，通过 168 项新增或变更资源及入口内容哈希校验。390px Chromium 实际验证双域开场无语言按钮、进入作品后中文“创意空间”及英文“PLAYGROUND”切换正常。构建及 git diff --check 通过。
- 下方标注“本地未提交”的小节为过程记录。下一台电脑先检查工作区、拉取当前分支并读取本节；依赖未变。

## EN/CN全界面语言切换（2026-11-07，本地未提交/未上线，本节优先）
- 用户明确选择切换全部可编辑界面文案、作品图片保留原样。默认CN，中文四项导航为“精选项目、关于我、其他内容、联系我”，EN保留WORK/ABOUT/PLAYGROUND/CONTACT。桌面EN/CN位于主题按钮右侧；手机固定黑色继续有效，语言按钮放在展开菜单底部，避免挤占顶栏。
- 新src/i18n/Language.jsx提供语言上下文、文本/可访问属性本地化和按钮，en.json集中332项英文译文。采用React渲染树适配器及Localized边界，转换显示文本、title/alt/aria-label/placeholder及Portal弹窗，保留路由枚举/data-nav、事件回调、表单值、React状态、图片路径与素材内容。中英文切换不重载当前页面，localStorage portfolio-language保存偏好；同步html lang/data-language与网页标题。新增文案需补充词典；备案编号、品牌图像与作品图内文字保持原样。
- WORK项目简介/职责、About个人信息/技能/经历、PLAYGROUND介绍/分类/视频标题、作品详情/原图弹窗及加载/复制提示均接入。英文About单独调整文字断行/字号及工作经历安全边界，中文样式不受影响。其他项目标题位置查询改用稳定data-audio-toggle，避免依赖翻译后的音乐title。
- App演示独立入口也包裹LanguageProvider；详情iframe首次带lang参数，后续通过同源且校验父窗口来源的postMessage同步语言，避免切语言重载演示或丢失当前页面。7个演示页英文文案及切回中文保留当前演示页验证通过。
- 实际App独立Chromium：手机导航中文顺序正确；EN的WORK/About/PLAYGROUND及工作图片/视频制作/其他项目、桌面About逐页审计无未翻译中文（备案号除外），浏览器无pageerror；CN恢复个人信息通过。详情切EN保留当前项目及所有图片路径，桌面按钮与主题按钮不重叠，刷新后保留EN，手机无主题开关。原图Portal英文打开/关闭及CN恢复通过。英文About截图output/language-about-en.png，报告/转码工具夹具均output/留本机不提交。
- 最终npm run build、19项Node测试与git diff --check通过。主项目package.json/package-lock未变；仅为本机源码整理在output/i18n-tools安装解析工具，不是运行依赖，不提交。此前一次Portal测试发现识别字段拼写问题，修正为React portal标识后重新通过。
- 当前包含前一节手机固定黑色/插画浅色修正及本轮语言代码，全部仅本地，未提交推送或上线。下次同步务必包含新src/i18n目录、src/main.jsx/App.jsx、app-demo/main.jsx、相关组件/样式及本交接；排除output/与无用源素材。未做真实iPhone/Safari或全站低端GPU专项。


## 手机端固定黑色及插画浅色画廊修正（2026-11-07，本地未提交/未上线，本节优先）
- 用户要求手机端取消黑白切换并默认黑色：App的themeEnabled增加!isMobile，复用既有移动端断点（<=768px，或<=1024px且高度<=500px），移动端不渲染按钮且ThemeContext/data-theme均强制dark。桌面切换保留；桌面浅色缩至手机会显示黑色，恢复桌面保留原桌面主题选择。
- 用户另反馈浅色插画区仍黑：MorphGallery根容器/手机预览背景继承--page-bg，WebGL画布启用alpha，shader图片外采样alpha为0，让留白透出#ECECEC；深色仍透出黑色，不重建GL上下文切主题。翻页按钮、缩略图选中框、焦点及滚动条使用--ink保证浅色可见。图片本身、缩放/点击原图/滚轮/转场逻辑未改；原图灯箱保持深色。
- npm run build、19项Node测试及git diff --check通过。独立Chromium实际App手机WORK/详情/PLAYGROUND/其他项目及嵌套详情、横屏、768px边界、桌面浅色缩回手机等10项验证通过：手机dark/无切换按钮，桌面切换保留。首轮QA在轮播入场未结束时点击未命中，等入场稳定后重跑通过，未改轮播逻辑。
- 插画5项浏览器检查通过：实际WebGL alpha:true，浅→深→浅截图留白像素分别[236,236,236]/[0,0,0]/[236,236,236]；切图后浅色留白正确；无WebGL回退容器背景#ECECEC。浅色箭头为深色、深色为白色。截图output/illustration-light-gallery.png，手机截图output/mobile-dark-only-preview.png，JSON/日志均在本机output/，不提交。
- 当前仅本地3个应用文件及本交接变更，未提交推送或部署；下一次同步需包含App.jsx、morph-gallery.tsx、morph-gallery.css与本交接。依赖未变，无需npm ci；本机预览http://127.0.0.1:5174已启动。WebGL画布属性更换后旧预览页需刷新以重建画布。未做真实iPhone/Safari/低端GPU专项。下方正式站记录是上次已发布状态。


## PLAYGROUND浅色介绍修正已上线（2026-11-06，本节为最终状态）
- 应用提交8c59bfc已推送origin/feature/project-showcase。浅色PLAYGROUND标题/介绍/技能文字纯黑；工作图片、视频制作、其他项目与嵌套详情的相关文本覆盖桌面及手机，Other Projects底色随主题#ECECEC，深色原颜色及图片上白色标识保持。正文文案、字号、布局和素材未改。
- 已部署OSS sansheng-site：1554文件/1,729,176,942字节（1649.07MiB）；本次上传148文件、跳过1406文件，另外强制覆盖两个HTML并设不缓存。不删除旧对象，不改DNS/ECS/证书。双域6个CDN刷新对象全部Complete/100%。
- 正式站独立Chromium390×844按实际首页→WORK→浅色→菜单PLAYGROUND进入工作图片/视频制作/其他项目，三组标题与正文均rgb(0,0,0)，各页切回深色标题恢复白色，全部通过。双域verify-site各13/13；双域全部构建JS/CSS、两个HTML及黄色favicon共290项SHA256匹配本地dist，另双根HTML完全一致，黄色标签图标保留。
- 最终npm run build、19项Node测试、git diff --check通过；本地390/1440/2560共21项颜色检查通过，含深色回归、其他项目详情及AI Video标题。未做真实iPhone/Safari/低端GPU专项。夹具、截图、日志和发布校验记录在本机output/与.git/oss-release，不提交。
- 本节收尾文档另行提交推送并fetch核实同步；下方准备发布为过程历史。换电脑时确认工作区后git pull --ff-only再读取本节，依赖未变无需npm ci。


## PLAYGROUND浅色文字修正与发布准备（2026-11-06，本节优先）
- 用户反馈浅色背景下分类页介绍过浅，要求标题纯黑、正文黑色，并授权完成后收工同步上线。根因是PhotoWall/TVC/CollectionSurfer部分文字写死白色或浅灰，CollectionSurfer容器也写死黑底。
- 仅浅色PLAYGROUND作用域设置--playground-copy:#000，相关组件使用该变量并保留原深色颜色作为fallback：工作图片标题/正文/技能、视频制作桌面/手机介绍、入口简介及手机分类说明、Other Projects标题/说明/提示、其他项目内详情手机标题/副标题、AI Video/TVC左侧标题。CollectionSurfer容器背景随--page-bg，浅色为#ECECEC。图片覆盖字幕、播放图标、深色灯箱关闭键保持原白色，避免黑字落在深色画面。
- 独立Chromium在390/1440/2560宽度共21项颜色检查通过：浅色标题/正文rgb(0,0,0)，深色文字与修正前颜色一致；包含其他项目内详情及桌面AI Video标题。实际App从首页→作品→切浅色→菜单PLAYGROUND→三个分类，纯黑介绍及切回深色验证均通过。首次QA夹具直接引用React预打包入口造成重复React，改为Vite正常模块导入后通过；仅临时脚本变更，产品依赖未变。
- npm run build（1m46s）、19项Node测试、git diff --check通过；未新增图片或改素材列表，照片墙/视频播放逻辑未变。未做真实iPhone/Safari或低端GPU专项。日志/截图/夹具在本机output/，不提交。
- 完成提交推送后沿用OSS sansheng-site+CDN发布；不删除旧对象，不改DNS/ECS/证书。上线后补记双域资源及实际App验收结果，再推送最终交接。


## 最新黄色标签页图标已上线（2026-11-06，本节为最终状态）
- 用户再次更新后的800×800黄色三生Logo已正式生效：/favicon-yellow.fdd6b42ae49e.webp，2152字节、真无损、保留透明通道。应用提交033d5c9已推送；仅上传此图标与index.html，未修改页面内部Logo或其他线上素材。
- 最终npm run build、dist入口/资源字节校验、git diff --check通过。双域6个CDN刷新任务全部Complete/100%；两个域名根路径与/index.html共4项HTML字节匹配本地dist。独立Chromium在sansheng.art/www.sansheng.art分别验证正确rel=icon/type=image/webp、HTTP200、800×800可解码、2152字节及SHA256一致；正式站13/13检查通过。
- 旧白色图标保留为原资产；最初2744×1648黄色候选仅留本机未发布。浏览器若保留旧标签图标，可关闭标签重开。交接收尾记录另行提交推送；此前发布准备/构建中途状态以本节为准。


## 黄色浏览器标签图标更新（2026-11-06，发布准备）
- 用户要求直接上线，将浏览器顶部标签页白色图标替换为 J:/作品集/logo/三生logo-黄.png；用户随后再次更新同名文件，最终以800×800方形新版为准，未使用最初2744×1648版本。
- 原尺寸/透明通道真无损WebP，像素RGBA一致，运行文件/favicon-yellow.fdd6b42ae49e.webp（2152字节）；index.html rel=icon改为image/webp及内容哈希新地址，规避旧图标路径缓存。仅标签页图标调整，页面内Logo不改。
- 本地独立Chromium核实首页图标链接/类型、HTTP200、800×800解码及字节一致通过。首次构建期间素材被再次更新导致发布裁剪找不到新资产，未发布该包；最终npm run build通过，dist入口与图标资源核对一致、git diff --check通过；仅部署favicon及index.html并刷新CDN，后续补记正式验证结果。


## K1/TG01正式上线与同步完成（2026-11-06，本节为最终状态）
- 应用提交2ab0df5已推送origin/feature/project-showcase，包含K1全套详情及21_01/33_01最新图、TG01静态+动态验收拼接、86个运行WebP、压缩授权、运行资产报告及交接。本节覆盖下方本轮“本地/未上线/准备发布”的过程状态。
- 已部署OSS sansheng-site，发布包1554文件/1,729,174,663字节（1649.07MiB），本次上传234文件、跳过1320文件，另强制覆盖两个HTML并设置不缓存。主入口/assets/main-BNfOvo2w.js。不删除旧对象，不修改DNS/ECS/证书，保留正确SVG/字体等MIME映射。
- sansheng.art及www.sansheng.art共6个HTML/根路径CDN刷新全部Complete/100%。双域verify-site各13/13通过；新运行素材86个/域、HTML/入口/相关11个JS-CSS共189项SHA256匹配本地dist，另外双根路径HTML也匹配。证明新K1/TG01素材和引用已正式生效。
- 正式站独立Chromium手机尺寸390×844六项冒烟通过：初始dark、WORK浅色#ECECEC、详情继承浅色、PLAYGROUND继承浅色、切回dark、浅色后刷新恢复dark。K1动态图的本地实际详情播放已测，TG01实际组件本地32项/顺序/无缝拼接/动画变化已测；未做真实iPhone/Safari/低端GPU专项。
- 最终构建、19项Node测试、工作照片墙及封面预览--check、git diff --check通过。应用提交push后fetch核实与远程0/0；本节文档另作收尾提交推送，再fetch核实。output/及.git/oss-release中日志、哈希与截图留本机，不提交；既有未跟踪源素材保持原状。
- 换电脑继续时先确认干净再git pull --ff-only，读取本节；依赖未变无需npm ci，保持既有Git LFS约定。可从正式站查看本轮结果。


## 11月6日K1/TG01收工同步与发布准备（本节优先）
- 本轮范围：K1整套41项详情（含3张动态图）、随后更新的21_01/33_01两图；TG01旧验收图替换为01_02静态图与01_03动态图，按顺序无缝上下衔接。运行素材共86个新增WebP，含原尺寸图及160px无损静态缩略图；原始文件、未选编码候选和output/不提交。
- TG01新静态图为1440×1049真无损WebP，RGBA逐像素一致；动态图源1440×1284/60fps/178帧/约2.9667秒，无损8.13MiB超限，经用户明确许可改用RGB q100有损编码，最终3,815,594字节（3.64MiB）、178帧/2966ms/无限循环，符合6MiB上限。保留原尺寸/帧率/完整时长。首/中/尾帧PSNR51.37/48.60/49.70dB，对照产品细节与渐变无明显色偏；授权已记入AGENTS.md。
- 最终npm run build、19项Node测试、工作照片墙及入口封面预览--check、git diff --check通过。TG01独立Chromium移动390×844直接渲染实际详情组件：32项、首图后两张新素材顺序正确、宽度相同/接缝0px、decode尺寸正确、间隔截图验证动画变化通过。首次桌面脚本入口不适用，随后改变视口触发软件WebGL失败，最终组件验收绕过软件WebGL并通过；未改产品逻辑。未做真机Safari或低端GPU专项。
- 当前正式发布包1554文件、约1649.07MiB，清单在.git/oss-release/manifest.json；后续按已授权OSS sansheng-site+CDN流程上传，上传不删除旧对象、不改DNS/ECS/证书。完成后在本节前补记提交、推送及正式站验收结果。
- 换电脑继续：git pull --ff-only后读最新发布节，依赖未变无需npm ci；保留原MP4来源及现有Git LFS约定。下方本轮“未上线”均为过程历史，以上线最终节为准。


## K1两张图片再次替换（2026-11-06，本地）
- 按原来源目录的最新同名PNG更新K1-1_21_01及K1-1_33_01，原尺寸真无损WebP，内容哈希分别57b5dbcc5cd1、64d9f7370fa6；同步更新160px无损导航缩略图，项目顺序不变。逐像素RGBA核对一致，原图及缩略图本地HTTP200；npm run build与git diff --check通过。未提交或上线。


## K1详情整套素材更新（2026-11-06，本地未提交/未上线，本节优先）
- 按用户指定 J:/作品集/泛歌项目/K1/K1-1_slices 的文件名自然顺序，将K1 detailImages全部替换为41项：38张原分辨率无损WebP、3张视频转动态WebP；同时生成41张无损静态导航缩略图，共82个运行文件。新素材包含所需项目说明，不另插旧验收图。首页封面、职责、日期和原有独立顶部视频保留。
- 三段源视频均646帧、60fps、约10.766667秒。先转换RGB再编码，未降低分辨率、帧率或截短时长，WebP均646帧、10766ms、无限循环。02_01为1500×646/q95/15,300,264字节（14.59MiB）；03_03为1500×232/无损/9,107,838字节（8.69MiB）；19_01为1500×610/q96/12,911,630字节（12.31MiB），均满足超过10秒的15MiB上限。超限两段已获用户高质量有损授权并记入AGENTS.md；03_03保持无损。
- 38张静态图转换后逐像素核对RGBA一致；三段均抽查首/中/尾帧RGB和对照图，无损段三个采样完全一致，有损段PSNR约41.82–46.29dB，产品细节与渐变接近原视频。最高试验q97的19段和q98的02段超限，未接入；8个未选中编码候选移至本机output/k1-encoding-candidates，原MP4保留外部来源目录。
- npm run build通过；项目数据/发布资产7项Node测试通过；41项及41张缩略图本地HTTP200，顺序与清单一致；dist内41项存在且动态图合规；git diff --check通过。独立Chromium手机尺寸390×844打开K1，41项渲染正确，三张动态图decode/原尺寸/间隔截图变化均通过。未做真实手机、Safari和低端设备性能专项。
- 初次读取大动画元数据触发Sharp累计像素上限，后对可信本地动画设置limitInputPixels:false并完成重转与验证；最终文件均完整，非零文件。转码记录、质量对照、浏览器截图和最终清单在本机output/，不提交。docs/runtime-assets-report.json已刷新；无依赖变化。
- 本次仅本地更新，尚未提交推送或部署；下一次收工同步须包含projects.js、AGENTS.md、本交接、运行报告及82个新运行WebP，排除output/、无用源文件与编码候选。此前正式部署状态见下节。


## 11月6日正式部署与同步验收完成（本节优先）
- 用户授权本轮收工同步并上线。应用提交3caf210已推送origin/feature/project-showcase，包含11月6日主题/卡片/简介/占位图全部最终确认修改、ThemeContext及theme.css、新白色人物卡片0d5fab21de69.webp和SVG部署兼容修复。本节覆盖下方本轮“未提交/未上线/准备发布”的历史过程状态。
- 正式OSS sansheng-site+CDN发布1540文件/1,654,768,563字节（1578.11MiB），上传149文件、跳过1391文件，另外强制覆盖index.html/app-demo.html并设不缓存。显式修正包括SVG在内的关键MIME，未使用--delete，未修改DNS/ECS/证书。新主入口/assets/main-NR_pTwVP.js。
- 双域名根路径/index.html/app-demo.html共6个CDN刷新对象全部Complete/100%。sansheng.art和www.sansheng.art verify-site各13/13通过（新增App图标与状态栏SVG类型检查），19项内容哈希通过（两域HTML4个/主入口JS/新白色人物卡片各1个及根域11个相关JS-CSS），另两个根路径与本地HTML一致。
- 发布后再次审计两域56个App图片资源共112项：全部HTTP200、与本地字节一致、34个SVG/域均image/svg+xml、图片可解析；修复前7个APP移动尺寸界面图片逐页decode检查已通过。SVG修复已随部署映射固化，不再只依赖临时元数据。
- 正式站独立Chromium手机尺寸390×844完成6项主题冒烟：首次dark、WORK#ECECEC、详情继承浅色、PLAYGROUND继承浅色、切回dark、浅色选择后刷新回dark，全部通过。首次脚本在详情尚处于黑场过渡期间立即导航导致等待PLAYGROUND超时；改为等待幕布pointer-events:none并等交互锁释放后重跑通过，未修改产品逻辑。
- 最终构建、19项Node测试、照片墙/封面预览--check、git diff --check通过。未做真实iPhone/WebKit、全页面视觉或低端GPU专项；不把模拟浏览器表述为真机验收。生产校验与日志/截图均在本机output/和.git/oss-release，不提交。旧源PNG/未使用素材继续保留本机，本轮唯一新增运行图片已提交。
- 换电脑：确认工作区干净后git pull --ff-only，读本节，按已有Git LFS约定获取大视频。依赖未变，可直接npm run dev。正式站已更新，无需重复部署；本机当前开发服务为127.0.0.1:5174，其他电脑按实际启动端口。


## 11月6日收工同步与发布准备（最终确认范围）
- 用户已授权本轮提交推送并上线。最终范围：WORK/PLAYGROUND/详情太阳月亮黑白切换（浅色#ECECEC），每次刷新/重进默认黑色、仅当前浏览跨页面保持选择；桌面按钮相对最初右移50px（先左50再右100）、放大15%及悬浮下划线，手机沿用安全间距。
- 浅色螺旋边缘关闭颗粒并柔和渐隐；悬浮其他卡片保持可读、轻微淡化，关闭浅色悬浮颗粒/模糊/粒子拖尾。黑色参数保留。PLAYGROUND浅色分类卡片提亮，入口四行简介line-height1.5。黄色机器人占位按3D头顶与中线校准，场景加载后切换逻辑保留。
- 白色人物卡最终使用public/卡片/卡片-人物-白色.0d5fab21de69.webp（190×447/11538字节），原尺寸无损转换、RGBA核对一致；旧29453032005c版本不再引用。ThemeContext.js/theme.css与新WebP一起提交，源PNG/临时输出不提交。SVG部署MIME映射及新增验收检查一起提交；34个App SVG已先行在线修复，本轮部署仍显式正确设置image/svg+xml。
- 最终npm run build、19项Node测试、照片墙及封面预览--check、git diff --check通过。发布包1540文件/1,654,768,563字节，主入口/assets/main-NR_pTwVP.js。依赖未变，无需npm ci。提交前fetch远程与HEAD一致，不覆盖其他未跟踪源素材。
- 已有本轮浏览器检查记录见下文；App素材双域112项及7个移动尺寸界面图标检查已通过。未做真实iPhone/WebKit/全站真机/GPU专项，不把模拟浏览器结果表述为真机已测。内置浏览器后期连接超时，不阻断既有独立浏览器/HTTP验收。
- 接下来提交推送当前feature/project-showcase，再按现有OSS sansheng-site+CDN流程部署，不删除旧对象，不改DNS/ECS/证书；完成后补记正式站哈希、SVG和缓存验收。此前本轮未提交/未上线的过程状态以最终发布节为准。


## 手机APP演示SVG图标线上修复（2026-11-06，本节为已在线修复）
- 用户反馈微信/iPhone中APP状态栏、返回、设置、功能图标及箭头缺失。核查线上SVG均200且字节与本地相等，但Content-Type为非标准image/svg。已使用既有ossutil凭据只修正sansheng-site/app-demo/下34个SVG元数据为image/svg+xml，并刷新sansheng.art/www.sansheng.art对应68个图标URL，全部Complete。未上传新HTML/JS/CSS，未发布本轮仍在本地的主题等页面改动。
- 部署脚本upload-to-oss.ps1补充.svg MIME映射，verify-site.mjs增加App返回图标与状态栏SVG MIME验收，防止后续部署再次漏检。未修改SVG内容，无PNG/图标重绘或依赖变更。部署配置/验收脚本仍待后续收工提交。
- 双域名56个APP图片资源共112项检查通过（34SVG/域）：HTTP200、字节与本地一致、SVG类型正确，所有图片可解析。Playwright独立Chromium移动390×844逐页等到对应aria-label和opacity=1后检查7界面：我的设备10/添加设备4/设备控制16/EQ9/灯效5/话筒6/自然音源20张图片，均decode成功且无broken images。首次过快切页未等退出动画、误重复检查旧页，已修正等待条件后重新通过并获得设备页正确截图。
- 两域名verify-site各13/13通过；6项发布资源测试及git diff --check通过。未改应用代码/依赖，不重复构建。内置浏览器连接两次超时，改用独立测试浏览器；未做真实iPhone/WebKit听感或真机验收，不宣称真机已测。微信若缓存旧响应需关闭网页重进。
- 证据在output/app-assets-online-audit.json、app-mobile-image-check.json、app-svg-cdn-status.json、app-device-icons-fixed-mobile.png及元数据日志；临时输出不提交。线上SVG修复已生效，其余11月6日未提交页面改动仍仅本地。


## PLAYGROUND入口简介行距收紧（2026-11-06，本地）
- 用户说PLAYGROUND简介行距太宽，按入口四行directorIntro处理：line-height由1.9降至1.5，矮屏原1.6覆盖移除统一继承1.5；字号、文案、四行断行与位置保持。照片墙简介未改。
- 浏览器实测20px字号/30px行高、仍4个span；npm run build和git diff --check通过。日志output/playground-intro-leading-build.log，截图本机visualizations/playground-intro-tight-leading.png。未提交/推送/上线。


## 同名白色人物卡片再次更新（2026-11-06，本节覆盖旧哈希）
- 用户更新卡片-人物-白色.png，190×447原尺寸真正无损WebP新文件卡片-人物-白色.0d5fab21de69.webp（11538字节），RGBA核对一致；共享CardSwap引用切到新哈希，替代29453032005c旧版，保留源图及历史文件。
- npm run build及git diff --check通过，新资源本地HTTP200/11538字节，dist保留新图。日志output/white-card-refresh-build.log。本轮未重复浏览器视觉验收。未提交/推送/上线。


## 浅色左上角人物卡片（2026-11-06，本地）
- 按用户指定public/卡片/卡片-人物-白色.png（190×447）真正无损转换为卡片-人物-白色.29453032005c.webp（11970字节），RGBA逐像素相等，保留源PNG。共享CardSwap读取ThemeContext，在浅色默认人物面使用新图，文字面沿用现有浅色反色逻辑，黑色仍用原人物图，悬浮黄图保留。WORK/PLAYGROUND/详情共享生效，无需分别改引用。
- 浏览器浅色新图加载完成naturalWidth190，黑色whiteCards=0，恢复浅色预览。npm run build、git diff --check通过，新增WebP已包含dist；日志output/white-character-card-build.log，截图本机visualizations/white-character-card-preview.png。未提交/推送/部署，收工时新WebP和CardSwap代码需一并提交。


## 浅色PLAYGROUND入口卡片提亮（2026-11-06，本地）
- 用户要求白色背景下方分类卡片提亮，黑色不变。在theme.css用[data-theme=light] [data-page=playground]限定.ag-panel__overlay，整体暗色遮罩从原50%减到10%，底部渐变从78%减到42%，保留原白色标签及文字阴影。原图片/动效不变，无黑色模式覆盖。
- 浏览器读取浅色遮罩computed background确认为42%底部渐变+10%底色；页面预览期间多次在WORK/PLAYGROUND间变化，未将WORK截图当作卡片视觉验收。构建及git diff --check通过，日志output/playground-light-cards-build.log。未做真机专项。未提交/推送/上线。


## 主题按钮位置与默认黑色（2026-11-06，本地，覆盖先前记忆主题决策）
- 用户先要求按钮左移50px、放大15%、悬浮下划线，再要求从该位置右移100px。桌面最终相对最初位置右移50px（translate(50px,-50%) scale(1.15)）；手机保留既有导航安全间距以避免覆盖logo，仍放大15%。下划线通过伪元素，颜色rgba(--ink,.6)，仅hover设备悬浮显示，与音乐开关视觉一致。
- 用户最终要求每次重新进入默认黑色：App改useState(dark)，移除localStorage主题读取和写入。本次打开期间跨页面仍继承选择，刷新/重新打开恢复黑色。已存在旧localStorage键不再读取。
- 浏览器按钮实测36.8px（32×1.15）、translateX=50px；早一版左移位置悬浮实测hovered=true/underline opacity=1。刷新后data-theme=dark。截图default-dark-entry.png在本机visualizations，最终构建日志output/theme-controls-final-build.log。未提交/推送/上线。


## 浅色悬浮保持周围卡片可读（2026-11-06，本地）
- 用户反馈悬浮后其他卡片被棋盘颗粒替代看不清。浅色局部渲染参数uHoverDither=0、uHoverBlur=0、卡片uDimFade=0.12（原深色0.67），非当前卡片仅轻微淡化；鼠标移动时发现另有粒子拖尾，浅色uTrailAmount亦设0。原边缘柔和渐隐保留，黑色所有参数仍使用config原值。未改共享config。
- 浏览器浅色移入中央卡片并观察周边卡片图片仍可辨认，颗粒拖尾移除后截图work-light-hover-clear.png保存于本机visualizations。首次预览期间页面主题/加载状态变化，重读状态后完成浅色检查，不将早先深色截图作为浅色证据。最终npm run build及git diff --check通过，日志output/light-hover-final-build.log。未做手机/所有卡片专项，未提交/推送/上线。


## WORK浅色移除上下边缘马赛克（2026-11-06，本地）
- 用户确认浅色模式去掉边缘棋盘颗粒，黑色保留。setBackground新增edgeDither参数，主题切换和异步场景初始化均传入theme!==light，渲染器局部状态控制，未修改共享config。浅色帧边缘uDitherAmount=0、uStageHandoff=0、uFadeStrength=1，使用连续模糊并渐隐至#ECECEC；黑色使用原config数值，螺旋/交互及其他颗粒通道保留。
- 本地浏览器浅色上下棋盘格消失，切黑色后上下颗粒保留，再恢复浅色预览。npm run build、git diff --check通过，日志output/light-edge-build.log，截图本机visualizations/work-light-smooth-edges.png。未做手机/所有交互专项，未提交/推送/上线。


## 详情页跟随黑白主题（2026-11-06，本地）
- App将phase=detail纳入主题切换范围，WORK详情及PLAYGROUND中复用ProjectDetail的项目继承主题。详情背景改用--page-bg，职责、人员、声明、导航缩略框、手机标题与分工适配--ink；图片/视频及媒体深色浮层保留原显示。详情也显示顶部主题按钮。
- 浏览器V1详情核对浅色背景rgb(236,236,236)/文字rgb(24,24,24)，切回深色为rgb(0,0,0)/rgb(255,255,255)，验证通过。后续预览已转回PLAYGROUND，未将其截图称为详情验收。npm run build及git diff --check通过；未做真机专项。未提交/推送/上线。


## WORK/PLAYGROUND黑白主题切换（2026-11-06，本地）
- 顶部右侧新增太阳/月亮按钮，桌面right与音乐开关left同公式对称；手机位于音乐左侧，有返回按钮时进一步左移避免重叠。默认黑色，localStorage portfolio-theme记忆选择。浅色背景#ECECEC，导航、正文、顶栏、返回键、手机logo和文字卡片同步深色；照片/作品图不反色。
- App仅WORK展示与PLAYGROUND启用主题，其他页面使用原深色；ThemeContext向Spline和WORK渲染器同步背景。WORK setBackground原位更新线性和sRGB背景色，不重建螺旋；Spline使用公开setBackgroundColor，不重建模型。新增src/theme.css和src/hooks/ThemeContext.js须一起提交。
- 浏览器检查桌面WORK/PLAYGROUND浅色及机器人背景，390×844下检查手机按钮无重叠、标题及卡片说明可读、黑白来回切换。恢复默认视口。npm run build、git diff --check通过，日志output/theme-final-build.log。未做真实手机或所有PLAYGROUND子分类专项。截图在本机visualizations目录。未提交/推送/部署，连同上方机器人占位对齐留待用户审核。


## PLAYGROUND黄色占位机器人尺寸对齐（2026-11-06，本地）
- 用户反馈黄色静态加载图与最终3D机器人的位置/大小不同。原因是旧图按场景contain加padding缩放，3D镜头按场景高度缩放；改为场景高度143.5%、top:8%、left:50%及translateX(-50%)，包含原图透明边距校准，对齐头顶、头部高度与身体中线。仅改SplineScene.module.css，不修改素材。
- 浏览器1440×900和2611×1252下临时固定占位图与最终3D画面做视觉对照。静态图与3D的造型/动态姿态不同，非逐像素一致。临时强制占位已撤回；正常状态sceneReady=1、占位图0个、canvas opacity=1，原加载完成切换正常。默认视口已恢复。
- npm run build、git diff --check通过。截图保存于本机Codex visualizations目录，构建日志output/robot-placeholder-alignment-build.log未提交。未做真实手机验证（手机原本不显示机器人），未提交/推送/上线。开发服务本次为127.0.0.1:5174，5173占用但不可访问，未终止其进程。


## 开屏标题＋手机默认音乐部署完成（2026-11-05，本节优先）
- 用户授权收工同步/在线部署，并在过程中追加手机默认音乐。最终应用提交639b3fc（包含标题提交3a1f0e0）已推送；标题与手机默认ON一并部署至现有OSS sansheng-site+CDN，主入口/assets/main-B3o2l9Gw.js。本节覆盖下方“未提交/未部署/待补记”等过程状态。未改DNS/ECS/证书，未删除旧对象。
- 完整构建通过，发布1539文件/1578.10MiB。标题按截图居中位于画面上方10px，四种视口不越界；手机沿用首次交互解除静音和手动OFF保护。Playwright模拟Audio API通过，不代表真机听感已测；手机浏览器仍可能要求首次触摸后才能出声。
- 双域名verify-site各11/11通过；163项HTML/主JS/相关JS-CSS/本日73个运行素材内容哈希核验通过；两个根路径与本地HTML一致。6个CDN刷新对象Complete/100%。未重复宣称本轮真机/全页面视觉检查。
- 首次音乐提交推送遇TLS EOF，重试成功；最终无未同步应用改动。交接补记再次提交推送后fetch确认。换机先确认工作区干净，再git pull --ff-only并读本节，已部署无需重复发布；既有未跟踪源素材留本机未混入提交。


## 手机默认开启音乐（2026-11-05，纳入本轮发布）
- 用户在开屏标题发布过程中补充手机版默认播放音乐；App音频初始状态统一true，复用现有首次pointer/click/touch/wheel/key交互解除静音逻辑及用户关闭状态，移除不再使用的MOBILE_QUERY导入。手机浏览器有声自动播放限制仍需首次交互，不承诺无触摸直接出声。
- Playwright移动视口390×844、模拟Audio API验证默认ON、首次触摸请求非静音播放、手动OFF后再触摸不会重启；测试脚本首次语法错误修正后通过。未做真机听感/浏览器实际音频策略专项。开屏标题375/700/1440/2560宽度测量已通过，11项既有加载/发布测试通过。标题提交3a1f0e0已推送，早一轮标题包已上传OSS，尚未作为本轮最终版本验收；本轮以合并音乐后的新构建部署为准。


## 开屏标题收工同步与发布准备（2026-11-05）
- 用户授权提交推送并部署本轮开屏标题，范围仅PaintProgress组件/CSS及交接。标题位于画面上方10px，居中且不超过卡片宽度；动画/进度逻辑不改，无新增运行素材或依赖。
- 完整构建成功；11项加载与发布资源测试、git diff --check通过；浏览器375/700/1440/2560宽度测量文字不越界。无密钥、源PNG或临时产物混入。沿用OSS+CDN流程，不删除旧对象、不改DNS/ECS/证书，发布结果待补记。


## 开屏动画顶部标题（2026-11-05，本地）
- 按用户截图在PaintProgress卡片画面上方10px添加白色“三生作品集”，标题绝对定位并居中，宽度跟随卡片；字号clamp(9px,1.05vw,14px)，保留原动画与百分比位置/加载逻辑。
- 浏览器阻断MP4使加载层保持，375/700/1440/2560px宽度测量文字均未越过卡片左右边缘，间距均10px；npm run build及git diff --check通过。未提交、推送或部署。


## 11月5日正式部署与同步验收完成（本节优先）
- 用户授权本轮提交推送并在线部署，应用提交d6892ec已推送origin/feature/project-showcase；本节覆盖下方本轮“未提交/未上线/待发布”等过程记录。TG01最终为TG01-1_slices中31张完整图（已含验收，不重复插图），其余五项目验收位于首图下方；PLAYGROUND简介及机器人透明加载占位一同上线。
- 发布至现有OSS sansheng-site+CDN，共1539文件/1,654,752,422字节（1578.09MiB）。同步上传221文件、跳过1318文件，再强制覆盖index.html/app-demo.html并设不缓存。未使用--delete，未改DNS/ECS/证书。新主入口/assets/main-ChowsyJU.js。
- sansheng.art与www.sansheng.art的根路径、index.html、app-demo.html共6个刷新对象全部Complete/100%。两个域名verify-site各11/11通过，含HTML不缓存、备案信息、资源MIME、视频Range206/1MiB、缺失资源404及Spline场景200。
- 163项内容哈希核验通过：两域名的全部73个新增运行素材与主JS、4个HTML，及根域11个相关JS/CSS；两个根路径HTML亦与本地一致。19项Node测试、照片墙/封面预览检查及构建通过。未做本轮线上逐页面视觉/真实手机/强制慢网专项，不宣称已修复历史GPU警告。
- 发布清单、上传日志、CDN刷新状态及哈希验收位于.git/oss-release，仅本机证据不随Git；本轮原始PNG、AI生成场景合成图、临时产物不属于网站运行素材，不提交。已跟踪代码及本轮新增运行文件完整提交；本机其他未跟踪源素材继续保留。
- 换电脑：确认工作区干净后git pull --ff-only，读取本节，按既有Git LFS约定获取大视频，依赖未变可直接npm run dev。后续按用户审核继续，无需重复发布。


## 11月5日收工同步与发布准备（最终范围）
- 本轮包含PLAYGROUND右侧四行专业简介及邮箱右对齐、橙黄色机器人透明WebP加载占位（3D绘制后移除，取消加载文字）、K1/TG01/H26/V3/V1/H22项目验收。TG01按用户最终要求，改为TG01-1_slices内31张完整新图，按命名自然排序，第二张本身含验收，不再额外插入验收图；其余五项目在首图后插入验收图。主页面TG01卡片封面不在该详情切图目录内，本轮保留。
- 所有新增详情由源PNG按原分辨率真正无损WebP转换，RGBA逐像素核验一致，160px导航缩略图亦为无损。源图保留外部原目录，不混入提交；新增运行素材73个（含机器人图），对应RobotPlaceholder.jsx一并提交。旧TG01素材保留仓库，发布包仅收集当前引用。
- npm run build成功（日志.git/tg01-update-build.log）；19项Node测试、入口封面预览--check、git diff --check通过；TG01 31张原图及31张缩略图、其余验收图本地HTTP核对通过。发布清单1539文件/1578.09MiB。未新增依赖。未做本轮全页面浏览器/真机/低端GPU/强制慢网专项，历史GPU警告不宣称已修复。
- 提交前fetch确认HEAD与远程分支一致；仅暂存本轮代码、交接和实际运行素材，未暂存密钥、环境变量、原始PNG、输出截图、临时日志或其他未使用素材。下一步按现有sansheng-site OSS+CDN流程部署，不删除旧对象，不修改DNS/ECS/证书；完成后补记正式站校验结果。


## 六个项目验收图接入（2026-11-05，本地）
- 按J:/作品集/泛歌项目/项目验收的名称，将K1、TG01、H26、V3、V1、H22六张PNG转换为原尺寸无损WebP，保留外部源图；Sharp lossless/quality100/alphaQuality100，六张RGBA逐像素核对一致。运行文件为各项目detail/acceptance.<源文件哈希>.webp，另生成160px无损.thumb.webp用于现有导航。
- 仅在对应detailImages的01.webp之后插入验收图，原详情顺序后移；复用桌面/手机详情、右侧缩略导航与点击放大。其他项目不变。
- npm run build、项目数据测试、git diff --check通过；六个原图及六个缩略图本地HTTP均200，程序核对六张均为第二张详情图。未做浏览器逐页视觉/真机验收；未提交、推送或上线。


## PLAYGROUND机器人透明图加载占位（2026-11-05，本地）
- 用内置imagegen对用户橙黄色机器人图做背景移除，原生成PNG保留source-images/robot/robot-loading-cutout.png（忽略目录）；1254×1254无损WebP接入public/robot/robot-loading.4bc43860ff59.webp（343728字节），alpha透明像素1321793，可见RGB及alpha逐像素一致。透明像素隐藏RGB由编码器归一化，首次全RGBA比对因此失败，改按可见像素及alpha核验通过；不声称生成抠图与源机器人逐像素不变。
- 新共享RobotPlaceholder用于Playground外层懒加载fallback及SplineScene未ready覆盖层。WASM/JS/场景加载阶段显示图片，移除“正在加载机器人…”文字；onLoad后等待canvas可见/非零尺寸并requestRender+两帧后移除图片、显示3D画布。帧任务卸载取消，重试/scene变更重置ready，失败保留图片与重试按钮。保持原黑色3D机器人。
- 构建、6项发布资源测试及git diff --check通过；浏览器正常加载完成状态ready=1、canvas opacity=1、无占位图，截图.git/robot-loaded-preview.png仅本机。未做强制慢网/失败重试/真机专项，冷加载图片与模型尺寸衔接尚需用户审阅。未提交/推送/上线。


## PLAYGROUND右侧简介（2026-11-05，本地待审核）
- 用户提供专业版视觉总监简介，加入桌面入口页右侧，仅无分类时显示。字号放大为clamp(14px,0.75cqw,20px)，四个span固定断行，最终按用户截图：第一行止于“摄影”，第二行止于“执行”，第三行止于“为”，第四行“产品传播与营销转化提供视觉支持。”。
- 页面定义--section-email-right:max(24px,calc(15.4% - 240px))，简介与公共SectionTopBar邮箱使用同一右边界；其他页面沿用原邮箱位置。用户未要求手机改版，此段仅桌面入口显示。
- 浏览器2611px实测简介与邮箱右边缘均2448.90625px，四行排版与截图一致；保留机器人及卡片整体居中。npm run build与git diff --check通过。截图.git/playground-intro-reference.png仅本机，不提交。未提交/推送/上线。


## 收工同步与正式站部署完成（2026-11-03，本节优先）
- 本轮已按用户授权完成代码/3个新增运行WebP/交接提交推送，并部署到既有OSS sansheng-site+CDN。应用提交14439fe；本次补记仅记录发布验收。下方本轮过程条目中的“未提交/未上线/待发布”为历史状态，以本节为准。
- 最终发布1517文件/1,622,057,328字节（1546.91MiB）；主入口/assets/main-DFlWs52m.js，App演示仍/assets/appDemo-DrrkgenJ.js。ossutil同步上传150文件、跳过1367文件，再强制覆盖index.html/app-demo.html并设不缓存；未使用--delete，旧哈希对象保留，未改DNS/ECS/证书。
- 双域名sansheng.art与www.sansheng.art的/、/index.html、/app-demo.html共6个CDN刷新任务全部Complete/100%。两个域名verify-site各11/11通过：首页200/不缓存、备案信息、WASM/WebP/字体/GLB/JS MIME、视频Range206且1MiB、缺失资源404、Spline场景200。
- 额外23项内容哈希核验通过：两域名共4个HTML字节一致、两个根路径匹配；主JS与3个新运行素材在两域名匹配本地；11个相关页面/工牌/主程序JS/CSS匹配。线上新工牌为蓝色姓名条工牌-1.c308beb4f83f.webp。视频制作封面仍原TVC短视频.webp。
- 19项Node测试、照片墙及封面预览检查通过。首次最终构建报告写入失败已改为原子替换；中断后重新执行完整构建成功。未做本轮正式站逐页浏览器/真实手机/低端GPU/听感专项，不宣称既有null.clientWidth/WebGPU警告已解决。本机.git/oss-release中的发布清单/日志/哈希证据及.git截图不随Git同步，换机需重新生成。
- 下一步：另一电脑先确认工作区干净，再git pull --ff-only并读本节；按Git LFS约定取回大视频。部署已完成，无需重复上传；可继续按用户反馈审核视觉评审余项，ABOUT保留回退后的原布局。


## 收工同步与发布准备（2026-11-03，本节优先）
- 用户明确授权本轮提交推送并部署；本节最终范围覆盖下方过程记录中的“未提交/未上线”及旧的“当前生效”。本次完成：WORK取消负右边距、右栏安全边界与大屏左收、螺旋按窗口居中、右侧简介与中央卡片垂直居中、完整自然断行；泛歌APP简介扩充与日期2026-03-25；详情职责/人员字号缩小20%；PLAYGROUND机器人与入口画廊整体居中；菜单切换期间锁定目标高亮并保留模糊/CONTACT状态；AI视频左侧AI Video标签。
- 最终素材：CONTACT正面为蓝色条工牌-1.c308beb4f83f.webp；视频制作恢复原TVC短视频.webp；其他项目封面补齐640/1280独立无损预览。仅这3个新增运行WebP随Git同步；原PNG、工牌/视频试用版本、截图与日志留本机，不纳入提交或发布。ABOUT重排已按用户要求回退，保留原版本。
- 19项Node测试、照片墙原图/预览及入口封面--check、git diff --check通过。首次最终构建在写资源报告时遇本机UNKNOWN文件错误；prepare-release-assets.mjs改为临时文件+原子替换后19项测试再通过；中断后重新完整npm run build成功，发布包1517文件/1546.91MiB，入口/assets/main-DFlWs52m.js。未改依赖，无需npm ci。
- 提交前检查未混入密钥/环境文件/临时产物。远程分支预检与HEAD一致。此前本地浏览器已验证WORK/PLAYGROUND居中及WORK↔ABOUT导航即时高亮、CONTACT开关；未做本轮全部项目/真实手机/低端GPU/逐帧录制验收，历史WebGPU及null.clientWidth警告不宣称已修复。
- 当前步骤：先提交推送以上代码/运行素材/交接，再按既有sansheng-site OSS+CDN流程发布。不删除线上旧对象，不改DNS/ECS/证书。部署完成后补记双域名HTML、资源哈希、CDN与HTTP/MIME/Range验收结果。
- 换电脑下一步：干净工作区git pull --ff-only并重新读本节；按已有Git LFS规则取回大视频。临时截图.git/*.png不跨电脑同步。


## AI视频左侧标签（2026-11-03）
- PlaygroundPage在AI视频分类为SectionTopBar传入leftLabel:AI Video，保留用户指定大小写。复用公共.launch的left:40px/top:50%/translateY(-50%)/0.48cqw灰色样式，位于桌面左侧中间；其他分类与视频浏览不改。手机公共顶栏原本不渲染，此次沿用。
- npm run build与git diff --check通过；本轮未做浏览器视觉验收。未提交/推送/上线。


## 菜单点击切换时旧项高亮闪回修复（2026-11-03）
- 根因：NavMenu点击setHoveredItem(null)后，App幕布盖满前500ms仍是旧页面activeItem，因此旧项重新高亮。修复前浏览器ABOUT点击WORK即时采样仍为ABOUT白色+箭头，复现失败行为。
- App共享NavTransitionContext：runTransition仅在接受切换后记录navTarget，幕布切换结束后释放。ABOUT/PLAYGROUND及回WORK路径传入对应目标，intro CONTACT传CONTACT。NavMenu在切换期间优先使用目标项作为当前项与focusedItem，即使移出菜单也不会回跳旧项；保留非目标项模糊及CONTACT工牌激活逻辑，无CSS动效删改。
- 浏览器修复后即时采样：PLAYGROUND点击ABOUT时旧PLAYGROUND画面尚在，只有ABOUT白色+箭头，其他三项blur(2px)；ABOUT点WORK仅WORK高亮，WORK点ABOUT仅ABOUT高亮，目标页面随后实际显示。CONTACT展开aria-current=CONTACT，收起恢复ABOUT。早期一次目标页面等待超时及一次箭头导致精确文字选择器失配，读取新状态并改用data-nav后完成回归，不把这些当产品回归失败。未做逐帧录像/所有页面组合/真实触屏专项。
- npm run build、12项项目数据/开场加载/滚动/页面可见性测试及git diff --check通过。本机截图.git/nav-highlight-fixed.png不随Git同步。未提交/推送/上线。


## WORK项目简介与中央卡片垂直居中（2026-11-03）
- 用户要求主页面简介下移并与中间卡片居中对齐。桌面.projectInfo整组（副标题/标题/分隔线/正文）改为top:50%及translateY(-50%)，沿用right:var(--work-safe)和width:var(--work-info-width)，保持现有安全右边界、字号、完整断行规则与手机布局。
- 浏览器2611×1252泛歌品牌稳定态实测简介中心Y=626px，画布中心Y=626px，右边界2451px保留160px安全留白，截图目视与中央卡片中线对齐。预览图.git/work-info-centered.png仅本机临时证据。未做全项目/其他尺寸专项。
- npm run build及git diff --check通过，未提交/推送/上线。


## 详情页左侧职责与人员字号缩小20%（2026-11-03）
- 共享ProjectDetail桌面.credits字号由0.8cqw调整为0.64cqw（原字号×0.8），职责标签与人员姓名继承同一字号，所有使用该详情组件的项目统一生效。保留Role标题、声明、手机折叠分工、位置和行间距。
- npm run build与git diff --check通过，差异核对仅修改该字号；本轮未做浏览器视觉验收。未提交/推送/上线。


## PLAYGROUND机器人与卡片整体居中（2026-11-03，当前生效）
- 用户先要求机器人和卡片左移、卡片对齐菜单，随后改为整体居中。最终仅在桌面min-width:701px将.robot/.gallery左右留白统一为calc(16.3% - 85px)，保持原宽度、纵向位置及交互，手机分支不改。初始不对称内容区left:calc(32.6% - 190px)/right:20px已在桌面覆盖，不沿用临时菜单对齐方案。
- 浏览器2611×1252实测gallery及robot中心均1305.5px，等于窗口中心；画廊宽1929.844px，与原1929.828px仅亚像素舍入差。截图确认整体居中，机器人加载正常；本轮未做其他尺寸/真实手机专项。预览图位于.git/playground-centered.png（临时本机证据不随Git同步）。
- npm run build及git diff --check通过，未提交/推送/上线。


## 视频制作封面恢复最初版本（2026-11-03，当前生效，覆盖后续视频PNG替换）
- 用户在视频-2替换期间要求恢复最初封面。已从HEAD读取视频制作卡片原始项，恢复/Playground/TVC短视频.webp及原thumbnail/srcSet/ratio（1.4760147601476015）；保留视频制作/TVC短视频文字及点击行为，其他卡片不回退。视频.png/视频-1.png/视频-2.png的转换文件留本地但不作为运行封面。
- --covers --check、npm run build、发布资源6项测试与git diff --check通过，原封面本地HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## 视频制作封面改用视频-1.png（2026-11-03，当前生效）
- 用户指定public/Playground/视频-1.png，560×789原尺寸真正无损转换为视频-1.9cee8eb0787d.webp（405362字节），RGBA逐字节一致。covers.json的视频制作img及thumbnail/srcSet/ratio经--covers生成器更新，替代上一横版视频.png，文字及点击逻辑保留。新图不足640px，生成器直接复用原WebP预览，不放大。
- --covers --check、构建、发布资源6项测试及git diff --check通过，新图本地HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## 视频制作入口封面更新（2026-11-03）
- 按用户指定public/Playground/视频.png替换视频制作封面，1600×800原尺寸真正无损转换为视频.93c9af90ed6f.webp（199238字节），RGBA逐字节一致。covers.json更新img，沿用视频制作/TVC短视频文字与点击逻辑。
- 运行generate-work-previews.mjs --covers生成640/1280无损预览并更新thumbnail/srcSet/ratio；按新图宽高比0.5展示。生成器同时补齐其他项目封面的独立640/1280预览，原图及内容不改。运行--covers --check通过。
- 构建、发布资源6项测试、git diff --check通过，新原图本地HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## 工牌正面改用新版工牌-1.png（2026-11-03，当前生效）
- 本次工牌-1.png已更新为蓝色姓名职务条，与此前同名文件内容不同。987×1376原尺寸无损转换为public/工牌/工牌-1.c308beb4f83f.webp（701388字节），RGBA逐字节一致；组件、CSS及发布测试同步新正面引用，覆盖橙色条版本。背面与交互不改。
- npm run build、发布资源6项测试、git diff --check通过，本地新贴图HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## 工牌正面改用工牌.png（2026-11-03，当前生效）
- 用户指定public/工牌/工牌.png（橙色姓名职务条），987×1376原尺寸无损转换为工牌.6ce38485075f.webp（700824字节），RGBA逐字节一致；组件、CSS及发布测试同步新正面引用。背面与交互不改，覆盖之前工牌-2的运行引用，原素材保留。
- npm run build、发布资源6项测试、git diff --check通过，新贴图本地HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## WORK螺旋按窗口居中（2026-11-03，覆盖T01非对称舞台）
- 用户反馈主页面螺旋偏移。实测2611×1252画布中心1140.406px，窗口中心1305.5px，偏左165.094px；原desktopStage左留白400px、右留白730.188px不对称。仅将桌面舞台inset改为0 clamp(220px,20vw,400px)，左右等宽留白，镜头中线与窗口中线重合；右栏原安全网格、文字及手机分支不改。
- 浏览器验证：2611宽度中心1305.5px与窗口一致，1440×900中心720px与窗口一致；APP及K1稳定态截图检查中央卡片、右侧文字可见。已恢复默认视口并保留本地WORK预览。CSS热更新初期画布会暂沿用旧渲染宽高比，调整视口后已重新计算；正式加载会按新尺寸初始化。本轮未做所有8项目/真实手机专项。
- npm run build、项目数据测试、git diff --check通过。测试曾因将K1标题漏写“项目”而等待超时，重新读取实际标题后确认切换成功，非产品错误。未提交/推送/上线。


## 泛歌APP日期（2026-11-03）
- 主页面泛歌APP项目补充date:2026-03-25（用户指定2026年3月25日，沿用现有YYYY-MM-DD格式），由左侧WORK日期直接展示。
- 构建、项目数据测试及git diff --check通过，未上线。


## 工牌正面改用工牌-2（2026-11-03，当前生效）
- 用户指定工牌-2.png，987×1376原尺寸真正无损转换为public/工牌/工牌-2.dded42267dcd.webp（718456字节），RGBA逐字节一致；正面组件、CSS和发布测试引用同步更新，背面及交互逻辑保留。此前工牌-1不再作为运行正面。
- npm run build通过，发布资源6项测试通过，git diff --check通过，新贴图本地HTTP 200；未做本轮浏览器视觉验收，未提交/推送/上线。


## 工牌正面再次更新（2026-11-03，覆盖上一版）
- 重新读取更新的工牌-1.png（987×1376），无损转换为public/工牌/工牌-1.6b14ae55ff0a.webp（688844字节），RGBA逐字节一致；组件、CSS及发布测试统一引用新哈希路径，避免旧缓存。保留背面、尺寸和交互。
- 构建通过，发布资源6项测试通过，差异格式检查通过，新贴图本地HTTP 200。未做本轮浏览器视觉验收，未提交/推送/上线。


## CONTACT工牌正面更新（2026-11-03）
- 将public/工牌/工牌-1.png以真正无损WebP转换为工牌-1.06a930531e2b.webp（679036字节），保留原始分辨率与透明通道，RGBA像素逐字节比对一致。LanyardBadge与BadgeProfileCard的正面引用同时更新，发布资源测试同步新路径；背面、物理尺寸、拖拽翻面与光泽逻辑不变。
- npm run build通过，发布资源6项测试通过，git diff --check通过，本地新贴图HTTP 200。未做本轮浏览器翻面视觉验收，未提交、未推送、未上线。


## ABOUT重排已回退（2026-11-03）
- 用户审阅肖像+定位首屏/下方滚动履历后明确要求回退。仅恢复AboutPage.jsx与AboutPage.module.css至本轮重排前（eb3466c基线）的原布局，原背景肖像/个人信息/核心能力/玻璃卡/履历/轨道与口袋恢复。
- WORK安全网格、大屏右栏左收、完整三行简介及泛歌APP106字简介保持；未把其他未提交修改回退。未上线。


## 泛歌APP简介扩充（2026-11-03）
- 根据用户截图设计背景，将id7简介由46字扩为106字：面向真无线耳机/便携音箱/K歌设备，以设备连接—个性调节—场景体验串联核心操作，强调设备管理/音效灯光/自然音源及品牌蓝色轻盈布局，统一多品类数字体验。仅更新共享项目description，未编造业务指标或硬件真实连接能力。
- 沿用完整展示、自然断行规则，不省略、不截断。项目数据测试通过，未上线。


## WORK简介完整显示、不省略（2026-11-03，覆盖上一条截断方案）
- 用户要求保留完整文案且不出现省略号。移除所有line-clamp/overflow裁切，不改项目文本和字号，通过右栏max(240px,20vw)宽度配合正文width:100%/margin:0/text-wrap:pretty/line-break:strict自然断行。取消原360px封顶，使大屏正文保持约40个汉字一行，舞台仍遵循同一网格边界。
- 内置浏览器2611px大屏逐项等待8项目标题稳定：7段长文均3行，APP短文2行，clamp为空且overflow:visible，原文长度102/94/100/103/96/99/112/46均完整保留。首次行数观测脚本因受限页面环境无parseFloat而失败，改为数值转换后通过，不计作产品错误。未上线。


## WORK简介最多3行（2026-11-03）
- 按用户要求仅对WORK桌面右栏.projectDescription使用3行line-clamp/兼容WebKit裁切，溢出显示省略，项目数据与详情全文不改，手机简介不受影响。沿用当前字体与右栏网格，未扩展到其他审计项，未上线。


## T01大屏右栏左收（2026-11-03，用户视觉反馈）
- 用户反馈大屏右栏靠右难阅读，保留T01安全网格，在min-width:1441px时将--work-safe改为clamp(40px,calc(12vw - 132px),160px)。邮箱/Cases/项目信息/编号共用右边界并整体左移，舞台仍按相同边界保留栏间距。
- 1440及以下沿用原验证边界；1920右留白约98px（此前54px），2562右留白160px（此前64px，相当于左收96px）。本轮未做新浏览器坐标/视觉回归，未上线。


## 视觉评审T01：WORK安全网格（2026-11-03，当前本地修改）
- 用户授权按审计逐项改，当前只实施T01。ProjectShowcase右栏4处负right取消：overlay使用CSS Grid统一容纳邮箱/Cases/项目内容/编号，安全边距clamp(24px,2.8vw,64px)，右栏clamp(240px,20vw,360px)，栏间距clamp(24px,2.2vw,48px)。项目标题/段落允许自然换行且不溢出。未扩展字号/正文优化（留待下一项）。
- 桌面canvas放入独立desktopStage，左边界clamp(220px,20vw,400px)，右边界为安全边距+信息栏+栏间距，保留螺旋、交互和着色器，避免卡片与信息互相覆盖；手机分支未改。
- 验证：npm run build通过，项目数据/视频滚动6项测试通过，git diff --check通过。内置浏览器1280/1440/1920×900边界检查通过，安全右边距分别约36/40/54px，舞台与信息栏有正间距。第一次快速24次点击检测只能作为边界抽查，不能视为所有项目稳定态验收；随后在1440×900逐项等待8个项目标题更新后全部无裁切/文字溢出，截图目视中央卡片及四角信息完整。
- 连续快速调整视口与项目时触发一次WebGL不支持降级；完整重载1440后恢复，8项目检查通过，不能宣称GPU生命周期问题已修复。当前尚未做真实手机专项，未提交/未部署。测试视口已恢复默认，本地WORK供用户审核。下一步按用户反馈确认T01构图，再按用户指令处理下一项。


## 视觉审计与收工同步（2026-11-02，最新交接）
- 在4b55719基线上完成用户要求的只读视觉审计，报告为根目录VISUAL_AUDIT.md，含约定的10个章节、八维评分、10个重点问题、优先级与可执行任务。仅新增报告，未实施任何审计建议，未改应用代码、依赖、配置或资源，未重新部署。本次收工只提交报告和本交接补记。
- 实际检查本地Chrome：桌面1440×900、移动390×844，另以1080×765检查App展示。内置浏览器控制接口不可用后，使用已有Playwright/Chrome，无新依赖。已浏览首页、WORK、K1详情/滚动、ABOUT、PLAYGROUND、视频制作、AI视频、CONTACT展开、工作图片和其他项目首屏；手机检查WORK稳定态/K1详情/ABOUT首屏与滚动/分类/视频；App截图为独立showcase入口，不等同项目内嵌手机回归。
- 截图/脚本只在项目外临时目录C:/Users/Administrator/AppData/Local/Temp/portfolio-visual-audit-20261102，报告中的本机截图链接不随Git迁移，换电脑需重新截图，不能误认为缺少运行资源。
- 审计对比基线约6.2/10（主观内部迭代评分，非行业排名）：优先修正WORK右侧裁切、ABOUT拥挤/溢出与CONTACT占位信息，再提高正文可读性/详情导航边界，补充代表项目的策略、贡献与成果叙事。建议保留螺旋画廊、人物卡片签名、商业影像；详细设计判断以VISUAL_AUDIT.md为准，未自动授权后续实施。
- 验证边界：本轮成功留存的pageerror日志未记录异常，不能据此认定历史null.clientWidth/WebGPU警告已修复。未做真实手机、低端GPU、FPS、弱网、完整视频/所有项目详情、App听感与背景音乐联动、工牌翻面及二维码专项验收。自动化初期选择器错误已更正，不计为产品故障。
- 收工检查：仅文档变更，无需重新构建；执行暂存差异与文档结构检查，无凭据、环境文件、日志或截图混入提交。当前正式站仍沿用下节已验证的11月2日发布，本轮没有生产操作。下次继续先读报告及本节，按用户选定任务开展，不把审计建议当成已完成修改。


## 收工同步与上线（2026-11-02，本节优先）
- 用户本轮明确要求提交推送并上线，取代此前“暂不上线”指令。本节覆盖下方历史未提交/未部署状态。本轮完成：10帧无损上色开屏、新人物/文字卡片及黄色悬停态、AI视频9项完整替换、横版1280px/主视频窗口居中/缩略列固定、WORK各项目独立职责。11月1—2日在另一电脑完成的泛歌APP演示等此前已推送但未部署内容也随本次生产构建上线。
- 19项测试已通过，旧projects.test.mjs按现有8项目/日期可选修正；不再沿用历史7项目断言。最终构建通过，发布清单1515文件/1545.72MiB；正式站已完成以下线上验证。源码改动、41个实际运行新增素材随Git同步，原PNG、旧AI视频、示例及output临时产物留本机，不发布。用户已移除旧public/卡片/卡片.webp且当前无引用，以新卡片替代。
- 6-AI翻唱-第一次运行片153371767字节，保留原画质，采用Git LFS单文件跟踪（.gitattributes精确路径）。换电脑需安装Git LFS并git lfs pull，核对工作区为真实MP4，不能将LFS指针上传OSS；本机dist由真实MP4构建。未擅自压缩。
- 正式站继续sansheng-site OSS+CDN，保留旧对象，不改DNS/证书。部署脚本现在强制更新所有根HTML（含index.html/app-demo.html）并设置no-cache，缓存刷新覆盖两域名3个入口。


- 代码/素材提交4a3ffa2推送成功，LFS对象上传1/1完成，fetch核对本地远端0/0。本补记与部署验收脚本修正将再提交推送。
- 正式发布（北京时间2026-11-02）：OSS增量上传248个文件、跳过1267个，强制更新index.html和app-demo.html并设no-cache；旧对象保留。根域及www的index.html/app-demo.html逐字节与本机构建一致，入口分别/assets/main-DwQGVc6C.js、/assets/appDemo-DrrkgenJ.js；主JS按解压后内容比对一致。41项新增运行素材及4次入口JS检查共45项通过，9片中超100MiB片段Range实测206/1MiB。全部当前运行素材均已纳入Git。
- 两域名站点验收各11/11通过。旧验收脚本只识别index-包名，在新增双入口构建下误报404/缺备案，已支持main-入口并复验通过。CDN任务33726556688、33726556690覆盖两域名首页/index.html/app-demo.html共6个URL，均Complete/100%。
- 正式站浏览器自动回归仍9/10：首页视频首帧、备案渲染、WORK、Playground、照片墙92图无坏图、ABOUT、工牌画布、无4xx/5xx通过；无控制台错误项仍失败，null.clientWidth与WebGPU零尺寸depthBuffer警告与10月31日相同，尚未修复。未做本轮完整真实手机/新AI全片/APP听感回归，不得写成浏览器零错误。后续优先排查该既有渲染生命周期问题。

## TG01/V3/H22/泛歌APP职责（2026-11-02，最新覆盖）
- TG01 id1：监制/前期策划/项目渲染/项目总结为三生；后期执行三生/老梁；摄影执行三生/星星。共6项。
- V3 id3：监制/前期策划/项目总结为三生；后期执行三生/老梁；项目渲染三生/婷婷/XinXin；摄影执行三生/星星/杨恒；模特出镜蓓蓓/杨攀峰/李恩慧。共7项。
- H22 id5：监制/前期策划/项目总结为三生；AICG生成三生/婷婷；后期执行三生/悦悦；项目渲染三生/婷婷/悦悦。共6项。AICG按用户原文。
- 泛歌APP id7：监制/前期策划/项目渲染/项目总结为三生；后期执行三生/悦悦。由credits:[]改为项目级5项名单，替代之前APP无职责约定。此前H26/V1/泛歌品牌的独立名单保留；K1沿用默认6项。4项项目逐项名单断言通过。未上线。


## H26与V1独立职责（2026-11-02）
- H26 id2：项目监制 三生；前期策划 三生；AICG生成 三生/婷婷（按用户原文字录入）；后期执行 三生/婷婷；项目渲染 三生/婷婷/XinXin；项目总结 三生。
- V1 id4：项目监制 三生；前期策划 三生；后期执行 三生/老梁；项目渲染 三生/婷婷/XinXin；摄影执行 三生/星星/杨恒；项目总结 三生。
- 使用项目级credits覆盖，其他项目/泛歌品牌名单保持原样；两项目逐项数据断言通过。未上线。


## 泛歌品牌VI独立职责（2026-11-02）
- 仅PROJECTS id6泛歌品牌VI系统设置独立credits：项目监制/前期策划/后期执行/项目总结均为三生，项目渲染为三生/婷婷/XinXin，共5项，无摄影执行。其他项目仍沿用默认名单，APP仍为credits:[]。专项逐项数据断言通过，未上线。
- 发现既有projects.test.mjs仍断言7个项目，实际此前APP已接入第8个且无日期，旧测试本轮失败（8!=7），与本次职责修改无关，尚未修改该旧测试。后续需按当前8个项目与可选日期规则更新。


## WORK项目职责名单（2026-11-02）
- ProjectDetail默认职责按用户要求更新为6项：项目监制 三生；前期策划 三生/高峰；后期执行 三生/老梁；项目渲染 三生/婷婷/XinXin；摄影执行 三生/星星/杨恒；新增项目总结 三生。保留原排版，共享桌面与手机；显式credits:[]的其他项目/APP不强行增加署名。未上线。


## 左上角卡片换新（2026-11-02）
- 采用public/卡片/卡片-新提供的4张PNG：卡片.png为人物常态、卡片-1 (2).png为文字常态、卡片-人物-黄.png/卡片-文字-黄.png为对应悬停态。全部同尺寸/透明度真无损WebP，RGBA逐像素一致，文件名含内容哈希避免缓存。4个WebP合计30088字节，原PNG保留。
- 更新SectionTopBar、ProjectShowcase/TextOverlay与ProjectDetail共3处卡片配置，覆盖WORK/详情及子页面；保留原尺寸、滚轮转筒、菜单切换时姿态和点击返回逻辑，悬停从旧蓝色换为新黄色。开屏动画不受影响。
- 4个新WebP本地HTTP200，构建、6项发布素材检查和git diff --check通过；未做本轮浏览器悬停/滚轮专项回归，未上线。


## AI主视频窗口居中（2026-11-02，最终定位）
- 用户要求缩略图位置不变，仅主视频左移至浏览器窗口中间。保留固定frame占位以维持缩略列坐标，桌面stage绝对定位在layout的left:50%/top:50%，translate(-50%,-50%)；宽度仍横版1280px自适应、竖版沿用原尺寸。手机仍在frame内弹性布局。
- 本轮内置浏览器连接失效，未做更新后的视觉/坐标实测；未上线。


## AI缩略列固定（2026-11-02）
- 缩略列固定为第一个1280px横版视频布局时的位置：新增固定宽度frame承载区，竖版在同一承载区居中，不再让横竖视频宽度改变缩略列水平坐标。手机frame为弹性宽度。
- 浏览器实测从第1横版切换第2竖版，缩略列left均2056.046875px、top均54px。未上线。


## AI视频全部替换（2026-11-02，最新清单）
- 用户指定新源目录J:/作品集/视频/AI/上线，本次完整替换列表为9个，按文件编号自然排序：0-花香mv-1、1-1-我怀念的MV、2-人生路漫漫-TC-2、3-只为你着迷-TC(1)、4-玫瑰花的葬礼(2)、6-AI翻唱-第一次、7-video、8-video(1)、9-video(2)。原先15项记录已被此清单替代。
- 运行素材位于public/Playground/ai-videos/online，原片逐字节复制、SHA256核对一致，9片合计410.46MiB；1秒处提取RGB封面、真无损WebP及240px无损thumb，清单aiVideos.json含原尺寸。只有花香为横版，继续1280px规则；其他竖版保持原布局。列表缩短时增加安全回退，避免旧选中索引越界。旧目录文件保留，不再被当前清单引用，不擅自删除。
- 27个新视频/封面/缩略图均本地HTTP200，构建及6项发布素材检查通过。内置浏览器连接本轮失效，未做本次列表替换的浏览器视觉回归；未上线。大文件6-AI翻唱-第一次仍超过GitHub100MiB普通单文件限制，后续同步需处理，仍未获授权有损压缩。


## AI横版视频宽度（2026-11-02，最终要求）
- 用户先指定1080px，随后改为1280px，以1280px为准。aiVideos.json补齐封面原尺寸，按宽大于高识别横版，不需为判断方向预下载视频。横版使用min(1280px, calc(90vw - 160px))、原始宽高比/垂直居中；竖版与手机规则保持原布局。
- 浏览器实测当前花香mv-1(2)视频显示1280×720。未上线。


## AI视频列表接入（2026-11-02，当前本地修改）
- 来源J:/作品集/视频/AI下15个MP4，按文件名自然顺序，原片逐字节复制到public/Playground/ai-videos（SHA256一致），不改分辨率/帧率/码率。共560.99MiB。封面从1秒处正确转RGB提取后真无损WebP，另出240px无损缩略图；命名含视频源哈希。清单aiVideos.json共15项，运行45文件。
- Playground AI视频从占位改为AiVideoGallery：按参考图中央大视频、右侧80px竖列缩略图，原生滚动/上下渐隐/当前项边框；主视频contain保留完整比例，点击切换只挂载1个播放器，preload=none，避免15原片同时下载。手机缩略列56px。原生控制/全屏/行内播放，播放暂停背景音乐，暂停/结束/退出恢复之前开启状态。未新增依赖，未上线。
- 验证：npm run build通过，6项发布素材检查通过（更新历史25MiB Pages视频白名单以包含本次原片，仍保留原素材排除检查），45个运行URL均列入发布且本地HEAD200；git diff --check通过。桌面截图已查看，右侧缩略切换验证，播放读到currentTime19.388秒且无媒体错误，播放时Audio Off已观察；未做全部15视频完整播放/真机回归。
- 注意：AI翻唱-第一次原片153371767字节，超过GitHub普通单文件100MiB上限；目前仅本地接入、未提交。后续收工同步需为此原片安排Git LFS/外置托管或经用户同意生成保画质网页版本，不可直接普通Git推送、也不擅自有损压缩。源目录保留不动。


## 开屏帧更新（2026-11-02，取代下方5帧记录）
- 用户更新目录后改为卡片动画 (1).png至(10).png，共10帧800×1887，按数字自然顺序接入；保留约2秒播放、真实视频进度门控与末帧停留200ms。
- 所有PNG重新真无损转换、RGBA逐像素一致，运行WebP采用源内容哈希命名避免旧缓存，总计360484字节。原PNG与旧派生文件保留，发布只引用这10个新WebP。npm run build、5项发布检查、git diff --check通过，10帧本地HTTP200；本轮未重新做浏览器视觉审核。未上线。


## 开屏替换为用户帧图（2026-11-02，当前本地修改）
- 采用public/卡片/开屏动画中的卡片.png、卡片-1.png至卡片-4.png顺序，5帧800×1887，转换为同名真无损WebP（RGBA逐像素一致），原PNG保留。5文件合计216406字节。
- PaintProgress改为预解码5帧、Canvas逐帧展示，无新依赖；按真实视频进度与约2秒最短播放节奏推进，完成后末帧至少停留200ms。保持原桌面65—95px/手机55—80px尺寸与进度提示、加载失败及Hero兜底；减少动态偏好直接显示末帧。旧portraitPaths和paintEngine保留但不再由开屏引用。
- 验证：npm run build通过；5项发布素材检查通过，发布清单包含5个WebP、排除原PNG；git diff --check通过。内置浏览器观察到新动画及随后正常首页，未做慢网/真机专项检查。未提交、未上线，沿用用户暂不上线要求。


## 收工同步（2026-11-02，本节优先；用户决定暂不上线）
- 本次汇总11月1—2日全部已确认本地修改。泛歌APP已从Playground其他项目移到主页面WORK，id7；完整三栏App演示直接内嵌项目详情顶部，宽度与设计图一致最大1080px，下方三张原设计图保留。主页面共8个项目，其他项目剩9个。App卡片改用用户提供泛歌app.png的1600×800真无损WebP；其他项目分类入口同样换成用户提供其他项目.png的真无损WebP。
- 独立入口/app-demo.html仍可运行，项目使用?showcase=1。三栏手机样机为iPhone Pro风格，左右间距加大；右栏标题与左侧主标题同字号及顶部对齐。App开场两处光晕随机移动，Logo/标语渐显，约2秒进首页；扫描固定外圈+约1秒一次由Logo小圆向外扩散。开关开关态同尺寸。
- App开放模拟设备搜索/连接、EQ、灯效、话筒模式/消原声/伴奏音量、六个自然音源。自然音源均10秒，暂停续播，封面20秒顺时针一圈，暂停冻结。鸟鸣为Snudio_Records德国森林CC0实录；雷雨为Caesar公有领域瑞典录音，最终rain-thunder-close.mp3取1.8–11.8秒并加强低频/响度；其余四种为合成。来源见public/app-demo/audio/SOURCES.md。未提供真实硬件连接或实际EQ/话筒音频处理。
- iframe通过同源且校验来源窗口的message通知背景音乐：自然音源播放时暂停，暂停/结束/退出恢复之前开启状态，原本关闭不强制开启。App.jsx→Playground→ProjectDetail补齐onSetAudio。
- 首页加载绘画改为左上角人物卡：portraitPaths.json由原图区域描边提取，先勾线再逐区域笔触上色，最后原图细节收尾；尺寸按用户要求缩小一半（桌面宽65–95px，手机55–80px）。保留实际视频加载百分比与完成回调，不再加载p5绘画引擎。原paintEngine及public/paint保留。
- 保留本轮此前确认的修改：视频制作移除星空；轮播滚轮一次手势仅一张居中、3秒无操作恢复自动转动。无依赖变更；构建增加App第二入口、发布扫描保留App素材，先判断素材扩展名再解码URI避免误读JSX百分号。
- 最终验证：5项发布素材测试通过；npm run build通过；人物绘制完成回调、自然音源播放/暂停/续播旋转检查通过；此前App桌面/390px布局、原稿开屏/播放器、扫描随机动效/减少动态模式、嵌入详情操作均检查通过。本轮未做完整正式站真机/听感验收。已知旧页面切换null.clientWidth/WebGPU零尺寸警告仍待定位。
- 本机构建发布清单1476文件/1128.82MiB，位于.git/oss-release/manifest.json；dist与临时下载/诊断不提交。docs/runtime-assets-report.json为本机派生数据已恢复，实际运行素材随代码提交。生产构建含index.html和app-demo.html。
- 用户最终明确决定“先别上线了”。代码/素材提交089f2ff已推送feature/project-showcase，fetch核对本地/远端相同且0/0；本补记也随Git同步。本机没有ossutil、.ossutilconfig或.aliyun配置；当前尚未执行任何生产上传/CDN刷新，正式站仍以此前10月31日已部署记录为准。不要把本次Git推送误认为上线成功。取得本机认证后按dist清单增量上传sansheng-site（保留旧对象），强制更新两个HTML，核对MIME/刷新两域名首页和app-demo.html，再验收线上JS哈希、App和封面/录音。后续部署成功须追加实际证据。


## App 开屏与自然音源按原稿纠正（2026-11-01，本节优先）
- 用户指出上一版视觉偏离，提供开屏/白噪音全部/播放三张截图。重新读取Figma4008:364、2041:353、2041:964，复用原稿蓝色Logo、两处光晕、森林背景、圆形封面、外环、暂停/时钟/耳机图标，新增10项资产，PNG真无损WebP。
- 开屏恢复浅灰底+右上/左下光晕、103px蓝色Logo、底部标语；2.4秒后进首页，Logo可点击跳过，重新体验重播。iPhone外框/灵动岛保留。
- 自然音源六张首屏卡片恢复原稿播放量/15.0分钟标签；这些为设计示例数据。播放器去掉自创圆球、音色卡片，改为原稿模糊背景+200px圆环/180px封面/40px暂停键，底部05:30初始停止倒计时，暂停冻结、点击计时重置15分钟、到零停止。进入卡片开始播放，退出即停止；桌面试听音量移到手机外说明栏。
- 音源仍为本地合成白噪音，并非森林/雷雨等场景实录；未补入未提供的真实录音。此前柔和/棕噪音UI已移除以遵循原稿，合成器保留能力。
- 浏览器验收：开屏、6卡片、图片完整、实际AudioContext播放/暂停/恢复/返回释放、倒计时冻结/重设、390px无溢出通过，截图已逐页检查。生产构建通过。当前仍为本地未提交/未发布。


## App 演示扩展（2026-11-01，本地未发布）
- 手机外框改为 iPhone Pro 风格：灵动岛、金属边框、侧键和底部手势条；状态栏改深色并避让开孔。初次进入1.8秒品牌开场后到首页，可跳过；重新体验可重播。
- 设备功能增加话筒音效：消原声开关、伴奏音量、六种模式；按Figma节点2032:1210实现，参数仍为模拟，不采集麦克风。
- 自然音源增加原稿首屏六张场景封面（无损WebP），点击进入播放器；Web Audio本地合成白噪音、低通柔和噪音、棕噪音，支持播放/暂停/音量，切换不叠加，离页即停。明确标注为合成试听，尚无森林/雷雨/火车等真实场景录音，其余原稿音源未接入。
- 新增extension.css/useNoise.js和13项原稿资产；发布扫描器先过滤文件扩展名再URI解码，避免JSX文本中的百分号被误解码。
- 原有App流程回归、新增话筒/开场/AudioContext运行与停止/手机无溢出检查通过，桌面及390×844截图已复核，npm run build通过。未做真实手机或人工听感验收；未提交、推送或部署。


## 泛歌 App 交互演示第一版（2026-11-01，本地未发布）
- 用户提供 Figma TtE4PTcpTZYqaS8fJlLJfz 并选择可点击交互演示。独立入口 /app-demo.html，src/app-demo/main.jsx + demo.css + assets.json；未添加到现有作品集导航或修改 Figma 原稿。桌面为手机样机与流程导航，手机按窗口缩放，预留后续 iframe 嵌入。
- 已实现五页：设备首页、模拟搜索发现/连接 H31、设备功能入口、EQ 十段滑杆/四个预设/名称编辑/重置、灯效开关/五模式/色盘指针与键盘/亮度滑杆。设备连接与 EQ 参数均模拟，不连接真实硬件或改变音频。H22 保留展示；账号、矩阵灯光、话筒、自然音源及更多尚未接入，相关入口未开放。
- 从 Figma 高保真 context 与节点导出读取布局和视觉，public/app-demo 存本地图片/SVG；非 WebP 图片使用 Sharp 真无损编码，保留尺寸和透明度。截图只作为 .git/fange-reference 下的比对参考，不作为页面整图；没有临时 Figma URL 运行引用。
- vite.config.js 增加 App 演示构建入口；prepare-release-assets.mjs 扫描第二入口，防止发布裁剪丢失演示素材。依赖未变化。18项既有检查、生产构建与独立浏览器核心流程验收通过；1440×1080 和390×844截屏已检查，无横向溢出、坏图、4xx或pageerror。真实手机及整份 Figma 其余页面尚未验收。
- 同时保留此前用户确认的本地改动：视频制作星空移除；CircularCarousel 滚轮按220ms事件静默分隔手势，一次手势只切一张居中，3秒无操作恢复自动旋转，拖拽/键盘操作后也停3秒。相关构建及滚轮浏览器验收通过，未提交推送或部署。
- 当前仅本地体验，原有页面切换 null.clientWidth/WebGPU尺寸警告尚未修复；本轮演示独立入口无该错误。下一步按用户体验调整并决定何时接入泛歌APP项目详情。诊断脚本、PNG原始下载与截图均在.git内，不提交短期素材URL或本机日志。

## 收工同步与正式站更新（2026-10-31，本节优先）
- 本节汇总最终状态，下面历史段落的“未提交/未部署”仅代表当时状态。WORK新增泛歌品牌VI系统（2022-03-05，19张详情及logo视频），K1日期2026-04-10。Playground入口为工作图片、视频制作、AI视频、其他项目、兴趣爱好，副标题按用户最后要求。
- 其他项目现有10个正式作品、129张详情，使用Collection Surfer及共享居中ProjectDetail，长图缩略导航、点击放大/返回；标题Other Projects放大20%，桌面左对齐菜单、top为页面39.5%，手机保留紧凑布局。
- 最终验证：18项测试通过，npm run build通过（1m03s）；发布清单1412个文件/1111.62MiB，其中运行public素材1273项/1101.98MiB。既有大分包提示仍在。此前桌面详情、返回保留滚动、手机固定预览已检查；新增项目尚未真实手机专项验收。
- 本次同步所有实际运行且尚未纳入Git的素材，包括新增品牌/其他项目，以及此前27个视频与封面；原始PNG、示例图片和output临时产物保留本机，不纳入本次提交或发布。
- 正式发布已完成：代码/素材提交d1d3d93已推送feature/project-showcase，并fetch核对本地远端0/0。OSS sansheng-site本轮上传448文件、跳过964文件，强制更新index.html并修正关键MIME；未删除旧资源，未改DNS/证书/付费资源。
- 正式站https://sansheng.art与https://www.sansheng.art均加载/assets/index-BEoPdNxS.js，与本地构建一致；两域名各11/11站点检查通过（首页、备案、缓存、WASM/WebP/字体/GLB/JS、视频206、404、Spline）。336个本次同步运行文件全部HTTP200且Content-Length与本地相同，主JS及品牌封面2项SHA256比对一致。
- CDN刷新任务33712715639、33712715649，覆盖两域名首页及index.html，共4个URL，均Complete/100%。发布清单1412文件，OSS保留旧版本后的总量不同属正常。
- 正式站浏览器自动回归9/10：首页/视频首帧、备案渲染、滚动进WORK、Playground封面、照片墙92图无损坏、ABOUT、工牌画布及无4xx/5xx均通过；“无控制台错误”未通过，出现TypeError读取null.clientWidth，以及WebGPU 0尺寸depthBuffer纹理警告。交互已走通，但该控制台问题仍需后续定位，不能视为完整浏览器零错误验收。内置浏览器自动控制本轮超时，未做正式站人工视觉复核；真机专项未测试。
- 下一步：优先定位上述页面切换时尺寸读取/渲染资源生命周期问题，再审核真实手机布局、滑动及低端机表现。代码与运行素材已同步；本机原始设计稿、示例资源及临时输出不随Git同步。部署验证日志/清单位于.git/oss-release，仅本机诊断，不提交凭据或日志。


## Other Projects标题定位（2026-10-31，最终要求）
- 最终以用户新框选区域为准：标题与副标题整体左对齐菜单栏，top为页面高度39.5%；保留Other Projects及20%放大字号。先前对齐音乐开关、顶部/底部对齐菜单等定位方案全部被此要求替代。
- 标题使用fixed定位到页面（避免被画廊内容区裁切），ResizeObserver/窗口resize跟随菜单边界；手机保持原紧凑布局，标题仍为absolute、不套用桌面坐标。
- 浏览器当前实测标题块left=329.344px，与菜单left一致；top=494.531px，接近用户框选y=494；宽486.234、高119.313。截图.git/other-projects-heading-marked.png。git diff --check通过，最终定位变更已浏览器验收，尚未重新构建、未部署。

## 其他项目新增H33、E32、F5、K2（2026-10-31，本节优先）
- 用户指定H33_26-05-09_slices、E32_slices、F5_slices，H33重复列出一次，按同一项目只接入一次；随后追加K2_slices。均取自J:/作品集/泛歌项目。依次追加为id7—10，页面名称H33详情（16张）、E32详情（17张）、F5详情（12张）、K2详情（14张）。其他项目合计10个、129张高清详情。
- 新增59张原图均转为真无损WebP（lossless:true/quality:100/alphaQuality:100），保留原尺寸/透明度并核对RGBA像素一致，源PNG保留原目录。首张另出640px无损封面、每张另出160px无损导航缩略图；内容哈希命名。新增4目录h33-26-05-09/e32/f5/k2，122个运行文件，清单otherProjects.json更新。仍复用居中ProjectDetail及缩略预览/点击放大。
- 验证：6项项目及发布检查通过，git diff --check通过。最后构建通过（1m23s，1273项运行素材/1101.98MiB）；122个新URL均HTTP200。浏览器逐项键盘打开H33/E32/F5并返回，详情与缩略图分别16/17/12；K2详情与缩略图均14，画廊数量10。截图.git/k2-project-preview.png（仅诊断，不提交）。本轮未做新增项目的手机/真机专项回归。
- 未提交推送、未部署线上；后续同步包含上述目录WebP及清单、代码与交接。

## 其他项目接入六个正式作品（2026-10-31，本节优先）
- 用户追加要求：六个项目详情已复用主页面ProjectDetail组件，替代初版靠右详情。长图全屏内容区居中、最大1080px，右侧整套缩略导航可拖动，单击原图放大、点击浮层退出及Esc沿用主页面。70张160px无损thumb已生成，清单记录thumbnail路径；共享组件新增可选activeItem/mobileBackLabel和缩略图映射，WORK原项目默认行为不变。其他项目维持PLAYGROUND高亮，不编造日期/摄影署名，手机提供返回其他项目按钮。
- 本次验证：6项项目/发布检查通过，70张thumb的HTTP200，构建通过（59.16s，1151项运行素材/1037.69MiB）。浏览器APP详情宽1080px且在可用内容宽度居中（扣除滚动条），3张缩略图显示；单击放大、点击退出已验证。截图.git/other-projects-standard-detail.png（不提交）；本轮未另做手机/真机回归，未部署。
- 用户提供J:/作品集/泛歌项目下六个目录，按指定顺序接入：泛歌APP（3张）、益蕴普洱_slices（9张，页面名称益蕴普洱）、觅格棠_slices（13张，页面名称觅格棠）、H32详情（14张）、H23详情（15张）、H35详情（16张）。共70张，以自然数字顺序排列。源文件保留原目录，未覆盖或缩小。
- 网站素材public/Playground/other-projects/{fange-app,yiyun,migetang,h32,h23,h35}，原图无损WebP保留分辨率/透明通道，RGBA逐像素核对一致；文件名带源内容哈希。首张另外生成640px宽无损卡片预览，无裁切，高清详情总计111.33MiB。清单在src/components/PlaygroundPage/otherProjects.json，含标题/类别/封面/每张详情尺寸。
- CollectionSurfer增加onSelect，3D卡改可点击按钮并显示项目标题与类别，手机支持点击；减少动态模式为平面可点击卡片。重复缓冲按作品数量自动补齐，六项目循环无须增加假条目。示例JSON不再导入，旧示例文件保留本机、发布清单自动排除。
- 在Playground内展示整套详情，不新增到WORK；返回键从详情回到其他项目，画廊保持挂载但隐藏/禁用交互以保留滚动位置。手机另有“返回其他项目”按钮；未编造项目日期/署名，未添加未提供的视频。
- 已验证：6项项目与发布素材检查通过，git diff --check通过；npm run build通过（1m5s，1081运行素材/1035.43MiB），76个新封面/详情URL均HTTP200。桌面实点泛歌APP详情及返回，通过键盘逐项打开其余5个项目，详情数量均正确；APP原图自然尺寸1570px宽，未缩小。手机固定预览实点APP打开/返回正常，无页面横向溢出；画廊翻动到630px后进入益蕴普洱详情，返回仍为630px。桌面效果截图.git/other-projects-real-preview.png，仅作诊断不提交。未在真实手机测试物理滑动、长时循环或低端机性能。
- 未提交推送、未部署线上；后续同步须包含6个目录的76个运行WebP和JSON/组件代码/交接。原目录PNG不加入Git。

## 其他项目：Collection Surfer（2026-10-31）
- 用户指定Collection Surfer磁吸变体，并确认先用示例图片。组件位于src/components/ui/collection-surfer.tsx，样式为同目录CSS Module，示例列表为collection-surfer-items.json。Playground“其他项目”分支按需加载，保留现有导航/返回。
- 16张素材使用用户给出的CDN示例，原JPG保留在忽略的source-images/collection-surfer；网站使用public/Playground/collection-examples中的无损WebP，原尺寸与RGBA像素一致，JSON记录来源。它们是占位示例，后续需替换为本人包装/UI/详情作品，未部署。
- 动画复用已安装的motion/react（Motion自带Framer Motion兼容API），未重复安装framer-motion，未改package清单；Vite已支持TSX，沿用现有src/components/ui与CSS Modules，无需为此引入shadcn/Tailwind。独立滚动容器替代window滚动，双向重复缓冲；保留magnetic/uplift/simple接口，手机小卡片+原生滑动、不启用悬停吸附，减少动态偏好使用平面网格。
- 检查：项目及发布素材5项检查通过，npm run build通过（1m39s，1021项运行素材/928.56MiB），既有大分包提示保留。桌面实测48张重复缓冲卡全部加载，滚动1100px时track三轴位移为(-440,154,528)。手机固定预览实测48张卡全部加载、内部滚动1440px后三轴位移(-422.4,153.6,528)、页面无横向溢出，返回分类正常。未在真机测试物理触摸、低端机性能或长时间跨循环边界。桌面截图保存在.git/collection-surfer-preview.png（诊断文件不提交）。

## Playground分类调整（2026-10-31）
- AI视频卡片副标题按用户确认设置为“AI唱歌/AI歌曲MV/AI搞笑段子”，桌面/手机共享description。
- 五张入口依次为工作图片、视频制作（TVC/短视频）、AI视频、其他项目（包装/UI/详情）、兴趣爱好（插画/摄影）。原插画入口被其他项目替代，原摄影入口改名兴趣爱好，点击默认进入摄影，通过原有按钮继续切换插画；桌面/手机点击处理均读取category或label。
- 其他项目封面为public/projects/其他项目.png转换的同名无损WebP，1600×800，RGBA像素一致；原PNG保留。其他项目尚无详情素材，沿用分类标题占位页。
- 发布素材4项检查及git diff --check通过；本轮未做浏览器点击和视觉验收，未部署。


## 新增泛歌品牌VI系统（2026-10-31，本节优先）
- 素材更新（用户重新提供整套图片）：当前详情为19张PNG，已全部重新以lossless:true/quality:100/alphaQuality:100转换为同名WebP，RGBA逐像素一致，并重新生成160px无损导航缩略图；引用按1—19顺序，封面/Logo视频保持现有引用。5项项目与发布检查通过，构建通过（41.48秒，1006项运行素材/924.04MiB）；38个详情/缩略图请求HTTP200且返回字节与新文件一致。未做本轮浏览器视觉验收，未部署。此条取代下方初版18张数量记录。
- 用户追加确认：K1项目日期由2023-03-13改为2026-04-10，首页与详情页共享该数据。
- 首页第7个项目，id=6，名称/标题“泛歌品牌VI系统”，副标题“品牌视觉设计”。沿用桌面/手机螺旋与现有详情页，卡槽自动为14个。日期按用户确认更新为2022-03-05。
- 封面 public/projects/泛歌品牌VI系统.png 转同名无损WebP；public/projects/泛歌品牌 内18张PNG按数字1—18排序转同名WebP，保留尺寸/透明通道，RGBA逐像素核对一致；生成160px宽无损详情导航缩略图，原PNG保留。目录内泛歌logo动态.mp4通过现有视频浮层接入，视频封面复用项目封面。
- 简介取自详情首图的“让声音有形”、品牌标志/色彩/辅助图形/版式及包装传播内容。
- 验证：项目与发布素材5项检查通过，npm run build通过（1004运行素材/923.37MiB），38个封面/视频/详情/缩略图URL均HTTP200。内置浏览器自动化连接不可用，未完成本轮桌面/手机点击和视觉验收；请在本地刷新后审核第7项。
- 本次未提交推送、未部署线上；新生成WebP、缩略图与原MP4须随后续同步一起纳入，原PNG保留本机。


## 收工同步（2026-10-28 晚，本节优先）
### 本轮已完成并上线
- **手机端重构**：顶栏改为「双横线（56px，展开成 ±32° 宽 ×）+ 居中 logo（104px）+ 右侧音乐开关」，子页面再加返回键；菜单改为当前页浮层（`rgba(0,0,0,.62)` + `blur(10px)`，四项 25.7px，点空白收起）；WORK 恢复螺旋 WebGL（`variant="mobile"`），简介压在卡片上、序号 70px 居中、`cardScale 0.72` 等比缩小、画布整体上移 50px。细节见下方「手机端顶栏 / 菜单 / WORK 重构」一节。
- **音乐开关**：手机顶栏右侧喇叭图标，与 logo 同一条中线（实测中线都在 30px）。手机默认关闭（`audioOn` 初始值按 `MOBILE_QUERY` 判断），点击后才加载 `/bgm-hq-*.mp3`；桌面默认仍为开启。
- **翻页音效**：手机端保留，改成 3 个 `<audio>` 元素轮换，避免单元素复用后「只有刚进入时有声」。音量未改动（峰值 −11 dB）。

### 两次部署记录（2026-10-28）
- 第一次（`cbd575c`）：dist 1156 项，上传 139 个变更文件；刷新两域名 `/`、`/index.html`、`/三生logo-手机.webp`、`/music/翻页声.mp3`。
- 第二次（`b9cae1f`）：上传 135 个变更文件、966 个跳过；Bucket 合计 **2124 对象 / 1,146,715,151 字节**；只改了带哈希的 JS/CSS，刷新两域名 `/`、`/index.html` 即可。
- 两次都用 `verify-site.mjs https://sansheng.art`，均 **11/11 通过**；线上 `index.html` 引用 `assets/index-CWRmaoTL.js`，与本地构建一致。
- 线上手机实测：音乐开关存在且默认 `aria-pressed=false`、与 logo 中线对齐；WORK 画布 `top=10`（上移 50）、高 784、序号 01/06；进入时不发 bgm 请求；无 console 报错。

### Git 同步注意（重要）
- 本机 **GitHub 直连被阻断**：DNS 能解析，但 443 端口连接超时。本机 7897 端口有代理（Clash Verge 默认混合端口），用一次性参数推送成功：
  `git -c http.proxy=http://127.0.0.1:7897 push origin feature/project-showcase`
- 若想省掉每次加参数：`git config --global http.proxy http://127.0.0.1:7897`（未执行，等你确认）。
- **2026-10-29 补充**：代理链路下 schannel 后端会报 `SSL/TLS handshake failed`，改用 openssl 后端可正常 `ls-remote`／`fetch`：
  `git -c http.proxy=http://127.0.0.1:7897 -c http.sslBackend=openssl pull`
- 本轮推送后本地/远端同为 `b9cae1f`，已用同样带代理的 `git fetch` 双向核实。

### 未验证 / 下一步
- **翻页音效已在真机确认**（2026-10-29 用户实测通过，元素池方案有效）。具体机型/浏览器未记录。
- **真机其余项仍未验收**：触摸手感、刘海安全区、低端机 FPS 没实测；iPhone Safari 未单独验证。
- 桌面未做逐像素回归；手机 320×568、390×844、430×932 三个尺寸跑过截图检查。
- 约 1.6GB 未跟踪素材（`public/视频/`、Playground 新增素材、`public/projects/K1-1.png` 原图）仍只在本机与 OSS，不进 Git。

## 手机端顶栏 / 菜单 / WORK 重构（2026-10-28 晚，随本次部署上线）
### 顶栏与菜单
- 去掉手机顶栏的 SANSHENG 文字、音乐开关、邮箱，改为：左侧双横线按钮（56px 长，展开后两条线 ±32° 交叉成宽 ×，可点区 60×44）+ 顶部居中 logo（`public/三生logo-手机.webp`，无损 WebP，104px 宽，暗底用 `brightness(0) invert(1)` 反白）+ 子页面右侧返回键。顶栏透明悬浮，底下加一层顶部渐隐。
- 菜单不再整屏替换页面：点击后以 `rgba(0,0,0,.62)` + `blur(10px)` 浮层压在当前页上，四项 25.7px（`clamp(22px,6.6vw,30px)`），当前项白色带箭头，点空白处收起。
- `--mobile-top` 由 112px 改为 60px（原值含已删除的导航行高度）。

### WORK 页
- 恢复螺旋 WebGL：`ProjectShowcase` 增加 `variant="mobile"`，手机端挂载同一个 `createCarousel`；平面列表组件 `MobileProjects` 删除。
- 画布铺满整屏，简介压在卡片上（无底色遮罩，仅 `text-shadow` 保证可读），项目序号 70px 居中放在距顶 164px。
- 卡片用新增的 `cardScale` 等比缩小到 0.72。**不要再靠拉远镜头来缩小**：那会把透视压平，卡片会变成没有倾斜的贴片。
- 滑动：`scroll.js` 取位移更大的方向，横滑竖滑都能翻页。

### 声音
- 手机端背景音乐不播放（不创建音频对象）；翻页音效保留，改用 3 个 `<audio>` 元素轮换，避免单元素复用后「只有刚进入时有声」。音量为原文件，未改动。

### 修复
- **手机轻点卡片不跳转**：`pointer.inside` 只在 pointermove 更新，触摸轻点没有 move 事件，`hovered` 恒为 -1。现在 pointerdown 也更新指针位置，pointerup 补一次命中测试。
- **切页黑屏约 8 秒**：详情页几十张图是 `loading="lazy"`，未开始的图 `complete=false` 且在 (0,0) 被判定为「视口内待加载」，`waitForPageReady` 每次等满超时。现在只等已开始加载（`currentSrc` 非空）的图，实测 8.4 秒降到 0.9 秒。

### 未验证
- 真机（iPhone Safari / 安卓）的触摸手感、声音、刘海安全区、低端机 FPS 均未实测；桌面模拟不等于真机。
- 翻页音效「重复滑动无声」按元素池方案改过，尚未在真机确认。

## 收工同步（2026-10-28，本节优先）
- 收工补记：最后一次打开本地网站时浏览器报告 localhost:5173 连接被拒绝，说明开发服务已停止；尚未完成本次手机审核。下次先运行 npm run dev，确认服务就绪后打开 /mobile-preview.html；仅发出打开请求不代表页面已经显示。
- 本次同步范围：整站手机端适配、MobileHeader/MobileProjects、响应式 hook、触摸视频与照片原图交互、插画/视频轻量分支、17项检查、实施清单及固定手机审核入口，代码与本文档一起纳入本次提交。
- 手机审核请打开 http://localhost:5173/mobile-preview.html。它是根目录的本地开发预览页，通过390×844的固定iframe显示本站，避免内置浏览器临时视口恢复后切回桌面；默认Vite生产构建不输出该页。
- 收工复验：17项Node检查全部通过，git diff --check通过，npm run build通过（Vite约64秒；965项运行素材/904.91MiB）。既有大分包提示保留。新增文件和本轮添加行未发现密钥/令牌/私钥、.env改动或本机专用路径配置。
- 规格及代码质量复核通过，手机与桌面浏览器验证范围见下一节；真实iPhone/Safari/安卓触摸、低端设备FPS及刘海区域仍未实测。
- 另一台电脑：先检查工作区，干净时git pull --ff-only并重新读取本节；package.json和package-lock.json未变，依赖已安装时无需重装，缺依赖再npm ci；运行npm run dev，审核手机用上述固定入口，正常网站仍为 http://localhost:5173/。
- 原有344个未跟踪public素材继续保留本机，不混入此次代码提交；其中TVC等大素材的跨电脑同步限制见下方既有记录。dist、node_modules、.git里的构建日志/截图/试转文件不提交。
- 本轮只同步Git，不上传OSS、不刷新CDN、不修改ECS/域名/证书。正式站的最后已记录发布为2026-10-26，10月27日两项动态图及本次手机适配仍需另行发布。下一步由用户继续审核手机布局，确认后再按原OSS/CDN流程发布。
- 当前分支feature/project-showcase；推送是否成功以本轮最终fetch后的本地/远端SHA核验及最终回复为准。

## 手机端适配第一版（2026-10-28，实现记录；未部署正式站）

- 手机审核固定入口：http://localhost:5173/mobile-preview.html。根目录 mobile-preview.html 在 390×844 iframe 内加载本站；浏览器视口覆盖恢复为桌面宽度后，审核画框尺寸仍保持不变。Vite 本地开发服务直接提供此页，默认生产构建入口仍为 index.html，未加入 public 或发布素材。已验证 HTTP 200，并在 1986×1252 外层窗口中显示手机卡片版。

### 已确认的设计与实现
- 用户明确选择**手机端采用轻量平面作品卡片**。WORK 直接复用六个 PROJECTS，纵向展示封面、日期、标题、简介，点击进入原详情，返回后定位刚才的项目；手机端不挂载桌面螺旋 WebGL。
- 共享 `useMobileLayout`：宽度 ≤768px，或宽度 ≤1024px 且高度 ≤500px（横屏）。App 统一挂载 MobileHeader，含品牌/返回、音乐、复制邮箱、横向四项导航；主点击区高 44px；处理顶部和左右安全区域。旧导航、顶栏仅在手机隐藏，SectionTopBar 手机端直接返回 null。
- 首页竖屏铺满背景视频，移动端标题为原生文字，完整缓冲和开屏完成后显示“进入作品”；useVideoScroll 增加单指上滑推进，保留加载门槛，多指与按钮触摸不拦截，清理 RAF/监听。离开开场即卸载 Hero；手机首页点击 CONTACT 会先进入作品页再打开工牌。
- 桌面 ProjectShowcase、ASCII 标题和 SplineScene 按需加载；手机端不预热作品螺旋、不挂载 Playground 机器人/粒子，不创建插画 WebGL 画布。
- ABOUT 改为人物展示区和纵向卡片，全部个人信息/能力/经历文案保留，正文 15px、标题 22px；兴趣以六个可点击入口呈现，原弹卡仍可用。
- 工作/摄影墙手机端固定双列、自然滚动；88 项工作图片及素材引用均未更换。原图浮层支持双指缩放、放大后单指拖动、双击切换；缩放上限按原图/实际显示宽度计算，ResizeObserver 随屏幕尺寸更新。
- Playground 手机端改原生分类封面、视频封面列表与分类返回；TVC 保留 F1 视频+12 张策划图，其他原成片保留。插画原生预览支持左右滑动、按钮/缩略图切换、原图和缩放按钮/拖动；手机原图未增加双指捏合，使用缩放按钮或双击。桌面胶片圆环参数和插画 shader 保留。
- 详情页手机端增加标题、日期及可展开的项目分工说明；长图利用屏幕宽度，视频关闭按钮置于可见区域。CONTACT 工牌容器居中到导航下方。
- `index.html` 增加 viewport-fit=cover 与黑色 theme-color。没有转码/替换素材、安装依赖或修改部署配置。

### 已验证
- 17 项 Node 检查通过（新增单指推进及加载/多指门槛检查）；`git diff --check` 通过。
- 完整 `npm run build` 通过（最新一次 Vite 约 65 秒，965 项运行素材 / 904.91 MiB）；仍有既有大分包提示。
- 主任务浏览器实测：WORK 在 320×740、375×667、390×844、430×932、844×390 均使用平面卡片、无页面横向溢出，四项导航高 44px；1440×900 切回原螺旋，画布 ready=1，无手机顶栏。
- 390×844：ABOUT 人物区及卡片正常、标题 22px；工作墙 88 项、两列坐标 x=16/200，单项宽 164px；原图打开/双击放大/关闭正常；插画无 canvas，切到第2张、原图打开与缩放按钮正常；F1 视频 readyState=4、playsInline、宽390px，12张策划与返回列表正常。
- TG01 平面卡片进入对应详情，返回后滚动位置恢复（TG01 顶部128px、顶栏底部109px）；手机首页 CONTACT 能进入作品并激活，工牌容器 x=0、宽390、高732、top112，导航为 CONTACT。
- 规格与代码质量静态复核均通过。复核发现手机页面的 container-type 会将浮层困在顶栏下方，已仅在手机取消 Playground/详情页的 containment；F1 视频关闭按钮中心 elementFromPoint 实测命中按钮内 SVG，44×44px，可覆盖顶栏。

### 未测与下一步
- 未在真实 iPhone/Safari/安卓设备测试物理触摸、双指捏合、声音策略、低端机 FPS 或横屏刘海；浏览器尺寸检查不等于真机验证。桌面未做逐像素截图回归。
- 本轮仅本地预览，正式站仍是 2026-10-26 版；照片墙 10-27 的两项动态图以及本次手机适配都还未发布。先由用户体验，发布时沿用既有 OSS/CDN 流程。
- 实施清单：`docs/superpowers/plans/2026-10-28-mobile-adaptation.md`。新增 MobileHeader/MobileProjects 与 hook、清单随本次收工一并提交；原有344个未跟踪 public 素材继续保留。

## 照片墙：H22 (10) 换动态图、新增 H10-1（2026-10-27，本节为最新交接）
### 本轮完成
- **H22 (10) 由静态图换成动态图**：源 `J:\作品集\泛歌项目\H22\H22-1027.mp4`（720×960、60fps、4.27 秒）。输出 `public/Playground/渲染拍摄/H22-10-video-rgb-q99.webp`，5,782,662 字节（5.51 MiB）、720×960、256 帧、4.266 秒、无限循环。`images.json` 对应条目改为该文件，`ratio` 由 1.2793 改为 1.3333（=960/720），`useOriginalPreview: true`、`srcSet` 720w，脚本生成首帧 poster `previews/H22-10-video-rgb-q99.4acb0a907388-poster.webp`。
- **新增 H10-1 动态条目**：源 `J:\作品集\泛歌项目\H10\H10-1.mp4`（720×720、60fps、4.04 秒）。输出 `public/Playground/渲染拍摄/H10-1-video-rgb-q99.webp`，4,521,850 字节（4.31 MiB）、720×720、242 帧、4.032 秒、无限循环。条目插在 `H10 (2)` 之后，id/alt 用 `H10-1`（与 F2-1/F2-2 的命名做法一致），`ratio: 1`，poster 为 `previews/H10-1-video-rgb-q99.3558a647c943-poster.webp`。照片墙总数 87 → 88。
- **两段的无损都超限，改用有损 q99**：H22 无损 11,434,852 字节（10.91 MiB）、H10 无损 12,933,824 字节（12.33 MiB），均超过「≤10 秒 → 6 MiB」上限（6,291,456 字节）。H22 由用户在三个档位中明确选择 q99；H10 沿用同一档位（仍在同一上限内），如需更小可改 q96/q92 重转。分辨率和时长均未改。
- 编码参数：`ffmpeg -vf format=rgb24 -c:v libwebp_anim -lossless 0 -q:v 99 -compression_level 5 -loop 0`，显式 RGB 转换避免继承 YUV 色彩矩阵。
- 画质抽查（编码帧与源视频同帧 SSIM All）：H22 0.9961 / 0.9931 / 0.9939（0.1s / 2.0s / 3.9s），H10 0.9983 / 0.9972 / 0.9951。

### 工具变更（重要）
- 项目里原有的 `@ffmpeg-installer/ffmpeg` 是 4.0 版本（2018），**只有单帧 `libwebp`、没有 `libwebp_anim`**，无法生成动态 WebP。已在 `node_modules` 安装 `ffmpeg-static`（`npm install --no-save`），不进 `package.json` / `package-lock.json`、不提交 Git。**换电脑后要转动态图需重新执行一次该安装**，或自行准备带 `libwebp_anim` 的 ffmpeg。

### 验证
- `node scripts/generate-work-previews.mjs` 生成两张 poster，`--check` 通过（动画按时长与 6 MiB 档位校验）。
- `node --test scripts/release-assets.test.mjs` 通过；15 项 Node 测试全部通过。
- `npm run build` 通过（Vite 64 秒，965 项运行素材 / 904.91 MiB）。
- 浏览器实测本地：两张卡先显示 poster，滚进视口后切到动画；动画与 poster 四个请求均 200；H10-1 渲染为 232×232、H22 (10) 为 278×371，比例正确。

### 未完成 / 下一步
- **尚未部署**：线上 sansheng.art 仍是 2026-10-26 的版本，照片墙里还是旧的静态 H22 (10)、没有 H10-1。需要重新 `npm run build` → `upload-to-oss.ps1 -Bucket sansheng-site` → 刷新 `/Playground/` 下这两个新文件与 poster（新文件名未缓存过，可只刷新 `/`、`/index.html` 和这两个动画路径）→ `verify-site.mjs`。
- 泛歌 App 的设计背景文案已起草（UI 分析 + 100 字版本），只存在于对话里、未写入仓库；如果要接到网站上再落文件。

## 主页面文案与日期、K1 卡片图、开屏水彩纯黑与白方块修复（2026-10-26，本节为最新交接）
本节覆盖工作区里此前几轮一直未提交的改动（开屏水彩、菜单与左上卡片缩小 15%、TVC 胶片卡片、动图缩略图预取），这些都已随本次提交进入 Git。

### 本轮完成
- **主页面六个项目文案**：K1 原文案保留；TG01/H26/V3/V1/H22 各按其详情长图里的市场洞察与产品定位新写一段（TG01 三棱灯/40ms 低延迟/三模式、H26「轻松一点，自在聆听」开放式、V3 复古木质双麦、V1 音管+氛围灯空间美学、H22 个性化升级+多色+App）。字数 94–103（K1 为 102），浏览器实测全部排成 3 行、文案块底边均在 494px，与 K1 完全一致。正文颜色 `rgba(255,255,255,0.9)` → `0.6`（与 About 正文同档）。
- **项目日期独立成字段**：`src/data/projects.js` 新增 `date`，`TextOverlay.jsx` 改为读 `project.date`。K1 2023-03-13、TG01 2023-10-17、H26 2024-02-07、V3 2022-10-23、V1 2022-08-25、H22 2025-06-24。用户当时写的是「H23」，主页面第三个项目实际是 H26（H23 只存在于作品图片墙），按顺序应用在 H26 上。
- **K1 卡片图**：`public/projects/K1-1.png`（1600×800）→ `public/projects/k1-1.webp`（799KB），Sharp `{lossless:true,quality:100,alphaQuality:100}`。源 PNG 的 alpha 全为 255，所以输出无 alpha 通道；剥掉 alpha 后 RGB 通道逐字节完全一致。旧 `public/projects/k1.webp` 保留但不被引用，发布清单已自动排除。
- **开屏水彩背景纯黑**：`HeroPage.module.css` 的 `.loading` 背景由 `transparent` 改为 `#000`。此前遮罩透明，视频一拿到 Blob（99%→100%）就从水彩纸片四周透出来，看起来像首页提前出现。现在 100% 之前整屏是纯黑，只剩水彩纸片和百分比。水彩纸片本身保留（用户明确选择「整屏纯黑，保留纸片」）。
- **首页 100% 才出现**：首页入场动画（VISUAL DESIGNER / 页脚）的触发条件由 `ready` 改为 `splashCanFade`，与黑场淡出同时开始，不再在黑底后面白演一遍。
- **修复「有时候刷新只显示一个白色方块」**：根因是 `p5.instance.remove()` 会把 `createCanvas`/`background`/`random` 这些全局 API 从 window 上删掉，而之后 `new p5()` 只重建实例、不会重新安装全局函数，`setup()` 执行到 `createCanvas` 就抛 `createCanvas is not defined`，画布没建出来，p5 自己的 loading 圆环留在空容器里。触发路径是首页被第二次挂载（从作品列表点左上角卡片返回首页），纯刷新复现不到。修法：移除实例后把 p5 脚本标签一起卸掉，下次挂载重新注入（`unloadP5`）；脚本加载失败清缓存重试；纸片在 `onReady`（引擎 setup 末尾）之前保持 `opacity:0`，即使 p5 彻底挂掉也只显示百分比、不会出现白方块。
- **左侧中间大写标签缩小**：WORK / ABOUT / PLAYGROUND / TVC/SHORT VIDEO 由 `0.532cqw` 改为 `0.48cqw`（1440 宽下 7.66px → 6.91px），Scroll 保持 0.532cqw。原因是同字号的全大写标签墨量更重、看起来比 Scroll 大。≤768px 的媒体查询里两个字号已拆开（0.81cqw / 0.896cqw）。详情页的「Role」是首字母大写、视觉本来就齐，未改。
- **随本次提交一并解决的此前未提交项**：各页面菜单与左上角卡片 `scale(0.85)` 且底边对齐 CONTACT 字母底部；TVC/短视频圆环卡片加胶片上下边（`CircularCarousel` 的 `film` 属性）；工作图片墙动图缩略图离视口 300px 开始预取、下载解码完成才播放、滚动不打断；`scripts/prepare-release-assets.mjs` 增加 `/paint/` 保留规则。

### 验证
- 15 项 Node 测试全部通过。其中 `scripts/release-assets.test.mjs` 的超 25MiB 断言由「只有 F1 原片」改为「F1 原片 + `/视频/web/H32-1.mp4`」，如实反映现状，没有为此压缩视频。
- `npm run build` 通过（Vite 56.71 秒，964 项运行素材 / 897.26 MiB，仍有既有大包提示）。
- 浏览器实测（Chrome headless）：六个项目文案均 3 行、无溢出；六个日期随项目切换正确；`/projects/k1-1.webp` 返回 200 且卡片画面已更新；用 CDP 限速到 1.1MB/s 观察开屏，45% 与 99%（视频已就绪）时整屏纯黑、首页标题不存在，100% 且画完后才淡出；连续 3 轮「返回首页」水彩均正常绘制（方差 43）；主动拦截 `/paint/*.js` 时纸片 `opacity:0`、只剩百分比；WORK/ABOUT 实测 6.91px、Scroll 7.66px。

### 已知问题与未测试项
- `/视频/web/H32-1.mp4` 34.9MB，是运行素材里第二个超过 25MiB 的文件。未获压缩授权，保留原分辨率与时长。
- `public/视频/`（TVC 网页版与卡片图，约 707MiB）和 `public/Playground` 下新增的 273 个素材**没有纳入 Git**，仓库总未跟踪体积约 1.6GB。这些是本地素材，正式站通过 OSS 上传获得；换电脑拉取后 Playground 的 TVC 视频会缺文件，需要在原机发布或另行同步素材。
- ~~线上 `/paint/p5.min.js` 仍是 404~~ 已于 2026-10-26 部署完成，见下方「正式站部署记录」。
- 未做移动端、低性能设备与真机 FPS 验收；开屏水彩在低端机上的绘制耗时未测。

### 正式站部署记录（2026-10-26）
- 本机 `~/.ossutilconfig` 已有 OSS 凭据，`ossutil v1.7.19` 在 `%LOCALAPPDATA%\ossutil\`。构建后 `dist` 为 1094 文件 / 906.79MiB，`ossutil sync dist oss://sansheng-site/ --update` 上传 133 个变更文件、跳过 961 个未变文件；Bucket 合计 1981 对象 / 1,124,847,802 字节（含保留的旧哈希文件，未加 `--delete`）。
- CDN 刷新按 URL 逐条提交（`RefreshObjectCaches`，ObjectType=File）：`sansheng.art` 与 `www.sansheng.art` 各刷新 `/`、`/index.html`、`/paint/p5.min.js`、`/paint/p5.brush.js`、`/projects/k1-1.webp`，两个域名各生成一个刷新任务。注意该 API 的 `ObjectPath` 传 JSON 数组会报 `InvalidObjectPath.Malformed`，逐条传单个 URL 正常。
- 验收：`node deploy/oss-cdn/verify-site.mjs https://sansheng.art` **11/11 通过**（首页 200、首页不缓存、WASM/WebP/WOFF2/GLB/JS 类型、视频 Range 206、缺失资源 404、备案号、Spline 场景）。三个新文件线上均 200 且字节数与本地一致：`/paint/p5.min.js` 990372（text/javascript）、`/paint/p5.brush.js` 71789、`/projects/k1-1.webp` 818298（image/webp）。线上 `index.html` 与本地构建同一哈希 `assets/index-BNYXS285.js`，两个域名一致。
- 浏览器实测线上站：`/paint/*.js` 两个请求 200，开屏水彩正常绘制（卡片区域方差 39），100% 后首页出现、无 console 报错；六个项目日期全部正确，`/projects/k1-1.webp` 200 且旧 `k1.webp` 不再请求。

### 下一步
- ~~重新部署正式站~~ 已完成（见上方部署记录）。后续每次发布仍按同样流程：`npm run build` → `upload-to-oss.ps1 -Bucket sansheng-site` → 对 `/`、`/index.html` 及所有同名替换的素材逐条刷新 CDN → `verify-site.mjs`。
- 如需要，把 `public/视频/` 等大体积运行素材纳入 Git 或另建素材同步方式；当前只在原机与 OSS 上完整。
- 待用户验收线上观感：开屏水彩、首页出现时机、六个项目文案与日期、K1 新封面。

## 构建会因清空旧 dist 崩溃（2026-10-25，E: 盘，发布前必读）
- 拉取确认：本地与远端都在 `de45bfe`，工作区干净，`git fetch` 无更新。15 项 Node 检查全部通过。
- 现象：`npm run build` 连续崩溃，退出码 `-1073740791`（0xC0000409），日志停在 `transforming...✓ 1171 modules transformed.` 之后，没有任何报错文本，事件日志里也没有 Application Error 记录。
- 排查结论：不是 Node 25.2.1 / Vite 8.0.15 / rolldown 原生模块本身的问题——原生绑定能正常加载（78 个导出），空目录最小工程构建 36ms 成功，加 `--outDir dist-probe` 构建完整成功（6.33s）。崩溃发生在 `vite:prepare-out-dir`（`--debug` 计时占 21%），也就是**清空已存在的 767MB / 1066 文件 dist 目录**这一步。把 `dist` 改名后再跑 `npm run build`，1.61s 通过。
- **发布前必须先处理 dist**：先 `Rename-Item dist dist-old`（或删掉）再 `npm run build`，否则在已配置电脑上会撞同一个崩溃。别因为崩溃就重装依赖、降级 Node 或改 vite.config。
- 复现结果与 2026-10-24 交接逐项一致：发布集合 936 项 / 722.59MiB；dist 1066 文件 / 732.11MiB；首页引用 `assets/index-Dsjb--_J.js`；index.html SHA256 `EE7AD63D18233237127FEAA1B0BB7D12915C16A5912B033F7B33BD738830650A`；`bgm-hq-f482aab3a43e.mp3` 4,263,574 字节；17 张插画齐全。
- 构建会改写 `docs/runtime-assets-report.json`，已恢复到已提交状态；临时 `dist-1024-bak` 已删除；工作区干净。`dist/` 已被 .gitignore 覆盖。
- **本机依然没有 OSS 凭据**：无 ossutil、无 aliyun CLI、无 `~/.aliyun/config.json`、无 ALIBABA/ALIYUN 环境变量。因此本轮没有上传、没有刷新 CDN、没有改动线上，正式站仍需在已配置电脑上发布。
- 本地预览：`npm run dev` 只监听 IPv6，用 `http://localhost:5173/` 访问，`127.0.0.1:5173` 连不上。

## 待在已配置电脑发布正式站（2026-10-24，本节优先）
- 用户要求更新正式站；本机未安装ossutil/aliyun，也没有标准OSS/阿里云配置文件或对应凭据环境变量。未进行上传、DNS变更或CDN刷新。用户已明确选择改用之前已配置的电脑发布，因此本轮先将已确认代码、54个新运行素材（17张插画完整图、36张预览和1个压缩MP3）、测试与交接一起提交推送，正式站目前仍是上一轮版本。
- 待发布内容：开场完整视频下载+首帧准备后再启用滚动，真实进度条；17张无损插画及入口新封面；背景音乐正常音量0.6及4.26MB最高质量VBR版。以下旧节未提交等表述仅代表当时状态，以本节和本次最终回复核验为准。
- 复验：15项Node检查通过；最近完整构建通过（Vite5.48秒，发布public集合936项/722.59MiB）。本机dist清单已生成（1066文件/732.11MiB，额外含打包assets），首页引用assets/index-Dsjb--_J.js，index.html SHA256 EE7AD63D18233237127FEAA1B0BB7D12915C16A5912B033F7B33BD738830650A。另一台电脑应重新构建和生成自己的校验清单，不依赖本机.git中的临时产物。
- 到之前的电脑：先确认工作区干净，git pull --ff-only并重新读本节；依赖未变化，无需例行重装，缺依赖时npm ci。然后npm run build → node deploy/oss-cdn/make-manifest.mjs → powershell -ExecutionPolicy Bypass -File deploy/oss-cdn/upload-to-oss.ps1 -Bucket sansheng-site。沿用本机原有凭据，不把密钥发聊天/提交Git，不重新创建Bucket、证书或修改DNS。不传-Delete，保留线上旧哈希文件方便回退及兼容旧页面。
- 上传后对sansheng.art和www.sansheng.art的/及/index.html执行CDN URL刷新；新插画和音乐文件名含哈希，无需刷新旧素材路径。核对线上HTML/主JS与新dist一致、17插画清单与新音乐存在、视频缓冲及音乐开关实际可用，再执行node deploy/oss-cdn/verify-site.mjs https://sansheng.art核验状态/MIME/Range/缺失404。没有线上验收结果前不能宣布发布成功。
- 本轮不含Git提交远端分支的部署自动触发；Git同步成功只表示另一台电脑可取得完整待发布内容，不表示正式站已更新。ECS回退站点、现有域名/HTTPS不动。

## 背景音乐高质量压缩（2026-10-24，本地未发布）
- 用户授权尽量不影响音质地压缩背景音乐。原public/bgm.mp3保留不覆盖，320kbps MP3、44.1kHz立体声、148.124989秒、6,569,596字节。试转LAME VBR q0和q2，优先音质选择最高质量q0：public/bgm-hq-f482aab3a43e.mp3，4,263,574字节（4.26MB/4.07MiB），少35.1%，平均音频约230kbps；采样率/声道/时长相同。去掉封面图及非播放元数据，不裁剪、不增益处理。
- 这是从MP3再编码的有损压缩，不宣称无损或已做主观盲听。q2候选3,115,176字节仅放.git/iis-release，不接入。App三个播放路径改为新文件名避旧缓存；正常音量0.6、开关/视频联动逻辑保留，尚未改为视频缓冲后再下载音乐。
- FFmpeg完整解码无错误；本地Chrome验证新版本首次交互后正常播放、音量0.6、Off暂停/On恢复；4项发布资源检查通过且原bgm.mp3保留本地但不进入发布集合，npm run build成功（Vite5.48秒）。本轮未提交/推送/上传OSS或刷新CDN。下次同步需包括新MP3、App.jsx与发布测试，其他未提交插画/开场缓冲改动继续保留。

## 背景音乐恢复（2026-10-24，本地未发布）
- 用户授权恢复正常音量，App.jsx中audio.volume由0恢复为此前约定的0.6。浏览器验证首次点击后不静音且播放时间前进，关闭音乐暂停、开启音乐恢复；生产构建通过（Vite5.67秒）。其他未提交工作均保留，本轮未提交/推送/发布。
- bgm.mp3实测6,569,596字节（6.57MB/6.27MiB）。当前沿用页面打开即尝试静音播放、交互后取消静音的逻辑；虽然preload=none，play()仍会启动下载，与开场视频并发使用带宽，但音乐不参与视频加载门槛。已向用户说明可改为视频完整缓冲后再加载音乐，尚未实施该额外策略或重编码音乐。

## 插画全量更新为17张（2026-10-24，本节为最新工作区状态）
- 用户指定目录E:/vibe code/Personal portfolio website/public/插画中恰好17张PNG，按文件名自然编号1–17替换原12张插画。接入public/Playground/插画/插画 (N).<源SHA256前12位>.webp；categoryImages.json更新17条，插画入口封面用新版第1张，其余摄影25项与四个入口封面数据不变。旧插画和原始PNG保留，不删除源目录内容。
- Sharp使用lossless:true,quality:100,alphaQuality:100转换，不缩小原图/不裁切；17张输出逐张解码RGBA与原PNG逐字节完全一致。原始分辨率按各图保持（竖图1792×2400、1536×2752；横图2752×1535/1536、3000×1200、3000×2017等）。17张完整WebP合计82,889,238字节/79.05MiB。
- 沿用MorphGallery完整图像contain效果、缩略图条和点击原图功能。生成34张640/1280px无损预览（缩略图合计9.90MiB）及2张入口封面预览；同一内容哈希名称避免旧缓存。原尺寸图17张、新预览36张均需下次收工一并提交；旧图已不被插画入口或清单引用，发布裁剪会排除。
- 验证：17项插画/25项摄影及5项入口预览check通过；4项发布素材测试通过；npm run build通过（Vite6.02秒，936运行素材/724.79MiB，仍有既有大包提示）。本地Chrome验证17个缩略图全部完成、17张原图HTTP200、切到第17张并打开原图成功、无pageerror，画廊截图已实看。没有改动画廊布局、背景视频缓冲改动或其他页面。
- 本轮仅本地更新，未提交/推送/上传OSS或刷新CDN，之前完整缓冲视频的未提交改动继续保留。下一步体验本地插画，按需同步及按OSS/CDN流程发布。转换/像素比对报告、浏览器脚本和截图在.git/iis-release，不提交；构建造成的本机runtime-assets-report差异已恢复原已提交版本。

## 开场改回完整缓冲后滚动（2026-10-23，本节为最新工作区状态）
- 用户实测首次打开背景视频边下边滚卡顿，明确要求等视频完整加载后再启用滚动，前置进度条用于缓冲。本轮仅修改本地预览，未上传OSS、刷新CDN、提交或推送；下面正式站版本记录仍为已部署状态。
- useIntroVideo通过fetch流完整读取原11.2MB视频，按Content-Length计算0–99%的下载进度；完整字节收到后生成Blob URL，待该video元素loadeddata准备好首帧才显示100%/ready。没有Content-Length时显示不定进度，仍等完整下载。保留原视频画质，不依赖canplaythrough预测作为完整下载依据。
- HeroPage在完整缓冲、首帧就绪及原1.4秒最短开屏时间均满足后才调用onReady启用滚动。下载时不显示跳过按钮；网络/视频错误或连续30秒没有进展时显示失败说明和可点击的进入作品按钮，滚动保持禁用。超时随实际下载进度重置，避免慢网下载仍有进展却被固定总时长中断。
- 当前页面会话保留一个已下载Blob供返回首页复用，重新挂载的video仍等首帧准备；卸载取消请求和事件、停止视频。刷新/关页后由浏览器回收Blob；HTTP缓存仍按服务器规则处理。
- useVideoScroll对完整Blob不再受解码器尚未填满的buffered时间区间限制，其他流式URL仍维持缓冲边界；滚轮灵敏度/插值、幕布过渡、分包、简介、工牌和其他素材均保持。
- 验证：15项Node检查通过，npm run build成功（Vite 5.82秒，921运行素材/683.24MiB，仍有既有大分包提示）。本地Chrome自动测试拦住视频响应时滚轮不移动视频且进度条保持；放行完整视频后使用Blob，滚轮推进到3.50秒且没有新增视频网络请求；加载失败的跳过按钮通过可点击检查。没有保证完整缓冲能消除所有设备解码/GPU卡顿，未测公网冷缓存/手机FPS。
- 验证脚本/截图在.git/iis-release/check-intro-buffer.mjs、intro-buffering.png和intro-buffered-ready.png，不提交。构建产生的本机runtime-assets-report差异恢复到原已提交版本。下一步由用户体验本地效果，再按最新OSS/CDN发布流程更新正式站。

## 正式站已切到 OSS + CDN + HTTPS（2026-10-23，本节为最新交接）

### 本轮完成
- 黑场过渡改成幕布式：整块黑色从视口下方升起盖满（500ms）→ 应用页面切换 → 等新页面就绪 → 停留 150ms → 幕布自上而下降回视口下方（500ms）。状态机 `veilPhase: idle → cover → reveal → idle`，`idle` 与 `reveal` 终点重合，收起无跳变。实现见 `src/App.jsx` 的 `runTransition` 与 `src/App.module.css` 的 `.veil/.veilCover/.veilReveal`。
- Playground 画廊入场动画改为「幕布完全退去后」才触发：`PlaygroundPage` 新增 `revealed` 属性（由 `App` 传 `veilPhase === 'idle'`），`AccordionGallery entranceActive={active && revealed}`。实测画廊开始滑入比黑场结束晚 13ms。
- 机器人「三生」贴花的真实原因已查清并解决：Spline 2.0 的 `createCustomMaterial` 只在 WebGPU 后端可用，而 WebGPU 只在安全上下文（HTTPS/localhost）存在。HTTP 下退回经典 WebGL，贴花被兜底分支跳过（`logoState=skipped-classic-webgl`）。**上 HTTPS 后自动恢复**，实测 `logoState=attached-141`，未改任何 logo 代码。`robotLogo.js` 增加了一行 `dataset.logoError` 便于以后排查。
- 正式域名上线：新增 CDN 加速域名 `sansheng.art`、`www.sansheng.art`（源站 OSS `sansheng-site`，端口 443），配置 gzip / 缓存 TTL / TLS1.3 / IPv6 / CC 防护；`@` 与 `www` 的 DNS 由 A `121.196.193.142` 改为 CNAME 指向 CDN。
- 证书：Let's Encrypt，DNS-01 验证（阿里云云解析 API），acme.sh 在本机签发，一张证书覆盖 `sansheng.art` + `www.sansheng.art`，有效期 2026-10-23 → **2027-01-21**。已用 `SetCdnDomainSSLCertificate` 上传到两个 CDN 域名并开启 HTTPS。RAM 用户没有数字证书服务权限，控制台免费证书入口也受 CA 政策调整影响，因此走自签 Let's Encrypt。
- 修复 OSS 字体 MIME：`upload-to-oss.ps1` 的 `$metaMap` 补上 `.woff2 → font/woff2`、`.woff → font/woff`；并对两个域名逐个刷新了 264 个字体 URL（目录级刷新对部分边缘节点不生效，需要按文件 URL 刷）。

### 验证结果（真实边缘节点）
- 首页 200、`Cache-Control: no-cache, no-store`、引用 `assets/index-BqtRniuG.js`，与本地 dist 一致。
- 视频 Range 返回 206；gzip 生效；缺失资源返回 404 不回退首页。
- MIME：wasm `application/wasm`、glb `model/gltf-binary`、splinecode `application/octet-stream`、webp `image/webp`、woff2 `font/woff2`、mp4 `video/mp4`。
- 浏览器（HTTPS + 无代理直连边缘）：安全上下文 ✅、`navigator.gpu` ✅、开屏→主界面 ✅、PLAYGROUND ✅、`logoState=attached-141` ✅、无控制台报错。
- `node deploy/oss-cdn/verify-site.mjs` 在 DNS 未生效阶段对旧 ECS 跑过 11/11；切到边缘后各项人工复核通过。

### 已知问题 / 未测试
- **本机代理仍有旧 DNS 缓存**：切 DNS 后本机 `sansheng.art` 仍解析到 `198.18.0.65`（旧 ECS），本地看到的是旧站点。权威 DNS（阿里 DoH）已返回 CNAME → `58.218.208.33` / `58.218.208.20`。需重启代理/VPN 客户端或换网络验证。**没有在用户自己的浏览器里完成正式站验收**，属于未测试项。
- 切 HTTPS 后机器人从经典 WebGL 切到 WebGPU 渲染。只在无代理直连的 Chrome 上验过画面正常，**未测试移动端、Safari（无 WebGPU，贴花会缺失）和低端 GPU 回退**。
- 「HTTPS 安全加速」是增值计费项（按 HTTPS 请求数后付费），账单会多一项，量级很小。
- 证书 90 天到期，**续期尚未实测**；续期命令写在 `deploy/oss-cdn/README.md` 第 11 节。
- 未做 FPS、冷缓存、移动端与长期稳定性测试。

### 部署与回滚
- 线上版本 `index-BqtRniuG.js`；构建方式 `npm run build` → `powershell -File deploy/oss-cdn/upload-to-oss.ps1 -Bucket sansheng-site`。
- 回滚：把 `@`、`www` 改回 A 记录 `121.196.193.142`，ECS 站点与 Let's Encrypt 证书仍在运行，未做任何降配或删除。
- `test.sansheng.art` 保留，仍未开 HTTPS。

### 本次提交范围说明
- 提交：`src/**` 相关改动、`scripts/prepare-release-assets.mjs`、`AGENTS.md`（`--covers` 说明）、新增 `deploy/oss-cdn/`、新增 `public/spline-runtime/`（6 个自托管 wasm，5.7MiB，Spline 运行时必需）。
- `docs/runtime-assets-report.json` 每次构建都会被本机未引用素材改写，已恢复到已提交状态，未提交。
- 未提交（保留本机）：`public/Playground/**` 与 `public/about/**` 下的原始 PNG/JPG（站点引用的是已跟踪的 `.webp`）、6 个旧哈希的预览图（与新哈希版本重复且未被引用）、`public/10月3日(8)-smooth_x264.mp4`（未被引用）、`_diag-broken.mjs`（调试脚本）。
- 提交前检查：新增文件未发现密码、令牌、私钥、签名 URL 或本机绝对路径配置；acme.sh 的凭据文件写在仓库外并已删除。

## 收工同步（2026-10-23，本节为最新交接）
- 本次同步范围：TVC简介及位置、首页ICP备案链接、ECS正式上线/Let’s Encrypt部署脚本、首帧视频加载、页面按需分包、工牌预热与加载提示、静音不下载BGM、IIS压缩与缓存、保留公开绑定的版本切换及补丁构建辅助脚本。以下各节按时间保留，旧节“未提交/未部署”仅为当时状态，不代表当前状态。
- ECS当前公开版本仍为e1022a1（部署标识，不是Git提交号），https://sansheng.art/及www均已上线；本轮仅整理文档与提交推送，不重新发布、不修改DNS/证书/安全组。实际部署和公网测量证据见下一节。用户选择先体验当前优化版，暂不开通CDN/OSS或新增付费服务。
- 收工复验：npm run build成功（Vite 5.46秒），915项运行素材/677.62MiB；10项Node测试全部通过；deploy/iis全部PowerShell脚本语法解析通过。仍有既有大于500kB分包提示，不表示构建失败。未新增手机冷缓存、FPS或长期稳定性实测，证书自动续期尚未经历实际到期验证。
- 构建重写的docs/runtime-assets-report.json仅反映本机未引用素材差异，已恢复原已提交报告；源码、实际运行素材及发布集合不受影响。不提交dist、node_modules、.git内日志/截图/上传包、签名URL或凭据。本次待提交文件未发现密码、令牌、环境文件或本机专用路径配置。
- 下一台电脑：确认工作区干净后git pull --ff-only，重新读取本节，再npm run dev。依赖清单未改变；缺少依赖时npm ci。后续页面继续本地修改→预览→检查→新release→保留五条绑定切换→公网验收，旧版本保留可回退。备案和HTTPS无需为普通内容修改重做；同名未哈希图片缓存一小时，需立即更新时换文件名。
- 本节与全部已确认代码一并提交至feature/project-showcase；是否推送成功以本次最终回复中fetch后本地/远端SHA一致的核验为准。Git同步不等于再次部署，也不包含浏览器登录状态或运行中的本地服务。

## 首次访问性能优化已上线（2026-10-22，本节优先）
- 用户反馈首次访问慢、螺旋卡片/工牌/ABOUT背景加载慢；已授权优化，并明确选择先体验当前ECS优化版，暂不开通CDN。本轮没有开通付费产品、OSS、CDN或修改DNS/证书。
- 当前公开站点版本为e1022a1，目录C:\sites\sansheng\releases\e1022a1。该标识是部署版本，不是Git提交号；从775f457源码加工作区补丁构建。旧775f457和c56b489保留，站点五个HTTP/HTTPS/环回绑定、证书和续期任务保留。
- useIntroVideo改为浏览器原生视频URL/HTTP Range加载，首帧loadeddata后可操作，取消完整11.2MB下载为Blob的前置条件；15秒仍失败时显示进入作品按钮。加载时也可跳过开场进入作品。没有改动视频文件或降低视频画质；未缓冲位置的滚动seek仍取决于网络，不能保证任意网络下无等待。
- App将AboutPage、PlaygroundPage、ProjectDetail改为按需分包；开场首帧就绪后预热螺旋场景和六张封面，取消无关机器人提前挂载。机器人进入PLAYGROUND才加载。音量仍为0，静音期间不再下载/播放6.57MB背景音乐；将来恢复音量后仍按原开关播放。
- CONTACT悬停/键盘聚焦预热工牌模块；第一次点击时显示模块/模型加载提示，避免空白等待。浏览器验证工牌实际弹出、opacity=1/running=true；ABOUT背景加载完整3440×1440；原简介和ICP备案号保留。素材、视觉布局、物理动画参数未改。
- IIS静态与动态压缩已启用，JS/CSS/JSON/WASM/SVG允许gzip；dynamicCompressionBeforeCache=true保障尚未形成静态压缩缓存时的首请求。只启静态压缩时曾观察到部分请求返回原文件，因此没有仅凭配置成功声称完成；后续用全新query地址实测三项gzip均通过、解压字节与本机构建完全一致。
- 公网实际传输：首屏index-2d6gcFtK.js为278,546字节（原1,303,348，少78.6%）；LanyardBadge-4Q2CKiMG.js为943,715（原2,574,343，少63.3%）；physics-CLy2MFto.wasm为585,363（原1,569,588，少62.7%）。这些是传输字节降幅，不是FPS或总体加载速度提升承诺。
- 缓存：首页no-cache；带内容哈希的assets为public, immutable,max-age=31536000；其余未哈希资源max-age=3600。同名替换原图可能在一小时内命中旧缓存，需即时更新时换文件名并更新引用；不对未哈希素材设置immutable。新发布目录合入旧版哈希assets以兼容已打开旧页面。
- 本机及服务器8项相关Node检查通过，构建通过；IIS验收1103公开文件、首页200、缺失404、视频Range206。服务器先构建后配置时曾因未载入Microsoft.Web.Administration程序集而中断，修正后成功，未误重复构建或覆盖现有版本。
- 云助手记录：构建t-hz070tgj8govqww（构建成功、配置阶段失败）；切换验收t-hz070tgocic1v5s（成功）；预热t-hz070th1yltd8n4（186个资源）；压缩诊断t-hz070thg39zhc00；动态压缩修正t-hz070thtrjklngg（成功）。补丁3段及运行日志在.git/iis-release，服务器补丁源文件备份在incoming/pre-perf-source。
- 后续更新：activate-loopback-release.ps1新增-AllowPublicBindings，验证恰好五个允许的绑定及切换前后证书信息不变，失败回滚旧目录。本次该分支已实际执行通过。新增build-source-patch.ps1用于基于服务器已有源码应用SHA256验证补丁并构建独立目录，泛化版本仅语法检查；不要将其当作已在所有输入下实测的自动发布平台。warm-compression.ps1作为后续预热辅助脚本，使用动态匹配的资源名。
- 仍待实测：用户本机/手机冷缓存、不同网络、长期稳定性与实时FPS；没有量化真实新访客的完整首屏时长。CDN尚未接入；用户选择先体验本轮结果。所有本轮修改仍在工作区，未提交推送；下次收工需一起同步，不漏掉此前简介、备案号与部署脚本。


## 正式上线推进（2026-10-22，本节覆盖下方旧服务器状态）
- 已在阿里云备案订单中核实：sansheng.art 管局审核通过，网站备案号为湘ICP备2026048639号-1；仅记录公开域名与备案号，不保存证件、地址、手机或备案数据码。
- 首页 FooterInfo 已添加备案号并链接工信部网站；TVC 简介两文件继续保留。本机完整构建通过，915 项运行素材/677.62MiB，仍有既有大包提示。
- ECS 预检查 t-hz070t9kotijp4w：旧站 c56b489，仅 127.0.0.1:8080，C 盘可用约23.85GiB，无已安装域名证书。
- 新源码下载 t-hz070tciwdz7v28 成功，提交775f4575a98a5bc853ec70035a809080b2256359，1316 ZIP条目，归档SHA256 D072285AB240203F22813D16F5D8E530E9D25F6E07B25B51BD00DBDEFFD08DDB。第一次签名下载地址返回404，刷新并禁用缓存后验证200并成功下载；不要重用旧临时地址。
- 四文件补丁（TVC简介两文件、FooterInfo两文件）用gzip/base64单独下发并逐文件SHA256核验；服务器构建版本不是纯775f457，必须保留这些补丁。补丁摘要与命令保存在.git/iis-release，不包含证件信息。
- 补丁保存任务 t-hz070td5iy5p62o 成功；构建 t-hz070tdbcoisjk0 Exit0：RELEASE_BUILT version=775f457 files=1037 bytes=720505749；Node v24.19.0，npm ci，发布资源测试和构建通过。
- 验收任务 t-hz070tdrh1e01kw 已输出 HOMEPAGE_OK status=200、VIDEO_RANGE_OK bytes 0-1023/11201643、IIS_LOOPBACK_VERIFIED version=775f457 files=1036 missing=404。站点已切换C:\sites\sansheng\releases\775f457；旧版c56b489保留。该任务最终Exit0，官方win-acme 2.2.9.1701下载与SHA256校验通过并输出WIN_ACME_READY。
- 用户已明确确认公开网站及接受Let’s Encrypt订阅协议。根域名/@和www的A记录均已指向121.196.193.142，安全组新增80/443入站规则（0.0.0.0/0），服务器新增仅80/443的Windows防火墙规则；未修改其他端口规则。
- 新增publish-domain.ps1与issue-letsencrypt.ps1，已由云助手任务t-hz070te3jc0yyo0执行，Exit0。IIS保留127.0.0.1:8080，新增两个域名各自的80/443绑定，HTTPS为SNI sslFlags=1。没有新增费用或购买阿里云测试证书。
- Let’s Encrypt证书CN=sansheng.art，覆盖sansheng.art和www.sansheng.art，Issuer YR2，指纹46E75F1A71E7FBF6492918F73C477D144D07DE4F，到期2027-01-20 21:27:07（北京时间）；配置win-acme每日检查续期任务，首次下一次执行2026-10-23，状态Ready；尚未经历实际到期续期，不能说续期已实测成功。工具目录必须保留，源站80端口及HTTP-01验证能力必须保留。
- 最终审计t-hz070tektcq7xmo Exit0，输出FINAL_DEPLOYMENT_AUDIT_OK；已在服务器incoming保存release-775f457-files.json，共1037个文件SHA256基线。公网curl普通域名及指定ECS IP的严格TLS校验都200；www HTTPS200，F1视频Range206/1024字节，JS MIME和nosniff正常。
- 浏览器正式站https://sansheng.art/实看：首页及ICP备案链接正常，滚轮进入作品页正常，Playground机器人和画廊正常，TVC简介保留。首次机器人动态模块请求曾报Failed to fetch，服务器对应文件200；刷新后正常渲染且无新增同类错误，记录为一次加载失败，不宣称已经做了代码重试修复。未做移动端/FPS/长期稳定性测试。
- HTTP目前仍可访问，尚未配置HTTP强制跳转HTTPS；正式对外分享https://sansheng.art/。未来换版本要保留现有五个绑定与续期任务，不能直接运行仍限定环回绑定的activate-loopback-release.ps1；先扩展该脚本的绑定检查或使用保留绑定的更新流程。源码+4个工作区补丁是本次实际版本，相关改动尚未提交推送。


## ECS 更新进行中（2026-10-22，E: 盘，本节优先于下方各节）
- 本轮从 9454a21 快进到 775f457（`优化照片墙动态素材与滚动播放并更新交接`）。拉取时先清理了 30 分钟前的陈旧 `.git/index.lock`（0 字节、无 git 进程），随后 fetch 因代理链路抖动重试一次成功；工作区两处未提交改动（`PlaygroundPage.jsx`、`PlaygroundPage.module.css` 的 TVC 标题文案块）全程保留，未被覆盖。未执行 reset --hard 或强制推送。
- 本机复验：11 项 Node 测试全通过；`generate-work-previews.mjs --check` 通过，工作图片 87 项、动态图 8 处、引用缺失 0、poster 合计 1,558,674 字节（1.49MiB），与上方交接一致。8 处分别为 TG01 (5) 无损、TG01 (6)/F2-1/K1 (2)/K1 (6)/H31 (4) q92–q96、F2-2 q96、H12-2 q93。
- 注意：在本机运行 `--check` 会按本机 public 清单重写 `docs/runtime-assets-report.json`（本机 1017 个 public 文件，另一台机器 1142 个，差的 125 个是未引用试转文件）。发布集合不受影响（仍 915 项 / 677.62MiB），已把该报告恢复到已提交状态，没有把本机清单差异提交进去。
- 部署脚本已参数化，不再写死 c56b489 与 1021 条清单：`download-source.ps1`/`build-downloaded-source.ps1` 必须传 `-Commit`（版本目录取前 7 位）；`activate-loopback-release.ps1 -Version` 改为逐项枚举版本目录做 IIS 验收，不再依赖本机清单；`verify-release-manifest.ps1 -Version [-Generate]` 可从服务器版本目录反向生成清单；`receive-release.ps1 -Version -ArchiveSha256 [-PartCount]` 仅用于上传打包流程。6 个脚本语法检查通过，README 已补参数说明。**这些改动尚未提交，也尚未在服务器上执行过。**
- 已为 775f457 准备三步云助手命令（存于 `.git/iis-release/`，未提交）：`cloud-assistant-1-download-775f457.txt`（2624 字符）、`cloud-assistant-2-build-775f457.txt`（6749 字符）、`cloud-assistant-3-activate-775f457.txt`（5194 字符），均在 18432 字符编辑器上限内并通过 PowerShell 语法解析。命令 1 含磁盘预检（C 盘不足 6GB 直接中止），curl 超时放宽到 7200 秒（约 1.3GB 源码在 3Mbps 下接近 1 小时，原 3600 秒不足）。
- 下载链接为 GitHub codeload 短期签名地址，只写入 `.git/iis-release/archive-url-775f457.txt`，不进聊天记录、不进 Git、不下发到服务器脚本文件以外的地方。web.config 未改动，SHA-256 仍为 d3e5bdbf6a7c5e68afc4b39576c4bab00e645b94b9a2a17ba89a68670052e7b8，base64 往返校验字节一致。
- **当前状态：ECS 侧尚未执行任何命令，服务器仍为 c56b489，站点仍仅绑定 127.0.0.1:8080。** 本轮不绑定域名、不改安全组、不开放公网。执行结果以三步实际输出为准，完成后回填本节。

## 最新收工交接（2026-10-22，优先于下方各轮历史状态）
- 本轮基线9454a21，分支feature/project-showcase。本次同步包括本日素材新增/压缩、按时长分档规则、照片墙滚动减负、生成脚本、回归检查与交接；依赖清单未变，没有安装或升级依赖。下方各轮“尚未提交/未完整构建”等是当时记录，本节验证结果覆盖这些历史状态；实际提交号和推送结果以聊天末尾fetch核验为准。
- 工作图片当前87项、8处动态图：TG01 (5)5.54MiB无损、TG01 (6)2.99MiB、F2-1为14.72MiB、F2-2为12.18MiB、K1 (2)2.90MiB、K1 (6)1.76MiB、H12-2为5.63MiB、H31 (4)4.63MiB。最终文件以images.json中rgb-lossless/rgb-q92/q93/q96引用为准，所有8张最终动画和8张无损首帧poster一起纳入Git；原图/动态预览复用同一动画文件。
- F2-1/F2-2在TG01最后一张之后依次排列；H12-2在H25 (8)之后；H31 (4)保持原槽位，改为H31-1视频动画。K1 (1)继续静态，TG01 (5)保持无损质量回调，不要恢复q92小文件版本。动态图实际总时长不超过10秒（含10秒）上限6MiB，超过10秒上限15MiB；8处均通过检查。
- 照片墙播放策略：滚动时显示无损首帧，停滚160ms后只播放可见动态图；离屏、标签隐藏和原图弹窗打开时墙内动画暂停。原生滚动、现有图片顺序、悬浮和原图缩放拖动保留。新增animatedImages.js及test.mjs；更新动画后仍运行generate-work-previews.mjs生成哈希绑定poster与清单，再用--check校验。
- 本次收工重新验证：11项Node自动检查、87项工作图片/12项插画/25项摄影/5项封面预览check全部通过；8张动画按实际时长/字节分档通过，8张poster与源首帧RGBA逐像素一致。npm run build完整通过（Vite45.67秒），发布清单915项/677.62MiB；只有既有大于500kB分包提示，没有构建失败。提交前检查未发现密码、令牌、环境变量文件、本机绝对路径配置或临时产物混入本次文件清单。
- 未验收/已知限制：没有浏览器实时FPS、低性能设备和移动端体验验收，需继续实看滚动流畅度；WebP换静帧再切回可能重新起播。H31彩色灯带局部仍可能有块状/色度差异，已在6MiB预算下选q96，不能声称完全无损。TG01 (5)既有0ms延时帧未改，尚未实测浏览器归一化差异。背景音乐仍为0，项目结束再恢复0.6。
- 用户最新提供的部署进展：ICP备案已通过，公安备案审核中。仍为已有阿里云ECS/IIS方案；本轮没有部署、修改DNS/HTTPS或添加备案号，未独立核验服务器现状。部署脚本还含旧c56b489版本路径/清单，下次更新服务器前先核对并调整，不能把Git同步当成ECS已更新。
- 下一台电脑：工作区干净时git pull --ff-only，重新读取本节后npm run dev；依赖清单无变化，无需因本次更新重复安装。先确认87项/8处动画、滚动静帧/停滚播放、弹窗后恢复，再处理备案号页脚展示和ECS正式更新。未引用的125个原始/试转文件继续留在本机，不随Git同步；调试日志/截图位于.git内，node_modules与dist不提交。

## 工作图片照片墙滚动减负（2026-10-22，最新交互状态）
- 用户反馈上下滚动不如之前顺滑。源码检查确认目前87项中有8处动态WebP，原Masonry只有loading=lazy，没有显式控制动画播放；其中F2两段约20～30秒。机器人在分类页已stop，首页滚轮视频控制已禁用，本轮没有修改它们。动态图增加是本轮优先处理的解码/绘制风险，未以浏览器性能录制断言唯一根因。
- Masonry新增animatedImages.js管理带animationPoster的条目：IntersectionObserver只激活可见动画；捕获照片墙祖先滚动容器的原生scroll（passive，兼容桌面/移动端不同滚动层），滚动时换为静帧，停滚160ms后切回可见动画；离屏/标签页隐藏时显示静帧。不会拦截滚轮、改变原生滚动距离，滚动中不触发整墙React逐帧重渲染。
- PhotoWall原图弹窗打开时通过animationsPaused停掉背后所有墙内动画，关闭后恢复可见部分；原有原图查看、滚轮缩放、拖动及87项排序不变。动态WebP重新挂接时可能重新起播，未承诺像video.pause一样保留播放进度。
- generate-work-previews.mjs为8张动画自动生成与源内容哈希绑定的全分辨率、真无损第一帧poster，合计1,558,674字节（1.49MiB），images.json新增animationPoster。逐像素验证全部与对应动画首帧RGBA相同；与修改前快照比较87项除新增该字段外完全一致，动画原文件、动态预览、比例、时长和有损/无损档位均未调整。未来换动画后仍运行generate/check，poster随源哈希更新；静帧仅为播放控制衍生资源，不替代原动画。
- 验证：87项照片墙预览check、11项Node检查通过（新增播放生命周期回归覆盖可见/离屏、连续滚动延后恢复、标签隐藏、弹窗暂停及清理）；8张poster本地HTTP200、全部进入发布清单。npm run build完整通过，Vite约65秒，保留原500kB大包提示；发布清单915项/677.62MiB，未引用试转文件仍排除。没有实时浏览器FPS、滚动体验或移动端验收，需用户刷新后实看；没有宣称已量化恢复60fps。
- 下次收工同步除了此前8张最终动画，还须纳入本轮8张*-poster.webp、animatedImages.js及其test.mjs、Masonry/PhotoWall、生成脚本、发布测试、images.json、运行报告和本交接。不要漏掉未跟踪的新源码/运行poster，也不要提交未引用试转素材。当前仍未提交/推送或部署ECS。
- 部署状态补充：用户最新说明ICP备案已通过、公安备案仍审核中；这是用户提供的进展，未独立核验域名/备案号、DNS、HTTPS或服务器当前内容。本轮未添加备案号或改动部署配置。

## H31 (4)更换为H31-1动画（2026-10-22，最新素材状态）
- 用户指定h31目录H31-1.mp4替换H31 (4)。images.json保留id/group/alt及原数组索引76（第77项），总数仍87；其余86项内容/相对顺序不变。新视频尺寸与旧静态图比例不同，照片墙按新720×960比例排版。
- 最终引用H31-1-video-rgb-q96.webp，720×960、212帧、总延时3.532秒、无限循环，4,854,966字节（4.63MiB），符合不超过10秒的6MiB上限。显式RGB转换、libwebp_anim quality96/compression_level5高质量有损编码，未主动降帧/缩短/裁切。useOriginalPreview:true，照片墙与原图复用该文件，避免二次转码。
- 无损试转10.62MiB超过6MiB；q98为6.75MiB、q97为6.29MiB、q97/method6为6.19MiB也超限；Sharp nearLossless quality80为9.73MiB、quality40为8.29MiB，仍未通过。最后选用q96保住时长、尺寸并符合预算；所有未使用候选留本地，不提交或发布，旧静态图与原视频均保留。
- 已查看原视频0.7/1.7/2.8秒与最终版的细节对比。大部分材质/文字细节接近，但彩色灯带局部仍可见轻微块状/色度差异；提高档位或近无损试转均超限，因此未宣称完全无损。若用户要求进一步改善灯带，需讨论更适合视频的载体或明确调整预算，不能擅自降帧、截短、降低分辨率或突破6MiB。
- 验证：87项generate/check通过、4项发布素材检查通过，最终文件HTTP200且长度正确，运行清单中H31-1只引用q96版。未重跑完整生产构建，未做实时浏览器播放/FPS/移动端验收；下方H12阶段的完整构建是此前状态。
- 当前共8处动态图，都通过按时长分档体积检查。AGENTS.md已补充本次H31压缩授权，下一次收工同步额外纳入此q96最终素材及当前源码/规则/清单报告/交接，排除试转候选。尚未提交/推送或部署ECS。


## H12-2新增与按时长分档上限（2026-10-22，优先于下方旧规则）
- 用户先将上限改为6MiB，随后明确补充按时长分档：超过10秒不超过15MiB，小于10秒不超过6MiB。正好10秒按更严格的6MiB处理，已在聊天说明并写入AGENTS.md。按动态WebP实际总延时判定，原尺寸文件及每个实际动态预览共用源动画对应的上限；静态图片不受此规则影响。
- scripts/generate-work-previews.mjs已由统一15MiB保护改为按时长检查所有动态图原文件及预览。现有7处动态图均符合：TG01 (5)5.54MiB/5.236秒、TG01 (6)2.99MiB/3.499秒、K1 (2)2.90MiB/3.132秒、K1 (6)1.76MiB/3.166秒、H12-2为5.63MiB/6.732秒，均符合6MiB；F2-1为14.72MiB/30.032秒、F2-2为12.18MiB/20.699秒，符合15MiB，无需再压缩这两段F2。
- 新增H12-2，位置为H25最后一张H25 (8)→H12-2→h23 (1)，工作图片总数87。仅插入新条目，原86项内容和相对顺序保持；原H12 (1)仍在原位置，不自动重排整组。
- 最终文件H12-2-video-rgb-q93.webp，来源H12目录H12-2.mp4；720×960、404帧、总延时6.732秒、无限循环，5,900,422字节（5.63MiB）。显式RGB、libwebp_anim quality93/compression_level5的高质量有损编码，保留源分辨率和时间戳，未主动降帧、裁切或截短。q94为6.32MiB、q95为6.95MiB，超过6MiB未接入；q92为5.05MiB，最终为保细节选q93。只提交/发布q93运行素材，候选保留本机。
- H12-2使用useOriginalPreview:true，照片墙与原图复用同一文件以免二次有损；预览也为5.63MiB。原视频1.2/3.3/5.5秒与最终版截帧对比已查看，金色材质/渐变细节接近，但不是完全无损。
- 验证：87项照片墙generate/check、12项插画/25项摄影/5项封面check及4项发布素材检查通过；对实际检查函数做了时长9999/10000/10001ms、精确字节上限/超1字节及静态图边界验证。npm run build完整通过（Vite52.29秒，仍有原500kB大包提示），最终发布清单909项/677.52MiB，H12只包含q93版。本地最终素材HTTP200/长度正确；没有浏览器实时FPS/移动端验收。
- 本节构建已包含此前TG01 (5)无损回调和F2-2新增，覆盖下方两节未重跑完整构建的历史状态。当前源码、规则、清单和最终运行素材仍未提交/推送，未部署ECS；下次收工同步以当前images.json和发布清单为准纳入全部最终素材，不提交本地试转候选。


## 新增F2-2（2026-10-22，最新素材状态）
- 用户要求新增F2-2.mp4，紧接F2-1。已在images.json插入id F2-2/group F2，顺序F2-1→F2-2→H26 (1)，工作图片总数86，其余原有85项内容与相对顺序不变。
- 最终运行文件F2-2-video-rgb-q96.webp，源F2-2.mp4（F2素材目录）；720×960、1141帧、总延时20.699秒、无限循环，12,769,402字节（12.18MiB），低于15MiB。FFmpeg显式RGB、libwebp_anim quality96/compression_level5，有损高质量；保留原分辨率及时间戳，未主动降帧、裁切或截短。编码器合并重复帧。
- 试转q92为8.57MiB、q95为11.25MiB，最终为保留暗色材质和渐变采用q96。已查看原MP4与q96在4/10/17秒的细节截帧对比，细节接近；并不表示完全无损。q92/q95候选留在本机，不提交或发布。
- useOriginalPreview:true，照片墙与原图复用同一个720px最终文件，避免二次有损编码；原图及预览均为12.18MiB。TG01 (5)仍按下一节使用5.54MiB无损版，其他动态图维持各自最终版本。
- 验证：86项generate/check通过，4项发布素材检查通过，本地HTTP200/长度正确；发布清单只含F2-2的q96最终文件。未重跑完整生产构建、未做浏览器实时滚动/FPS/移动端验收。源码/依赖未调整，运行清单报告已刷新。
- 下次收工同步增加该q96最终素材（不带候选），其他当前最终素材按下方最新覆盖关系一起提交。仍未提交/推送或部署ECS。


## TG01 (5)质量回调（2026-10-22，本节覆盖下方该素材的q92记录）
- 用户实看q92版反馈暗部渐变有明显条纹/摩尔纹，要求提高质量。已从原QQ20261020-172218-HD.mp4重新以显式RGB、libwebp_anim lossless=1/quality100/compression_level5生成TG01-5-video-rgb-lossless.webp，而非继续提高有损quality。
- 最终文件5,807,184字节（5.54MiB），758×1026、198帧、总延时5.236秒，仍低于15MiB。逐个解析198个ANMF帧，均为VP8L无损编码；这表示保留视频解码RGB内容，不代表修复源视频已有的细节损失。
- images.json只更新TG01 (5)的img/thumbnail/srcSet，保持useOriginalPreview:true，预览与点击原图使用同一个无损文件；其他84项与本次修改前一致。q92版及以前的有损候选均保留本地不再接入。其余4张动态图沿用上一节rgb-q92最终文件。
- 已查看约1/2.6/4.2秒的暗部与产品表面对比；本次85项generate/check完整通过，4项发布素材检查通过，本地最终WebP HTTP200且长度正确。未重跑完整生产构建、未做浏览器实时动画/缩放与屏幕显示验收，不宣称来源或显示缩放造成的所有条纹均消除。此前完整构建结果仅对应下方上一轮素材状态。
- AGENTS.md已记录本张质量优先、保留无损的例外。下一次收工同步以本张无损文件替代TG01-5-video-rgb-q92.webp提交，其他最终素材按下方记录；本次仍未提交/推送或部署。


## 当前动态图压缩结果（2026-10-22，本节覆盖下方旧版素材清单）
- 用户已进一步授权压缩之前接入的动态图，要求尽量缩小且贴近原图。当前5处动态图统一从原MP4重新编码为高质量有损动态WebP（libwebp_anim、quality92、compression_level5、显式format=rgb24、保留时间戳/无限循环）；原分辨率和总时长核对一致，未主动缩短或降帧，重复帧由编码器合并。静态图、排序及页面交互不变。
- 最终运行素材：TG01 (5)→TG01-5-video-rgb-q92.webp，758×1026、163帧、5.236秒、811,078字节（0.77MiB）；TG01 (6)→TG01-6-video-rgb-q92.webp，720×1010、196帧、3.499秒、3,132,732字节（2.99MiB）；K1 (2)→K1-2-video-rgb-q92.webp，720×1280、188帧、3.132秒、3,045,116字节（2.90MiB）；K1 (6)→K1-6-video-rgb-q92.webp，720×960、190帧、3.166秒、1,848,152字节（1.76MiB）。上述4张原图合计33.51→8.43MiB，减少74.85%。
- F2最终改为F2-1-video-rgb-q92.webp，720×958、1711帧、30.032秒、15,433,784字节（14.72MiB）。上一版直接以视频YUV输入WebP时有轻微色彩偏差，本轮以显式RGB转换校正；为保留浅色曲面渐变和细节，选q92高质量档，因此较之前13.94MiB略大，仍低于15MiB上限。F2仍位于TG01末张之后、H26首张之前。
- 全部5处均useOriginalPreview:true，照片墙预览与原图复用最终同一个720/758px文件；旧独立动态预览不再被运行清单引用，避免无损重采样反而变大和重复下载。当前所有接入动态图/动态预览均不超过15MiB；曾超限的K1 (2)640px旧预览已不再引用。TG01 (5)不再使用此前多出200ms的独立预览，但动画中仍有2个0ms延时帧（原版已有），未调整这一既有编码特征，未实测各浏览器的延时归一化行为。
- 试压缩比较了q90/q92/q95，q90在部分浅色曲面更容易出现块状细节，最终选择q92的体积/画质平衡。已查看4张最终素材前中后3处抽帧及512px细节对比，细节接近旧无损参考；抽样中心裁切PSNR约39.85–46.18dB（只是局部像素指标，不代表完全无损或所有帧）。F2另用原MP4的5/15/25秒PNG对照，RGB q92明显减少直接YUV转码的色偏。
- 验证：85项照片墙generate/check通过，10项Node自动检查通过；npm run build完整通过（Vite29.40秒，原500kB大包提示仍在），最终发布清单907项/654.95MiB；5张最终素材本地HTTP均200且Content-Length一致，旧动画与试转文件未进入发布清单。没有浏览器实时滚动/播放FPS或低性能设备验收，不保证文件小就完全不卡。
- AGENTS.md已记录本次5处压缩授权、正确RGB色彩转换和避免重复有损转码。源视频和旧无损素材均保留；未经引用的候选q90/q95、旧F2、旧K1 (6)无损图及其预览等保留本地不提交。下一次收工同步应提交当前5张rgb-q92最终文件、images.json、预览脚本、协作约定、运行报告及本交接，不要把中间试转一起提交。尚未提交/推送本轮工作，未部署ECS。


## 当前素材更新（2026-10-22，本节为当前状态）
- 用户新增动态图准入上限：每个实际接入的动态图/动态预览均不大于15MiB（15,728,640字节），超限不接入；已写入AGENTS.md。用户随后明确允许F2-1尝试有损压缩，并要求在体积合适的情况下优先保留画质。该授权仅用于本次F2素材，其余默认无损。
- K1 (6)已替换为K1-6-video-lossless.webp，来自10月20日-3.mp4；720×960、190帧、3.166秒，7,388,492字节（7.05MiB），640px预览9,624,814字节（9.18MiB），720px预览7,357,558字节（7.02MiB），均符合上限。
- 新增F2-1，位置在TG01最后一张TG01 (8)之后、H26 (1)之前，工作图片总数85。最终引用F2-1-video-q92.webp，来自F2-1.mp4；720×958、约30.032秒、1729帧，14,612,176字节（13.94MiB），FFmpeg libwebp_anim有损quality92/compression_level5，保留源分辨率和时间戳，未主动降帧/裁切/缩短，编码器合并重复帧。quality数字不是画质保留百分比。
- F2无损试转75.18MiB，q95为18.07MiB、q94为16.52MiB、q93为15.46MiB，均超过15MiB未接入；q60仅3.54MiB，但按用户优先画质的要求采用最终q92版本。所有未使用试转文件保留本地，不提交/发布。
- F2显式设置useOriginalPreview:true，照片墙缩略显示、srcSet和原图复用同一份720px压缩WebP，避免再做一次有损压缩；不生成额外640/1280px版本。本例原文件本身接近预览尺寸，下载复用一个URL，原图与预览均为13.94MiB。
- generate-work-previews.mjs增加显式复用原图预览支持，并对该模式检查15MiB上限；元数据读取改为默认单页头信息（仍取得pages/delay），避免长动画的堆叠尺寸触发Sharp像素限制。其余素材仍按既有无损参数生成独立预览。清单改用同目录临时文件+rename保存，规避此前直接写images.json的UNKNOWN(-4094)错误；本次generate和check均完整通过。
- 验证：85项工作图片、12项插画、25项摄影及5项封面预览校验通过；10项Node自动检查通过；npm run build完整通过（Vite55.44秒，仍有原500kB大包提示），发布清单915项/752.53MiB，未使用试转素材均未被引用。本地首页与F2最终WebP的HTTP检查均200，WebP Content-Length与原文件一致。原视频与q92在5/15/25秒截帧对比已查看，正常显示尺寸细节接近；没有浏览器实时播放/滚动FPS或低性能设备验收，15MiB门槛不等于帧率保证。
- 本节素材、脚本与协作规则更新尚待下一次用户要求收工同步时一起提交推送；没有部署ECS。下方10月21日服务器/音乐/导航验收记录继续适用。


## 新增素材准入规则（2026-10-22，优先适用）
- 用户要求：后续新增或替换动态图，转换后的单文件大于15MiB不予通过。已写入AGENTS.md；以15,728,640字节为上限（等于可通过），动态图原尺寸版和每个实际使用的动态预览均需逐一检查，任一超限保留原有网站引用并报告体积，不擅自有损压缩或降帧/降分辨率。
- 本次只更新协作约定和交接说明，没有更换素材、修改应用代码或追溯撤回现有动画。既有K1 (2)640px动态预览约15.61MiB，属于此前接入的素材；后续再替换时需按新规则处理。


## 最新收工交接（2026-10-21，J: 盘，本节优先于下方历史记录）
- 本次基线9096939，分支feature/project-showcase。依赖与组件代码未变；提交照片墙images.json、两张最终动态WebP及四张内容哈希预览、运行素材报告和本交接。推送是否完成以聊天最后fetch及本地/远程比较为准。
- TG01 (6)最终更换为TG01-6-video-v4-lossless.webp，来源10月20日.mp4；720×1010、210帧、约3.499秒，8,717,390字节（8.31MiB）。640/720px预览哈希75b8af493359，分别9,346,728/8,596,522字节。取代下方10月20日(3).mp4的v3引用，不要恢复旧版。
- K1 (2)最终更换为K1-2-video-v2-lossless.webp，来源10月20日-K1-1.mp4；720×1280、188帧、约3.132秒，12,242,980字节（11.68MiB）。640/720px预览哈希327c37b2bbb6，分别16,370,050/12,242,142字节。最初10月20日-K1.mp4的试转未接入。
- K1 (1)曾试用10月21日-1.mp4转出的K1-1-video-lossless.webp（720×1280、214帧、约3.566秒、50.97MiB），用户实际浏览反馈卡顿，已按要求恢复原静态K1 (1).webp、原比例及5429a9884d8b的640/1280px预览。大体积动画及其预览已无网站引用，保留本地，不提交、不发布。
- 沿用FFmpeg libwebp_anim lossless=1、quality=100、显式RGB转换、保留时间戳和无限循环；预览沿用Sharp lossless:true、quality:100、alphaQuality:100。静态原图和旧运行素材均未删除；项目外原视频、未使用试转文件、既有未接入PNG/JPG等保留本机，不随本次Git同步。
- 性能限制：当前仍有TG01 (5)、TG01 (6)、K1 (2)三处动态WebP。无损重采样后预览可能比原尺寸版大，尤其K1 (2)640px预览约15.61MiB；未做真实FPS/低性能设备验收，不保证同屏动画无卡顿。工作图片84项总原图260.22MiB、小预览59.56MiB、大预览138.64MiB，前五张小预览16.03MiB。若继续优化，先确认使用静态图或MP4自动循环，不能擅自有损降帧/压图。
- 收工检查还发现既有TG01 (5)原动画总延时5.236秒、Sharp预览总延时5.436秒（198帧），现有check验证尺寸/透明/帧数但未验证总延时。本轮未调整该既有素材；后续需改善循环节奏时再专项处理。新增两段原图/预览总延时一致。
- 验证：10项Node自动检查全部通过；工作图片84项预览check通过；132字体文件校验通过；npm run build完整通过（Vite48.64秒，保留既有500kB大包提示），发布清单914项运行素材/721.33MiB。未使用的K1 (1)动画及试转素材均被发布清单排除。生成脚本直接写images.json出现本机UNKNOWN(-4094)写入错误，改用临时文件写入后原子重命名保存，随后check通过；未修改脚本或依赖。
- 本次浏览器自动化受既有访问策略限制，没有全站实时视觉验收；K1 (1)回退依据用户实测反馈。未执行部署、未更新ECS、未核验备案或DNS/HTTPS；服务器仅沿用下方c56b489和127.0.0.1:8080的历史记录，不代表已重新确认现状。仍用既有ECS方案，不重复购买OSS/ESA；deploy/iis脚本中的旧版本目录/清单必须在下次实际部署前更新。
- 下一步：另一台电脑拉取本分支后启动npm run dev，确认K1 (1)为静态、K1 (2)与TG01 (6)为本节最终动画，再观察照片墙滚动性能；沿用下方导航、插画和画廊验收事项。背景音乐仍为0，项目结束再恢复0.6。Git不带本机未引用试转素材、账号凭据、浏览器状态或运行服务。


## 最新收工交接（2026-10-20，J: 盘，本节优先于下方历史记录）
- 本次基线 bcd03f5，当前分支 feature/project-showcase，依赖清单未变；代码、最终运行素材及本交接一起提交。推送成功以聊天最后 fetch 和本地/远程提交比较为准。
- 工作图片简介：left 40px 对齐左上角卡片左缘，右边缘按导航右缘计算；整体仍居于上方卡片和 Scroll 之间。标题 clamp(24px,1.1cqw,34px)，正文一整段，移除“基于十年的设计经验，”和开头“我”，保留“视觉表达”不拆行。标题→正文→三组技能；技能去分隔点、两端分布，右缘扣除标题句号半字宽作视觉对齐。
- TVC 分类轮播左侧中间新增 TVC/SHORT VIDEO，复用 SectionTopBar 标签，仅入口显示，F1详情不显示。
- 插画/摄影页面左侧中间加入 JellyRadio 上下分类按钮（摄影、插画），沿用官方 JS-CSS 源码，增加纵向弹性偏移，使用已有 motion，无新依赖。摄影改用 MorphGallery 的尝试已按用户要求撤回：摄影最终仍是 PhotoWall，插画仍是 MorphGallery。
- 插画：左右箭头最终74.36px、SVG33.8px，左右内缩clamp(32px,13%,260px)；桌面中心线对齐左侧分类按钮组，移动端保留独立排布。滚轮上/下切前/后图，有阈值及约过渡时长锁定，缩略图区域不拦截滚动。单击大图改为当前页面Portal原图弹窗（不再开新标签），背景/关闭/Esc返回；滚轮1.12倍缩放至原始像素尺寸、放大拖动、双击原尺寸/之前视图切换。拖动切图避免误开图。
- 插画首屏先显示已有缩略图，优先上传当前高清图，再依次加载其余图，减少并行解码/上传争抢。原图保留。用户浏览中反馈过等待较长，本轮优化后没有测量实际冷启动耗时；低性能设备、强制WebGL丢失和完整触摸手势未验收。
- PLAYGROUND AccordionGallery：去掉与导航一起淡入的整页动画，保留画廊1.5秒整体滑入及完成后首卡展开。尺寸观察不再随active切换反复重建/重启动画；标题由逐帧cqw字号排版改为固定字号+GSAP scale，保持展开大/窄卡小；彩色图跳过无用灰度滤镜。展开比例、间距及封面不变。尚未做真实FPS对比，下一台机器先看手感。
- 导航：ABOUT/PLAYGROUND各自默认选中，CONTACT通过工牌visible状态临时选中，撤回恢复页面选中；悬浮仍有2px模糊，但取消颜色/模糊渐变。悬浮项保留到离开整个菜单，避免两行间隙短暂跳回PLAYGROUND。点击PLAYGROUND前同步当前可见CardSwap朝向，保留滚轮旋转。全站Scroll字号与位置按WORK统一，含768px窄屏字号。
- 工作图片动画最终清单：TG01 (5)→TG01-video-lossless.webp（758×1026，约5.236秒，6,792,630字节/6.48MiB），来源QQ20261020-172218-HD.mp4；TG01 (6)→TG01-6-video-v3-lossless.webp（720×1016，约5.732秒，344帧，10,881,560字节/10.38MiB），最终来源10月20日(3).mp4。视频转动态WebP使用FFmpeg libwebp_anim lossless=1、quality=100、保留时间戳/循环，后两版显式RGB输入；动态预览用项目Sharp真无损设置。原GIF及较早两段TG01 (6)视频试转均已被替换，不要恢复。
- 运行素材提交两张最终动态WebP和四张哈希预览。其它未引用试转WebP/MP4/预览、原GIF及既有PNG/JPG、13张未用图标预览保留本地不提交。原视频在项目外，不随Git同步。没有删除public原有素材。注意动态WebP体积不低：TG01 (6)640px预览12.24MiB，反而大于原尺寸版；前5张小预览总19.35MiB。未来如继续优化应先与用户确认是否使用MP4自动循环，不能擅自有损降帧/压图。
- 验证：10项Node检查通过；工作图片84项动态/静态预览check通过；132字体文件校验通过；本地Vite资源编译/HTTP检查通过。最终 npm run build 通过（39.24秒，保留既有500kB大包提示），发布清单914项运行素材/694.73MiB。浏览器自动化受访问策略限制，本次没有全站实时浏览器验收；主要按用户截图与反馈迭代，不宣称闪动/帧率在所有设备彻底解决。
- 未部署ECS，仍沿用下方已记录的c56b489、仅127.0.0.1:8080测试站点；未核验备案、未配正式域名/HTTPS。不要重复购买服务，不用OSS/ESA。deploy/iis脚本固定旧版本与清单，不可盲目重跑。
- 下一步：换机拉取后npm run dev，重点验收菜单悬浮间隙/跨页/CONTACT恢复、左上卡片朝向、插画原图缩放返回和加载、画廊展开，以及TG01两段动态素材播放/流量。背景音乐仍为0，项目结束再恢复0.6。Git不带本机试转文件、.git工具缓存、运行服务或账号凭据。

## 最新收工交接（2026-10-20，E: 盘，以本节为准）
- 当前基线为已拉取的 6e5f89a（2026-10-19 J盘版本）；本次一起提交最终应用修改、交接文档和此前未同步的 deploy/iis 部署脚本。推送结果以聊天最后的 fetch 和本地/远程提交核对为准。
- Playground 入口最终恢复原 AccordionGallery：五分类、彩色、悬停展开、540px高、expandRatio 0.52、原整体入场动画；机器人保留。圆弧/文件夹试验已取消，代码仅保存在本机 .git/abandoned-gallery-experiments，不随 Git 同步。
- 插画分类使用用户提供的 Morph Gallery：12张既有本地WebP、噪声溶解、缩略图、方向键和滑动。最终主图完整等比居中、黑色留白；取消底部压暗，为缩略图单独预留100px。无自动播放。详见 docs/插画画廊进度.md。
- F1视频详情顶部与菜单导航底边动态对齐，观察容器和导航尺寸更新；曾在浏览器测得差值0px，宽度与播放方式保留。
- TVC/短视频（含F1详情）增加星空。最终参数：560粒子、spread10.5、速度1、星星size40、glow0.1、twinkle0.55、视差factor0.4、camera35、整体右移150px。原WebGL2版本本机白底，原因未确定；最终采用Canvas2D三维投影兼容实现。播放视频暂停、后台暂停、减少动态效果支持。详见 docs/TVC页面进度.md。
- 最终验证：完整 npm run build 通过（Vite4.21秒，仍有原大包提示），913项发布素材整理通过，10项Node自动检查通过，本地132个字体校验通过；6个PowerShell部署脚本与web.config语法检查通过，git diff --check通过。此前浏览器检查了插画12张缩略图、切图及键盘循环、主图完整边缘、星空与轮播同屏、F1对齐；本次收工未重做全站视觉/移动端/低性能设备/强制WebGL降级验收。
- 本次未更新ECS：服务器仍是c56b489版本，仅127.0.0.1:8080测试站点，未配置正式DNS/HTTPS或公网访问；备案审核未重新核验。不要重复购买服务。已明确不用OSS/ESA。
- 下一步：换机拉取本分支后启动 npm run dev，先检查插画完整显示、切图、TVC星空与视频播放；若改文案，运行字体校验。备案通过后再具体确认域名、HTTPS和正式发布；新的本地页面修改尚未部署服务器。背景音乐默认仍为0，项目结束再恢复0.6。
- Git不带运行中的预览服务、账号登录、凭据和.git缓存。取消实验、本地打包缓存、截图不提交。服务器脚本固定到旧c56b489发布版本，仅作已执行流程记录；更新版本前必须调整目录与清单，不能原样盲目重跑。
## 最新 ECS 部署状态（2026-10-18，以本节为准）
- 用户已确认将 GitHub 私有仓库的短期下载链接交给目标 ECS。最终采用 ECS 自带 curl 主动下载固定提交 `c56b4890e3629474e4bc1422758269d27d12fe26`；完整 ZIP 1271841497 字节、1245 条目。GitHub ZIP 顶层目录使用完整提交 SHA，已核对并校验条目路径。
- 服务器构建任务 `t-hz070b3njhpce80` 成功，ExitCode 0：官方便携 Node v24.19.0 经 SHA-256 检查，npm ci、4 项发布素材检查和生产构建通过，耗时 2分47秒。发布目录 `C:\sites\sansheng\releases\c56b489`，1021 文件。源码与 Node 工具在 IIS 网站目录之外。
- 原服务器构建产物与本机发布包有两处文本差异：`fonts/IBM-Plex-OFL.txt`、`runtime-assets.json`。已保留服务器原文件到 incoming 独立备份目录，再同步本机已验证字节。`t-hz070bttu0pc35s` 输出 `RELEASE_MANIFEST_VERIFIED files=1021`，随后 IIS HTTP 检查失败，任务整体 ExitCode 1；不能将该任务写成完整验收成功。
- 本机清单已分段传到 ECS 并合并为 `C:\sites\sansheng\incoming\local-release-files.json`。Windows PowerShell 5 的 JSON 数组解析已修正，兼容旧清单序列化的 value 外包装并严格核对 1021 条记录。云助手编辑器上限 18432 字符；长命令需拆分，新表单填入或先 Ctrl+A / Backspace 清空旧内容。
- 最终验收任务 `t-hz070dis8h35kw0` 成功，ExitCode 0，15 秒：1021 文件 SHA-256 与大小一致；首页 200、全部 1020 个公开资源 HEAD 200 且长度匹配，WebP/WOFF2/WASM MIME 与 nosniff 检查通过；缺失资源 404，视频 Range 206（1024 字节）。Sansheng-Staging 已启动并指向 `C:\sites\sansheng\releases\c56b489`，仍只绑定 `127.0.0.1:8080`。未开放公网或配置 DNS/HTTPS。
- SFTP 已停止；临时 22022 进程及安全组规则均已撤销。原 SSH22 安全组规则保留收紧后的单 IP /32。不要再重复要求用户连 SFTP；文件已到服务器。
- 新增部署脚本在 `deploy/iis/`：下载源码、服务器构建、清单校验、本机站点激活与 HTTP 验收。已随本次收工纳入版本管理。IIS 本机验收已完成。修复了 IIS 物理路径格式、脚本误用保留变量及缺少 .md MIME；最终 web.config SHA-256 为 d3e5bdbf6a7c5e68afc4b39576c4bab00e645b94b9a2a17ba89a68670052e7b8。下一步核对备案结果、确定正式主机名并准备域名与 HTTPS；公网发布前按既有约定具体确认。



## 最新收工交接（2026-10-19，J: 盘）
- 收工验证：最终 npm run build 通过（54.50s，保留原有大包提示）；10项Node自动检查、本地字体校验、悬停/亮度实际处理函数模拟通过；10张轮播封面和12张策划图引用检查及HTTP200通过，视频Range206。发布清单保留913项public资源，F1为唯一超过旧25MiB限制的例外。浏览器全站交互/移动端和ECS环境未全量验收。
- 本次代码、运行视频/WebP、组件与交接文档一起提交推送；原始PNG及未引用实验素材留本机，未提交dist/node_modules、环境变量、密钥或临时文件。同步成功以推送后fetch和本地/远程提交一致为准。
- TVC/短视频新增CircularCarousel分类入口及F1视频/策划详情；最终状态集中记录在 docs/TVC页面进度.md，避免把历史参数当作最终值。
- 最终轮播：10张本地卡片（F1入口+9占位）、432px、4:3横版、间距80px、倾斜-6°、速度5°/秒；高度上限912px，按用户要求整体左移；全部卡片中央有播放图标。
- 仅鼠标悬停可见卡片时暂停，空白区域继续旋转；中心原亮度、邻位约45%、远侧最低25%（遮罩计算），固定亮度播放图标。强聚光10%方案已撤回，不要恢复。
- F1原视频25.48MiB保留；第5秒无损封面、12张Slide1—12原尺寸无损WebP及清单随代码同步。移除视频下F1耳机文字，复用1080px详情排版和大视频浮层。原PNG及实验素材只保留本机。
- 网站此前由用户在另一台电脑部署到阿里云ECS，等待ICP备案；本次仅同步代码与素材，没有更新ECS。不要重复购买/重建云服务。服务器实际配置、部署版本、DNS和HTTPS仍未独立核验。
- 下一步：换机拉取后启动本地预览，验收最终轮播亮度/悬停/拖拽、F1进出与播放、策划图顺序及移动端；用户另行确认后再考虑更新ECS。备案通过后检查正式域名、HTTPS和备案展示。背景音乐仍为0，项目结束再恢复0.6。

## 最新部署状态（2026-10-19，用户确认）
- 用户在另一台电脑已完成网站部署到阿里云 ECS，目前等待 ICP 备案通过。后续以 ECS 已部署为现状，不再按“尚未购买服务器、尚未部署”指导重复购买或重复部署。
- 本机已 fetch：当前分支与 origin/feature/project-showcase 均为 c56b489，未发现远程新增部署提交。因此 ECS 的实例规格、服务器配置、发布目录、实际部署版本、域名解析和 HTTPS 状态均未独立核验，不从旧方案推断。
- 本机保留 60 个既有未跟踪原始/实验素材，无已跟踪文件改动（记录本条前）；未触碰服务器。若需要恢复另一台电脑的部署细节，应读取其交接或同步部署文件，不索要密码、私钥或身份证资料。
- 下一步：等待用户的备案结果或明确任务；备案通过后再核对正式域名访问、HTTPS、备案信息展示及公网功能/性能。ESA/OSS 是否已使用尚未确认，不自动购买或接入。

## 历史上线部署推进约定（2026-10-16，当前状态见上）
- 用户确认采用 ESA Pages + 国内 OSS + ESA 素材加速，按 `docs/上线部署步骤.md` 中七项顺序逐项推进，每步操作前先确认。
- 当前在第 3 步：用户已注册 `sansheng.art`，首年实付 28 元，并确认实名认证成功；ICP备案提示暂无可备案资源，尚未提交。ECS 2 核 2G / 99 元一年为候选，购买未获用户确认；先核对中国内地地域、公网带宽、完整订单和续费规则。ESA 不能提供首次备案资格。详见部署步骤中的费用记录；未创建云资源、未配置解析、未部署。
- 此部署步骤与素材优化第 1—9 项为不同清单，不要混用编号。

## 历史收工交接（2026-10-16，J: 盘）
- 用户反馈工牌展开下坠太快：展开阶段四个动态刚体 gravityScale 调为 0.45，进入 idle 后恢复为 1，保持原拖拽重力；大小、挂绳和收回参数不变。实际视觉节奏待用户验收，未声称已还原历史效果。
- 完整优化编号及实测体积见 `docs/素材优化清单.md`，不要重新猜测第 3、4 项：分别为插画/摄影照片墙、入口画廊封面。
- 第 1 项首页均衡视频已获用户验收；首帧加载页已实现。第 2 项工作图片照片墙，以及用户授权一起做的第 3、4 项已接入独立预览与响应式选图。原始素材保留。
- 第 3、4 项素材全量校验与生产构建通过。第 5 项字体已获用户授权并完成：132 个本地 WOFF2 共 3.07 MiB；移除页面外部字体依赖、Monoton 和 ASCII 重复导入；本地字体离线校验、首页/About 浏览器检查与构建通过。新增文案后运行 `node scripts/localize-fonts.mjs` 并加 `--check` 校验；详见清单和 `public/fonts/README.md`。
- 用户已一次性授权第 6—9 项分别执行，均已完成，详细参数/验证/限制见 `docs/素材优化清单.md`。K1/V3 播放版 17.26/20.91 MiB，原视频保留；工牌改为首次 CONTACT 懒加载、收回后停帧与暂停物理，机器人保留预热复用并支持后台暂停；About 19 图标独立无损预览。
- 构建新增自动运行素材校验和 dist 排除，public 不删文件。当前 dist 约 628.46 MiB / 1020 文件，无大于 25 MiB 单文件；899 个运行资源生产 HEAD 检查、视频 Range 206、10 项自动检查通过。构建仍有大包提示；国内实际网络、移动端和视频主观画质未全量验收。
- 新维护命令：About 图标 `node scripts/generate-about-icons.mjs`（校验加 `--check`）；发布清单 `npm run audit:assets`；上线使用 `npm run build` 后的 dist。素材列表和发布排除报告在 docs 中；增加动态资源路径时需更新校验规则。
- 本次按用户收工要求一起提交代码、运行素材和文档；原始 PNG/JPG、未引用的实验预览、source-images、临时日志截图不提交。未部署，部署资源购买与后续每步操作仍需用户确认。
- 收工重新验证：npm run build 通过（Vite 38.46s，仍有大包提示），10 项 Node 自动检查全部通过；工作图片/插画/摄影/入口封面预览、19 个 About 图标、132 个本地字体的 --check 均通过，git diff --check 通过。本次收工未重新做浏览器完整视觉回归；此前 899 个资源 HEAD / 视频 Range / 播放记录保留为历史验证。
- 首页面已采用 scrub-gop4 视频；用户提供的 smooth_x264 源视频仅本机保留，不作为运行素材同步；未采用的 13 个 192px 轨道图标实验文件亦仅本机保留。发布报告基于本机 public 全量盘点，另一台电脑的排除数与总源体积可能不同，运行清单与引用校验应一致。
- 需要换机后重点验收：工牌放缓下坠后的视觉节奏、暂停后重新打开与拖拽；机器人冷启动及低性能设备表现。背景音乐仍为 0，项目结束再恢复 0.6。Git 不同步运行中的本地服务，换机需重新启动 npm run dev。

更新日期：2026-10-16（J: 盘）

## 历史收工交接（2026-10-15，J: 盘）
- 插画最终封面为 `/Playground/插画/Frame 141.webp`（Frame 137 已替换）。更新后的 Frame 139.png 已重新无损转换为 Frame 139.webp，尺寸 1792×2400；原图已备份 source-images。
- 画廊最新顺序：工作图片、TVC/短视频、AI视频、插画、摄影；移除品牌/包装入口，「插画/摄影」改为「插画」。摄影封面使用新上传摄影.jpg 的无损摄影.webp。
- 插画与摄影接入共享 PhotoWall，分别使用 public/Playground/插画（12 张）、摄影（25 张）；清单为 categoryImages.json，showIntro=false，不重复工作图片简介。素材以 lossless:true、quality:100、alphaQuality:100 转为 WebP，检查保留尺寸；原始图片本机保留并复制至忽略的 source-images。收工时只提交运行 WebP 与清单。一次性导入脚本位于 .git/import-gallery.mjs，不提交。
- 已浏览核对五卡顺序、插画 12 张加载、摄影 25 张条目及原图弹窗；构建通过（19.05s）。新分类移动端尚未验收。
- 详情图片与视频封面最大显示宽度由 960px 改为 1080px；左下声明按用户指定改为「此处作品仅用于展示交流分享，所有视觉呈现一线上版本为准！」，字号 0.3185cqw、行高 1.3。
- 同期画廊动画最终要求：整个画廊从屏幕右侧外向左平移进入，时长 1.5s，无逐张错峰、无淡入；入场期间五卡等宽且暂停展开交互，平移完成后第一张展开，再恢复悬浮/点击。支持减少动态效果。浏览器已核对入场等宽、整体平移到 0 后第一张展开。
- 点击画廊分类后主体内容渐显 0.9s（ease-in-out），应用于工作图片、插画、摄影及其余占位分类；顶部信息不参与此渐显。浏览器测得 animationDuration=0.9s。完整跨设备验收尚未做。
- 已快进拉取至 567d317。之前只预下载模块，进入 Playground 或从分类返回仍重新创建 Spline 实例；本次重复进入测得旧初始化约 233ms，首次额外开销未重新做空缓存基准。
- App 在首页空闲时挂载隐藏、inert 的 Playground，提前完成场景初始化；该页面保留实例。隐藏状态暂停 Spline 渲染和全局鼠标事件，进入画廊时 play，进入分类或离开时 stop；离开 Playground 清空分类，返回仍到入口。
- 浏览器验证：首页已预热场景（本次初始化 578ms）、sceneActive=false；进入画廊变 true，进入工作图片变 false，返回画廊变 true，sceneLoadMs 保持 578，确认未重新创建。截图机器人及胸口 logo 正常；这是把初始化移到导航前，未声称底层初始化速度变快。
- 验证：机器人改动构建通过（32.22s）；最终封面改动构建通过（17.85s）；收工最终构建通过（16.62s），仍有原有大包提示。git diff --check 通过，12 张插画与 25 张摄影清单引用均存在。移动端、低性能设备上预热对首页流畅度的影响和完全冷缓存未测；保留一个暂停场景会占用 GPU 资源，后续关注。
- 下一步：换电脑拉取后启动网站，检查机器人预热、画廊整体平移后再展开及新分类素材；TVC/短视频、AI视频尚待接入内容。工作图片双击原尺寸切换仍保留，复杂缩放/拖拽位置恢复未做全量回归。背景音乐仍为 0，项目结束恢复 0.6。
- 本次提交运行 WebP、素材清单、代码和交接文档；原始 PNG/JPG、source-images、.git 下导入脚本与临时截图/日志不提交。同步成功以推送后 fetch、本地/远程提交一致为准。

## 历史收工交接（2026-10-15，E: 盘）
- 本日第二次收工：工作图片照片墙预览新增双击切换。单击打开图片后，首次双击按 `naturalWidth / offsetWidth` 放大到原始像素尺寸并居中；再次双击恢复首次双击前保存的缩放和位置。只绑定图片，不影响视频控件；现有滚轮缩放、拖拽、背景点击与 Esc 关闭保持。打开新图/关闭预览时清空保存视图和拖拽状态。
- 双击交互验证：2026-10-15 内置 Node v24.19.0 执行 Vite 构建成功（2.22s），`git diff --check` 通过；仍有原有大包提示。本次未实际浏览器验收双击、滚轮后双击和拖拽位置恢复，未测移动端双击。下一步先验收这些交互，再继续下方待办。
- 已快进同步远程 `d8b6434`，读取 2026-10-14 交接；全部运行素材已补齐，84 张工作图片引用无缺失，本地机器人场景存在。下载缺失文件时逐个校验 Git 哈希；临时稀疏检出已关闭，恢复完整工作区。
- 左侧中间标签与菜单统一：作品主页面 `Launch` 改为 `WORK`，About 的 `Information` 改为 `ABOUT`，Playground 入口改为 `PLAYGROUND`；公共默认标签为 `WORK`，占位页使用对应菜单名称。保留最新交接要求：Playground 分类页隐藏左侧标签。
- Playground 画廊保留彩色图片（`grayscale={false}`）。用户最终要求图片透出 50%，全图遮罩最终不透明度为 `0.50`，此前 30% 设置已替换；底部渐变保持从高度 45% 开始、到底边 78% 不透明度。
- 遮罩实现注意：`--ag-dim` 动画变量仍写在 media 节点，而 overlay 是兄弟节点，因此遮罩实际使用 CSS 的 `0.50` 回退值，展开和窄卡片均有 50% 全图遮罩。没有额外修改展开状态逻辑；底边叠加渐变后总不透明度约 89%。
- 验证：2026-10-15 内置 Node v24.19.0 执行 Vite 构建成功（2.81s），`git diff --check` 通过；仍有原有 chunk 超过 500 kB 的体积提示。同步后曾检查开发服务返回最新工作图片入口、本地场景引用，场景 HTTP HEAD 为 200。
- 未测试：最终 50% 遮罩的浏览器截图验收、移动端及其它尺寸、全站交互回归。本次没有重新核对已获用户确认的口袋交互。
- 下一步：验收最终遮罩与菜单标签，按用户提供素材继续其余四个分类内容；背景音乐仍为 0，项目结束时恢复 0.6。
- 本机下载脚本、下载缓存和日志均位于 `.git/`，不提交；历史 stash 作为本机备份保留，不随 Git 同步。换电脑后重新启动开发服务。提交与推送结果以最终 Git 核验为准。

## 历史收工交接（2026-10-14）
- Playground 画廊取消灰度；第一张改名「工作图片」，封面为 `/Playground/渲染拍摄/H26 (11).webp`，展开显示「渲染/拍摄/AIGC」。入口左侧保留 Playground，分类页隐藏该标签。
- 工作图片替换为新目录 84 张无损 WebP，保持原尺寸及透明通道；原 PNG 保留本机及忽略的 source-images 备份，不提交。运行图片约 250MB。旧运行素材保留，此页面不再引用。
- 清单为 `src/components/PhotoWall/images.json`。产品顺序：TG01、H26、K1、V1、V3、S1、H22、H25、H23、F5、H10，其余按产品名排序。单一五列瀑布流最短列补位，避免产品分段空白；间距 20px。TG01 内部最终顺序为 1、5、3、6、4、7、11、8，让人物图与产品图交错。
- 工作图片简介采用已确认文案（见 PhotoWall.jsx）。标题「让产品质感可见，让品牌价值被理解。」；能力标注「C4D / Octane · 摄影 / 精修 · AIGC」在标题与正文之间。
- 简介桌面左边缘对齐左上旋转卡片右边缘；标题、标注与正文整块居于卡片底部和 Scroll 顶部之间。宽度 min(420px,16cqw)，标题单行、600 字重；标注与正文同字号，白色 30% 透明度，正文行高 1.4。浏览器实测整块中心 740.984px、目标中心 740.992px。窄屏降级布局尚未完整验收。
- 机器人胸口三生 logo 透明度改为 40%；本地场景、预加载优化与工牌防闪修复随本次同步，详见下段。
- About 口袋打开卡片期间暂停外部点击收回；关闭卡片后六个图标继续展开。SlideUpCard 常驻外层在关闭时立即禁用指针事件，避免退场遮罩拦截快速选择其他图标。用户已确认问题解决，并要求停止进一步核对。
- 验证：84 张图片引用全部存在、尺寸比例检查通过；最终 npm run build 通过（7.48s），仍有原有大包提示。已浏览核对简介位置和 Playground 标签；口袋快速点选由用户确认，未完成自动化连续点选回归。移动端、另一台电脑和冷缓存性能尚未测试。
- 开发服务曾返回旧 JSX，重启 Vite 后标签恢复；若修改未显示，应比较开发服务响应与磁盘代码，必要时重启服务。
- 下一步：换电脑拉取后 npm ci、npm run dev，验收机器人加载、工作图片和口袋切换；其余四个分类页仍待内容。背景音乐仍为 0，项目结束再恢复 0.6。
- 原始 PNG、本机截图与临时日志不提交；推送状态以最终 Git 核验为准。

## 机器人首次加载优化记录（2026-10-14）
- 同日修复工牌隐藏时可能闪现：`LanyardBadge` 外层初始 opacity 为 0，随物理阶段切换整层透明度；hidden 阶段遮住 Canvas 和 Html，dropping/idle/retracting 保留原动画。绳约束使旧的「所有刚体达到 hideY」完成条件无法稳定满足，现改为卡面四角完全退出视口即结束收回。浏览器检查初始/收回后透明度为 0、CONTACT 打开为 1，收回后卡面 visibility 为 hidden；最终构建通过（9.15s）。偶发闪现未能稳定重现，跨设备仍待复验。
- 原外部 Spline 场景本机下载测试约 8.6s（1,349,622 字节），与用户反馈的首次等待接近。
- 将用户原场景完整保存到 `public/robot/scene.splinecode`，Playground 改用 `/robot/scene.splinecode`；不再等该场景的外部网络请求。场景内容与机器人外观未改。
- `index.html` 用 `as="fetch" crossorigin` 预加载本地场景，匹配 Spline 默认 fetch；`main.jsx` 在开场页空闲时提前 import Spline 模块，仍在进入 Playground 后才创建 3D 场景。
- 本机本地场景下载约 56ms；重载网站、经过开场再首次进入 Playground，组件挂载到 Spline onLoad 约 587ms，机器人及胸口贴图显示正常。此结果包含开场页预加载，不是全新浏览器空缓存立即跳入 Playground 的基准。
- `npm run build` 成功（23.64s）；其它电脑、完全冷缓存、慢网和移动端尚未测试。本地场景文件纳入本次收工提交范围。

## 历史收工交接（2026-10-13，J: 盘）
### Playground 入口画廊与分类页
- 去掉入口页面的胶囊分类和照片墙，改为 React Bits JS-CSS `AccordionGallery`。源码来源：`https://reactbits.dev/r/AccordionGallery-JS-CSS.json`；使用项目现有 GSAP，回调 ref 已适配 React 19。
- 最终五张卡片从左到右：渲染/拍摄、品牌/包装、TVC/短视频、AI视频、插画/摄影。引用 `public/Playground/` 下同名无斜杠的 WebP（例如 `渲染拍摄.webp`）。
- 图片按 `{ lossless: true, quality: 100, alphaQuality: 100 }` 转换，保留原尺寸及透明通道；PNG 备份已复制到忽略的 `source-images/Playground/`，原 `public/Playground/*.png` 本机也保留、不提交。运行只依赖同步的 WebP。
- 画廊默认展开第一张（`defaultIndex=0`），悬浮切换，展开比例 `0.52`；卡片高度 `540px`，底边距屏幕 `80px`。为保持视觉间距，外框倾斜 `tilt=0`，四处间距固定 `10px`，图片内部视差仍保留。
- 所有分类文字始终可见、水平垂直居中；字体随卡片宽度变化。最新整体放大 30% 后为 `clamp(15.6px, 13cqw, 62.4px)`。本机实测窄卡片约 `26.97px`、展开卡片 `62.4px`。
- 单击每张卡片进入对应分类页（现有 SPA 内部状态切换，没有新增 URL 路由）。共用 `SectionTopBar` 和 `NavMenu`，保留左上角卡片、返回、音乐开关、邮箱、菜单与全局 CONTACT 工牌。
- 分类页返回键回入口画廊；入口返回键回作品主界面。点击 PLAYGROUND 菜单回入口；CONTACT 切换工牌，不清空当前分类。
- 「渲染/拍摄」接入独立 `PhotoWall`，恢复原 10 张图片的五列 Masonry、滚动、全屏原图、滚轮缩放及放大后拖拽；TG01-1/TG01-5 缩略图与 `full` 原图分开。图片墙左边界沿用原位置，顶部位于菜单底部下方 90px。
- 其余四个分类页已建立公共框架和分类标题，尚未接入作品内容。
- 历史 `CategoryCapsule`、文件夹素材及图片墙运行素材保留。最初使用的五张 Picsum 无损 WebP 也保留在 `public/accordion-gallery/`，当前页面已改用用户素材。

### 鼠标交互机器人及胸口 logo
- 新增懒加载 `SplineScene`、`@splinetool/react-spline` / `@splinetool/runtime`，依赖和锁文件一并同步；换电脑先 `npm ci`。
- 使用用户提供的场景 `https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode`。场景来自外部网络，不是仓库内模型文件；首次加载需要网络。加载失败显示局部状态提示，画廊仍可使用。
- 仅在 Playground 入口显示机器人，分类页不显示。当前 `zoom=1.65`；机器人层上移 50px，并延伸容器底边 50px，消除腿部与屏幕底部的空隙。场景底边实测与视口底边一致。
- `setGlobalEvents(true)` 支持光标经过前方卡片时仍驱动机器人；关闭场景 OrbitControls 的滚轮缩放，避免页面滚轮意外改变机器人大小。
- 白色三生 logo 是胸部 `Body` 网格上的真实贴花，使用 Three.js `DecalGeometry` 投射，再挂到身体节点，随机器人转动；没有固定 DOM 图覆盖胸口。
- 贴图为 `public/robot/sansheng-logo.webp`，从原 `public/三生logo.svg` 无损生成。最新参数：透明度 `0.8`，原贴花宽高整体缩小 30%，宽度为胸部包围盒宽的 `0.38 * 0.7`；纵向定位为胸部顶部向下 `23%`。
- WebGPU 下通过 Spline 自带 three 创建节点材质和 `CustomMesh`，避免跨 three 版本的矩阵错误；WebGL 分支保留普通 Mesh 贴花。
- 贴花需要访问 `app._scene` 取得原胸部网格，相关访问集中在 `robotLogo.js`。当前锁定安装版本为 runtime `2.0.76`（package 清单为兼容范围）；升级 Spline 时必须复验此内部接口与贴图。当前浏览器验证的是 WebGPU，WebGL 分支尚未实测。
- 开发热更新曾留下旧实例并出现渲染错误；已修复网格兼容并重载验证，调试日志已清理。不要把调试阶段错误描述为当前仍存在的已知故障。

### 暂时静音
- 按用户要求 `src/App.jsx` 背景音乐音量暂设为 `0`；**项目结束时恢复原值 `0.6`**。音乐开关与翻页音效逻辑保留。

### 本次验证与待办
- 2026-10-13 收工 `npm run build` 成功（21.29s），`git diff --check` 通过；仍有大型 chunk 的体积提示。
- 浏览器已验证五张图加载、名称居中、字体随宽度变化、默认第一张、10px 卡片间距、540px 高度、底边 80px；机器人与胸口 logo 实际显示、跟随交互及场景底边位置已检查。
- 浏览器已验证五个分类入口和返回、各页公共导航；渲染/拍摄图片墙恢复 10 张素材，预览加载 TG01-1 原图而非缩略图，关闭和返回正常。本次未重新实测图片墙的滚轮缩放和拖拽（保留旧实现）。
- 五张 PNG→WebP 分辨率、alpha 和可见 RGB 像素比对一致。严格逐字节 RGBA 比对中，AI视频有 914 个完全透明像素的不可见 RGB 值不同；这些像素 alpha 均为 0，所有可见像素一致，其余四张完整 RGBA 一致。
- 未测试：移动端及其它尺寸完整验收、离线/慢网加载、WebGL 贴花分支。当前其它四个分类仅标题；下一步由用户提供内容继续接入。
- 优先继续：四个分类作品内容、画廊与机器人在其它屏幕的适配、分类图片的展示裁切验收。最终交付时恢复背景音乐 0.6；历史移动端入口和视频接入待办仍见下方。
- 本次提交代码、依赖、所有新增运行 WebP 和交接文档；七份本机 PNG 源图（两个历史源图加五张新分类源图）不提交。网站运行不依赖这些 PNG，开发服务需换电脑后重新启动。

## 上次收工交接（2026-10-12，J: 盘）
- 已快进同步另一台电脑的提交 `ddbfa9b`，重新读取交接文档；Playground 胶囊分类保持当前展示实现。
- 主页面 V3 详情视频更新为 `public/projects/v3/viede/V3 video_x264.mp4`（32,243,442 字节）；`src/data/projects.js` 引用 `/projects/v3/viede/V3%20video_x264.mp4`。新视频与代码一并提交，旧视频保留为历史素材；封面不变。
- 验证：新视频地址 HTTP HEAD 返回 200，Content-Type 为 `video/mp4`，Content-Length 与本地文件一致；`npm run build` 成功（21.78s），`git diff --check` 通过。仍有 chunk 超过 500 kB 的体积警告。
- 本次未实际播放验收新视频，也未进行移动端或全站交互复验；下一步可在 V3 详情中验收播放和内容，分类筛选等需求仍按下方待办。
- 两份历史本地 PNG 源图继续保留本机、不提交；开发服务需在另一台电脑重新启动。

## 上次收工交接（2026-10-12，E: 盘）
- 本次提交范围：Playground 胶囊分类组件、最终文字和间距调整、胶囊运行素材、此前文件夹 WebP 备用素材、无损图片规则及转换脚本、交接文档。
- 最终分类文字为 Regular 400，字号按 Figma 40px 等比缩放；分类行到照片墙间距为 90px（比上版增加 50px），分类行顶部对齐左侧菜单底部。
- 2026-10-12 内置 Node v24.19.0 执行 `node node_modules/vite/bin/vite.js build` 成功（2.01s）；仍有 chunk 超过 500 kB 的体积警告。`git diff --check` 通过，转换脚本通过 `node --check` 语法检查。
- 浏览器已在前一轮验证四个标签加载、字重 400、照片墙间距 90px；本次收工未重新进行移动端或全站交互验收。
- 下一步：如需分类筛选/点击跳转，由用户提供各分类内容及行为；当前只做分类展示。移动端及其它尺寸仍待验，转换脚本 `--watch` 参数问题仍待处理。
- 原始 PNG/SVG 位于忽略的 `source-images/`，不会随 Git 到另一台电脑；网站使用的 WebP 随本次提交同步，运行不依赖原始文件。开发服务和本地 stash 不随 Git 同步。

## 本次完成（2026-10-11，E: 盘）
- Playground 分类样式已按用户最新要求由文件夹替换为 Figma `1030:9` 的橙色发光胶囊；当前顺序：渲染/拍摄、TVC/AI/短视频、海报/主KV、插画/摄影。
- 新组件 `CategoryCapsule` 使用设计稿原始背景图及裁切比例；文字按更新后的稿件使用 Arial Regular 400、40/406.518 的相对字号（9.8397cqw）。照片墙与分类行间距从 40px 加至 90px，即下移 50px。旧文件夹与悬浮飞图不再接入页面。分类目前只展示，未增加筛选或跳转。
- 四列等间距，与照片墙共用左边界；顶部通过 ResizeObserver 对齐菜单底部，小于 1100px 时改为两列。照片墙点击预览保持原有实现。
- 胶囊源图位于忽略的 `source-images/playground-categories/capsule.png`；运行素材为 `public/playground-categories/capsule.webp`，按 `lossless: true, quality: 100, alphaQuality: 100` 转换，保留 1024×1024 分辨率。
- 先前文件夹素材仍作为备份保留在 `source-images/playground-folders/` 和 `public/playground-folders/`，当前页面不引用。
- 验证：浏览器确认四个胶囊素材加载、宽高比及分类顺序正确，三处间距相等、左边界及菜单底部对齐；内置 Node v24.19.0 执行 Vite 构建成功。系统 Node v25.2.1 的历史构建问题未重新验证。
- 本地图片规则/脚本合并了两台电脑的改动，保留 `lossless: true, quality: 100, alphaQuality: 100`、动画读取和更多非 WebP 格式支持；同步前的备份仍在名为 `codex-sync-2026-10-11-preserve-local` 的 Git stash 中。

## 当前目标与状态
- 作品展示 WebGL 3D 轮播、项目详情、About、Playground 分类画廊与渲染/拍摄图片墙已接入；最新 Playground 状态见顶部 2026-10-13 交接。
- 本阶段完成工牌「三生 logo 内全息镭射」效果；当前最终设置为编织背景、logo 内细颗粒光谱随鼠标变化，整面渐变高光关闭。
- 用户在 2026-10-09 已确认之前的 3D 工牌结构和页面视觉验收。此后新全息效果按最新指令调整；最新整体效果未另行获得完整验收确认。
- 当前工作分支：`feature/project-showcase`，尚未合并到 `main`。

## 技术与运行
- React 19 + Vite + Three.js；R3F、drei、Rapier、meshline、GSAP、motion、sharp。准确版本以 `package.json` 和 `package-lock.json` 为准。
- 安装：`npm ci`；开发：`npm run dev`；构建：`npm run build`。
- App 阶段：`intro` → `showcase` → `detail` → `section`（About / Playground / 占位页）。
- 开发服务、对话、插件登录和环境变量不通过 Git 同步；另一台电脑需重新启动服务。

## 本次完成（2026-10-10）
### 工牌全息效果
- 新增 React Bits `ProfileCard` JS-CSS 原始组件，无新增依赖。来源：
  - https://reactbits.dev/components/profile-card
  - https://reactbits.dev/r/ProfileCard-JS-CSS.json
- 官方 CSS 的变量从 `:root` 改为 `.pc-card-wrapper`，防止影响全站；工牌专属覆盖位于 `src/components/ProfileCard/BadgeProfileCard.css`。
- 删除旧 Rainbow ShaderMaterial 叠加层，使用 ProfileCard CSS 光谱/颗粒效果，通过 `Html` 叠加到原有 3D 工牌正面。
- 正面四角投影为 CSS 单应矩阵，使卡面随 Rapier 刚体移动；翻到背面和收起后隐藏正面层。DOM 不截获指针，拖拽和双击翻面仍交给 WebGL。
- 不显示 ProfileCard 示例姓名、头像和按钮；保留原工牌照片、文字、二维码背面、卡扣、带子及原交互。
- 鼠标 UV 映射到 CSS 指针变量并平滑更新；全息只出现在固定的三生 logo 蒙版内。
- 当前最终参数（继续开发时以代码为准）：
  - logo SVG 缩放 `0.1277535`；最后一次放大 30% 已按「回撤一步」撤销。
  - 错行重复蒙版尺寸 `274.457 × 228.055px`；logo 间边缘间距保留缩小 30% 的设置。
  - 颗粒平铺 `72 × 72px`；静止 shine opacity `0.18`，悬浮/拖拽 `0.85`。
  - `.pc-glare` 和 `.pc-shine::after` 隐藏、shine 底层背景为空、`innerGradient="none"`，整面渐变高光关闭。
  - 使用 `profile-card-front.webp`，编织纹理已恢复。
- 新素材：`profile-card-front.webp`（原贴图正面裁切，无损）、`profile-card-grain.webp`（细颗粒，无损）、`profile-card-logo-pattern.svg`（现有三生 logo 路径组成的蒙版）。
- `profile-card-front-black.webp` 为尝试纯黑背景时的备用素材，目前未引用；当前使用编织版。

### 挂绳稳定性修复
- 浏览器实际出现 MeshLineGeometry 坐标 NaN，挂绳消失。旧平滑系数 `delta * clampedDistance * 50` 在长帧时会超过 1，引起超调和坐标发散。
- 改为 `1 - exp(-min(delta, 0.1) * clampedDistance * 50)`，并重建非有限的缓存坐标；在实际浏览器中确认挂绳恢复。
- 挂绳宽度仍为 `1`，纹理 `/lanyard-1.webp`，没有以缩窄挂绳解决对齐问题。
- 原工牌结构参数保持：camera `[0,0,20]` / fov `20`；根位置 `[0,3.5,0]`；三段 rope 长度各 `1`；球铰链卡片锚点 `[0,1.45,0]`；卡面 scale `2.3`、position `[0,-1.25,-0.05]`。
- 容器 `right:250px`、width `39%`、height `100%`；R3F 内层容器高度修复保留。

### About 口袋与 Playground 图片
- 关闭口袋支持单击打开，仍支持悬浮打开；展开后单击口袋/外部收回，6 个图标各自打开对应卡片。
- 更新 `TG01-1.webp`、`TG01-5.webp` 为用户提供的新版原图；墙面使用各自 `.thumb.webp`，全屏预览使用 `full || img`，避免打开预览时仍加载缩略图。
- `TG01-1` ratio 调整为 `1.27`，`TG01-5` 为 `1.65`。
- 用户此前确认全屏原图摩尔纹消失，但缩略图仍有；本次同步未重新确认所有缩略图的视觉问题已解决。

### 图片规范与素材保存
- `AGENTS.md`、`source-images/README.md` 和转换脚本已统一：后续新增非 WebP 图片转为无损 WebP，不做有损压缩。
- `scripts/convert-images.mjs` 使用 `sharp(...).webp({lossless:true})`；源图保留在忽略的 `source-images/`。
- 既有历史素材曾以 quality 80 转换，本次没有把全站旧图全部重新转换。
- 保存 `public/projects/F1/恒先科技耳机产品_x264.mp4`（约 26.7 MB）为项目设计素材，尚未接入页面，不将其描述为已完成功能。
- 两份历史本地 PNG 源图 `public/about-背景图.png`、`public/个人介绍.png` 保留本机，不提交；运行使用的 WebP 已在仓库。换电脑不依赖这两份 PNG。

## 验证结果
- 2026-10-10 本机 `npm run build` 成功（18.18s）。仍有产物 chunk 超过 500 kB 的体积警告。
- 本次同步 `git diff --check` 通过。
- 本次转换脚本单次运行验证：生成测试 PNG，转换后解码 RGB 与源像素逐字节一致。
- 本会话已检查全息随指针变化、正面贴合、拖拽、双击翻到二维码背面和点击外部收回；实际内置浏览器截图确认挂绳恢复和编织背景恢复。
- 最后的 logo 回撤为 SVG 参数修改，未单独重新截图验收；构建包含此最终状态。
- 未测试：移动端、1920×1080 等其它尺寸、转换监听模式、本次新增 F1 视频的播放/页面接入。

## 已知问题与下一步
1. 继续验收当前 logo 镭射效果与 Playground 缩略图背景；以用户实际屏幕反馈为准。
2. About 主要按 3440×1440 调整，其它屏幕和移动端待验。移动端开场只响应滚轮，触屏进入主界面暂缓。
3. 如需继续图片工具链，检查 `--watch` 参数解析：当前脚本直接取 `process.argv[2]` 为源目录，默认 `npm run convert:images:watch` 可能将 `--watch` 当成目录；监听模式本次未测试/修改。
4. `public/Hobby/Rectangle 31-38.png` 是历史未接入素材，尚未 WebP 化；新增接入时按无损规范处理。
5. K1、V3 已有视频浮层；TG01/H26/V1/H22 视频与文案待接入；F1 新素材是否接入待决定。
6. 视频目录 `viede` 为历史拼写，文件名含空格，URL 需编码。
7. 分支合并到 `main` 尚未执行，需单独安排。

## 同步与换电脑
- 最新同步范围见顶部“最新收工交接（2026-10-13，J: 盘）”；此前 V3 视频、Playground 旧分类、工牌贴图、F1 视频及口袋交互已包含在远程历史提交中。
- 换电脑先检查工作区，干净时 `git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`，然后重新读取本文件。
- 工作区有改动时保留内容；不要 `reset --hard` 或强制推送。
- GitHub 仓库：https://github.com/sanshengxuezhang/personal-portfolio-website 。
- E: 盘本次使用内置 Node v24.19.0 构建正常；系统 Node v25.2.1 曾在 transforming 后退出 1，dev 正常，原因未知。另一台电脑曾使用 Node v24.15.0 / npm 11.12.1 构建正常。
- `.mcp.json`、`.env`、代理缓存、插件凭据、`node_modules`、`dist` 不提交；各电脑分别配置。

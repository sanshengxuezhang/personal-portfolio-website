# 作品集进度交接

更新日期：2026-10-04（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**全部项目详情长图接入（webp 化）**、**hero 开场页换新视频 + 主标题精确居中**、**左上角卡片转筒（CardSwap）**、**翻页/入场音效与音频解锁修复**。视觉微调仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（左侧菜单占位页），带 800ms 交叉淡入淡出。
- 共享组件：`BackButton`（返回键）、`TopBarControls`（音乐开关 + 邮箱复制）、`NavMenu`（左侧菜单 WORK/ABOUT/PLAYGROUND/CONTACT，hover 切换激活/模糊）、`CardSwap`（左上角滚轮驱动的四面转筒卡片，悬浮切蓝、单击返回 hero）、`SectionPlaceholder`（占位页）。
- 详情页 `ProjectDetail`：长图纵向滚动（Esc 返回）、顶部栏、右侧缩略图导航（拖动同步滚动，≤1100px 隐藏）、左侧项目分工、右侧标签对齐；有 `video` 字段时顶部渲染视频封面（点击展开全屏浮层，播放暂停背景音乐、关闭恢复）。
- 卡片返回定位：`App.jsx` 的 `lastCardIndex` + `ProjectShowcase` 的 `initialIndex` + `scene.js` 的 `entryTarget`。
- 翻页音效：与背景音乐开关无关——主页滚轮滑动（节流 150ms）、点击项目名按跨越卡片数连播、入场螺旋按减速节奏连播 4 次。

## 本次会话新增（E: 盘，2026-10-04，已提交 5c7b9b2）
- **全部项目详情长图接入 + webp 化**：
  - K1、V3 详情长图从 `.jpg` 转为 `.webp`（每张配套 `.thumb.webp` 缩略图，供右侧缩略图导航）；V3 由 48 段精简为 35 段。
  - TG01（26 段）、H26（25 段）、V1（25 段）、H22（26 段）详情长图首次接入。
  - `src/data/projects.js` 相应更新为 `.webp` 路径，TG01/H26/V1/H22 的 `detailImages` 由空数组补全。
- **hero 开场页**：
  - 背景视频换成 `public/10月3日(6)-smooth.mp4`（全 I 帧 `-g 1` 重编码，保证滚轮 scrubbing 平滑）。
  - 移除 About Me 板块与三生 logo（`HeroPage` 不再渲染 `AboutSection`，组件文件保留在磁盘未删）；主标题"上移消失"效果保留，滚动量改为一个画布高度 `totalScroll = canvasH`。
  - 主标题 PORTFOLIO 精确居中：
    - 水平：`TextPressure` 的 `.flex` `justify-content` 由 `space-between` 改为 `center`（修复超宽文字把溢出全推到右侧、视觉偏右 121px 的问题）。
    - 垂直：`MainTitle.module.css` `.title` `top` 由 `39.17%` 调到 `36.3%`（文字中心对齐画面中线，原偏下 31px）。
    - 移除 `.canvas` 多余的 `+8px` translate。
  - hero 左侧导航再整体上移 30px（`-35px` → `-65px`）。
- **展示页左上角卡片转筒（新增 `CardSwap` 组件）**：
  - 四面转筒（人物卡 ↔ 竖排标题交替），滚轮驱动绕竖直轴 3D 换位，弹簧跟随 + 轻微过冲；停滚吸附到最近正面（短滚弹回、长滚切面）；悬浮整体切蓝色版本；单击返回 hero。
  - 素材：`public/卡片/`（卡片.png / 卡片-1.png / 卡片-人物-蓝.png / 卡片-文字-蓝.png）。
  - `TextOverlay` 增加 Launch / Scroll 标签，日期改 `2025-10-5`。
- **音频修复与增强**：
  - `App.jsx`：首次交互解锁出声改用 `audioOnRef` 读最新开关状态，修复"开关已切 OFF 但首次交互仍把音乐拉起"的 bug；`ProjectDetail` 增加 `onHome` 导航。
  - 翻页音效改为**与背景音乐开关无关**（原先只在音乐关闭时播放）；新增入场螺旋的减速连播音效（`gl/scene.js` 的 `entrySoundDelays`）。
  - `gl/scroll.js`：wheel 监听从 canvas 改挂 `window`（左上角卡片 `pointer-events:auto` 后，悬浮其上滚动仍能驱动螺旋轮播）。
- 调试产物 `build_out.txt`、`dbg1.png`、`dbg2.png`、`zoom-open.png` 已加入 `.gitignore`，不进仓库。

## 上一会话（J: 盘，已提交 bfb0135）
- **V3 详情页视频浮层**（复用 K1 的视频浮层逻辑，组件无需改动）：
  - 素材：`public/projects/v3/viede/V3 video.mp4`（22.8MB）、`V3 video cover.jpg`（1.59MB，文件名含空格，URL 用 `%20` 引用）。会话中视频被替换两次（82.9MB → 111.8MB → 22.8MB），最终 22.8MB 低于 GitHub 50MB 警告线。
  - `src/data/projects.js`：V3（id 3）新增 `video`/`videoCover` 字段：
    - `video: '/projects/v3/viede/V3%20video.mp4'`
    - `videoCover: '/projects/v3/viede/V3%20video%20cover.jpg'`
- **返回箭头左对齐导航栏**（主页面 + 详情页，hero 不变）：
  - `ProjectShowcase.module.css` `.menu`、`ProjectDetail.module.css` `.back`：`left: calc(13.7% - 80px)` → `calc(13.7% - 80px - 0.38em)`。
  - 原因：返回箭头是 SVG（viewBox `0 0 24 24`），箭头实际从 x=5 起画，左侧有 5/24 的留白；`0.38em` = 图标宽 1.82em × 5/24，左移后箭头左端与下方导航栏左对齐。用 `em` 跟随返回键字号缩放。

## 上一会话（E: 盘，已提交 66009f0）
- **V3 详情长图接入（48 段）**：`public/projects/v3/detail/01.jpg`…`48.jpg`，`projects.js` 的 V3 `detailImages` 从空数组改为 48 段（会话中按用户要求多次替换单张 03/04/11/15/16）。
- **音乐开关再左移 30px**（主页面 + 详情页）：`.audioToggle`/`.audio` `left: calc(32.6% - 160px)` → `calc(32.6% - 190px)`。

## 上一会话（J: 盘，已提交 2013cef）
- 音乐开关左移 80px（`calc(32.6% - 80px)` → `-160px`，主/详情页）。
- K1 详情页视频浮层（封面 + 播放按钮 → 全屏展开、背景变暗虚化、关闭按钮在视频右外侧 50px；播放暂停背景音乐、关闭恢复；封面 `scale(1.01)` 裁白边、播放按钮 4.4cqw、封面与详情图 30px 间距）。
- 点击项目名旋转卡片到中间（`scene.js` 暴露 `focusCard`）；点击旋转时背景音乐关闭则按跨越卡片数快速播放翻页音效（120ms 间隔）。

## 更早会话（已提交 d8ac1b1、61527e7 等）
- hero 导航菜单与主页面大小/位置一致 + 左对齐；`NavMenu` 字号/间距改用 CSS 变量。
- 详情页右侧标签（K1 大字 + 三生logo + 年份，三元素居中对齐）；顶部栏三元素垂直中线对齐；主页大序号移到右下、作品列表移到左下。
- 卡片返回定位 + 螺旋入场；主页文字排版微调；翻页音效（`public/music/翻页声.mp3`）。

## 验证结果
- **本机（E: 盘，Node v25.2.1）dev server 正常**；`npm run build` 本机因 rolldown/Node v25 崩溃（见已知问题），**构建验证请回 J: 盘（Node v24.15.0）执行**。
- 主标题居中用 Playwright 精确测量（1920×1080）：文字中心 X=960、Y=540，偏差 <0.1px（水平 0、垂直 0.03）。
- 详情长图 webp 化、新项目接入、hero 视频替换、CardSwap 转筒均由用户在浏览器视觉验收（模型无法看图/听声，以用户确认为准）。
- 未验证：文字排版与 Figma 像素级一致性；移动端表现。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；**本机 Node 24 构建正常**，构建验证请在本机做。后续可换 LTS Node 或升级 vite/rolldown。
- 视频素材文件夹名 `viede` 是 "video" 的笔误（磁盘上就叫这个），代码按实际目录名引用；如需可改名成 `video` 并同步改 `projects.js`。
- `V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格，URL 用 `%20` 引用；若部署后加载异常建议改成无空格文件名再同步改 `projects.js`。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段（不渲染视频封面）。
- 项目详情长图：K1（34 段）、V3（35 段）、TG01（26）、H26（25）、V1（25）、H22（26）均已接入（webp，含 thumb 缩略图）。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。
- 翻页音效节流 150ms、点击旋转音效间隔 120ms 为默认值，可再调。

## 下一步
1. 视觉验收：对照 Figma 微调详情页与主页面文字排版位置/字号。
2. 接入 MiSans 字体。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 TG01/H26/V1/H22 的视频与文案（详情长图已接入；当前文案为占位）。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 本次会话已提交并推送：`5c7b9b2`（feat：代码 + 素材）+ 交接文档（docs）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25.2.1 / npm 11.6.2，**dev 正常、构建崩溃**）。
- 另一台电脑（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0，**构建正常**）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频按普通 Git 保存：`首页背景视频-smooth.mp4`（约 73MB，GitHub 提示超 50MB 但未阻止）、hero 当前用的 `10月3日(6)-smooth.mp4`（40.9MB）、`10月3日(6).mp4`（46.4MB）、`10月3日(2)-smooth.mp4`（38.9MB）、`10月3日(2).mp4`（26.7MB）、`封面背景视频*.mp4`（20/29MB）、`K1-7.12(2).mp4`（37.6MB）、`V3 video.mp4`（22.8MB）。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：E: 盘用 `node vision.cjs`（DASHSCOPE 欠费中）；J: 盘用 modlens。

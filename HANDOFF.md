# 作品集进度交接

更新日期：2026-09-30（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**V3 详情长图接入（48 段）**、**音乐开关再左移 30px**。视觉微调与真实素材接入仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（左侧菜单占位页），带 800ms 交叉淡入淡出。
- 共享组件：`BackButton`（返回键）、`TopBarControls`（音乐开关 + 邮箱复制）、`NavMenu`（左侧菜单 WORK/ABOUT/PLAYGROUND/CONTACT，hover 切换激活/模糊）、`SectionPlaceholder`（占位页）。
- 详情页 `ProjectDetail`：长图纵向滚动（Esc 返回）、顶部栏、右侧缩略图导航（拖动同步滚动，≤1100px 隐藏）、左侧项目分工、右侧标签对齐（已用 Playwright 实测对齐）。
- 卡片返回定位：`App.jsx` 的 `lastCardIndex` + `ProjectShowcase` 的 `initialIndex` + `scene.js` 的 `entryTarget`（点卡片进详情、返回时螺旋入场停在点的那张卡）。
- 翻页音效：主页滚轮滑动、背景音乐关闭时播放一次（节流 150ms）。

## 本次会话新增（E: 盘，2026-09-30）
- **V3 详情长图接入（48 段）**：
  - 从旧草稿 `public/项目V3/detail` 拷贝 48 张图到 `public/projects/v3/detail/`，重命名 `V3 (N).jpg` → `NN.jpg`（去空格/括号，01–48 按数字顺序）。
  - `src/data/projects.js`：V3 的 `detailImages` 由空数组改为 48 段路径 `/projects/v3/detail/01.jpg`…`48.jpg`。
  - 会话中按用户要求多次替换单张：`03`、`04`（两次）、`11`、`15`、`16`（源文件更新后重新拷贝）。
- **音乐开关再左移 30px**（主页面 + 详情页）：
  - `ProjectShowcase.module.css` `.audioToggle`、`ProjectDetail.module.css` `.audio`：`left: calc(32.6% - 160px)` → `calc(32.6% - 190px)`。

## 上一会话（J: 盘，已提交 2013cef）
- **音乐开关左移 80px**（主页面 + 详情页，hero 不变）：
  - `ProjectShowcase.module.css` `.audioToggle`、`ProjectDetail.module.css` `.audio`：`left: calc(32.6% - 80px)` → `calc(32.6% - 160px)`。
- **K1 详情页视频浮层**（点击封面播放 → 全屏展开，背景变暗虚化，关闭按钮在视频右外侧 50px）：
  - 素材：`public/projects/k1/video/K1-7.12(2).mp4`（37.6MB）、`K1 video cover.jpg`（659KB，文件名含空格，代码里 URL 用 `%20` 引用）。
  - `src/data/projects.js`：K1 新增 `video`、`videoCover` 字段（其余项目暂无）。
  - `src/App.jsx`：新增 `setAudio(on)`（直接设开/关），作为 `onSetAudio` 传给详情页。
  - `ProjectDetail.jsx`：`videoOpen` 状态；`openVideo` 记 `wasAudioOnRef` 并暂停背景音乐；`closeVideo` 暂停视频 + 恢复背景音乐 + 关闭浮层；组件卸载时若曾暂停背景音乐则恢复（`onSetAudioRef`）。视频打开后 `videoRef.play()` 自动播放。
  - `ProjectDetail.module.css`：`.videoCoverWrap`（`margin-bottom: 30px` 与下方详情图间距）、`.videoCover`（`transform: scale(1.01)` 裁掉封面四周浅色描边）、`.videoCoverPlay`（4.4cqw，比原 5.5cqw 缩小 20%）、`.videoOverlay`/`.videoBackdrop`（`rgba(0,0,0,0.72)` + `backdrop-filter: blur(10px)`）、`.videoStage`（`position: relative; width: fit-content`）、`.videoClose`（`top: 0; left: calc(100% + 50px)`，视频右外侧 50px 不与视频交叠）、`.videoOverlayVideo`（`max-width: 92vw; max-height: 88vh`）。
- **点击项目名旋转卡片到中间**：
  - `src/components/ProjectShowcase/gl/scene.js`：`createCarousel` 返回值从 `function dispose()` 改为对象 `{ focusCard, dispose() {...} }`，暴露内部 `focusCard(index)`（`scroll.goTo(nearest)` 平滑旋转到对应卡片）。
  - `TextOverlay.jsx`：作品列表 `<li>` 加 `onClick={() => onSelectProject?.(i)}`。
  - `ProjectShowcase.jsx`：新增 `focusProject(index)`，`carouselRef.current?.focusCard(index)`。
  - `ProjectShowcase.module.css`：`.productList li` 改 `cursor: pointer` + `pointer-events: auto`（原 default）。
- **点击旋转时翻页音效**（背景音乐关闭才生效）：
  - `focusProject` 计算环形最短跨越卡片数 `distance = Math.min(|activeIndex - index|, count - |...|)`；`audioOn === false` 且 `distance > 0` 时，用 `setTimeout` 每 120ms 播放一次翻页声，共 `distance` 次（间隔几张响几声）。

## 上一会话（E: 盘，已提交 d8ac1b1）
- hero 导航菜单与主页面大小/位置一致 + 左对齐；`NavMenu` 字号/间距改用 CSS 变量 `--nav-link-size`/`--nav-gap`，hero 用视口单位覆盖。
- 详情页右侧标签：去掉「Viauco K1」换更大的「K1」，右上新增 `三生logo.svg`，「2024-2026」留底部；三元素居中对齐（Playwright 实测中心 1692.7px）。
- 主页面/详情页顶部栏三元素垂直中线对齐：`top: calc(5.8% - 30px + 0.787cqw)` + `translateY(-50%)`（Playwright 实测 47.75px）。
- 主页面排版：大序号「01」移到右下、作品列表移到左下、`.nav`/`.casesTitle` 上移 35px。

## 更早会话（已提交 61527e7 等）
- 卡片返回定位 + 螺旋入场（`lastCardIndex`/`initialIndex`/`entryTarget`）。
- 主页文字排版微调（作品列表 0.88cqw、line-height 0.8、菜单 gap 0.2cqw 等）。
- 翻页音效（`public/music/翻页声.mp3`，主页滚轮、背景音乐关闭时播放）。

## 验证结果
- **本机（Node v24.15.0）`npm run build` 通过**（vite v8.0.15，612 modules，7.08s）。
- 视频浮层、封面白边去除、播放按钮缩小、音频暂停/恢复、点击旋转、旋转翻页音效均由用户在浏览器视觉/听觉验收（模型无法看图/听声，以用户确认为准）。
- 未验证：文字排版与 Figma 像素级一致性；移动端表现；真实素材（仅 K1 有视频，其余项目详情长图与文案待填）。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；**本机 Node 24 构建正常**，构建验证请在本机做。后续可换 LTS Node 或升级 vite/rolldown。
- `K1 video cover.jpg` 文件名含空格，URL 用 `%20` 引用；若部署后加载异常，建议改成无空格文件名再同步改 `projects.js`。
- 视频浮层仅 K1 有；其余 5 个项目无 `video` 字段（不渲染视频封面）。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。
- 项目详情长图：K1（34 段）、V3（48 段）已接入；TG01 / H26 / V1 / H22 的 `detailImages` 仍为空（待填）。
- 翻页音效节流 150ms 可再调；点击旋转音效间隔 120ms 为默认值，可再调。

## 下一步
1. 视觉验收：对照 Figma 微调详情页与主页面文字排版位置/字号。
2. 接入 MiSans 字体。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 6 个项目真实图片、长图与文案（其余项目视频如需也补）。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机 ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑 ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- `public/首页背景视频-smooth.mp4`（约 73 MiB）按普通 Git 保存，GitHub 提示超 50MB 但未阻止上传；`K1-7.12(2).mp4`（37.6MB）同理。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（其 DASHSCOPE 欠费）。

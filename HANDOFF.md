# 作品集进度交接

更新日期：2026-09-30（J: 盘，Node v24.15.0）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**V3 详情页视频浮层**、**返回箭头左对齐导航栏**。视觉微调与真实素材接入仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（左侧菜单占位页），带 800ms 交叉淡入淡出。
- 共享组件：`BackButton`（返回键）、`TopBarControls`（音乐开关 + 邮箱复制）、`NavMenu`（左侧菜单 WORK/ABOUT/PLAYGROUND/CONTACT，hover 切换激活/模糊）、`SectionPlaceholder`（占位页）。
- 详情页 `ProjectDetail`：长图纵向滚动（Esc 返回）、顶部栏、右侧缩略图导航（拖动同步滚动，≤1100px 隐藏）、左侧项目分工、右侧标签对齐；有 `video` 字段时顶部渲染视频封面（点击展开全屏浮层，播放暂停背景音乐、关闭恢复）。
- 卡片返回定位：`App.jsx` 的 `lastCardIndex` + `ProjectShowcase` 的 `initialIndex` + `scene.js` 的 `entryTarget`。
- 翻页音效：主页滚轮滑动、背景音乐关闭时播放一次（节流 150ms）；点击项目名旋转卡片时按跨越卡片数快速播放。

## 本次会话新增（J: 盘，2026-09-30）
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
- **本机（Node v24.15.0）`npm run build` 通过**（vite v8.0.15，612 modules，7.67s）。
- V3 视频浮层、返回箭头左对齐均由用户在浏览器视觉验收（模型无法看图/听声，以用户确认为准）。
- 未验证：文字排版与 Figma 像素级一致性；移动端表现；其余项目真实素材。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；**本机 Node 24 构建正常**，构建验证请在本机做。后续可换 LTS Node 或升级 vite/rolldown。
- 视频素材文件夹名 `viede` 是 "video" 的笔误（磁盘上就叫这个），代码按实际目录名引用；如需可改名成 `video` 并同步改 `projects.js`。
- `V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格，URL 用 `%20` 引用；若部署后加载异常建议改成无空格文件名再同步改 `projects.js`。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段（不渲染视频封面）。
- 项目详情长图：K1（34 段）、V3（48 段）已接入；TG01/H26/V1/H22 的 `detailImages` 仍为空。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。
- 翻页音效节流 150ms、点击旋转音效间隔 120ms 为默认值，可再调。

## 下一步
1. 视觉验收：对照 Figma 微调详情页与主页面文字排版位置/字号。
2. 接入 MiSans 字体。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入其余项目（TG01/H26/V1/H22）真实图片、长图、文案与视频。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机 ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑 ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- `public/首页背景视频-smooth.mp4`（约 73 MiB）按普通 Git 保存，GitHub 提示超 50MB 但未阻止上传；`K1-7.12(2).mp4`（37.6MB）、`V3 video.mp4`（22.8MB）同理。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（其 DASHSCOPE 欠费）。

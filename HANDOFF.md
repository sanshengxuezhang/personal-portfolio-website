# 作品集进度交接

更新日期：2026-10-05（J: 盘，Node v24.15.0）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**About 页面接入（个人介绍长图）**、**个人介绍图 WebP 压缩**。视觉微调仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（占位/About 页）。**hero→showcase 已去掉 800ms 渐隐，直接进入**。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`（hero 已不用，主/详情页仍用）、`CardSwap`（左上角转筒）、`SectionPlaceholder`、`AboutPage`（新增）。
- 左侧菜单「ABOUT」→ 进入 `AboutPage`（全屏黑底 + 返回键 + 个人介绍长图滚动）；其余菜单项仍为占位页。
- 详情页 `ProjectDetail`：长图纵向滚动、顶部栏、右侧缩略图导航、左侧项目分工、Role/Scroll 标签；有 `video` 字段时顶部渲染视频封面。
- 卡片返回定位：`lastCardIndex` + `initialIndex` + `entryTarget`（螺旋入场并停在点的那张卡）。
- 入场：卡片 `uEntry=0`（一加载完就完整可见，去溶解），保留螺旋旋转（`entrySpinDuration` 2400ms）。
- 翻页音效：与背景音乐开关无关——主页滚轮、点击项目名连播、入场螺旋连播。

## 本次会话新增（J: 盘，2026-10-05）
- **About 页面接入**：
  - 新增 `src/components/AboutPage/AboutPage.jsx` + `.module.css`：全屏黑底、左上角返回键、个人介绍长图纵向滚动（图片 `width: min(100%, 960px)` 居中）。
  - `src/App.jsx`：`phase === 'section' && menuSection === 'ABOUT'` 时渲染 `AboutPage`，其余菜单项仍渲染 `SectionPlaceholder`。
- **个人介绍图 WebP 压缩**：
  - `public/个人介绍.png`（2560×4266，6.35MB）→ 用 sharp 转 `public/个人介绍.webp`（**394KB**，quality 80，尺寸不变）。页面引用 WebP。
  - 原 PNG 仍保留在 `public/`（作为无损源文件，未删除；未提交进 git，见下）。
- 注：`AboutSection` 组件（之前从 hero 移除的死代码）本次未改动；About 内容走新的 `AboutPage`。

## 上一会话（E: 盘，2026-10-05，已提交 e97df41）
- **主标题居中修复**：`TextPressure.jsx` `.flex` 由 `space-between` 改回 `center`（space-between 下超宽标题偏右 121px；center 后文字中心精确 960，Playwright 实测）。
- **hero 换新视频**：`BackgroundVideo.jsx` src → `10月3日(8)-smooth.mp4`（全 I 帧去音轨，36.3MB）。
- **hero 黑色遮罩调浅**：`HeroPage.module.css` `.overlay` `rgba(0,0,0,0.6)` → `0.3`。
- **邮箱去提示文字**：`TopBarControls.jsx` 移除「点击复制/已复制」提示，保留复制功能；清理 `copied` 状态等。

## 上一会话（J: 盘，2026-10-04，已提交 58fb31c）
- hero→主界面直接进入（去渐隐）；卡片入场去溶解（`uEntry=0`）；hero 去 NavMenu 菜单、工牌改单击触发；主标题字体 Compressa(404)→Roboto Flex；主页/详情标签字号缩小 30%；详情 Role/Scroll 左移 + Scroll/声明位置对齐主页。

## 更早会话（已提交 5c7b9b2、bfb0135、66009f0、2013cef、d8ac1b1、61527e7）
- 全部项目详情长图 webp 化并全量接入；hero 换视频/主标题居中/CardSwap 转筒/音频修复；K1、V3 视频浮层；卡片返回定位+螺旋入场；翻页音效；详情页标签对齐；顶部栏对齐等。

## 验证结果
- **本机（Node v24.15.0）`npm run build` 通过**（612 modules）。
- About 页面、WebP 压缩、各视觉改动由用户在浏览器验收（模型无法看图，以用户确认为准）。
- 未验证：移动端表现。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；本机 Node 24 构建正常，构建验证请在本机做。
- **`public/个人介绍.png`（6.35MB 源文件）未提交 git**（本地保留作无损源；提交的是 394KB 的 WebP）。如需跨机同步源文件，可自行 `git add` 或改 .gitignore。
- 视频素材文件夹名 `viede` 是 "video" 笔误；`V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格（URL 用 `%20`）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms、翻页音效节流 150ms、点击旋转音效间隔 120ms 为默认值，可再调。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。

## 下一步
1. 视觉验收：About 页面个人介绍图尺寸/排版。
2. 接入 MiSans 字体。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 TG01/H26/V1/H22 的视频与文案（详情长图已接入）。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频按普通 Git 保存：`首页背景视频-smooth.mp4`（约 73MB）、hero 用的 `10月3日(8)-smooth.mp4`（36.3MB）等；GitHub 超 50MB 提示但未阻止。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（DASHSCOPE 欠费）。

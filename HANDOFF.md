# 作品集进度交接

更新日期：2026-09-26

## 当前目标
在「背景视频开场」之后新增**作品展示主界面**（WebGL 3D 轮播），视频滚到结尾自动进入、不再向下滚动页面。主体已开发完成并通过构建与运行时验证，待视觉微调与合并。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- 新增「作品展示主界面」：
  - `src/data/projects.js` — 6 个项目占位数据（真实图片/文案待替换，描述为 K1 文案模板）。
  - `src/components/ProjectShowcase/` — `ProjectShowcase.jsx`（挂载 WebGL 场景 + 降级提示）、`TextOverlay.jsx`（文字排版层）、`ProjectShowcase.module.css`（响应式样式）；`gl/` 为移植的 dither-blur-carousel 核心（已去 lil-gui）。
  - `src/hooks/useVideoScroll.js` — 视频滚到结尾触发 `onEnd` 回调（原「给 body 加 scrollable 类」逻辑已移除）。
  - `src/App.jsx` — phase 状态机（intro → showcase）+ 800ms 交叉淡入淡出；`src/index.css` 加了 `@keyframes showcaseFadeIn`。
- 已删除：宇航员板块及其组件（OrbitImages、CoreCompetency）。`AstroZoom.jsx` 此前就未被引用，本次未动。
- 文字排版对照 Figma 设计稿 `node 83:9`（左右两栏编辑式：顶部栏 / 左栏导航+日期+大序号 01 / 右栏 Cases+项目详情+作品列表）。
- 开源来源：`dither-blur-carousel`（MIT，卡片 12→6，`angleStep` 0.8→1.5）。

## 验证结果（本次已测）
- `npm run build` 通过（约 4–6 秒；scene.js 被正确代码分割成独立 chunk；主包体较大为既有现象）。
- `node --test src/data/projects.test.mjs` 通过（1/1）。
- 无头浏览器（Playwright）实测：视频滚到结尾 → 交叉淡入 → WebGL 轮播正常渲染；落点稳定在 01/K1、开场文字不闪、WebGL 降级提示可用。
- 未验证：文字排版与 Figma 的像素级一致性（模型无法看图，需用户确认）；移动端表现；真实素材。

## 已知问题 / 待办
- 移动端/触屏进不了主界面（开场视频只响应鼠标滚轮）；用户已确认本次先不做。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设为 MiSans，但无 `@font-face`/CDN，会回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`，383×271）未实现，用途待确认（卡片缩略图？装饰块？）。
- 6 个项目真实图片与文案未接入（当前为占位 SVG + K1 文案模板）。

## 下一步
1. 视觉验收：对照 Figma 微调文字排版的位置/字号；确认黑矩形用途。
2. 接入 MiSans 字体（`@font-face` 或 CDN）。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 6 个项目真实图片与文案。
5. 移动端触屏进入主界面（见上待办）。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。本会话全部工作都在该分支上。
- 换电脑继续时：`git fetch origin` → `git checkout feature/project-showcase`（或按需合并到 main 后再切）。

## 本机环境说明
- 当前电脑路径：`J:\AI学习\vibecode项目\Personal portfolio website`；家里可用其他路径。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存不进入仓库（`.mcp.json` 已在 `.gitignore`）；家里需单独配置 Figma MCP 令牌。
- `public/首页背景视频-smooth.mp4`（约 73 MiB）按普通 Git 保存，GitHub 提示超 50MB 但未阻止上传。
- `test-smooth.mjs` 是手动检查脚本，需本地开发服务 + Playwright 浏览器，不作为已通过的自动测试。

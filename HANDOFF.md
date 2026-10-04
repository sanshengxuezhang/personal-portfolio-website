# 作品集进度交接

更新日期：2026-10-05（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**主标题居中修复**、**hero 换新视频 (8) + 遮罩调浅**、**邮箱去提示文字**。视觉微调仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（占位页）。**hero→showcase 已去掉 800ms 渐隐，直接进入**。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`（hero 已不用，主/详情页仍用）、`CardSwap`（左上角转筒）、`SectionPlaceholder`。
- 详情页 `ProjectDetail`：长图纵向滚动、顶部栏、右侧缩略图导航、左侧项目分工、Role/Scroll 标签；有 `video` 字段时顶部渲染视频封面。
- 卡片返回定位：`lastCardIndex` + `initialIndex` + `entryTarget`（螺旋入场并停在点的那张卡）。
- 入场：卡片 `uEntry=0`（一加载完就完整可见，去溶解），保留螺旋旋转（`entrySpinDuration` 2400ms）。
- 翻页音效：与背景音乐开关无关——主页滚轮、点击项目名连播、入场螺旋连播。

## 本次会话新增（E: 盘，2026-10-05）
- **主标题居中修复**：`TextPressure.jsx` 的 `.flex` 由 `justify-content: space-between` 改回 `center`。实测 space-between 下超宽标题「左对齐 + 向右溢出」，文字中心 1081.4（偏右 121px）；改回 center 后文字中心精确 960.0（Playwright 测 firstCharLeft/lastCharRight 验证）。对应交接文档待办「space-between 是否居中」——**已解决**。
- **hero 换新视频**：`BackgroundVideo.jsx` src → `10月3日(8)-smooth.mp4`（全 I 帧 `-g 1`、去音轨，36.3MB；raw 28.8MB 一并入库）。
- **hero 黑色遮罩调浅**：`HeroPage.module.css` `.overlay` `rgba(0,0,0,0.6)` → `0.3`（60% → 30%）。
- **邮箱去提示文字**：`TopBarControls.jsx` 移除邮箱前「点击复制 / 已复制」`copyHint`，保留复制功能（clipboard + execCommand 兜底）；清理随之失效的 `copied` 状态、`copyTimer` ref 及 `.copyHint`/`.email baseline` 样式。
- 删除本会话已废弃的 `10月3日(7)` 视频（hero 已换 (8)，素材原件仍在旧草稿目录）。

## 上一会话（J: 盘，2026-10-04，已提交 58fb31c）
- **hero → 主界面直接进入（去渐隐）**：`App.jsx` 移除 `FADE_MS`、hero 的 `opacity` 渐隐过渡与主界面的 `showcaseFadeIn` 渐入动画；进入 `showcase` 后立即 `setHeroGone(true)` 卸载 hero 释放视频。
- **卡片入场去溶解**：`gl/scene.js` `parkForEntry` 里 `uEntry` 由 1 改 0，卡片贴图加载完即完整可见，去掉「缺席→抖动溶解」造成的黑场；螺旋旋转与返回定位保留。
- **hero 页去掉菜单导航板块**：`HeroPage.jsx` 移除 `NavMenu`（及 `onNavigate`/`onWork` props），`App.jsx` 删除不再使用的 `goShowcase`。hero 进入主界面仅靠滚轮滚到结尾。
- **工牌改为单击触发**：`HeroPage.jsx` 的 `LanyardBadge` 由「5 秒无操作自动落下」改为「单击页面任意区域落下」（`window` click 监听 → `setBadgeVisible(true)`）；滚轮滑动收起保留。
- **主标题字体修复**：原 Compressa 字体 URL（Cloudinary）已 **404 失效**，`TextPressure.jsx` 改为 **Roboto Flex**（Google Fonts，`@import` 加载）；flex 改 `space-between`（原项目为 `center`，若标题偏右/未居中可改回）；ref 回调改块体写法（React 19 安全）。
- **标签字号缩小 30%**：主页 `Launch`/`Scroll`（`ProjectShowcase.module.css`）与详情 `Role`/`Scroll`（`ProjectDetail.module.css`）标签 `0.76cqw` → `0.532cqw`；主页窄屏（≤768px）`1.28cqw` → `0.896cqw`。
- **详情 Role/Scroll 左移**：`ProjectDetail.module.css` 中 Role/Scroll 从卡片**右边缘右对齐**（`var(--card-right)` + `translateX(-100%)`）改为卡片**左边缘左对齐**（`left: 40px`）。
- **详情 Scroll/声明位置对齐主页**：详情 `Scroll` 与声明板块（`.disclaimer`）`bottom: 4.5%` → `calc(21% - 5.58cqw - 30px)`，与主页 Scroll 同位置公式。⚠️ 用户原话「下移」，但主页 Scroll 实际**更靠上**（约 8.3% vs 4.5%），所以本次是**上移**，方向待用户确认。
- 尝试过 `ParticleText` 替换主标题，后按用户要求**已还原并删除**该组件；主标题仍为 `TextPressure`。

## 更早会话（E: 盘，已提交 5c7b9b2）
- 全部项目详情长图 webp 化并全量接入（K1 34 段、V3 35 段、TG01 26、H26 25、V1 25、H22 26，含 `.thumb.webp` 缩略图）。
- hero 换新视频 `10月3日(6)-smooth.mp4`、主标题精确居中、移除 About Me/三生 logo。
- 新增 `CardSwap`（左上角四面转筒，悬浮切蓝、单击返回 hero）。
- 音频修复：首次交互解锁用 `audioOnRef`；翻页音效与音乐开关无关；入场螺旋连播音效；`gl/scroll.js` wheel 监听改挂 window。

## 更早会话（已提交 bfb0135、66009f0、2013cef、d8ac1b1、61527e7）
- V3 详情视频浮层（复用 K1 视频浮层逻辑）；音乐开关多次左移；返回箭头左对齐导航栏。
- K1 视频浮层（封面→全屏、背景变暗虚化、关闭按钮视频右外侧 50px；播放暂停背景音乐）；点击项目名旋转卡片 + 翻页连播音效。
- 卡片返回定位 + 螺旋入场；主页文字排版微调；翻页音效；hero 导航与主页面一致；详情页右侧标签对齐；顶部栏三元素中线对齐。

## 验证结果
- **本机（Node v24.15.0）`npm run build` 通过**（612 modules）。
- 各视觉/交互改动由用户在浏览器验收（模型无法看图，以用户确认为准）。
- 未验证：Roboto Flex 字体视觉、详情 Role/Scroll/声明位置、移动端表现。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；本机 Node 24 构建正常，构建验证请在本机做。
- **详情 Scroll/声明「下移」实为上移**：本次按「与主页 Scroll 同位置」改成了 `calc(21% - 5.58cqw - 30px)`（约 8.3%），但用户说的是「下移」；如需更靠下改小 `bottom` 值。**仍未获用户确认方向**。
- 视频素材文件夹名 `viede` 是 "video" 笔误；`V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格（URL 用 `%20`）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms、翻页音效节流 150ms、点击旋转音效间隔 120ms 为默认值，可再调。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。

## 下一步
1. 视觉验收：确认详情 Role/Scroll/声明位置、Roboto Flex 标题效果。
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

# 作品集进度交接

更新日期：2026-10-07（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**About 页面超宽屏（3440×1440）适配**、**卡片对齐与尺寸封顶**、**技能图标旋转轨道定位修复**、**卡片文字缩放**。视觉微调仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP、motion 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro` → `showcase` → `detail` → `section`（About 页 / 占位）。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`、`CardSwap`、`SectionPlaceholder`、`SectionTopBar`、`AboutPage`、`OrbitImages`（技能图标旋转轨道）、`TiltCard`（悬浮放大 + 3D 倾斜）。
- About 页面结构：`.page`（全屏外层：背景图 + 顶部栏 + 菜单导航）+ `.container`（内容层：卡片等）。背景图 `about-背景图.webp` 铺满全屏，内容按 cqw 缩放。
- About 页面内容：姓名职位、4 个玻璃卡片（个人信息/核心能力/能力与定位/工作经历）、联系方式、技能图标旋转轨道（OrbitImages）。

## 本次会话新增（E: 盘，2026-10-07）
- **能力与定位卡片宽度封顶**：`min(19.84cqw, 508px→400px)`。
- **工作经历卡片宽度封顶**：`min(21.36cqw, 547px→500px)`。
- **旋转轨道上移**：`.orbit` `bottom: calc(100% + 30px→50px)`，离卡片更远。
- **能力与定位与核心能力间距约束**：`.cardAboutGroup` `left` 改为 `max(calc(32.6% - 116px), calc(13.7% - 40px + min(10.09cqw, 258px) + 150px))`，保证间距 ≥150px。
- **左侧列布局 + 文字放大**（上轮未提交微调，本次一并提交）：个人信息/核心能力包进 `.leftColumn`（个人信息居中、核心能力底部）；文字整体放大约 15%（标题 `min(1.444cqw, 36.9px)`、正文 15.18px、公司名/职位 0.722cqw、时间段 0.812cqw）。

## 上一会话（J: 盘，2026-10-06，已提交 9f4fd19）
- **背景图**：`about-背景图.png`（4.77MB）→ `about-背景图.webp`（**96KB**，sharp quality 80）。背景铺满全屏（`.page` 外层），内容在内层 `.container`。
- **顶部栏 + 菜单导航**：移出内容层到 `.page`（全屏）；NavMenu 位置/字号与主页面一致（`left: calc(13.7% - 40px)`、`top: calc(13.75% - 65px)`）。App.jsx 为 AboutPage 接入 `onNavigate`，菜单可跳转到其它 section。
- **卡片对齐**：1/2 卡片左对齐菜单导航（`left: calc(13.7% - 40px)`，同宽）；3 卡片左对齐音乐开关（`left: calc(32.6% - 190px)`）；4 卡片右对齐邮箱（`right: calc(15.4% - 240px)`）；三卡（2/3/4）底部对齐距底 30px。
- **卡片宽度封顶**：用 `min()` 封顶，超宽屏不再横向放大——1/2 卡片 258px、3 卡片 508px、4 卡片 547px。
- **轨道定位**：卡片 3（能力与定位）+ 技能图标旋转轨道包进 `.cardAboutGroup`；轨道 `bottom: calc(100% + 30px)` 始终在卡片上方 30px；轨道容器用 `aspect-ratio: 20/5 !important` 覆盖（减少椭圆上下空白，避免撞到名字）。
- **文字缩放**：卡片文字先缩小 20%，再整体放大 10%——标题 `min(1.256cqw, 32.1px)`、正文 13.2px、公司名/职位 0.628cqw、时间段 0.706cqw。
- **公司名不换行**：`.expCompany` 加 `white-space: nowrap`；正文仍 `pre-wrap` 可换行。
- **Scroll 标签**：距底 30px，与三卡底部对齐（SectionTopBar）。
- 素材：`public/about-背景图.webp`（已提交）；`about-背景图.png`（4.77MB 源文件）与旧 `个人介绍.png`（6.35MB）**未提交**（本地保留，见已知问题）。

## 上一会话（E: 盘，2026-10-06，已提交 983d3b2）
- About 页面按 Figma 设计稿（node 685:86）完整落地：姓名职位、4 个玻璃卡片、联系方式、技能图标旋转轨道、开场渐显动画、卡片悬浮放大 + 3D 倾斜。
- 新增 `OrbitImages`（技能图标旋转轨道）、`TiltCard`（悬浮放大 + 3D 倾斜）、`SectionTopBar`（页面顶部信息栏）。
- `index.html` 新增 MiSans Light/Medium webfont。

## 上一会话（E: 盘，2026-10-05，已提交 e97df41）
- 主标题居中修复（flex space-between → center）；hero 换新视频 `10月3日(8)-smooth.mp4`；hero 遮罩调浅；邮箱去提示文字。

## 更早会话（已提交 d87a15e、58fb31c、5c7b9b2 等）
- About 页接入 + 个人介绍图 WebP 压缩；hero 去菜单/工牌单击触发/直接进入；卡片入场去溶解；主标题字体 Compressa→Roboto Flex；标签字号/位置微调；全部项目详情长图 webp 化接入；CardSwap 转筒；音频解锁修复；K1/V3 视频浮层；卡片返回定位 + 螺旋入场；翻页音效等。

## 验证结果
- **本机（Node v24.15.0）`npm run build` 通过**。
- About 页面各改动由用户在浏览器（3440×1440 超宽屏）视觉验收（模型无法看图，以用户确认为准）。
- 未验证：移动端表现、1920×1080 等其它屏幕。

## 已知问题 / 待办
- **E: 盘（Node v25.2.1）`npm run build` 崩溃**，已确认与代码无关；本机 Node 24 构建正常，构建验证请在本机做。
- **`public/about-背景图.png`（4.77MB 源文件）和 `public/个人介绍.png`（6.35MB 旧源文件）未提交 git**（本地保留作无损源；提交的是 96KB 的 WebP）。如需跨机同步源文件，可自行 `git add` 或改 .gitignore。
- About 页面适配主要针对 3440×1440 超宽屏；其它屏幕（1920×1080、移动端）表现待验。
- 卡片文字缩放是「先缩 20% 再放 10%」的净结果（标题 32.1px、正文 13.2px），如需微调可在 AboutPage.module.css 改。
- 视频素材文件夹名 `viede` 是 "video" 笔误；`V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格（URL 用 `%20`）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- MiSans 字体已通过 webfont 加载（Light/Medium/Regular/Bold）。

## 下一步
1. 视觉验收：About 页面卡片最终确认（超宽屏 + 其它屏幕）。
2. 合并 `feature/project-showcase` 到 `main`。
3. 接入 TG01/H26/V1/H22 的视频与文案（详情长图已接入）。
4. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频/图片按普通 Git 保存：`首页背景视频-smooth.mp4`（约 73MB）、hero 用的 `10月3日(8)-smooth.mp4`（36.3MB）等；GitHub 超 50MB 提示但未阻止。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（DASHSCOPE 欠费）。

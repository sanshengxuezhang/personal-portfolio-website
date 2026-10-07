# 作品集进度交接

更新日期：2026-10-07（J: 盘，Node v24.15.0）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**3D 工牌移到除 hero 外的所有页面（单击 CONTACT 触发）**、**About 页卡片整体放大 15%**、**About 页去掉联系方式板块**。3D 工牌的带子/卡扣对齐仍有细节未收尾。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP、motion 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro` → `showcase` → `detail` → `section`（About 页 / 占位）。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`、`CardSwap`、`SectionPlaceholder`、`SectionTopBar`、`AboutPage`、`OrbitImages`（技能图标旋转轨道）、`TiltCard`（悬浮放大 + 3D 倾斜）、`LanyardBadge`（3D 工牌）。
- 3D 工牌（LanyardBadge）：R3F Canvas + rapier 物理（绳索关节 + 球形关节）+ meshline 带子。**已从 HeroPage 移到 App 顶层**，`phase !== 'intro'` 时渲染（除 hero 外所有页面）。
- About 页面结构：`.page`（全屏外层：背景图 + 顶部栏 + 菜单导航）+ `.container`（内容层：卡片等）。背景图 `about-背景图.webp` 铺满全屏，内容按 cqw 缩放。
- About 页面内容：姓名职位、4 个玻璃卡片（个人信息/核心能力/能力与定位/工作经历）、技能图标旋转轨道（OrbitImages）。**联系方式板块已移除**。

## 本次会话新增（J: 盘，2026-10-07）
### 3D 工牌（LanyardBadge）移到除 hero 外所有页面
- **App.jsx**：新增 `badgeVisible` 状态；`openMenuSection` 中 `CONTACT` 例外——单击切换工牌下落/收起（不再进入占位页）；`goHome` 收起工牌；工牌下落可见时单击工牌以外区域（除 CONTACT 菜单）收起（`pointerdown` 监听，排除 `[data-badge]` / `[data-contact]`）；`phase !== 'intro'` 时渲染工牌容器。
- **HeroPage.jsx**：移除 LanyardBadge 及 badgeVisible / click / wheel 相关逻辑（工牌不再在 hero 页）。
- **NavMenu.jsx**：CONTACT 链接加 `data-contact` 标记，供收起逻辑排除。
- **新增 src/App.module.css**：工牌容器 `.badge`（绝对定位，`right: 250px`、宽 39%、全屏高、z-index 40；默认 `pointer-events: none`，避免透明画布挡住菜单等交互，`.interactive` 时才接收指针事件）。**关键修复**：`.badge > div, .badge > div > div { height: 100% }` 强制 R3F Canvas 外层 div 高度，修复画布塌缩成一半（此前工牌「太小」的根因）。
- **LanyardBadge.jsx**：锚点 `group position` 4→3.5（带子顶端下移，避免顶部被裁）；卡片 `scale` 2.25→2.3、`position` -1.2→-1.25。线宽 `lineWidth` 维持 1。

### About 页调整
- **AboutPage.jsx**：去掉「联系方式」板块，同时移除 `CONTACTS` 数组和 `ContactIcon` 组件。
- **AboutPage.module.css**（上轮未提交，本次一并提交）：卡片整体放大 15% 并加 `min()` 封顶——卡片宽度（个人信息/核心能力 258→297px、能力与定位 400→460px、工作经历 500→575px）、内边距、字号（标题 36.9→42.4px、正文 15.18→17.46px、公司名/职位/时间段均放大并封顶）；轨道 `left: 0` 与「能力与定位」卡片左对齐、宽度与卡片同宽；姓名职位 `top` 与菜单导航顶部对齐。

### 素材
- **public/Hobby/**：新增 8 张 PNG（Rectangle 31-38.png，共约 472K），尚未接入任何代码（待用，推测为「爱好/PLAYGROUND」板块素材）。

## 上一会话（E: 盘，2026-10-06，已提交 7170240）
- 能力与定位/工作经历卡片宽度封顶、旋转轨道上移、能力与定位与核心能力间距约束、左侧列布局 + 文字放大 15%（详见 commit 7170240）。

## 上一会话（J: 盘，2026-10-06，已提交 9f4fd19）
- 背景图 `about-背景图.png`（4.77MB）→ `about-背景图.webp`（96KB）；顶部栏 + 菜单导航移出内容层；卡片对齐/宽度封顶；轨道定位；文字缩放；公司名不换行；Scroll 标签。

## 更早会话（已提交 983d3b2、d87a15e、e97df41 等）
- About 页面按 Figma 落地、hero 换视频、卡片返回定位、音频解锁、CardSwap 转筒、项目详情长图 webp 化等，详见 commit 历史。

## 验证结果
- **本机（J: 盘，Node v24.15.0）`npm run build` 通过**（1023 模块，约 20s；仅 chunk 体积超 500KB 的提示，非错误）。
- About 页与工牌改动由用户在浏览器视觉验收（模型无法看图，以用户确认为准）。
- 未验证：移动端表现、1920×1080 等其它屏幕、工牌在超宽屏/窄屏下的最终位置。

## 已知问题 / 待办
- **3D 工牌带子末端与卡扣中心对齐仍不对齐**：曾尝试 `lineWidth` 1→0.2（带子变窄以匹配卡扣），用户反馈「带子宽度被压缩了，还原回来」，已还原为 1。对齐根因待查，需结合截图精确测距。
- **工牌水平位置为临时值**：容器 `right: 250px`（从 right:0 左移 250px），需视觉最终确认。
- **E: 盘（Node v25.2.1）`npm run build` 崩溃**，已确认与代码无关；本机 Node 24 构建正常，构建验证请在本机做。
- **`public/about-背景图.png`（4.77MB 源文件）和 `public/个人介绍.png`（6.35MB 旧源文件）未提交 git**（本地保留作无损源；提交的是 96KB 的 WebP）。如需跨机同步源文件，可自行 `git add` 或改 .gitignore。
- **`public/Hobby/` 素材尚未接入代码**（Rectangle 31-38.png），待后续板块使用。
- About 页面适配主要针对 3440×1440 超宽屏；其它屏幕（1920×1080、移动端）表现待验。
- 视频素材文件夹名 `viede` 是 "video" 笔误；`V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格（URL 用 `%20`）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- MiSans 字体已通过 webfont 加载（Light/Medium/Regular/Bold）。

## 下一步
1. 收尾 3D 工牌：带子末端与卡扣中心对齐（需精确测距）、水平位置最终确认。
2. 视觉验收：About 页面卡片最终确认（超宽屏 + 其它屏幕）。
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
- 视频/图片按普通 Git 保存：`首页背景视频-smooth.mp4`（约 73MB）、hero 用的 `10月3日(8)-smooth.mp4`（36.3MB）等；GitHub 超 50MB 提示但未阻止。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（DASHSCOPE 欠费）。

# 作品集进度交接

更新日期：2026-10-08（E: 盘）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**About 页文件夹改为口袋爱好微交互（悬浮图标飞出 + 猫卡片底部弹出）**、**hero 主标题改为 ASCII 波浪文字**。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP、motion 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro` → `showcase` → `detail` → `section`（About 页 / 占位）。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`、`CardSwap`、`SectionPlaceholder`、`SectionTopBar`、`AboutPage`、`OrbitImages`、`TiltCard`、`LanyardBadge`（3D 工牌）、**`PocketFloat`（口袋爱好微交互）**、**`SlideUpCard`（底部弹出卡片）**、**`ASCIIText`（ASCII 波浪标题）**。
- 3D 工牌（LanyardBadge）：R3F Canvas + rapier 物理 + meshline 带子，`phase !== 'intro'` 时渲染（除 hero 外所有页面）。
- About 页结构：`.page`（背景图 + 顶部栏 + 菜单导航）+ `.container`（内容层）。口袋位于「能力与定位」与「工作经历」之间；猫卡片弹窗（SlideUpCard）挂在 `.page` 层。

## 本次会话新增（E: 盘，2026-10-08）
### About 页口袋爱好微交互（PocketFloat）
- 新增 `PocketFloat` 组件，替代原文件夹（FolderFloat）：两张透明 PNG 底部对齐、交叉淡入淡出——`口袋-1.png`（闭合）/ `口袋-2.png`（打开）。
- 悬浮打开口袋，6 个爱好图标从口袋口向上飞出散落成「云」（确定性伪随机散落，避免重新渲染抖动）；单击口袋收回图标、切回闭合口袋。
- 图标参数（AboutPage 传入）：width 97 / openHeight 133 / closedHeight 109（原文件夹缩小 30% 后再 30%）、spread 200 / lift 70 / itemSize 68 / stagger 45 / bounce 0.3 / drift 0.5；浮动幅度系数 `drift * 15`。
- 爱好图标（`public/hobby-icons/`）：数位板（`dy:20` 下移）、毛笔（`rotate:-90` 逆时针）、猫（`public/爱好插图/猫.png`，可点击弹卡片）、笔记本电脑、相机、自行车。
- 口袋打开时中心有蓝色闪烁圆点（`.hintDot`，`#05b8ff`，`top: calc(50% - 6px)`）提示可点击关闭，`pointer-events:none` 不拦截鼠标。

### 猫卡片弹出（SlideUpCard）
- 新增 `SlideUpCard` 通用底部弹出卡片：点击猫图标 → `猫-1.png` 从屏幕底部缓慢滑入（0.8s，ease [0.22,1,0.36,1]），每次弹出随机左右旋转 ±10°；右上角「×」或点击遮罩关闭，卡片滑回底部。
- 卡片尺寸 max-height 50.4vh / max-width 60.2vw（原 72vh / 86vw，缩小 30%）。
- 卡片水平中心线对齐「能力与定位」卡片左边缘：`centerX = max(calc(32.6% - 116px), calc(13.7% - 40px + min(11.6cqw, 297px) + 150px))`（与 `.cardAboutGroup` 的 left 一致）。

### Hero 主标题 ASCII 波浪（ASCIIText）
- 新增 `ASCIIText` 组件（Three.js 着色器，port 自 React Bits / codepen）：hero 主标题 "PORTFOLIO" 由 TextPressure 换成 ASCII 波浪文字。
- `MainTitle.jsx`：TextPressure → ASCIIText（enableWaves / asciiFontSize 7 / planeBaseHeight 14）。
- `MainTitle.module.css`：标题容器高度 8cqw → 14cqw、宽度 60% → 75%；入场动画改为纯淡入。
- `index.html`：引入 IBM Plex Mono 等宽字体（Google Fonts）供 ASCII 标题使用。

### 素材
- `public/爱好插图/`：口袋-1.png、口袋-2.png（口袋闭合/打开）、猫.png（猫图标）、猫-1.png（猫卡片）。
- `public/hobby-icons/`：6 个爱好图标 webp（此前已在代码引用但未提交，本次一并提交）。

## 上一会话（J: 盘，2026-10-07，已提交 98397a0）
- 3D 工牌移到除 hero 外所有页面（单击 CONTACT 触发下落/收起）+ About 页卡片整体放大 15% + 去掉联系方式板块（详见 commit 98397a0 与 7170240）。

## 更早会话（已提交 7170240、9f4fd19、983d3b2、d87a15e、e97df41 等）
- 能力与定位/工作经历卡片宽度封顶、旋转轨道上移、About 页按 Figma 落地、hero 换视频、卡片返回定位、音频解锁、CardSwap 转筒、项目详情长图 webp 化等，详见 commit 历史。

## 验证结果
- E: 盘本机 `npm run build` 已知崩溃（Node v25 环境问题，与代码无关），未重跑；dev server 运行正常，HMR 无报错。
- 视觉验收以用户确认为准（模型无法看图）。

## 已知问题 / 待办
- **3D 工牌带子末端与卡扣中心对齐仍不对齐**（根因待查，需截图精确测距）。
- **工牌水平位置为临时值**：容器 `right: 250px`，需视觉最终确认。
- **口袋尺寸/图标散落/蓝点位置/猫卡片尺寸与对齐**为按文字描述微调的临时值，需用户视觉最终确认。
- E: 盘（Node v25.2.1）`npm run build` 崩溃，已确认与代码无关；本机 Node 24 构建正常，构建验证请在 J: 盘做。
- `public/about-背景图.png`（4.77MB）和 `public/个人介绍.png`（6.35MB）未提交 git（本地保留无损源；提交的是 96KB WebP）。
- `public/Hobby/`（Rectangle 31-38.png）素材尚未接入代码。
- About 页面适配主要针对 3440×1440 超宽屏；其它屏幕（1920×1080、移动端）待验。
- 视频素材 `viede` 笔误、文件名含空格（URL 用 %20）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 video 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- MiSans 字体已通过 webfont 加载。

## 下一步
1. 收尾 3D 工牌：带子末端与卡扣中心对齐、水平位置最终确认。
2. 视觉验收：About 页口袋/猫卡片/蓝点、hero ASCII 标题最终确认。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 TG01/H26/V1/H22 视频与文案。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- 另一台电脑（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频/图片按普通 Git 保存；GitHub 超 50MB 提示但未阻止。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（E:）用 `node vision.cjs`（DASHSCOPE 欠费）；另一台电脑（J:）用 modlens。

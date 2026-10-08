# 作品集进度交接

更新日期：2026-10-08（J: 盘，Node v24.15.0）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**About 页口袋 6 个图标各自弹出对应卡片**、**口袋展开时点击外部收回**、**全站图片 WebP 化（29.3MB → 2.9MB）**。3D 工牌带子/卡扣对齐仍有细节未收尾。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP、motion、sharp）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro` → `showcase` → `detail` → `section`（About 页 / 占位）。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`、`CardSwap`、`SectionPlaceholder`、`SectionTopBar`、`AboutPage`、`OrbitImages`、`TiltCard`、`LanyardBadge`（3D 工牌）、`PocketFloat`（口袋爱好微交互）、`SlideUpCard`（底部弹出卡片）、`ASCIIText`（ASCII 波浪标题）。
- 3D 工牌（LanyardBadge）：R3F Canvas + rapier 物理 + meshline 带子，`phase !== 'intro'` 时渲染（除 hero 外所有页面）。
- About 页结构：`.page`（背景图 + 顶部栏 + 菜单导航）+ `.container`（内容层）。口袋位于「能力与定位」与「工作经历」之间；爱好卡片弹窗（SlideUpCard）挂在 `.page` 层。
- **图片已全部 WebP 化**：站内引用的 PNG/JPG 已转为 `.webp`（sharp quality 80），引用已全部更新，原 PNG/JPG 已删除。

## 本次会话新增（J: 盘，2026-10-08）
### 口袋 6 图标各自弹出卡片
- 原只有「猫」图标能弹卡片；现在 6 个图标（数位板/自行车/猫/笔记本电脑/相机/毛笔）点击各自弹出对应大图。
- `AboutPage.jsx`：`HOBBY_ICONS` 每个条目加 `card` 字段指向 `public/爱好插图/卡片/<名称>-1.webp`；状态从 `catOpen` 布尔改为 `activeCard`（存 `{image, alt}`）；`SlideUpCard` 改为动态 `image`/`alt`。

### 口袋展开时点击外部收回
- `PocketFloat.jsx`：加 `wrapRef` + `useEffect`，展开（`open`）时监听 `document` 的 `pointerdown`，点击目标不在口袋容器内则 `setOpen(false)` 收回图标（与单击口袋自身等效）。

### 图标位置/尺寸微调
- 毛笔与自行车在 `HOBBY_ICONS` 数组中的顺序交换（展开后从左到右：数位板→自行车→猫→笔记本电脑→相机→毛笔）。
- 毛笔 `rotate: 180`（最终值，历史试过 90/-90/-180，180 与 -180 视觉等价）。
- 自行车 `scale: 1.15`（放大 15%）、`x: -20`（左移 20px）、`dy: 20`（下移 20px）。
- 数位板 `x: -20`、`dy: 40`（原 20 基础上再下移 20）。
- `PocketFloat.jsx` 为图标新增 `x`（左右偏移）和 `scale`（缩放）两个单项覆盖字段（原先只有 `dy`/`rotate`）。

### 全站图片 WebP 化（重点）
- 用 sharp（quality 80）把站内引用的 **42 张** PNG/JPG 转为 WebP，**29.3MB → 2.9MB（约 10%）**。
- 涵盖：轨道/轮播图标 `icon/1-13`、爱好卡片 `爱好插图/卡片/*`、口袋 `口袋-1/2`+猫图标、左上角卡片 `卡片/*`、logo/头像/手写、宇航员 `宇航员-5/头盔`+`36-2-1`、3D 工牌贴图 `lanyard-1`+`card-base-dark-4`、项目封面 `projects/*.jpg`（6）+视频封面（2）。
- 更新引用共 11 个文件（`.png`/`.jpg` → `.webp`）；原 PNG/JPG 已删除。
- 之后用户又更新了「自行车-1」卡片：`自行车-1.png`（1075KB）→ `自行车-1.webp`（109KB）。

## 上一会话（E: 盘，2026-10-08，已提交 45afc4d）
- 口袋爱好微交互（PocketFloat 替代 FolderFloat：悬浮打开、6 图标飞出散落、蓝点提示）、猫卡片底部弹出（SlideUpCard）、hero 主标题改 ASCII 波浪（ASCIIText）。

## 上一会话（J: 盘，2026-10-07，已提交 98397a0）
- 3D 工牌移到除 hero 外所有页面（单击 CONTACT 触发）+ About 页卡片整体放大 15% + 去掉联系方式板块。

## 更早会话（已提交 7170240、9f4fd19、983d3b2、d87a15e、e97df41 等）
- 卡片宽度封顶、旋转轨道、About 页按 Figma 落地、hero 换视频、卡片返回定位、音频解锁、CardSwap 转筒、项目详情长图 webp 化等，详见 commit 历史。

## 验证结果
- **本机（J: 盘，Node v24.15.0）`npm run build` 通过**（dev server HMR 无报错，中文名 webp 经 URL 编码请求返回 200）。
- 视觉验收以用户确认为准（模型无法看图）。
- 未验证：移动端表现、1920×1080 等其它屏幕。

## 已知问题 / 待办
- **3D 工牌带子末端与卡扣中心对齐仍不对齐**（根因待查，需截图精确测距）。
- **工牌水平位置为临时值**：容器 `right: 250px`，需视觉最终确认。
- **WebP 化后，带透明底的图标/卡片可能出现边缘白边**（lossy q80 的典型现象），需用户视觉确认；若出现，可对透明图单独用无损 webp 重转。
- **口袋尺寸/图标散落/蓝点位置/猫卡片尺寸与对齐**仍为按描述微调的临时值，需视觉最终确认。
- E: 盘（Node v25.2.1）`npm run build` 崩溃，已确认与代码无关；构建验证请在 J: 盘做。
- `public/about-背景图.png`（4.77MB）和 `public/个人介绍.png`（6.35MB）未提交 git（本地保留无损源；提交的是 WebP）。
- `public/Hobby/`（Rectangle 31-38.png）素材尚未接入代码，也未 webp 化。
- About 页面适配主要针对 3440×1440 超宽屏；其它屏幕（1920×1080、移动端）待验。
- 视频素材 `viede` 笔误、文件名含空格（URL 用 %20）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 video 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- MiSans 字体已通过 webfont 加载。

## 下一步
1. 收尾 3D 工牌：带子末端与卡扣中心对齐、水平位置最终确认。
2. 视觉验收：About 页口袋/卡片/蓝点、hero ASCII 标题、webp 透明图边缘。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 TG01/H26/V1/H22 视频与文案。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频/图片按普通 Git 保存；GitHub 超 50MB 提示但未阻止。
- 图片转换：`node_modules/sharp` 已安装（v0.35.5），转换用 `sharp(file).webp({quality:80}).toFile(out)`。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑（E:）用 `node vision.cjs`（DASHSCOPE 欠费）。

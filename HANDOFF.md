# 作品集进度交接

更新日期：2026-10-06（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**About 页面按 Figma 设计稿（node 685:86）完整落地** —— 姓名职位、4 个玻璃卡片、联系方式、技能图标旋转轨道、开场渐显动画、卡片悬浮放大 + 3D 倾斜。视觉微调仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP、motion 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（About 页 / 占位）。**hero→showcase 已去掉 800ms 渐隐，直接进入**。
- 共享组件：`BackButton`、`TopBarControls`、`NavMenu`、`CardSwap`（左上角转筒）、`SectionPlaceholder`、`SectionTopBar`（新增：页面顶部信息栏——返回/首页/音乐开关/邮箱/launch/Scroll，非 hero 页面统一复用）、`AboutPage`、`OrbitImages`（技能图标旋转轨道）、`TiltCard`（悬浮放大 + 3D 倾斜，新增）。
- 左侧菜单「ABOUT」→ 进入 `AboutPage`（全屏黑底 + 背景人物图 + 玻璃卡片）；其余菜单项仍为 `SectionPlaceholder`（已同步主页顶部信息）。
- About 页面：按 Figma 设计稿（node 685:86，2560×1279）落地——姓名/职位、4 个玻璃卡片（个人信息 / 核心能力 / 能力与定位 / 工作经历）、联系方式（邮箱 / 电话 / 地图）、技能图标旋转轨道。正文 15px / 60% 白，标题 #f19500，职位 #05b8ff。文字均为真实 DOM 文本可复制。
- 详情页 `ProjectDetail`：长图纵向滚动、顶部栏、右侧缩略图导航、左侧项目分工、Role/Scroll 标签；有 `video` 字段时顶部渲染视频封面。
- 卡片返回定位：`lastCardIndex` + `initialIndex` + `entryTarget`（螺旋入场并停在点的那张卡）。
- 入场：卡片 `uEntry=0`（一加载完就完整可见，去溶解），保留螺旋旋转（`entrySpinDuration` 2400ms）。
- 翻页音效：与背景音乐开关无关——主页滚轮、点击项目名连播、入场螺旋连播。

## 本次会话新增（E: 盘，2026-10-06）
- **About 页面（Figma 设计稿完整落地，替换此前的个人介绍长图）**：
  - `src/components/AboutPage/AboutPage.jsx` + `.module.css`：姓名职位 + 4 个玻璃卡片 + 联系方式 + 技能图标旋转轨道；背景 `public/about/about-bg.png`。
  - 玻璃卡片：`backdrop-filter: blur(20px) saturate(1.4)` + 半透明白渐变 + 内高光 + 外投影。
  - 尺寸体系：卡片宽度 / 字号用 `cqw`（横向缩放），纵向定位用视口高度 `%`，正文固定 15px。
- **About 视觉细化（本会话）**：
  - 4 卡片宽度不变、高度随文字自适应，上下内边距 1.5cqw；除「个人信息」外其余 3 卡底部对齐。
  - 工作经历正文段落间正常换行（`white-space: pre-wrap`，不留额外间隙）；标题「工作经历」与正文左对齐（时间轴缩进 1.6cqw）。
  - 字体粗细：正文 300（MiSans Light）、年份 / 公司名 / 联系方式 500（MiSans Medium）、标题 700；`index.html` 新增 MiSans Light / Medium webfont（原来只有 400 / 700）。
  - 联系方式整体缩小 20%。
- **技能图标旋转轨道**：新增 `OrbitImages` 组件（从旧草稿复制），13 个技能图标（`/icon/1.png`…`13.png`）椭圆轨道循环旋转，置于「能力与定位」卡片上方。
- **开场渐显动画**：7 个板块按顺序依次渐显——名字职位 → 个人信息 → 核心能力 → 能力与定位 → 工作经历 → 联系方式 → 技能图标轨道（最后），opacity 0→1。
- **卡片悬浮动效**：新增 `TiltCard` 组件，悬浮放大 10% + 跟随鼠标 3D 倾斜（最大 10°，弹簧平滑，perspective 1100px）。
- **顶部信息同步**：新增 `SectionTopBar`，除 hero 外的页面统一显示主页顶部信息（返回键 / 音乐开关 / 邮箱 / launch / Scroll）。

## 上一会话（E: 盘，2026-10-05，已提交 e97df41）
- 主标题居中修复、hero 换新视频（`10月3日(8)-smooth.mp4`）、hero 黑色遮罩调浅、邮箱去提示文字。

## 上一会话（E: 盘，2026-10-05，已提交 d87a15e）
- About 页面接入（个人介绍长图 + WebP 压缩）——**本会话已被 Figma 设计稿版 About 页替代**。

## 更早会话（已提交 58fb31c、5c7b9b2、bfb0135、66009f0、2013cef、61527e7）
- hero→主界面直接进入（去渐隐）；卡片入场去溶解；hero 去 NavMenu、工牌单击触发；主标题字体 Compressa(404)→Roboto Flex；主页/详情标签字号缩小 30%；全部项目详情长图 webp 化并全量接入；CardSwap 转筒；音频解锁修复；K1、V3 视频浮层；卡片返回定位 + 螺旋入场；翻页音效；详情页标签/顶部栏对齐等。

## 验证结果
- About 页面各视觉改动已由 Playwright 程序化验证：卡片定位 / 底部对齐 / 字体粗细（300/500）/ 动画出现顺序 / 悬浮放大（1.1 倍）与倾斜，均无控制台报错；最终视觉外观由用户在浏览器验收（模型无法看图）。
- **E: 盘（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），构建验证请在 J: 盘（Node v24）做。
- 未验证：移动端表现。

## 已知问题 / 待办
- **E: 盘（Node v25.2.1）`npm run build` 崩溃**，已确认与代码无关；本机（J:）Node 24 构建正常，构建验证请在 J: 盘做。
- 视频素材文件夹名 `viede` 是 "video" 笔误；`V3 video.mp4`、`V3 video cover.jpg`、`K1 video cover.jpg` 文件名含空格（URL 用 `%20`）。
- 视频浮层：K1、V3 已接入；TG01/H26/V1/H22 无 `video` 字段。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 工作经历卡片很高（接近整屏高），悬浮放大时顶部/底部略超屏幕被裁（容器 `overflow:hidden`）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。

## 下一步
1. 视觉验收：About 页面（4 卡片 / 旋转轨道 / 开场动画 / 悬浮动效）最终确认。
2. 合并 `feature/project-showcase` 到 `main`。
3. 接入 TG01/H26/V1/H22 的视频与文案（详情长图已接入）。
4. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机（E: 盘）ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25.2.1，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- 另一台电脑（J: 盘）ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- 视频按普通 Git 保存：`首页背景视频-smooth.mp4`（约 73MB）、hero 用的 `10月3日(8)-smooth.mp4`（36.3MB）等；GitHub 超 50MB 提示但未阻止。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（E:）用 `node vision.cjs`（DASHSCOPE 欠费，暂不可用）；J: 盘用 modlens。

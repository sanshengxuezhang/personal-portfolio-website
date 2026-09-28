# 作品集进度交接

更新日期：2026-09-29（E: 盘，Node v25.2.1）

## 当前目标
作品展示主界面（WebGL 3D 轮播）+ 项目详情页已成型。本阶段完成：**卡片返回定位**（点卡片进详情、返回时螺旋入场并停在点的那张卡）、**主页文字排版微调**、**翻页音效**。视觉微调与真实素材接入仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（左侧菜单占位页），带 800ms 交叉淡入淡出。
- 共享组件：`BackButton`（返回键）、`TopBarControls`（音乐开关 + 邮箱复制）、`NavMenu`（左侧菜单 WORK/ABOUT/PLAYGROUND/CONTACT，hover 切换激活/模糊）、`SectionPlaceholder`（占位页）。
- 详情页 `ProjectDetail`：长图纵向滚动（Esc 返回）、顶部栏、右侧缩略图导航（拖动同步滚动，≤1100px 隐藏）、左侧项目分工、右侧标签对齐（已用 Playwright 实测对齐）。
- hero 开场页接入 NavMenu；`useVideoScroll` 新增 `disabled` 参数（离开 intro 时停止拦截滚轮）。

### 本次会话新增（J: 盘）
- **卡片返回定位 + 螺旋入场**（3 文件）：
  - `src/App.jsx`：新增 `lastCardIndex` 状态；`openProject(id, index)` 记录点中的卡片索引；`goHome` 回到开场时清空；把 `initialIndex` 传给 ProjectShowcase。
  - `src/components/ProjectShowcase/ProjectShowcase.jsx`：接收 `initialIndex`，本地 `activeIndex` 用它初始化；点卡片把索引一并上报。
  - `src/components/ProjectShowcase/gl/scene.js`：`createCarousel` 新增 `initialIndex` 参数 → 计算 `entryTarget`（默认 `cards.length/2`，恢复时 `initialIndex - cards.length/2`），入场螺旋 `parkForEntry`/`beginEntry` 停到 `entryTarget`。效果：返回详情时播放与首次入场相同的螺旋动画、结束停在点的那张卡。
- **主页文字排版微调**（`ProjectShowcase.module.css`、`NavMenu.module.css`）：
  - 右下作品名称列表（`.productList`）：字号 1.1→0.88cqw（缩小 20%）、`line-height`→0.8、改为 `bottom: calc(21% - 5.58cqw)` 与左侧「01」数字底部对齐。
  - 左上菜单导航（`NavMenu .menu`）：`gap` 0.5→0.2cqw。
  - 「01」数字 `line-height` 保持 0.9（曾试 0.5 后还原）。
- **翻页音效**：
  - `public/music/翻页声.mp3`（10KB）。
  - `ProjectShowcase.jsx` 内：挂载时创建音效对象；监听 `wheel`，仅当背景音乐关闭（`audioOn === false`）时播放一次，节流 150ms。只挂载在 showcase（主页），hero/详情页天然不生效。

### 本次会话新增（E: 盘）
- **hero 导航菜单与主页面大小/位置一致 + 左对齐**（`HeroPage.module.css`、`NavMenu.module.css`）：
  - `.nav` 左移：`left` 改为 `5.78%`，与左下「个人作品集」（FooterInfo `.left` margin-left 同为 5.78%）左对齐。
  - `.nav` 上移：`top` 改为 `calc(13.75% - 35px)`，与主页面/详情页统一。
  - hero 画布是 16:9 信箱（letterbox），`cqw` 会随画布宽度缩小导致字号偏小；改用视口单位覆盖：`--nav-link-size: 1.16vw`、`--nav-gap: 0.2vw`。
  - `NavMenu` 字号/间距改为 CSS 变量 `var(--nav-link-size, 1.16cqw)` / `var(--nav-gap, 0.2cqw)`，供 hero 覆盖。
- **详情页右侧标签**（`ProjectDetail.jsx` + `.module.css`，新增 `public/三生logo.svg`）：
  - 去掉「Viauco K1」两行，换成更大的「K1」（`2.6cqw`）；右上新增 `三生logo.svg`（`top: calc(13.75% - 35px)` 与导航菜单顶部对齐）；「2024-2026」保留在底部。
  - 三生logo / K1 / 2024-2026 三元素**居中对齐**：统一 `right` + `transform: translateX(50%)`，中心落同一 x（Playwright 实测中心都 = 1692.7px）。
  - 删除 `labelRef`/`yearRef` 及 letter-spacing 拉伸逻辑（不再需把年份拉到与 Viauco K1 等宽）。
  - 点击菜单 WORK 返回主页面（`onWork={onBack}`）。
- **主页面/详情页顶部栏三元素垂直中线对齐**（`ProjectShowcase.module.css`、`ProjectDetail.module.css`）：
  - 返回键 / 音乐开关 / 邮箱原本 `top: calc(5.8% - 30px)` 顶对齐，因字号不同（0.865/0.665/0.56cqw）中线错位。
  - 统一改为 `top: calc(5.8% - 30px + 0.787cqw)` + `transform: translateY(-50%)`；`0.787cqw` = 返回键图标半高（0.865×1.82/2），返回键位置不变，另两元素下移对齐。
  - Playwright 实测三元素中线都 = 47.75px（1920×1080，主页面与详情页一致）。
- **主页面排版**（`ProjectShowcase.module.css`，一并提交）：
  - 左上大序号「01」移到右下（`.index` `left`→`right`）；作品列表移到左下（`.productList` `right`→`left`，右对齐改左对齐）。
  - `.nav`、`.casesTitle` `top` 从 `13.75%` 统一上移到 `calc(13.75% - 35px)`。

## 验证结果
- **本机（Node v24.15.0）`npm run build` 通过**；`node --test src/data/projects.test.mjs` 通过（1/1）。
- 卡片返回定位、文字微调、翻页音效均由用户在浏览器中视觉验收（模型无法看图，以用户确认为准）。
- 之前另一台电脑（E: 盘，Node v25）的 Playwright 实测：详情页标签对齐、hero 导航直达主界面等（见旧版交接记录）。
- 本次（E: 盘）Playwright 实测：顶部栏三元素中线对齐 = 47.75px（主/详情页一致）；详情页右侧三生logo/K1/2024-2026 中心对齐 = 1692.7px；hero 导航左对齐「个人作品集」= 119px；详情页点 WORK 返回主界面（inDetail:false）。
- 未验证：文字排版与 Figma 像素级一致性；移动端表现；真实素材。

## 已知问题 / 待办
- **另一台电脑（Node v25.2.1）`npm run build` 崩溃**（rolldown 渲染期，退出码 0xC0000409），已确认与代码无关；**本机 Node 24 构建正常**，构建验证请在本机做。后续可换 LTS Node 或升级 vite/rolldown。
- 移动端/触屏进不了主界面（开场视频只响应滚轮）；用户已确认暂缓。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设 MiSans，无 @font-face/CDN，回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`）未实现，用途待确认。
- 6 个项目真实图片与文案未完全接入（`public/projects/` 已放部分素材，`detailImages` 长图待填）。
- 翻页音效节流 150ms 可再调（如需「每次滚轮手势只响一声」可改 debounce）。

## 下一步
1. 视觉验收：对照 Figma 微调详情页与主页面文字排版位置/字号。
2. 接入 MiSans 字体。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 6 个项目真实图片、长图与文案。
5. 移动端触屏进入主界面。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。
- 换电脑继续：`git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`。

## 本机环境说明
- 本机 ACTIVE 仓库路径：`J:\AI学习\vibecode项目\Personal portfolio website`（Node v24.15.0 / npm 11.12.1，构建正常）。
- 另一台电脑 ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`（Node v25，构建崩溃、dev 正常）。旧草稿目录 `E:\vibe code\Personal portfolio website` 不要改。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存、`.env` 不进入仓库（已 gitignore）；各电脑单独配置 Figma MCP 令牌。
- `public/首页背景视频-smooth.mp4`（约 73 MiB）按普通 Git 保存，GitHub 提示超 50MB 但未阻止上传。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地 dev server + Playwright，不作为已通过的自动测试。
- 识图：本机（J:）用 modlens；另一台电脑用 `node vision.cjs`（其 DASHSCOPE 欠费）。

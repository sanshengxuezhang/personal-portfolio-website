# 作品集进度交接

更新日期：2026-09-28

## 当前目标
作品展示主界面（WebGL 3D 轮播）已成型，本阶段新增**项目详情页**（长图滚动 + 顶部栏 + 左侧菜单 + 右侧缩略图导航 + 项目分工）与**菜单占位页**，完成主页面右侧文字模块对齐，**hero 开场页接入左侧导航菜单**，并修复详情页右侧标签对齐。视觉微调与真实素材接入仍在进行中。

## 当前代码状态
- React 19 + Vite 8 + Three.js（另有 GSAP 等）；准确版本见 `package.json` / 锁文件。
- App.jsx 阶段机扩展为 4 阶段：`intro`（开场视频）→ `showcase`（作品主界面）→ `detail`（项目详情页）→ `section`（左侧菜单占位页），带 800ms 交叉淡入淡出。
- 新增共享组件（主页面与详情页复用，样式由父级注入定位）：
  - `src/components/BackButton/` — 返回键（箭头图标）。
  - `src/components/TopBarControls/` — 音乐开关 + 邮箱（点击复制，clipboard + execCommand 兜底）。
  - `src/components/NavMenu/` — 左侧菜单 WORK/ABOUT/PLAYGROUND/CONTACT：默认 WORK 白色+`→` 前缀；hover 切换激活项、非激活项变灰+模糊；鼠标离开重置；WORK 点击不导航，其余项进入占位页。
  - `src/components/SectionPlaceholder/` — 菜单占位新界面（返回主界面）。
- 新增详情页 `src/components/ProjectDetail/`：
  - `ProjectDetail.jsx` — 长图纵向滚动（黑底），Esc 返回，切换项目时回到顶部。
  - 顶部栏与主页面一致（返回键 + 音乐开关 + 邮箱，功能完整）。
  - 右侧整体缩略图导航：鼠标按下/上下拖动控制滚动进度；指示器为正方形白色描边框（宽=缩略图宽，高由 JS 同步）；滚动 ↔ 指示器/缩略图平移双向同步（scroll 监听 + ResizeObserver + setPointerCapture）；≤1100px 隐藏。
  - 左侧项目分工模块（项目监制/前期策划/后期执行/项目渲染/摄影师，共 5 行），垂直居中、行高 1。
  - **右侧标签对齐（已修复并用 Playwright 实测验证）**：Viauco K1（垂直居中）与 2024-2026（底部，与左下声明板块中线对齐）左右边缘精确重合（left 1604.3 / right 1692.7 / width 88.3 @1920×1080）。两个关键点：
    - 两者的 `right` 用**相同 calc 值**（此前年份多加了 `+ 4.6cqw`，导致年份整块跑到 Viauco K1 左侧一列——就是用户看到的"没有对齐"）。
    - 年份拉伸用 `getBoundingClientRect().width`（亚像素），`offsetWidth` 取整会让 88.3 与 87.8 都读成 88、差恒为 0、迭代提前停。
  - **左侧底部声明板块**：字体 0.7cqw 缩小 30% → 0.49cqw；年份 bottom 偏移按新声明高度重算（4.5% + 0.113cqw），中线对齐保持。
  - **定位陷阱（已修复）**：`position: fixed` 顶栏若只设 top/left/right（高度 0），百分比 top 的子元素会跑到屏幕外，必须用 `inset: 0` 提供全屏定位上下文。
- **hero 开场页接入左侧导航菜单**：与主页/详情页同一 NavMenu 组件，位置一致（left 13.7%-80px / top 13.75%）；点击 WORK 直接进入作品主界面（新增 `onWork` 回调），其余项进占位页。
- **useVideoScroll 新增 `disabled` 参数**：phase 离开 intro（如点击 WORK 跳过开场视频）时立即停止拦截滚轮，否则进入主界面后滚轮仍被视频 scrub 吃掉、干扰轮播。
- 主页面右侧 4 个文字模块（邮箱 / Cases / 项目简介 / 作品列表）右边缘对齐于 `right: calc(15.4% - 190px)`（先整体左移 60px、再右移 50px）；项目简介文字右对齐。
- 新增图片素材：`public/projects/`（h22/h26/k1/tg01/v1/v3 等 jpg 与 k1/ 目录）。
- 已删除：宇航员板块及其组件（OrbitImages、CoreCompetency）。`AstroZoom.jsx` 此前就未被引用，本次未动。
- 文字排版对照 Figma 设计稿 `node 83:9`（左右两栏编辑式）。
- 开源来源：`dither-blur-carousel`（MIT，卡片 12→6，`angleStep` 0.8→1.5）。

## 验证结果（本次已测）
- 之前已测：`npm run build` 通过（在旧电脑 J: 上）；`node --test src/data/projects.test.mjs` 通过；Playwright 无头实测轮播渲染正常。
- 本次会话 Playwright 实测（1920×1080，5174 端口）：
  - 详情页右侧标签对齐：Viauco K1 与 2024-2026 的 left/right/width 完全一致（1604.3 / 1692.7 / 88.3），年份 letter-spacing 收敛至 1.3941px；年份中线与左下声明板块中线一致（1015.4，声明字号缩小 30% 后仍对齐）。
  - hero 开场页导航：点击 WORK 直接进入作品主界面（Cases 出现、滚轮放行给轮播、hero 约 1.5s 后卸载）。
- 本次会话：详情页顶栏/菜单/缩略图导航/项目分工均由用户在浏览器中视觉验收（模型无法看图，以用户确认为准）。
- 未验证：文字排版与 Figma 的像素级一致性；移动端表现；真实素材。

## 已知问题 / 待办
- **本机 `npm run build` 崩溃（重要）**：在本电脑（Node v25.2.1 + Windows）上 vite build 在「rendering chunks」阶段原生崩溃（退出码 0xC0000409，rolldown 渲染期），已确认与代码改动无关（干净 HEAD 同样崩溃），怀疑是 Node 25 与 rolldown 绑定不兼容。开发服务器（`npm run dev`）完全正常，用户验收不受影响。后续可尝试：换 LTS Node（如 22/24）跑构建，或升级 vite/rolldown。在构建恢复前不要依赖 build 产物验证。
- 移动端/触屏进不了主界面（开场视频只响应鼠标滚轮）；用户已确认本次先不做。
- 轮播输入锁 600ms：持续滚动过久会轻微扰动落点。
- MiSans 字体未加载（`font-family` 已设为 MiSans，但无 `@font-face`/CDN，会回退 Arial）。
- Figma 右下黑矩形（`Rectangle 16`，383×271）未实现，用途待确认（卡片缩略图？装饰块？）。
- 6 个项目真实图片与文案未完全接入（`public/projects/` 已放入部分素材，`src/data/projects.js` 待核对）。
- 详情页 `detailImages` 长图需放入 `public/projects/` 并在项目数据中填路径（当前未填时显示封面占位 + 提示）。
- 本机识图 API 欠费（DASHSCOPE 返回 Arrearage），`vision.cjs` 暂时不可用；视觉验收依赖用户在浏览器中确认。

## 下一步
1. 视觉验收：对照 Figma 微调详情页与主页面文字排版的位置/字号。
2. 接入 MiSans 字体（`@font-face` 或 CDN）。
3. 合并 `feature/project-showcase` 到 `main`。
4. 接入 6 个项目真实图片、长图与文案。
5. 移动端触屏进入主界面（见上待办）。

## 分支与同步状态
- 当前工作分支：`feature/project-showcase`（**尚未合并到 main**）。本会话全部工作都在该分支上。
- 换电脑继续时：`git fetch origin` → `git checkout feature/project-showcase`（或按需合并到 main 后再切）。

## 本机环境说明
- 当前电脑 ACTIVE 仓库路径：`E:\vibe code\wangzhi\个人作品网站\personal-portfolio-website`。
- 旧草稿目录（非 git，仅参考）：`E:\vibe code\Personal portfolio website`，不要在其中改代码。
- GitHub 私有仓库：`https://github.com/sanshengxuezhang/personal-portfolio-website`。
- `.mcp.json`（含 Figma 令牌）、插件登录、本机代理缓存不进入仓库（`.mcp.json` 已在 `.gitignore`）；家里需单独配置 Figma MCP 令牌。
- `public/首页背景视频-smooth.mp4`（约 73 MiB）按普通 Git 保存，GitHub 提示超 50MB 但未阻止上传。
- `test-smooth.mjs`、`test-align.mjs` 是手动检查脚本，需本地开发服务 + Playwright 浏览器，不作为已通过的自动测试。`test-align.mjs` 用 DOM 测量验证详情页右侧标签对齐（须跑在 5174，见下）。
- **本机有两个 dev server，测试时必须用 5174**：5173 是旧草稿目录 `E:\vibe code\Personal portfolio website` 的旧代码（无阶段机、有 OrbitImages），5174 才是 ACTIVE 仓库。端口被占时 Vite 会自动换端口，不要假设端口号。
- 本机无原生识图能力：看图片用 `node vision.cjs "<图片路径>" "用中文描述这张图片"`（Key 在项目根 `.env`）。

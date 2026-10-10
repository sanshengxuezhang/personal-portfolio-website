# 作品集进度交接

更新日期：2026-10-10（J: 盘，Node v24.15.0 / npm 11.12.1）

## 当前目标与状态
- 作品展示 WebGL 3D 轮播、项目详情、About 和 Playground 图片墙已接入。
- 本阶段完成工牌「三生 logo 内全息镭射」效果；当前最终设置为编织背景、logo 内细颗粒光谱随鼠标变化，整面渐变高光关闭。
- 用户在 2026-10-09 已确认之前的 3D 工牌结构和页面视觉验收。此后新全息效果按最新指令调整；最新整体效果未另行获得完整验收确认。
- 当前工作分支：`feature/project-showcase`，尚未合并到 `main`。

## 技术与运行
- React 19 + Vite + Three.js；R3F、drei、Rapier、meshline、GSAP、motion、sharp。准确版本以 `package.json` 和 `package-lock.json` 为准。
- 安装：`npm ci`；开发：`npm run dev`；构建：`npm run build`。
- App 阶段：`intro` → `showcase` → `detail` → `section`（About / Playground / 占位页）。
- 开发服务、对话、插件登录和环境变量不通过 Git 同步；另一台电脑需重新启动服务。

## 本次完成（2026-10-10）
### 工牌全息效果
- 新增 React Bits `ProfileCard` JS-CSS 原始组件，无新增依赖。来源：
  - https://reactbits.dev/components/profile-card
  - https://reactbits.dev/r/ProfileCard-JS-CSS.json
- 官方 CSS 的变量从 `:root` 改为 `.pc-card-wrapper`，防止影响全站；工牌专属覆盖位于 `src/components/ProfileCard/BadgeProfileCard.css`。
- 删除旧 Rainbow ShaderMaterial 叠加层，使用 ProfileCard CSS 光谱/颗粒效果，通过 `Html` 叠加到原有 3D 工牌正面。
- 正面四角投影为 CSS 单应矩阵，使卡面随 Rapier 刚体移动；翻到背面和收起后隐藏正面层。DOM 不截获指针，拖拽和双击翻面仍交给 WebGL。
- 不显示 ProfileCard 示例姓名、头像和按钮；保留原工牌照片、文字、二维码背面、卡扣、带子及原交互。
- 鼠标 UV 映射到 CSS 指针变量并平滑更新；全息只出现在固定的三生 logo 蒙版内。
- 当前最终参数（继续开发时以代码为准）：
  - logo SVG 缩放 `0.1277535`；最后一次放大 30% 已按「回撤一步」撤销。
  - 错行重复蒙版尺寸 `274.457 × 228.055px`；logo 间边缘间距保留缩小 30% 的设置。
  - 颗粒平铺 `72 × 72px`；静止 shine opacity `0.18`，悬浮/拖拽 `0.85`。
  - `.pc-glare` 和 `.pc-shine::after` 隐藏、shine 底层背景为空、`innerGradient="none"`，整面渐变高光关闭。
  - 使用 `profile-card-front.webp`，编织纹理已恢复。
- 新素材：`profile-card-front.webp`（原贴图正面裁切，无损）、`profile-card-grain.webp`（细颗粒，无损）、`profile-card-logo-pattern.svg`（现有三生 logo 路径组成的蒙版）。
- `profile-card-front-black.webp` 为尝试纯黑背景时的备用素材，目前未引用；当前使用编织版。

### 挂绳稳定性修复
- 浏览器实际出现 MeshLineGeometry 坐标 NaN，挂绳消失。旧平滑系数 `delta * clampedDistance * 50` 在长帧时会超过 1，引起超调和坐标发散。
- 改为 `1 - exp(-min(delta, 0.1) * clampedDistance * 50)`，并重建非有限的缓存坐标；在实际浏览器中确认挂绳恢复。
- 挂绳宽度仍为 `1`，纹理 `/lanyard-1.webp`，没有以缩窄挂绳解决对齐问题。
- 原工牌结构参数保持：camera `[0,0,20]` / fov `20`；根位置 `[0,3.5,0]`；三段 rope 长度各 `1`；球铰链卡片锚点 `[0,1.45,0]`；卡面 scale `2.3`、position `[0,-1.25,-0.05]`。
- 容器 `right:250px`、width `39%`、height `100%`；R3F 内层容器高度修复保留。

### About 口袋与 Playground 图片
- 关闭口袋支持单击打开，仍支持悬浮打开；展开后单击口袋/外部收回，6 个图标各自打开对应卡片。
- 更新 `TG01-1.webp`、`TG01-5.webp` 为用户提供的新版原图；墙面使用各自 `.thumb.webp`，全屏预览使用 `full || img`，避免打开预览时仍加载缩略图。
- `TG01-1` ratio 调整为 `1.27`，`TG01-5` 为 `1.65`。
- 用户此前确认全屏原图摩尔纹消失，但缩略图仍有；本次同步未重新确认所有缩略图的视觉问题已解决。

### 图片规范与素材保存
- `AGENTS.md`、`source-images/README.md` 和转换脚本已统一：后续新增非 WebP 图片转为无损 WebP，不做有损压缩。
- `scripts/convert-images.mjs` 使用 `sharp(...).webp({lossless:true})`；源图保留在忽略的 `source-images/`。
- 既有历史素材曾以 quality 80 转换，本次没有把全站旧图全部重新转换。
- 保存 `public/projects/F1/恒先科技耳机产品_x264.mp4`（约 26.7 MB）为项目设计素材，尚未接入页面，不将其描述为已完成功能。
- 两份历史本地 PNG 源图 `public/about-背景图.png`、`public/个人介绍.png` 保留本机，不提交；运行使用的 WebP 已在仓库。换电脑不依赖这两份 PNG。

## 验证结果
- 2026-10-10 本机 `npm run build` 成功（18.18s）。仍有产物 chunk 超过 500 kB 的体积警告。
- 本次同步 `git diff --check` 通过。
- 本次转换脚本单次运行验证：生成测试 PNG，转换后解码 RGB 与源像素逐字节一致。
- 本会话已检查全息随指针变化、正面贴合、拖拽、双击翻到二维码背面和点击外部收回；实际内置浏览器截图确认挂绳恢复和编织背景恢复。
- 最后的 logo 回撤为 SVG 参数修改，未单独重新截图验收；构建包含此最终状态。
- 未测试：移动端、1920×1080 等其它尺寸、转换监听模式、本次新增 F1 视频的播放/页面接入。

## 已知问题与下一步
1. 继续验收当前 logo 镭射效果与 Playground 缩略图背景；以用户实际屏幕反馈为准。
2. About 主要按 3440×1440 调整，其它屏幕和移动端待验。移动端开场只响应滚轮，触屏进入主界面暂缓。
3. 如需继续图片工具链，检查 `--watch` 参数解析：当前脚本直接取 `process.argv[2]` 为源目录，默认 `npm run convert:images:watch` 可能将 `--watch` 当成目录；监听模式本次未测试/修改。
4. `public/Hobby/Rectangle 31-38.png` 是历史未接入素材，尚未 WebP 化；新增接入时按无损规范处理。
5. K1、V3 已有视频浮层；TG01/H26/V1/H22 视频与文案待接入；F1 新素材是否接入待决定。
6. 视频目录 `viede` 为历史拼写，文件名含空格，URL 需编码。
7. 分支合并到 `main` 尚未执行，需单独安排。

## 同步与换电脑
- 本次同步提交包含代码、运行素材、备用工牌贴图、F1 视频素材、图片规范与本交接文档。
- 换电脑先检查工作区，干净时 `git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`，然后重新读取本文件。
- 工作区有改动时保留内容；不要 `reset --hard` 或强制推送。
- GitHub 仓库：https://github.com/sanshengxuezhang/personal-portfolio-website 。
- 本机 Node v24.15.0 / npm 11.12.1 构建正常。旧交接记载另一台 Node v25 构建崩溃、dev 正常；本次未在另一台复验，原因未知。
- `.mcp.json`、`.env`、代理缓存、插件凭据、`node_modules`、`dist` 不提交；各电脑分别配置。

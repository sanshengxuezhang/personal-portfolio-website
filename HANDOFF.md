# 作品集进度交接

更新日期：2026-10-15（J: 盘；Node v24.15.0 / npm 11.12.1）

## 最新收工交接（2026-10-15，J: 盘）
- 插画最终封面为 `/Playground/插画/Frame 141.webp`（Frame 137 已替换）。更新后的 Frame 139.png 已重新无损转换为 Frame 139.webp，尺寸 1792×2400；原图已备份 source-images。
- 画廊最新顺序：工作图片、TVC/短视频、AI视频、插画、摄影；移除品牌/包装入口，「插画/摄影」改为「插画」。摄影封面使用新上传摄影.jpg 的无损摄影.webp。
- 插画与摄影接入共享 PhotoWall，分别使用 public/Playground/插画（12 张）、摄影（25 张）；清单为 categoryImages.json，showIntro=false，不重复工作图片简介。素材以 lossless:true、quality:100、alphaQuality:100 转为 WebP，检查保留尺寸；原始图片本机保留并复制至忽略的 source-images。收工时只提交运行 WebP 与清单。一次性导入脚本位于 .git/import-gallery.mjs，不提交。
- 已浏览核对五卡顺序、插画 12 张加载、摄影 25 张条目及原图弹窗；构建通过（19.05s）。新分类移动端尚未验收。
- 详情图片与视频封面最大显示宽度由 960px 改为 1080px；左下声明按用户指定改为「此处作品仅用于展示交流分享，所有视觉呈现一线上版本为准！」，字号 0.3185cqw、行高 1.3。
- 同期画廊动画最终要求：整个画廊从屏幕右侧外向左平移进入，时长 1.5s，无逐张错峰、无淡入；入场期间五卡等宽且暂停展开交互，平移完成后第一张展开，再恢复悬浮/点击。支持减少动态效果。浏览器已核对入场等宽、整体平移到 0 后第一张展开。
- 点击画廊分类后主体内容渐显 0.9s（ease-in-out），应用于工作图片、插画、摄影及其余占位分类；顶部信息不参与此渐显。浏览器测得 animationDuration=0.9s。完整跨设备验收尚未做。
- 已快进拉取至 567d317。之前只预下载模块，进入 Playground 或从分类返回仍重新创建 Spline 实例；本次重复进入测得旧初始化约 233ms，首次额外开销未重新做空缓存基准。
- App 在首页空闲时挂载隐藏、inert 的 Playground，提前完成场景初始化；该页面保留实例。隐藏状态暂停 Spline 渲染和全局鼠标事件，进入画廊时 play，进入分类或离开时 stop；离开 Playground 清空分类，返回仍到入口。
- 浏览器验证：首页已预热场景（本次初始化 578ms）、sceneActive=false；进入画廊变 true，进入工作图片变 false，返回画廊变 true，sceneLoadMs 保持 578，确认未重新创建。截图机器人及胸口 logo 正常；这是把初始化移到导航前，未声称底层初始化速度变快。
- 验证：机器人改动构建通过（32.22s）；最终封面改动构建通过（17.85s）；收工最终构建通过（16.62s），仍有原有大包提示。git diff --check 通过，12 张插画与 25 张摄影清单引用均存在。移动端、低性能设备上预热对首页流畅度的影响和完全冷缓存未测；保留一个暂停场景会占用 GPU 资源，后续关注。
- 下一步：换电脑拉取后启动网站，检查机器人预热、画廊整体平移后再展开及新分类素材；TVC/短视频、AI视频尚待接入内容。工作图片双击原尺寸切换仍保留，复杂缩放/拖拽位置恢复未做全量回归。背景音乐仍为 0，项目结束恢复 0.6。
- 本次提交运行 WebP、素材清单、代码和交接文档；原始 PNG/JPG、source-images、.git 下导入脚本与临时截图/日志不提交。同步成功以推送后 fetch、本地/远程提交一致为准。

## 历史收工交接（2026-10-15，E: 盘）
- 本日第二次收工：工作图片照片墙预览新增双击切换。单击打开图片后，首次双击按 `naturalWidth / offsetWidth` 放大到原始像素尺寸并居中；再次双击恢复首次双击前保存的缩放和位置。只绑定图片，不影响视频控件；现有滚轮缩放、拖拽、背景点击与 Esc 关闭保持。打开新图/关闭预览时清空保存视图和拖拽状态。
- 双击交互验证：2026-10-15 内置 Node v24.19.0 执行 Vite 构建成功（2.22s），`git diff --check` 通过；仍有原有大包提示。本次未实际浏览器验收双击、滚轮后双击和拖拽位置恢复，未测移动端双击。下一步先验收这些交互，再继续下方待办。
- 已快进同步远程 `d8b6434`，读取 2026-10-14 交接；全部运行素材已补齐，84 张工作图片引用无缺失，本地机器人场景存在。下载缺失文件时逐个校验 Git 哈希；临时稀疏检出已关闭，恢复完整工作区。
- 左侧中间标签与菜单统一：作品主页面 `Launch` 改为 `WORK`，About 的 `Information` 改为 `ABOUT`，Playground 入口改为 `PLAYGROUND`；公共默认标签为 `WORK`，占位页使用对应菜单名称。保留最新交接要求：Playground 分类页隐藏左侧标签。
- Playground 画廊保留彩色图片（`grayscale={false}`）。用户最终要求图片透出 50%，全图遮罩最终不透明度为 `0.50`，此前 30% 设置已替换；底部渐变保持从高度 45% 开始、到底边 78% 不透明度。
- 遮罩实现注意：`--ag-dim` 动画变量仍写在 media 节点，而 overlay 是兄弟节点，因此遮罩实际使用 CSS 的 `0.50` 回退值，展开和窄卡片均有 50% 全图遮罩。没有额外修改展开状态逻辑；底边叠加渐变后总不透明度约 89%。
- 验证：2026-10-15 内置 Node v24.19.0 执行 Vite 构建成功（2.81s），`git diff --check` 通过；仍有原有 chunk 超过 500 kB 的体积提示。同步后曾检查开发服务返回最新工作图片入口、本地场景引用，场景 HTTP HEAD 为 200。
- 未测试：最终 50% 遮罩的浏览器截图验收、移动端及其它尺寸、全站交互回归。本次没有重新核对已获用户确认的口袋交互。
- 下一步：验收最终遮罩与菜单标签，按用户提供素材继续其余四个分类内容；背景音乐仍为 0，项目结束时恢复 0.6。
- 本机下载脚本、下载缓存和日志均位于 `.git/`，不提交；历史 stash 作为本机备份保留，不随 Git 同步。换电脑后重新启动开发服务。提交与推送结果以最终 Git 核验为准。

## 历史收工交接（2026-10-14）
- Playground 画廊取消灰度；第一张改名「工作图片」，封面为 `/Playground/渲染拍摄/H26 (11).webp`，展开显示「渲染/拍摄/AIGC」。入口左侧保留 Playground，分类页隐藏该标签。
- 工作图片替换为新目录 84 张无损 WebP，保持原尺寸及透明通道；原 PNG 保留本机及忽略的 source-images 备份，不提交。运行图片约 250MB。旧运行素材保留，此页面不再引用。
- 清单为 `src/components/PhotoWall/images.json`。产品顺序：TG01、H26、K1、V1、V3、S1、H22、H25、H23、F5、H10，其余按产品名排序。单一五列瀑布流最短列补位，避免产品分段空白；间距 20px。TG01 内部最终顺序为 1、5、3、6、4、7、11、8，让人物图与产品图交错。
- 工作图片简介采用已确认文案（见 PhotoWall.jsx）。标题「让产品质感可见，让品牌价值被理解。」；能力标注「C4D / Octane · 摄影 / 精修 · AIGC」在标题与正文之间。
- 简介桌面左边缘对齐左上旋转卡片右边缘；标题、标注与正文整块居于卡片底部和 Scroll 顶部之间。宽度 min(420px,16cqw)，标题单行、600 字重；标注与正文同字号，白色 30% 透明度，正文行高 1.4。浏览器实测整块中心 740.984px、目标中心 740.992px。窄屏降级布局尚未完整验收。
- 机器人胸口三生 logo 透明度改为 40%；本地场景、预加载优化与工牌防闪修复随本次同步，详见下段。
- About 口袋打开卡片期间暂停外部点击收回；关闭卡片后六个图标继续展开。SlideUpCard 常驻外层在关闭时立即禁用指针事件，避免退场遮罩拦截快速选择其他图标。用户已确认问题解决，并要求停止进一步核对。
- 验证：84 张图片引用全部存在、尺寸比例检查通过；最终 npm run build 通过（7.48s），仍有原有大包提示。已浏览核对简介位置和 Playground 标签；口袋快速点选由用户确认，未完成自动化连续点选回归。移动端、另一台电脑和冷缓存性能尚未测试。
- 开发服务曾返回旧 JSX，重启 Vite 后标签恢复；若修改未显示，应比较开发服务响应与磁盘代码，必要时重启服务。
- 下一步：换电脑拉取后 npm ci、npm run dev，验收机器人加载、工作图片和口袋切换；其余四个分类页仍待内容。背景音乐仍为 0，项目结束再恢复 0.6。
- 原始 PNG、本机截图与临时日志不提交；推送状态以最终 Git 核验为准。

## 机器人首次加载优化记录（2026-10-14）
- 同日修复工牌隐藏时可能闪现：`LanyardBadge` 外层初始 opacity 为 0，随物理阶段切换整层透明度；hidden 阶段遮住 Canvas 和 Html，dropping/idle/retracting 保留原动画。绳约束使旧的「所有刚体达到 hideY」完成条件无法稳定满足，现改为卡面四角完全退出视口即结束收回。浏览器检查初始/收回后透明度为 0、CONTACT 打开为 1，收回后卡面 visibility 为 hidden；最终构建通过（9.15s）。偶发闪现未能稳定重现，跨设备仍待复验。
- 原外部 Spline 场景本机下载测试约 8.6s（1,349,622 字节），与用户反馈的首次等待接近。
- 将用户原场景完整保存到 `public/robot/scene.splinecode`，Playground 改用 `/robot/scene.splinecode`；不再等该场景的外部网络请求。场景内容与机器人外观未改。
- `index.html` 用 `as="fetch" crossorigin` 预加载本地场景，匹配 Spline 默认 fetch；`main.jsx` 在开场页空闲时提前 import Spline 模块，仍在进入 Playground 后才创建 3D 场景。
- 本机本地场景下载约 56ms；重载网站、经过开场再首次进入 Playground，组件挂载到 Spline onLoad 约 587ms，机器人及胸口贴图显示正常。此结果包含开场页预加载，不是全新浏览器空缓存立即跳入 Playground 的基准。
- `npm run build` 成功（23.64s）；其它电脑、完全冷缓存、慢网和移动端尚未测试。本地场景文件纳入本次收工提交范围。

## 历史收工交接（2026-10-13，J: 盘）
### Playground 入口画廊与分类页
- 去掉入口页面的胶囊分类和照片墙，改为 React Bits JS-CSS `AccordionGallery`。源码来源：`https://reactbits.dev/r/AccordionGallery-JS-CSS.json`；使用项目现有 GSAP，回调 ref 已适配 React 19。
- 最终五张卡片从左到右：渲染/拍摄、品牌/包装、TVC/短视频、AI视频、插画/摄影。引用 `public/Playground/` 下同名无斜杠的 WebP（例如 `渲染拍摄.webp`）。
- 图片按 `{ lossless: true, quality: 100, alphaQuality: 100 }` 转换，保留原尺寸及透明通道；PNG 备份已复制到忽略的 `source-images/Playground/`，原 `public/Playground/*.png` 本机也保留、不提交。运行只依赖同步的 WebP。
- 画廊默认展开第一张（`defaultIndex=0`），悬浮切换，展开比例 `0.52`；卡片高度 `540px`，底边距屏幕 `80px`。为保持视觉间距，外框倾斜 `tilt=0`，四处间距固定 `10px`，图片内部视差仍保留。
- 所有分类文字始终可见、水平垂直居中；字体随卡片宽度变化。最新整体放大 30% 后为 `clamp(15.6px, 13cqw, 62.4px)`。本机实测窄卡片约 `26.97px`、展开卡片 `62.4px`。
- 单击每张卡片进入对应分类页（现有 SPA 内部状态切换，没有新增 URL 路由）。共用 `SectionTopBar` 和 `NavMenu`，保留左上角卡片、返回、音乐开关、邮箱、菜单与全局 CONTACT 工牌。
- 分类页返回键回入口画廊；入口返回键回作品主界面。点击 PLAYGROUND 菜单回入口；CONTACT 切换工牌，不清空当前分类。
- 「渲染/拍摄」接入独立 `PhotoWall`，恢复原 10 张图片的五列 Masonry、滚动、全屏原图、滚轮缩放及放大后拖拽；TG01-1/TG01-5 缩略图与 `full` 原图分开。图片墙左边界沿用原位置，顶部位于菜单底部下方 90px。
- 其余四个分类页已建立公共框架和分类标题，尚未接入作品内容。
- 历史 `CategoryCapsule`、文件夹素材及图片墙运行素材保留。最初使用的五张 Picsum 无损 WebP 也保留在 `public/accordion-gallery/`，当前页面已改用用户素材。

### 鼠标交互机器人及胸口 logo
- 新增懒加载 `SplineScene`、`@splinetool/react-spline` / `@splinetool/runtime`，依赖和锁文件一并同步；换电脑先 `npm ci`。
- 使用用户提供的场景 `https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode`。场景来自外部网络，不是仓库内模型文件；首次加载需要网络。加载失败显示局部状态提示，画廊仍可使用。
- 仅在 Playground 入口显示机器人，分类页不显示。当前 `zoom=1.65`；机器人层上移 50px，并延伸容器底边 50px，消除腿部与屏幕底部的空隙。场景底边实测与视口底边一致。
- `setGlobalEvents(true)` 支持光标经过前方卡片时仍驱动机器人；关闭场景 OrbitControls 的滚轮缩放，避免页面滚轮意外改变机器人大小。
- 白色三生 logo 是胸部 `Body` 网格上的真实贴花，使用 Three.js `DecalGeometry` 投射，再挂到身体节点，随机器人转动；没有固定 DOM 图覆盖胸口。
- 贴图为 `public/robot/sansheng-logo.webp`，从原 `public/三生logo.svg` 无损生成。最新参数：透明度 `0.8`，原贴花宽高整体缩小 30%，宽度为胸部包围盒宽的 `0.38 * 0.7`；纵向定位为胸部顶部向下 `23%`。
- WebGPU 下通过 Spline 自带 three 创建节点材质和 `CustomMesh`，避免跨 three 版本的矩阵错误；WebGL 分支保留普通 Mesh 贴花。
- 贴花需要访问 `app._scene` 取得原胸部网格，相关访问集中在 `robotLogo.js`。当前锁定安装版本为 runtime `2.0.76`（package 清单为兼容范围）；升级 Spline 时必须复验此内部接口与贴图。当前浏览器验证的是 WebGPU，WebGL 分支尚未实测。
- 开发热更新曾留下旧实例并出现渲染错误；已修复网格兼容并重载验证，调试日志已清理。不要把调试阶段错误描述为当前仍存在的已知故障。

### 暂时静音
- 按用户要求 `src/App.jsx` 背景音乐音量暂设为 `0`；**项目结束时恢复原值 `0.6`**。音乐开关与翻页音效逻辑保留。

### 本次验证与待办
- 2026-10-13 收工 `npm run build` 成功（21.29s），`git diff --check` 通过；仍有大型 chunk 的体积提示。
- 浏览器已验证五张图加载、名称居中、字体随宽度变化、默认第一张、10px 卡片间距、540px 高度、底边 80px；机器人与胸口 logo 实际显示、跟随交互及场景底边位置已检查。
- 浏览器已验证五个分类入口和返回、各页公共导航；渲染/拍摄图片墙恢复 10 张素材，预览加载 TG01-1 原图而非缩略图，关闭和返回正常。本次未重新实测图片墙的滚轮缩放和拖拽（保留旧实现）。
- 五张 PNG→WebP 分辨率、alpha 和可见 RGB 像素比对一致。严格逐字节 RGBA 比对中，AI视频有 914 个完全透明像素的不可见 RGB 值不同；这些像素 alpha 均为 0，所有可见像素一致，其余四张完整 RGBA 一致。
- 未测试：移动端及其它尺寸完整验收、离线/慢网加载、WebGL 贴花分支。当前其它四个分类仅标题；下一步由用户提供内容继续接入。
- 优先继续：四个分类作品内容、画廊与机器人在其它屏幕的适配、分类图片的展示裁切验收。最终交付时恢复背景音乐 0.6；历史移动端入口和视频接入待办仍见下方。
- 本次提交代码、依赖、所有新增运行 WebP 和交接文档；七份本机 PNG 源图（两个历史源图加五张新分类源图）不提交。网站运行不依赖这些 PNG，开发服务需换电脑后重新启动。

## 上次收工交接（2026-10-12，J: 盘）
- 已快进同步另一台电脑的提交 `ddbfa9b`，重新读取交接文档；Playground 胶囊分类保持当前展示实现。
- 主页面 V3 详情视频更新为 `public/projects/v3/viede/V3 video_x264.mp4`（32,243,442 字节）；`src/data/projects.js` 引用 `/projects/v3/viede/V3%20video_x264.mp4`。新视频与代码一并提交，旧视频保留为历史素材；封面不变。
- 验证：新视频地址 HTTP HEAD 返回 200，Content-Type 为 `video/mp4`，Content-Length 与本地文件一致；`npm run build` 成功（21.78s），`git diff --check` 通过。仍有 chunk 超过 500 kB 的体积警告。
- 本次未实际播放验收新视频，也未进行移动端或全站交互复验；下一步可在 V3 详情中验收播放和内容，分类筛选等需求仍按下方待办。
- 两份历史本地 PNG 源图继续保留本机、不提交；开发服务需在另一台电脑重新启动。

## 上次收工交接（2026-10-12，E: 盘）
- 本次提交范围：Playground 胶囊分类组件、最终文字和间距调整、胶囊运行素材、此前文件夹 WebP 备用素材、无损图片规则及转换脚本、交接文档。
- 最终分类文字为 Regular 400，字号按 Figma 40px 等比缩放；分类行到照片墙间距为 90px（比上版增加 50px），分类行顶部对齐左侧菜单底部。
- 2026-10-12 内置 Node v24.19.0 执行 `node node_modules/vite/bin/vite.js build` 成功（2.01s）；仍有 chunk 超过 500 kB 的体积警告。`git diff --check` 通过，转换脚本通过 `node --check` 语法检查。
- 浏览器已在前一轮验证四个标签加载、字重 400、照片墙间距 90px；本次收工未重新进行移动端或全站交互验收。
- 下一步：如需分类筛选/点击跳转，由用户提供各分类内容及行为；当前只做分类展示。移动端及其它尺寸仍待验，转换脚本 `--watch` 参数问题仍待处理。
- 原始 PNG/SVG 位于忽略的 `source-images/`，不会随 Git 到另一台电脑；网站使用的 WebP 随本次提交同步，运行不依赖原始文件。开发服务和本地 stash 不随 Git 同步。

## 本次完成（2026-10-11，E: 盘）
- Playground 分类样式已按用户最新要求由文件夹替换为 Figma `1030:9` 的橙色发光胶囊；当前顺序：渲染/拍摄、TVC/AI/短视频、海报/主KV、插画/摄影。
- 新组件 `CategoryCapsule` 使用设计稿原始背景图及裁切比例；文字按更新后的稿件使用 Arial Regular 400、40/406.518 的相对字号（9.8397cqw）。照片墙与分类行间距从 40px 加至 90px，即下移 50px。旧文件夹与悬浮飞图不再接入页面。分类目前只展示，未增加筛选或跳转。
- 四列等间距，与照片墙共用左边界；顶部通过 ResizeObserver 对齐菜单底部，小于 1100px 时改为两列。照片墙点击预览保持原有实现。
- 胶囊源图位于忽略的 `source-images/playground-categories/capsule.png`；运行素材为 `public/playground-categories/capsule.webp`，按 `lossless: true, quality: 100, alphaQuality: 100` 转换，保留 1024×1024 分辨率。
- 先前文件夹素材仍作为备份保留在 `source-images/playground-folders/` 和 `public/playground-folders/`，当前页面不引用。
- 验证：浏览器确认四个胶囊素材加载、宽高比及分类顺序正确，三处间距相等、左边界及菜单底部对齐；内置 Node v24.19.0 执行 Vite 构建成功。系统 Node v25.2.1 的历史构建问题未重新验证。
- 本地图片规则/脚本合并了两台电脑的改动，保留 `lossless: true, quality: 100, alphaQuality: 100`、动画读取和更多非 WebP 格式支持；同步前的备份仍在名为 `codex-sync-2026-10-11-preserve-local` 的 Git stash 中。

## 当前目标与状态
- 作品展示 WebGL 3D 轮播、项目详情、About、Playground 分类画廊与渲染/拍摄图片墙已接入；最新 Playground 状态见顶部 2026-10-13 交接。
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
- 最新同步范围见顶部“最新收工交接（2026-10-13，J: 盘）”；此前 V3 视频、Playground 旧分类、工牌贴图、F1 视频及口袋交互已包含在远程历史提交中。
- 换电脑先检查工作区，干净时 `git fetch origin` → `git checkout feature/project-showcase` → `git pull --ff-only`，然后重新读取本文件。
- 工作区有改动时保留内容；不要 `reset --hard` 或强制推送。
- GitHub 仓库：https://github.com/sanshengxuezhang/personal-portfolio-website 。
- E: 盘本次使用内置 Node v24.19.0 构建正常；系统 Node v25.2.1 曾在 transforming 后退出 1，dev 正常，原因未知。另一台电脑曾使用 Node v24.15.0 / npm 11.12.1 构建正常。
- `.mcp.json`、`.env`、代理缓存、插件凭据、`node_modules`、`dist` 不提交；各电脑分别配置。

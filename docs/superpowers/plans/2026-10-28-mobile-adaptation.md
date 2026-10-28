# 手机端适配实施清单

> For agentic workers: use subagent-driven-development for the independent About and Playground slices; integrate and verify in the current branch. No deployment or Git submission is requested.

**Goal:** 在手机上完整浏览作品集，采用用户确认的轻量平面作品卡片。

**Architecture:** 复用项目数据、原图与既有页面。窄屏使用统一顶栏和原生纵向滚动，WORK 不挂载 WebGL 场景；桌面保留现有展示。断点为宽度不超过 768px，另覆盖宽度不超过 1024px、高度不超过 500px 的手机横屏。

**Tech Stack:** React、CSS media queries、Pointer Events；沿用现有 Vite、Node 检查，不增加依赖。

## 已确认设计
- 顶部：品牌、返回、音乐和邮箱，第二行横向 WORK / ABOUT / PLAYGROUND / CONTACT；点击区至少 44px 高，适应安全区域。
- 首页：保留背景视频和开屏，竖屏构图、清晰标题，支持手指上滑推进视频，加载完成后可点击进入作品。
- WORK：六个原有项目的平面封面、名称、日期、简介和进入详情入口；自然纵向滚动，返回详情时保留项目位置。
- 详情：长图利用屏幕宽度；视频播放、关闭、返回和署名可访问。
- ABOUT：保留文案与照片，卡片纵向排列，工作经历和个人信息完整可读。
- Playground：手机端用可点的平面分类/视频封面；摄影与工作墙双列，插画支持左右滑动及原图浏览；减少额外 WebGL 负担。
- CONTACT：工牌居中，导航保持可操作。

## 执行步骤与文件
- [x] 共享断点与布局：新增 `src/hooks/useMobileLayout.js`，通过 `matchMedia` 订阅变化；新增 `MobileHeader`，在 App 统一挂载，既有 NavMenu 标记 `data-site-nav`，旧顶栏标记 `data-desktop-header` 后仅在手机隐藏。
  核心条件：`'(max-width: 768px), (max-height: 500px) and (max-width: 1024px)'`。
- [x] 新增 `MobileProjects`：直接 `PROJECTS.map(...)` 渲染可点击卡片；App 按断点选择 lazy 组件，仅桌面预热螺旋场景。
- [x] 首页：`useVideoScroll` 将单指纵向触摸增量交给与滚轮相同的 seek 逻辑；多指、按钮触摸不拦截；卸载移除监听并取消动画。先扩展现有 Node 测试覆盖加载门槛与触摸行为，再实现。
- [x] 个人介绍：仅 AboutPage 和必要的爱好弹窗样式中增加响应式重排，正文 14px 以上，标题 22px，照片不遮挡文案。
- [x] Playground：仅对应组件和插画画廊中增加轻量移动分支，保留分类/视频/原图功能，移动端返回分类入口独立可达。
- [x] 照片墙：共享断点选择两列，简介与图片共用自然滚动；预览原图保持现有文件。补充双指缩放与单指拖动，缩放上限为原图。
- [x] 验证：390×844、375×667、430×932、横屏844×390以及桌面1440×900；浏览首页、WORK、详情、ABOUT、照片墙、插画、视频、CONTACT。确认无横向溢出、正文可读、主操作至少44px高、手机WORK无WebGL画布。
- [x] 运行 `node --test src/hooks/useVideoScroll.test.mjs` 及现有相关Node检查、`npm run build`；复核 Git diff，更新 HANDOFF 实测与未测范围。浏览器尺寸测试不能替代手机真机性能测试。

## 验收边界
保留素材画质与动画体积分档；不转码或覆盖素材，不变更部署、域名、备案、依赖。手机真机 Safari 的视频解码、双指手势与3D工牌性能需单独标注是否已实测。

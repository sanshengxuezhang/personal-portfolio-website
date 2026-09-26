# 作品展示主界面（ProjectShowcase）设计文档

更新日期：2026-09-26

## 1. 目标

在现有「背景视频开场（HeroPage）」之后，新增一个**作品展示主界面**：背景视频滚到结尾后，**自动交叉淡入**进入该界面，此后**不再向下滚动页面**，滚轮/拖拽改为旋转 3D 作品轮播。文字排版复用用户提供的设计图，轮播基于开源项目 [dither-blur-carousel](https://github.com/Yousuf-developer/dither-blur-carousel)。

## 2. 已确认的需求与决策

| 决策点 | 结论 |
| --- | --- |
| 与 hero 的衔接 | 视频作开场，播完自动进入主界面；hero 内 VISUAL DESIGNER、品牌设计导航、ABOUT ME/WORK EXPERIENCE 滚动内容保持不变 |
| 项目文字呈现 | 动态切换：序号（01→02…）、项目名、副标、描述随轮播选中的项目联动 |
| 项目素材 | 先用 6 个项目名 + 占位图 + K1 文案作模板跑通，之后替换真实素材 |
| 集成方案 | 方案 A：移植 `gl/` 核心（纯 Three.js）+ 写 React 壳 |
| 返回 hero | 单向，不回退；刷新重新看开场 |
| `Audio Off —` | v1 静态文字（背景音乐当前为静音）；接入真实音乐后再改成开关 |

## 3. 当前代码状态（截至 2026-09-26）

- React 19 + Vite 8；`three` 已是依赖，无需新增（去除 lil-gui 后不引入新依赖）。
- `App.jsx` 当前仅渲染 `HeroPage`（宇航员板块及其 `OrbitImages`/`CoreCompetency` 组件已在之前删除）。
- 视频为滚轮驱动帧 scrub：`src/hooks/useVideoScroll.js` 拦截 `wheel` 事件，滚到视频结尾时给 `body` 加 `scrollable` 类。本次改为触发回调。
- `HeroPage` 内部通过 `videoRef` 驱动内容淡出、标题缩放、`AboutSection` 上移。

## 4. 架构

### 4.1 组件与文件

```
src/data/projects.js                     # 6 个项目占位数据（见 §5）
src/components/ProjectShowcase/
  ProjectShowcase.jsx                    # 主界面组件：挂载 GL 场景 + 渲染文字覆盖层
  ProjectShowcase.module.css             # 响应式样式
  TextOverlay.jsx                        # 文字排版层（导航 / Cases / 项目详情 / 日期邮箱）
  gl/                                    # 移植自 dither-blur-carousel（原样拷贝）
    config.js  scene.js  scroll.js  post.js  cardbuffer.js  trail.js  color.js  shaders/
    （删除 gui.js，并去掉 scene.js 中对 createGui 的 import/调用）
```

### 4.2 状态机与过渡（App.jsx）

- App 维护 `phase`：`'intro'`（视频开场）与 `'showcase'`（作品主界面）。
- 修改 `useVideoScroll(videoRef, { onEnd })`：滚轮把视频滚到结尾时不再给 `body` 加 `scrollable`，改为调用一次 `onEnd()`，并置内部 `done` 标志、停止 `preventDefault`（把后续滚轮事件放行给轮播）。
- `onEnd` → App 置 `phase='showcase'`，同时挂载 `ProjectShowcase`。
- 交叉淡入淡出：hero 与 showcase 各做约 0.8s 的 opacity 过渡；淡出结束后卸载 `HeroPage`（释放视频），hero 不参与后续交互。
- 滚轮互斥：`intro` 阶段由 `useVideoScroll` 接管；`showcase` 阶段由轮播 `createScrollController` 接管（其 `wheel` 监听已 `preventDefault`，页面本身不滚动）。

### 4.3 ProjectShowcase 内部

- 全屏容器（`100vw × 100dvh`，黑底，`overflow: hidden`）。
- 一个 `<canvas>` 交给 `createCarousel(canvas, { onActiveChange })` 挂载 WebGL 场景。
- `onActiveChange(index)` → 更新 `TextOverlay` 的当前项目（序号、项目名、副标、描述）。
- 用 `useRef` + `useEffect` 管理 `createCarousel` 的生命周期：mount 时创建，unmount 时调用其销毁函数（释放 GL 资源、解绑 scroll controller）。
- 入口动画：沿用开源项目的 helix 入场（首次加载播放一次），后续不自动播放。

## 5. 数据模型

`src/data/projects.js` 导出 `PROJECTS`，每个元素：

```js
{
  id: 0,                          // 序号，渲染为 01/02…
  name: 'K1蓝牙K歌音响',            // 轮播卡片标签
  title: 'K1蓝牙K歌音响项目',        // 项目名（大标题）
  subtitle: '详情全案设计',          // 副标
  description: '……',               // 描述段落（占位，沿用 K1 文案）
  image: '/projects/placeholder-1.png', // 卡片图（占位）
}
```

- 6 个项目名：K1蓝牙K歌音响 / TG01蓝牙耳机 / H26蓝牙耳机 / V3蓝牙K歌音响 / V1蓝牙音响 / H22蓝牙耳机。
- 占位阶段：描述沿用 K1 文案；图片用占位图（放 `public/projects/`）。
- 轮播的 `PROJECTS`（卡片标签）与 `IMAGES` 数组由该数据派生，两者等长。

## 6. 文字排版层（按设计图）

- 左侧导航：`Menu`、`Audio Off —`（静态）、`WORK`、`ABOUT`、`PLAYGROUND`、`CONTACT`（v1 无路由，占位）。
- 左下角：日期 `October 5, 2025`（静态）+ 邮箱 `1041228722sc@gmail.com`。
- 大标题 `Cases`。
- 动态项目区：序号（`01` 格式）+ `title` + `subtitle` + `description`。
- 配色沿用黑/白/红三色；字体沿用 `--font-primary`（Arial）等设计 token。

## 7. 轮播移植要点

- `gl/` 核心为纯 Three.js（已核实 import 仅含 `three` 与本地模块），可直接拷贝到 Vite 项目。
- 删除 `gui.js` 及 `scene.js` 中的 `createGui` 引用，不引入 lil-gui。
- 卡片数 12 → 6：重调 `config` 的螺旋参数（`angleStep`、`pitch`、`radius`）使 6 张卡片均匀铺满一周；其余视觉参数（方向模糊、dither、轨迹、悬停聚焦、点击居中、入场）保留默认。
- `config.background` 保持 `#000000` 与站点黑底一致；`autoSpin` 保持 0（无自动旋转）。

## 8. 响应式

- 文字覆盖层用容器查询单位（`cqw`，与现有 hero 一致）+ 媒体查询，随视口缩放、窄屏（约 <768px）纵向重排。
- GL 场景随画布宽高比自适应（透视相机按 aspect 更新）；移动端按断点调小 `radius`/`cardWidth` 等参数。
- 触屏拖拽由 `scroll.js` 的 pointer 事件支持，`touch-action: none`。

## 9. 边界与错误处理

- 过渡只触发一次（`onEnd` 用标志位去重）。
- 无 WebGL 环境：`createCarousel` 创建失败时渲染降级提示（如「当前浏览器不支持 WebGL」），不崩溃。
- `onActiveChange` 仅在居中卡片真正变化时触发（开源实现已保证），避免多余渲染。
- 项目图加载失败：卡片纹理缺失时显示占位色块，不阻塞其余卡片。

## 10. 测试与验证

- `npm run build` 通过；`npm run dev` 下人工验证：视频滚到结尾 → 自动淡入 → 滚轮/拖拽旋转、悬停聚焦、点击居中、动态文字切换。
- 桌面与窄屏（约 400px 宽）各验证一次布局与交互。
- 视觉质感（方向模糊 + dither）与开源项目 demo 目视对比。

## 11. 后续（不在本次范围）

- 接入 6 个项目真实图片与文案。
- 导航项路由（WORK/ABOUT/PLAYGROUND/CONTACT）落地。
- `Audio Off —` 改为可切换背景音乐的按钮。
- 支持从主界面返回 hero（如需）。
- 移动端/触屏进入主界面：开场视频目前只响应鼠标滚轮，手机/平板无法把视频滚到结尾进入轮播（用户已确认本次先不做）。
- 轮播输入锁更稳健：当前 `inputLockMs: 600` 能吸收普通手势尾巴，但持续滚动过久仍会轻微扰动落点，可考虑按「入场动画结束」而非固定时长解锁。

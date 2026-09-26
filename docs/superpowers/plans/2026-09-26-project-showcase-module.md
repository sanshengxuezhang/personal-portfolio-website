# 作品展示主界面（ProjectShowcase）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在背景视频开场结束后自动交叉淡入一个全屏 WebGL 作品轮播主界面，滚轮/拖拽旋转卡片，文字排版（Cases 标题、项目详情、导航）随选中项目动态切换，且响应式适配。

**Architecture:** 移植开源 dither-blur-carousel 的纯 Three.js `gl/` 核心到 Vite 项目，写一个 React 壳组件 `ProjectShowcase`（挂载 GL 场景 + 渲染文字覆盖层）。`App.jsx` 用 `phase` 状态机管理「视频开场 → 作品主界面」的切换；`useVideoScroll` 滚到视频结尾时触发 `onEnd` 回调而非给 body 加滚动类。文字覆盖层由 `onActiveChange(index)` 驱动。

**Tech Stack:** React 19、Vite 8、Three.js（已有依赖）、GSAP（现有）、CSS Modules。不引入新依赖（删除 lil-gui）。

**设计文档:** `docs/superpowers/specs/2026-09-26-project-showcase-module-design.md`

**说明（重要）:**
- 本工作以视觉/WebGL 为主，项目未配置单元测试框架（仅 `@playwright/test`）。计划用 `npm run build` 作为编译门禁 + `npm run dev` 人工验证清单作为验收；仅对纯数据模块 `projects.js` 用一个 `node --test` 断言（`node --test` 随 Node 24 内置，无需安装）。
- 每个任务末尾有提交步骤。遵循「默认分支先开分支」的约定，Task 1 先建功能分支。
- 文字排版的确切像素位置 modlens 只能给语义区域、无精确坐标；本计划给出一版忠实布局，执行后需对照用户设计图目视微调。

---

### Task 1: 建功能分支 + 项目数据模块

**Files:**
- Create: `src/data/projects.js`
- Create: `src/data/projects.test.mjs`
- Create: `public/projects/k1.svg` … `public/projects/h22.svg`（6 个占位 SVG）

- [ ] **Step 1: 建功能分支**

```bash
git checkout -b feature/project-showcase
```

- [ ] **Step 2: 写项目数据模块**

创建 `src/data/projects.js`：

```js
// 作品项目数据（占位阶段：描述沿用 K1 文案，图片为占位 SVG）。
// 接入真实素材时只需替换这里的文案与 image 路径，以及 public/projects/ 下的图片。
export const PROJECTS = [
  {
    id: 0,
    name: 'K1蓝牙K歌音响',
    title: 'K1蓝牙K歌音响项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/k1.svg',
  },
  {
    id: 1,
    name: 'TG01蓝牙耳机',
    title: 'TG01蓝牙耳机项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/tg01.svg',
  },
  {
    id: 2,
    name: 'H26蓝牙耳机',
    title: 'H26蓝牙耳机项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/h26.svg',
  },
  {
    id: 3,
    name: 'V3蓝牙K歌音响',
    title: 'V3蓝牙K歌音响项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/v3.svg',
  },
  {
    id: 4,
    name: 'V1蓝牙音响',
    title: 'V1蓝牙音响项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/v1.svg',
  },
  {
    id: 5,
    name: 'H22蓝牙耳机',
    title: 'H22蓝牙耳机项目',
    subtitle: '详情全案设计',
    description:
      '新一代炫彩智能K歌音箱，不仅是一台蓝牙音箱，更是一款便携式家庭K歌娱乐解决方案打造一套具有品牌识别度的详细视觉体系，通过生活场景构建用户代入感，以科技语言建立产品信任，最终提升产品价值与购买转化率。',
    image: '/projects/h22.svg',
  },
]
```

- [ ] **Step 3: 写数据完整性测试**

创建 `src/data/projects.test.mjs`：

```js
import { test } from 'node:test'
import assert from 'node:assert'
import { PROJECTS } from './projects.js'

test('PROJECTS has 6 entries with required fields', () => {
  assert.strictEqual(PROJECTS.length, 6)
  const names = new Set()
  for (const p of PROJECTS) {
    assert.ok(p.name, 'missing name')
    assert.ok(p.title, 'missing title')
    assert.ok(p.subtitle, 'missing subtitle')
    assert.ok(p.description, 'missing description')
    assert.ok(p.image, 'missing image')
    names.add(p.name)
  }
  assert.strictEqual(names.size, 6, 'project names must be unique')
})
```

- [ ] **Step 4: 运行测试，验证通过**

Run: `node --test src/data/projects.test.mjs`
Expected: 1 test PASS.

- [ ] **Step 5: 写 6 个占位 SVG 图片**

每个文件结构相同，只改填充色与文字。示例 `public/projects/k1.svg`：

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400">
  <rect width="800" height="400" fill="#141414"/>
  <rect x="0" y="0" width="800" height="8" fill="#ff7700"/>
  <text x="400" y="218" font-family="Arial, sans-serif" font-size="56" fill="#ffffff" text-anchor="middle">K1蓝牙K歌音响</text>
</svg>
```

其余 5 个（`tg01.svg`、`h26.svg`、`v3.svg`、`v1.svg`、`h22.svg`）把文字换成对应项目名即可（填充色可微调，如 `#1a1a1a`/`#101010`）。

- [ ] **Step 6: 提交**

```bash
git add src/data/projects.js src/data/projects.test.mjs public/projects/
git commit -m "feat: add project data module and placeholder images"
```

---

### Task 2: 拉取开源轮播 gl/ 核心

**Files:**
- Create: `src/components/ProjectShowcase/gl/config.js`、`scene.js`、`scroll.js`、`post.js`、`cardbuffer.js`、`trail.js`、`color.js`
- Create: `src/components/ProjectShowcase/gl/shaders/card.js`、`composite.js`、`dither.js`、`trail.js`
- （不拉取 `gui.js`，不安装 lil-gui）

- [ ] **Step 1: 创建目录并下载 11 个源文件**

在项目根目录执行（Git Bash）：

```bash
mkdir -p "src/components/ProjectShowcase/gl/shaders"
base="https://raw.githubusercontent.com/Yousuf-developer/dither-blur-carousel/main"
cd "src/components/ProjectShowcase/gl"
for f in config scene scroll post cardbuffer trail color; do
  curl -fsSL "$base/gl/$f.js" -o "$f.js"
done
for f in card composite dither trail; do
  curl -fsSL "$base/gl/shaders/$f.js" -o "shaders/$f.js"
done
cd - >/dev/null
```

- [ ] **Step 2: 验证文件到位且非空**

Run: `wc -l src/components/ProjectShowcase/gl/*.js src/components/ProjectShowcase/gl/shaders/*.js`
Expected: 11 个文件，每个都大于 0 行；`scene.js` 约 600 行，`config.js` 约 320 行。

- [ ] **Step 3: 确认没有 gui.js 与 lil-gui 依赖**

Run: `grep -rn "lil-gui\|createGui" src/components/ProjectShowcase/gl/ || echo "OK: no gui references"`
Expected: 输出 `OK: no gui references`（若 scene.js 里仍有 `createGui`，属于预期，Task 3 会删除）。

- [ ] **Step 4: 提交**

```bash
git add src/components/ProjectShowcase/gl/
git commit -m "feat: vendor dither-blur-carousel gl core"
```

---

### Task 3: 改造 scene.js —— 删除 gui 与 debug 块

**Files:**
- Modify: `src/components/ProjectShowcase/gl/scene.js`

- [ ] **Step 1: 删除 gui 导入**

删除文件顶部这一行：

```js
import { createGui } from "./gui.js";
```

- [ ] **Step 2: 删除 createGui 调用块与 onKeyDown 处理器**

删除从 `const gui = createGui(config, {` 开始，到 `window.addEventListener("keydown", onKeyDown);` 结束的整段代码（包含 `onGeometryChange`/`onEntryReplay`/`onCameraChange`/`onBackgroundChange`/`onPaletteChange` 回调、`onKeyDown` 定义及其监听）。定位锚点：删除内容以 `const gui = createGui(config, {` 开头，以 `window.addEventListener("keydown", onKeyDown);` 结尾（含该行）。

- [ ] **Step 3: 删除 dispose 中的 gui 清理**

在 `dispose()` 函数内删除这两行：

```js
    window.removeEventListener("keydown", onKeyDown);
```

```js
    gui.destroy();
```

- [ ] **Step 4: 删除末尾 debug 块**

删除文件末尾这一整段（含 `process.env` 引用，Vite 下无 `process` 全局）：

```js
  if (process.env.NODE_ENV !== "production") {
    window.__carousel = {
      renderer,
      scene,
      camera,
      cards,
      config,
      scroll,
      post,
      gui,
    };
  }
```

- [ ] **Step 5: 确认不再引用 gui / process.env**

Run: `grep -n "gui\|process.env" src/components/ProjectShowcase/gl/scene.js || echo "OK: clean"`
Expected: `OK: clean`。

- [ ] **Step 6: 提交**

```bash
git add src/components/ProjectShowcase/gl/scene.js
git commit -m "feat: strip lil-gui and debug block from carousel scene"
```

---

### Task 4: 改造 config.js —— 接入 6 个项目并调螺旋参数

**Files:**
- Modify: `src/components/ProjectShowcase/gl/config.js`

- [ ] **Step 1: 顶部加数据导入**

在 `config.js` 顶部（`export const config = {` 之前）加一行：

```js
import { PROJECTS as PROJECTS_DATA } from "../../../data/projects.js";
```

- [ ] **Step 2: 调整螺旋角度步长（12 卡 → 6 卡）**

把 `config` 对象里的：

```js
  angleStep: 0.8,
```

改为：

```js
  angleStep: 1.5,
```

（6 张卡 × 1.5 rad ≈ 1.43 圈，接近原版 12 卡的螺旋密度；如目视偏疏/偏挤，在 1.2–1.6 之间微调。）

- [ ] **Step 3: 用数据派生替换占位数组**

把文件末尾的 `PROJECTS` 与 `IMAGES` 两个数组整体替换为：

```js
export const PROJECTS = PROJECTS_DATA.map((p) => p.name);
export const IMAGES = PROJECTS_DATA.map((p) => p.image);
```

（删除原有的 12 项英文 `PROJECTS` 数组和 12 项 `IMAGES` 数组，连同其上方注释。）

- [ ] **Step 4: 提交**

```bash
git add src/components/ProjectShowcase/gl/config.js
git commit -m "feat: wire carousel config to 6 project entries"
```

---

### Task 5: 改造 useVideoScroll —— 结尾触发 onEnd

**Files:**
- Modify: `src/hooks/useVideoScroll.js`

- [ ] **Step 1: 整体替换 hook 实现**

用下面内容替换 `src/hooks/useVideoScroll.js` 全部内容：

```js
import { useEffect, useRef } from 'react'

// 滚轮驱动背景视频逐帧 scrub。滚到结尾时调用一次 onEnd（用于切换到作品主界面），
// 之后不再拦截滚轮事件（放行给轮播的 scroll controller）。
export default function useVideoScroll(videoRef, { onEnd, sensitivity = 0.005 } = {}) {
  const endedRef = useRef(false)
  const onEndRef = useRef(onEnd)
  onEndRef.current = onEnd

  useEffect(() => {
    const video = videoRef?.current
    if (!video) return

    let targetTime = 0
    let animating = false
    let ready = false

    const onReady = () => {
      ready = true
      targetTime = video.currentTime
    }
    video.addEventListener('loadedmetadata', onReady)
    if (video.readyState >= 1) {
      ready = true
      targetTime = video.currentTime
    }

    const tick = () => {
      if (!ready || !video.duration) {
        animating = false
        return
      }
      const diff = targetTime - video.currentTime
      if (Math.abs(diff) < 0.0005) {
        animating = false
        return
      }
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + diff * 0.12))
      requestAnimationFrame(tick)
    }

    const onWheel = (e) => {
      if (!ready || !video.duration) return
      if (endedRef.current) return // 已进入主界面，放行给轮播

      e.preventDefault()

      targetTime = Math.max(0, Math.min(video.duration, targetTime + e.deltaY * sensitivity))

      if (targetTime >= video.duration - 0.01) {
        endedRef.current = true
        onEndRef.current?.()
        return
      }

      if (!animating) {
        animating = true
        requestAnimationFrame(tick)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      window.removeEventListener('wheel', onWheel)
      video.removeEventListener('loadedmetadata', onReady)
    }
  }, [videoRef, sensitivity])
}
```

- [ ] **Step 2: 提交**

```bash
git add src/hooks/useVideoScroll.js
git commit -m "feat: fire onEnd when video scrub reaches the end"
```

---

### Task 6: 实现 ProjectShowcase 组件、文字覆盖层与样式

**Files:**
- Create: `src/components/ProjectShowcase/ProjectShowcase.jsx`
- Create: `src/components/ProjectShowcase/TextOverlay.jsx`
- Create: `src/components/ProjectShowcase/ProjectShowcase.module.css`

- [ ] **Step 1: 写 ProjectShowcase.jsx**

```jsx
import { useEffect, useRef, useState } from 'react'
import TextOverlay from './TextOverlay'
import { PROJECTS } from '../../data/projects'
import styles from './ProjectShowcase.module.css'

export default function ProjectShowcase() {
  const canvasRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    let dispose
    let cancelled = false

    // 动态 import：WebGL 场景及其依赖（three + shaders）仅在进入主界面时才加载，
    // 不拖慢开场视频的首屏。new THREE.WebGLRenderer 在无 WebGL 时抛错，落到 catch。
    import('./gl/scene.js')
      .then(({ createCarousel }) => {
        if (cancelled) return
        dispose = createCarousel(canvasRef.current, {
          onActiveChange: (index) => setActiveIndex(index % PROJECTS.length),
        })
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true)
      })

    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return (
    <section className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
      {webglFailed ? (
        <div className={styles.fallback}>当前浏览器不支持 WebGL，无法显示作品轮播。</div>
      ) : (
        <TextOverlay project={PROJECTS[activeIndex]} index={activeIndex} />
      )}
    </section>
  )
}
```

- [ ] **Step 2: 写 TextOverlay.jsx**

```jsx
import styles from './ProjectShowcase.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']

export default function TextOverlay({ project, index }) {
  return (
    <div className={styles.overlay}>
      <nav className={styles.nav}>
        <span className={styles.navMeta}>Menu</span>
        <span className={styles.navMeta}>Audio Off —</span>
        {NAV_ITEMS.map((item) => (
          <a key={item} className={styles.navLink} href="#" onClick={(e) => e.preventDefault()}>
            {item}
          </a>
        ))}
      </nav>

      <h1 className={styles.casesTitle}>Cases</h1>

      <div className={styles.projectInfo}>
        <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
        <h2 className={styles.projectTitle}>{project.title}</h2>
        <span className={styles.projectSubtitle}>{project.subtitle}</span>
        <p className={styles.projectDescription}>{project.description}</p>
      </div>

      <footer className={styles.meta}>
        <span className={styles.date}>October 5, 2025</span>
        <span className={styles.email}>1041228722sc@gmail.com</span>
      </footer>
    </div>
  )
}
```

- [ ] **Step 3: 写 ProjectShowcase.module.css**

```css
/* 作品主界面：全屏黑底，文字覆盖层用容器查询单位随视口缩放。 */
.container {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100dvh;
  background: #000;
  overflow: hidden;
  container-type: inline-size;
  pointer-events: auto;
}

.canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
}

.overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.overlay a {
  pointer-events: auto;
}

/* 无 WebGL 时的降级提示 */
.fallback {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-primary);
  font-size: 4cqw;
  color: #fff;
  z-index: 2;
  pointer-events: none;
}

/* 左侧导航 */
.nav {
  position: absolute;
  top: 5cqw;
  left: 5cqw;
  display: flex;
  flex-direction: column;
  gap: 1cqw;
}

.navMeta {
  font-family: var(--font-primary);
  font-size: 2.2cqw;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
  text-transform: uppercase;
}

.navLink {
  font-family: var(--font-primary);
  font-size: 3.4cqw;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  line-height: 1.25;
  letter-spacing: 0.02em;
}

.navLink:hover {
  color: var(--color-accent);
}

/* 大标题 Cases */
.casesTitle {
  position: absolute;
  top: 8cqw;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--font-primary);
  font-size: 22cqw;
  font-weight: 800;
  color: #fff;
  line-height: 1;
  letter-spacing: -0.02em;
  user-select: none;
}

/* 项目详情（左下） */
.projectInfo {
  position: absolute;
  left: 5cqw;
  bottom: 9cqw;
  max-width: 60cqw;
  display: flex;
  flex-direction: column;
  gap: 1.2cqw;
}

.index {
  font-family: var(--font-primary);
  font-size: 4cqw;
  font-weight: 400;
  color: var(--color-accent);
  line-height: 1;
}

.projectTitle {
  font-family: var(--font-primary);
  font-size: 6cqw;
  font-weight: 800;
  color: #fff;
  line-height: 1.05;
}

.projectSubtitle {
  font-family: var(--font-primary);
  font-size: 3cqw;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1;
}

.projectDescription {
  font-family: var(--font-primary);
  font-size: 2.4cqw;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
  max-width: 46cqw;
}

/* 底部日期与邮箱 */
.meta {
  position: absolute;
  right: 5cqw;
  bottom: 4cqw;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.6cqw;
}

.date,
.email {
  font-family: var(--font-primary);
  font-size: 2cqw;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1;
}

/* 窄屏：纵向重排，标题缩小，项目详情占满宽度 */
@media (max-width: 768px) {
  .casesTitle {
    top: 10cqw;
    font-size: 26cqw;
  }
  .nav {
    top: 4cqw;
    left: 4cqw;
    gap: 0.8cqw;
  }
  .navMeta {
    font-size: 3.4cqw;
  }
  .navLink {
    font-size: 5cqw;
  }
  .projectInfo {
    left: 4cqw;
    bottom: 12cqw;
    max-width: 92cqw;
  }
  .projectTitle {
    font-size: 9cqw;
  }
  .projectSubtitle {
    font-size: 4.4cqw;
  }
  .projectDescription {
    font-size: 3.6cqw;
    max-width: 92cqw;
  }
  .meta {
    left: 4cqw;
    right: auto;
    align-items: flex-start;
    bottom: 4cqw;
  }
}
```

- [ ] **Step 4: 提交**

```bash
git add src/components/ProjectShowcase/ProjectShowcase.jsx src/components/ProjectShowcase/TextOverlay.jsx src/components/ProjectShowcase/ProjectShowcase.module.css
git commit -m "feat: add ProjectShowcase component with text overlay"
```

---

### Task 7: 接线 App.jsx 状态机与交叉淡入淡出

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: 替换 App.jsx 为带 phase 状态机的版本**

用下面内容替换 `src/App.jsx` 全部内容（音频 effect 保持原样）：

```jsx
import { useEffect, useRef, useState } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import ProjectShowcase from './components/ProjectShowcase/ProjectShowcase'
import useVideoScroll from './hooks/useVideoScroll'

const FADE_MS = 800

function App() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('intro')
  const [heroGone, setHeroGone] = useState(false)

  useVideoScroll(videoRef, {
    onEnd: () => setPhase('showcase'),
  })

  // 进入主界面后，淡出 hero，FADE_MS 后卸载以释放视频资源。
  useEffect(() => {
    if (phase !== 'showcase') return
    const t = setTimeout(() => setHeroGone(true), FADE_MS)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    const audio = new Audio('/bgm.mp3')
    audioRef.current = audio
    audio.volume = 0
    audio.loop = true

    const tryPlay = () => {
      if (audio.paused) {
        audio.play().then(() => { console.log('Audio playing') }).catch(() => {})
      }
    }
    tryPlay()
    const events = ['click', 'wheel', 'touchstart', 'keydown']
    events.forEach((e) => window.addEventListener(e, tryPlay, { once: true }))
    return () => {
      audio.pause()
      audio.src = ''
      events.forEach((e) => window.removeEventListener(e, tryPlay))
    }
  }, [])

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        background: '#000',
        overflow: 'hidden',
      }}
    >
      {!heroGone && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: phase === 'showcase' ? 0 : 1,
            transition: `opacity ${FADE_MS}ms ease`,
            pointerEvents: phase === 'showcase' ? 'none' : 'auto',
          }}
        >
          <HeroPage videoRef={videoRef} />
        </div>
      )}

      {phase === 'showcase' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1,
            animation: `showcaseFadeIn ${FADE_MS}ms ease`,
          }}
        >
          <ProjectShowcase />
        </div>
      )}
    </div>
  )
}

export default App
```

- [ ] **Step 2: 加淡入 keyframes 到全局样式**

在 `src/index.css` 末尾追加：

```css
@keyframes showcaseFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

- [ ] **Step 3: 提交**

```bash
git add src/App.jsx src/index.css
git commit -m "feat: wire phase state machine and crossfade transition"
```

---

### Task 8: 构建与人工验收

**Files:** 无（验证阶段）

- [ ] **Step 1: 运行数据测试**

Run: `node --test src/data/projects.test.mjs`
Expected: PASS。

- [ ] **Step 2: 构建**

Run: `npm run build`
Expected: 构建成功（Vite 可能提示 JS 包体较大，属已知现象）。

- [ ] **Step 3: 启动开发服务器**

Run: `npm run dev`
Expected: Vite 就绪，`http://localhost:5173/` 可访问。

- [ ] **Step 4: 人工验证清单**

在浏览器打开 `http://localhost:5173/`，逐项确认：

1. 开场视频 hero 正常显示（VISUAL DESIGNER、品牌设计导航、ABOUT ME/WORK EXPERIENCE 滚动内容均正常）。
2. 滚轮驱动视频 scrub；滚到视频结尾时，自动交叉淡入作品主界面（不再需要滚动页面）。
3. 主界面：黑底 + WebGL 螺旋卡片 + Cases 大标题 + 左侧导航 + 左下项目详情 + 右下日期邮箱。
4. 滚轮/拖拽旋转螺旋；悬停卡片聚焦、点击居中；光标移动留下 dither 轨迹。
5. 文字动态切换：旋转到不同项目时，序号（01→02…）、项目名、副标、描述跟着变化。
6. 响应式：把窗口缩到约 400px 宽，布局纵向重排、不横向溢出、卡片与文字仍可交互。
7. 无 WebGL 环境（可用禁 WebGL 的浏览器或设备模拟）时显示降级提示、不白屏崩溃。

- [ ] **Step 5: 记录验收结果**

把 Step 4 各项通过/异常情况如实记录；有异常则回到对应任务修复，不把失败描述为通过。

- [ ] **Step 6: 收尾提交（如无代码改动可跳过）**

```bash
git status --short --branch
```

---

## 完成后

- 合并功能分支 `feature/project-showcase` 到 `main`（或按项目工作流发 PR），遵循「只在用户要求时提交/推送」约定。
- 接入真实项目图片与文案时：替换 `public/projects/` 下的图片与 `src/data/projects.js` 的 `description`/`subtitle` 字段。

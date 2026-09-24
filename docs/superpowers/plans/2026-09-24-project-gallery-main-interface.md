# Project Gallery Main Interface Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current root experience with a six-project, black-and-white `Cases` interface that matches the supplied 3440 × 1440 reference composition and uses the Viscose-derived liquid carousel interaction.

**Architecture:** Keep the old Hero, astronaut, orbit, and competency components in the repository but remove them from the root render. Build a focused `ProjectGallery` with accessible DOM typography above a direct-Three.js SDF canvas; React owns project state, routing, reduced motion, and fallback rendering, while the canvas owns image deformation, drag/wheel physics, and snapping.

**Tech Stack:** React 19, Vite 8, Three.js 0.184, GSAP 3.15, CSS Modules, Playwright 1.60.

---

## File Structure

**Create:**

- `src/data/projects.js` — ordered source of truth for six projects.
- `src/components/ProjectGallery/ProjectGallery.jsx` — gallery state, header, navigation, and fallbacks.
- `src/components/ProjectGallery/ProjectMeta.jsx` — four-field metadata and project selector.
- `src/components/ProjectGallery/ProjectGalleryCanvas.jsx` — React lifecycle boundary for Three.js.
- `src/components/ProjectGallery/ProjectGallery.module.css` — exact desktop anchors and responsive bands.
- `src/components/ProjectGallery/engine/createViscoseEngine.js` — renderer, layout, input, snap, and cleanup.
- `src/components/ProjectGallery/engine/{atlas,math,params,shaders}.js` — focused engine primitives.
- `src/components/CaseShell/{CaseShell.jsx,CaseShell.module.css}` — minimal project destination.
- `tests/project-gallery.spec.js` and `playwright.config.js` — browser contract.
- `THIRD_PARTY_NOTICES.md` — Viscose and simplex-noise attribution.

**Modify:** `src/App.jsx`, `src/index.css`, `package.json`, `package-lock.json` only if npm changes it, and `HANDOFF.md`.

**Preserve:** existing components and media. They remain available for the later hero and case-study design phases.

---

### Task 1: Add the browser contract

**Files:**
- Modify: `package.json`
- Create: `playwright.config.js`
- Create: `tests/project-gallery.spec.js`

- [ ] **Step 1: Add Playwright scripts**

Set the scripts in `package.json` to:

```json
{
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "test:e2e": "playwright test",
  "test:e2e:headed": "playwright test --headed"
}
```

- [ ] **Step 2: Configure a Vite-backed Chromium run**

Create `playwright.config.js`:

```js
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5173', colorScheme: 'dark', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
```

- [ ] **Step 3: Write the failing desktop tests**

Create `tests/project-gallery.spec.js`:

```js
import { expect, test } from '@playwright/test'

test.describe('project gallery desktop', () => {
  test.use({ viewport: { width: 3440, height: 1440 } })

  test('matches the locked information structure', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Cases' })).toBeVisible()
    await expect(page.getByRole('list', { name: '项目列表' }).getByRole('button')).toHaveCount(6)
    await expect(page.getByTestId('project-total')).toHaveText('06')
    await expect(page.getByTestId('project-gallery')).toHaveAttribute('data-active-index', '0')
    await expect(page.getByText('BASED IN CHINA')).toBeVisible()
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible()
  })

  test('keeps the active card at the reference geometry', async ({ page }) => {
    await page.goto('/')
    const box = await page.getByTestId('card-geometry-probe').boundingBox()
    expect(box).not.toBeNull()
    expect(box.width).toBeCloseTo(619.2, 0)
    expect(box.height).toBeCloseTo(412.8, 0)
    expect(box.x + box.width / 2).toBeCloseTo(1720, 0)
    expect(box.y + box.height / 2).toBeCloseTo(731.5, 0)
  })
})
```

- [ ] **Step 4: Verify the contract fails against the old page**

Run `npm run test:e2e -- --project=chromium`.

Expected: FAIL because the gallery landmarks and geometry probe do not exist.

- [ ] **Step 5: Commit the failing contract**

```powershell
git add package.json playwright.config.js tests/project-gallery.spec.js
git commit -m "test: define project gallery interface contract"
```

---

### Task 2: Build the six-project data and exact DOM composition

**Files:**
- Create: `src/data/projects.js`
- Create: `src/components/ProjectGallery/ProjectMeta.jsx`
- Create: `src/components/ProjectGallery/ProjectGallery.jsx`
- Create: `src/components/ProjectGallery/ProjectGallery.module.css`
- Modify: `src/index.css`
- Modify: `src/App.jsx`

- [ ] **Step 1: Define the six projects**

Create `src/data/projects.js`:

```js
export const PROJECTS = [
  ['annual-campaign', '01', '年度电商品牌战役', 'E-commerce Campaign', 'Visual Lead', '2025', '/36-2-1.png'],
  ['brand-refresh', '02', '品牌视觉升级', 'Brand Identity', 'Art Direction', '2025', '/宇航员视频-1.png'],
  ['product-launch', '03', '新品整合营销', 'Launch Campaign', 'Visual Lead', '2024', '/宇航员-5.png'],
  ['festival-gifting', '04', '节日礼赠项目', 'Campaign Design', 'Senior Designer', '2024', '/宇航员-4.png'],
  ['product-system', '05', '产品视觉系统', 'Visual System', 'Design Lead', '2023', '/card-base-dark.png'],
  ['popup-space', '06', '线下快闪空间', 'Spatial Campaign', 'Visual Lead', '2023', '/about-avatar.png'],
].map(([id, index, name, type, role, year, cover]) => ({
  id,
  index,
  name,
  type,
  role,
  year,
  cover,
  coverAlt: `${name}项目封面`,
  slug: id,
}))
```

These are repository-owned assets. Replacing content later requires editing only this array.

- [ ] **Step 2: Implement metadata and the project selector**

Create `ProjectMeta.jsx`:

```jsx
import styles from './ProjectGallery.module.css'

export default function ProjectMeta({ projects, activeIndex, onSelect }) {
  const active = projects[activeIndex]
  return (
    <>
      <div className={styles.projectMeta} aria-live="polite">
        <span data-field="index">{active.index}</span>
        <span data-field="name">{active.name}</span>
        <span data-field="type">{active.type}</span>
        <span data-field="year">{active.year}</span>
      </div>
      <ol className={styles.projectList} aria-label="项目列表">
        {projects.map((project, index) => (
          <li key={project.id}>
            <button
              type="button"
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => onSelect(index)}
            >
              {project.name}
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}
```

- [ ] **Step 3: Implement the static gallery shell**

Create `ProjectGallery.jsx` with `activeIndex`, `requestedIndex`, and `menuOpen` state. Render these stable elements and test IDs:

```jsx
<main
  className={styles.gallery}
  data-testid="project-gallery"
  data-active-index={activeIndex}
  data-renderer="static"
>
  <div className={styles.cardGeometryProbe} data-testid="card-geometry-probe" />
  <header className={styles.header}>
    <a className={styles.mark} href="/" aria-label="三生首页">S.</a>
    <span className={styles.location}>BASED IN CHINA</span>
    <time className={styles.time}>{clock}</time>
    <nav className={styles.nav} aria-label="主导航">
      <a href="#cases">CASES</a><span>/</span><a href="#about">ABOUT</a><span>/</span><a href="#contact">CONTACT</a>
    </nav>
    <span className={styles.language}>CN&nbsp;&nbsp;/&nbsp;&nbsp;EN</span>
    <a id="contact" className={styles.contact} href="#contact">LET'S TALK →</a>
    <button className={styles.menuButton} type="button">MENU</button>
  </header>
  <h1 id="cases" className={styles.title}>Cases</h1>
  <ProjectMeta projects={PROJECTS} activeIndex={activeIndex} onSelect={setRequestedIndex} />
  <span className={styles.total} data-testid="project-total">06</span>
  <button className={styles.fallbackCard} type="button" aria-label={`查看 ${activeProject.name}`}>
    <img src={activeProject.cover} alt={activeProject.coverAlt} />
  </button>
</main>
```

Add keyboard listeners for Arrow keys with wrapped indices. Enter calls `onOpenProject(activeProject)`. Use `useCallback` for handlers later passed to the canvas. Drive the CST label with this minute-level clock:

```js
const formatClock = () => `• ${new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Shanghai',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
}).format(new Date()).replace(' ', '')} CST`

const [clock, setClock] = useState(formatClock)
useEffect(() => {
  const timer = window.setInterval(() => setClock(formatClock()), 30_000)
  return () => window.clearInterval(timer)
}, [])
```

- [ ] **Step 4: Encode the screenshot anchors**

Create `ProjectGallery.module.css` with these locked rules:

```css
.gallery {
  --card-width: 18vw;
  position: fixed;
  inset: 0;
  overflow: hidden;
  isolation: isolate;
  background: #000;
  color: #f4f4f1;
}
.header > * { position: absolute; top: 5.1vh; z-index: 4; }
.mark { left: 18.4vw; }
.location { left: 29.1vw; }
.time { left: 40vw; }
.nav { left: 55.7vw; display: flex; gap: .55rem; }
.language { left: 71.8vw; }
.contact { left: 79.2vw; text-decoration: underline; text-underline-offset: .3rem; }
.title {
  position: absolute;
  left: 18.4vw;
  top: 10.4vh;
  z-index: 3;
  font: 400 clamp(4rem, 5.4vw, 11.5rem)/.82 Georgia, 'Times New Roman', serif;
  letter-spacing: -.055em;
}
.cardGeometryProbe, .fallbackCard {
  position: absolute;
  left: 50vw;
  top: 50.8vh;
  width: var(--card-width);
  aspect-ratio: 3 / 2;
  translate: -50% -50%;
}
.cardGeometryProbe { pointer-events: none; opacity: 0; }
.fallbackCard { z-index: 1; overflow: hidden; border: 0; border-radius: clamp(8px, .55vw, 19px); padding: 0; }
.fallbackCard img { width: 100%; height: 100%; object-fit: cover; }
.projectMeta { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.projectMeta [data-field] { position: absolute; top: 51.2vh; }
.projectMeta [data-field='index'] { left: 18.4vw; }
.projectMeta [data-field='name'] { left: 27.4vw; }
.projectMeta [data-field='type'] { left: 66vw; }
.projectMeta [data-field='year'] { right: 18.3vw; }
.projectList { position: absolute; left: 18.4vw; top: 78.6vh; z-index: 4; list-style: none; }
.projectList button { border: 0; background: none; color: rgb(255 255 255 / 26%); cursor: pointer; }
.projectList button[aria-current='true'] { color: #fff; }
.total { position: absolute; right: 18.5vw; bottom: 2.5vh; z-index: 3; font: 400 clamp(4rem, 5.6vw, 12rem)/.8 Georgia, serif; }
.menuButton { display: none; }
```

- [ ] **Step 5: Apply the global baseline and temporarily render the gallery**

Keep `.sr-only` in `src/index.css`; make `html`, `body`, and `#root` fill the viewport; set `body { overflow: hidden; overscroll-behavior: none; }`; add:

```css
a, button { font: inherit; }
a { color: inherit; text-decoration: none; }
:focus-visible { outline: 1px solid #fff; outline-offset: 4px; }
```

Temporarily make `App.jsx` return `<ProjectGallery onOpenProject={() => {}} />`.

- [ ] **Step 6: Run the tests**

Run `npm run test:e2e`.

Expected: both desktop tests PASS.

- [ ] **Step 7: Commit the static composition**

```powershell
git add src/App.jsx src/index.css src/data/projects.js src/components/ProjectGallery
git commit -m "feat: add screenshot-matched project gallery shell"
```

---

### Task 3: Port the pinned Viscose primitives and license notices

**Files:**
- Create: `src/components/ProjectGallery/engine/{atlas,math,params,shaders}.js`
- Create: `THIRD_PARTY_NOTICES.md`

- [ ] **Step 1: Copy only MIT-covered source from the pinned revision**

Use:

```text
Repository: https://github.com/Yousuf-developer/Viscose-carousel
Commit: 4b9ac8c6c60ab593c791a40855b61da78b5d9c8e
Copyright: 2026 Yousuf Soomro
```

Adapt these exact files:

```text
components/shaders/planeShaders.js -> engine/shaders.js
components/ring/atlas.js           -> engine/atlas.js
components/ring/utils.js           -> engine/math.js
components/ring/params.js          -> engine/params.js
```

Do not copy `public/*.webp`, PP Neue Montreal, Satoshi, Geist, `lil-gui`, or Next/Tailwind files.

- [ ] **Step 2: Reduce the shader to the approved visual**

In `shaders.js`, preserve upstream and simplex-noise copyright comments and set:

```js
export const MAX_PLANES = 6
export const MAX_LINKS = 6
```

Keep `sdRoundBox`, `sdBridge`, `smin`, atlas sampling, hover melt, antialiasing, and bridge loops. Remove cursor-tag and glass-lip uniforms/branches. Composite over black:

```glsl
if (d > 1.5) discard;
gl_FragColor = vec4(finalColor, coverage);
```

- [ ] **Step 3: Make the atlas data-driven**

Change the upstream atlas entry point to:

```js
export function buildAtlas(projects, onProgress) {
  const files = projects.map((project) => project.cover)
  // retain 512 × 341 cells and cover-fit drawing
}
```

Remove the upstream project import and assign image paths directly with `img.src = src`. Start files 0 and 1 immediately and expose `critical` when both settle. Schedule files 2–5 with `requestIdleCallback`, falling back to `setTimeout(..., 0)`. Mark the texture dirty after `critical` and after each deferred image settles, so interaction does not wait for all six covers.

- [ ] **Step 4: Centralize calibration**

Create `params.js`:

```js
export const createGalleryParams = (count) => ({
  count,
  referenceWidth: 3440,
  referenceHeight: 1440,
  cardWidthRatio: 0.18,
  cardAspect: 1.5,
  cardCenterXRatio: 0.5,
  cardCenterYRatio: 0.508,
  cornerRadiusRatio: 0.011,
  ringRadiusRatio: 0.43,
  ringCenterXRatio: 0.5,
  ringCenterYRatio: -0.18,
  scrollSpeed: 0.00175,
  dragSpeed: 1,
  damping: 0.92,
  maxSpeed: 8,
  snapFrom: 0.9,
  snapTime: 0.78,
  snapEase: 'power3.inOut',
  entrySpreadTime: 1.8,
  entryStageTime: 1.2,
  entryEase: 'power3.inOut',
  pixelRatioMax: 1.75,
  threadThin: 0.4,
  threadPinch: 0.35,
  threadDissolve: 2.9,
})
```

- [ ] **Step 5: Keep the required math helpers**

Create `math.js`:

```js
export const TAU = Math.PI * 2
export const clamp01 = (value) => Math.max(0, Math.min(1, value))
export const wrapIndex = (index, count) => ((index % count) + count) % count
export const chase = (dt, rate) => 1 - Math.pow(1 - rate, dt * 60)
export const signedOffset = (index) => index === 0 ? 0 : index % 2 === 1 ? (index + 1) / 2 : -index / 2
```

- [ ] **Step 6: Add attribution and verify exclusions**

Create `THIRD_PARTY_NOTICES.md` containing the Viscose MIT notice, pinned commit URL, and the Ashima Arts / Stefan Gustavson simplex-noise MIT attribution from the upstream header. State that upstream images and fonts are excluded.

Run:

```powershell
rg -n "ppneue|Satoshi|Geist|[0-9]+\.webp|lil-gui" src
```

Expected: no matches.

- [ ] **Step 7: Commit the engine primitives**

```powershell
git add src/components/ProjectGallery/engine THIRD_PARTY_NOTICES.md
git commit -m "feat: port attributed viscose shader primitives"
```

---

### Task 4: Build the carousel engine and React lifecycle boundary

**Files:**
- Create: `src/components/ProjectGallery/engine/createViscoseEngine.js`
- Create: `src/components/ProjectGallery/ProjectGalleryCanvas.jsx`
- Modify: `src/components/ProjectGallery/{ProjectGallery.jsx,ProjectGallery.module.css}`
- Modify: `tests/project-gallery.spec.js`

- [ ] **Step 1: Add a failing renderer lifecycle test**

Append:

```js
test('mounts one ready WebGL canvas', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('project-gallery')).toHaveAttribute('data-renderer', 'ready')
  await expect(page.locator('[data-testid="gallery-canvas"] canvas')).toHaveCount(1)
})
```

Run `npm run test:e2e -- --grep "ready WebGL"` and expect FAIL.

- [ ] **Step 2: Implement the imperative engine API**

Create `createViscoseEngine.js` with:

```js
export function createViscoseEngine({
  container,
  projects,
  initialIndex = 0,
  onActiveIndexChange,
  onOpenProject,
  onHoverChange,
  onReady,
  onFailure,
}) {
  // Construct the renderer, scene, camera, full-screen shader mesh, atlas,
  // resize observer, input listeners, and RAF loop from the pinned source.
  return {
    select(index, { immediate = false } = {}),
    step(delta),
    destroy(),
  }
}
```

Port renderer creation, atlas uniforms, pointer conversion, wheel velocity, angular drag, nearest-slot snapping, plane/link uniform updates, and explicit cleanup from upstream `Carousel.jsx`. Apply all of these changes:

```text
- accept `projects` instead of importing reference data;
- omit the numeric loader but retain the reference `progress/spread/shift` entry model;
- after the first two atlas cells settle, grow one centered seed into six cards,
  then land on the screenshot's focused vertical arc in about 3 seconds;
- use exactly six planes and six links;
- size the active plane at `viewW * 0.18`, aspect 3:2;
- place it at `50vw / 50.8vh`;
- place neighbors on the upper/lower off-screen arc shown in the screenshot;
- publish the nearest index only when it changes;
- open only a stationary click on the active plane;
- pause RAF while `document.hidden` and reset the frame timestamp on resume;
- clamp DPR to `pixelRatioMax`;
- remove every listener/observer/tween, dispose all GPU resources,
  call `renderer.forceContextLoss()`, and remove the canvas in `destroy()`.
```

- [ ] **Step 3: Add the React boundary**

Create `ProjectGalleryCanvas.jsx`:

```jsx
import { useEffect, useRef } from 'react'
import { createViscoseEngine } from './engine/createViscoseEngine'
import styles from './ProjectGallery.module.css'

export default function ProjectGalleryCanvas(props) {
  const hostRef = useRef(null)
  const engineRef = useRef(null)

  useEffect(() => {
    engineRef.current = createViscoseEngine({ container: hostRef.current, ...props })
    return () => {
      engineRef.current?.destroy()
      engineRef.current = null
    }
  }, [props.projects, props.onActiveIndexChange, props.onOpenProject, props.onHoverChange, props.onReady, props.onFailure])

  useEffect(() => {
    engineRef.current?.select(props.requestedIndex)
  }, [props.requestedIndex])

  return <div ref={hostRef} className={styles.canvas} data-testid="gallery-canvas" />
}
```

Pass stable `useCallback` functions from `ProjectGallery` so StrictMode does not rebuild the renderer on state updates.

- [ ] **Step 4: Layer the canvas and renderer states**

Add `rendererState` (`loading`, `ready`, `fallback`) to `ProjectGallery`. Render the canvas before the header and set `data-renderer={rendererState}`.

```css
.canvas { position: absolute; inset: 0; z-index: 1; touch-action: none; }
.canvas canvas { display: block; width: 100%; height: 100%; }
.gallery[data-renderer='ready'] .fallbackCard { visibility: hidden; }
.gallery[data-renderer='fallback'] .fallbackCard { visibility: visible; }
```

- [ ] **Step 5: Verify runtime and build**

Run:

```powershell
npm run test:e2e -- --grep "ready WebGL"
npm run build
```

Expected: test PASS; build succeeds; the browser has no shader, Next.js, or `process.env` error.

- [ ] **Step 6: Commit the canvas lifecycle**

```powershell
git add src/components/ProjectGallery tests/project-gallery.spec.js
git commit -m "feat: render six-project viscose carousel"
```

---

### Task 5: Synchronize all project-selection inputs

**Files:**
- Modify: gallery component, metadata component, engine, CSS, and `tests/project-gallery.spec.js`

- [ ] **Step 1: Add failing interaction tests**

Append:

```js
test('wheel, keyboard, and list selection stay synchronized', async ({ page }) => {
  await page.goto('/')
  const gallery = page.getByTestId('project-gallery')
  await page.mouse.move(1720, 720)
  await page.mouse.wheel(0, 520)
  await expect(gallery).not.toHaveAttribute('data-active-index', '0', { timeout: 2500 })
  await page.getByRole('button', { name: '年度电商品牌战役' }).click()
  await expect(gallery).toHaveAttribute('data-active-index', '0')
  await page.keyboard.press('ArrowDown')
  await expect(gallery).toHaveAttribute('data-active-index', '1')
  await page.getByRole('button', { name: '产品视觉系统' }).click()
  await expect(gallery).toHaveAttribute('data-active-index', '4')
  await expect(page.getByText('Visual System')).toBeVisible()
})

test('dragging selects without opening a case', async ({ page }) => {
  await page.goto('/')
  await page.mouse.move(1850, 710)
  await page.mouse.down()
  await page.mouse.move(1450, 710, { steps: 12 })
  await page.mouse.up()
  await expect(page.getByTestId('project-gallery')).not.toHaveAttribute('data-active-index', '0')
  await expect(page).toHaveURL('/')
})
```

- [ ] **Step 2: Use a single requested-index path**

In `ProjectGallery`:

```js
const selectProject = useCallback((index) => setRequestedIndex(wrap(index)), [])
const handleEngineIndex = useCallback((index) => {
  const next = wrap(index)
  setActiveIndex(next)
  setRequestedIndex(next)
}, [])
```

The list and keyboard call `selectProject`; the engine animates to it and reports the current nearest slot through `handleEngineIndex`.

- [ ] **Step 3: Keep selection tweens, momentum, and snap exclusive**

Use this selection shape in the engine:

```js
const select = (index, { immediate = false } = {}) => {
  const target = nearestSpinForIndex(index)
  stopMomentumAndSelection()
  if (immediate) {
    state.spin = target
    publishActiveIndex()
    return
  }
  selecting = true
  gsap.to(state, {
    spin: target,
    duration: params.snapTime,
    ease: params.snapEase,
    onUpdate: publishActiveIndex,
    onComplete: () => { selecting = false },
  })
}
```

Wheel/pointer input cancels the selection tween. Snap begins below `snapFrom`. Pointer travel over five pixels suppresses open navigation.

- [ ] **Step 4: Add the desktop hover affordance**

The engine reports `{ hovered, clientX, clientY }`. Render:

```jsx
<span className={styles.viewCursor} aria-hidden="true">↗ VIEW</span>
```

Move it with `transform: translate3d(...)`; animate only transform and opacity; hide it below 1024px. Keep SDF softening local to the hovered card.

Animate the metadata fields on active-project changes. Add a `metaRef` to `ProjectMeta.jsx` and run:

```js
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

const metaRef = useRef(null)
useGSAP(() => {
  gsap.fromTo(
    '[data-field]',
    { opacity: 0, filter: 'blur(8px)' },
    { opacity: 1, filter: 'blur(0px)', duration: 0.28, ease: 'power2.out', stagger: 0.015 },
  )
}, { scope: metaRef, dependencies: [active.id], revertOnUpdate: true })
```

Attach `ref={metaRef}` to the metadata row. Disable this 280ms transition when reduced motion is active.

- [ ] **Step 5: Run the interaction tests twice**

Run `npm run test:e2e -- --grep "synchronized|dragging"` twice.

Expected: both runs PASS without nondeterministic snap results.

- [ ] **Step 6: Commit interaction synchronization**

```powershell
git add src/components/ProjectGallery tests/project-gallery.spec.js
git commit -m "feat: synchronize gallery input and metadata"
```

---

### Task 6: Connect the active card to a minimal case destination

**Files:**
- Create: `src/components/CaseShell/{CaseShell.jsx,CaseShell.module.css}`
- Modify: `src/App.jsx`
- Modify: `tests/project-gallery.spec.js`

- [ ] **Step 1: Add the failing navigation test**

```js
test('opens the active project and returns through history', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-testid="gallery-canvas"] canvas').click({ position: { x: 1720, y: 732 } })
  await expect(page).toHaveURL(/#\/cases\/annual-campaign$/)
  await expect(page.getByRole('heading', { name: '年度电商品牌战役' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Cases' })).toBeVisible()
})
```

- [ ] **Step 2: Create the functional case shell**

```jsx
import styles from './CaseShell.module.css'

export default function CaseShell({ project, onBack }) {
  return (
    <main className={styles.caseShell}>
      <button type="button" onClick={onBack}>← BACK TO CASES</button>
      <p>{project.index} / {project.type} / {project.year}</p>
      <h1>{project.name}</h1>
      <img src={project.cover} alt={project.coverAlt} />
      <p>{project.role}</p>
    </main>
  )
}
```

Style it as a black-and-white 3:2 destination only; do not add full case-study sections.

- [ ] **Step 3: Add hash routing without another dependency**

Replace `App.jsx` with:

```jsx
import { useEffect, useState } from 'react'
import ProjectGallery from './components/ProjectGallery/ProjectGallery'
import CaseShell from './components/CaseShell/CaseShell'
import { PROJECTS } from './data/projects'

const readSlug = () => window.location.hash.match(/^#\/cases\/([^/]+)$/)?.[1] ?? null

export default function App() {
  const [slug, setSlug] = useState(readSlug)
  useEffect(() => {
    const sync = () => setSlug(readSlug())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const project = PROJECTS.find((item) => item.slug === slug)
  if (project) return <CaseShell project={project} onBack={() => window.history.back()} />
  return <ProjectGallery onOpenProject={(item) => { window.location.hash = `/cases/${item.slug}` }} />
}
```

- [ ] **Step 4: Run and commit**

Run `npm run test:e2e -- --grep "opens the active"` and expect PASS.

```powershell
git add src/App.jsx src/components/CaseShell tests/project-gallery.spec.js
git commit -m "feat: connect gallery cards to case destinations"
```

---

### Task 7: Add reduced-motion, WebGL failure, and responsive paths

**Files:**
- Modify: gallery component, canvas boundary, engine, CSS, and tests.

- [ ] **Step 1: Add failing resilience tests**

```js
test('uses the static card with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('project-gallery')).toHaveAttribute('data-renderer', 'reduced')
  await expect(page.locator('[data-testid="gallery-canvas"] canvas')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '查看 年度电商品牌战役' })).toBeVisible()
})

test('falls back when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      if (type === 'webgl' || type === 'webgl2') return null
      return original.call(this, type, ...args)
    }
  })
  await page.goto('/')
  await expect(page.getByTestId('project-gallery')).toHaveAttribute('data-renderer', 'fallback')
})

test('reflows on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'MENU' })).toBeVisible()
  const box = await page.getByTestId('card-geometry-probe').boundingBox()
  expect(box.width).toBeGreaterThanOrEqual(265)
  expect(box.width).toBeLessThanOrEqual(297)
})
```

- [ ] **Step 2: Skip WebGL when reduced motion is requested**

Subscribe to `window.matchMedia('(prefers-reduced-motion: reduce)')`. When true, do not render `ProjectGalleryCanvas`, set `data-renderer="reduced"`, and keep list, keyboard, and static-card actions functional.

- [ ] **Step 3: Return a safe no-op engine on renderer failure**

Wrap renderer and shader setup in `try/catch`. Clean any created resource, call `onFailure(error)`, and return `{ select() {}, step() {}, destroy() {} }` so React cleanup remains uniform.

- [ ] **Step 4: Add laptop and mobile CSS bands**

```css
@media (max-width: 1439px) {
  .gallery { --card-width: 26vw; }
  .mark, .title, .projectList { left: 8vw; }
  .contact, .total { right: 8vw; left: auto; }
}
@media (max-width: 767px) {
  .gallery { --card-width: 72vw; }
  .location, .time, .nav, .language, .contact { display: none; }
  .mark { left: 20px; top: 20px; }
  .menuButton { display: block; position: absolute; right: 20px; top: 20px; }
  .title { left: 20px; top: 11vh; font-size: clamp(56px, 19vw, 80px); }
  .cardGeometryProbe, .fallbackCard { top: 45vh; }
  .projectMeta [data-field='index'] { left: 20px; top: 66vh; }
  .projectMeta [data-field='name'] { left: 68px; top: 66vh; }
  .projectMeta [data-field='type'] { left: 20px; top: 70vh; }
  .projectMeta [data-field='year'] { right: 20px; top: 70vh; }
  .projectList { display: none; }
  .total { right: 20px; bottom: 24px; }
}
```

Mirror the widths and centers in engine resize: 26vw below 1440; 72vw and `50vw / 45vh` below 768.

- [ ] **Step 5: Run and commit**

Run `npm run test:e2e -- --grep "reduced motion|WebGL|mobile"` and expect all tests PASS.

```powershell
git add src/components/ProjectGallery tests/project-gallery.spec.js
git commit -m "feat: add responsive and reduced-motion gallery paths"
```

---

### Task 8: Calibrate, verify, and update handoff

**Files:**
- Modify: `engine/params.js`, gallery CSS/engine, tests, and `HANDOFF.md`.

- [ ] **Step 1: Run the full checks**

```powershell
npm run test:e2e
npm run build
```

Expected: all browser tests PASS and Vite produces `dist/`. Record the existing bundle-size warning as a warning, not a failed build.

- [ ] **Step 2: Capture the calibration viewport**

Use Playwright:

```js
await page.setViewportSize({ width: 3440, height: 1440 })
await page.goto('/')
await page.screenshot({ path: 'test-results/project-gallery-3440x1440.png', fullPage: true })
```

Compare side-by-side with the supplied screenshot. Tune only CSS variables and `params.js` until these anchors match: 18.4% left content edge, 18% card width, 3:2 ratio, 50% center X, 50.8% center Y, 51.2% metadata row, 78.6% list top, and lower-right total.

- [ ] **Step 3: Manually verify interaction quality**

Confirm desktop and mobile behavior:

```text
- a normal wheel gesture advances one project after settling;
- a quick drag coasts and snaps without reversing;
- active-card click opens the correct slug;
- list selection takes the shortest route and synchronizes all metadata;
- touch swipe does not pan the page;
- hot reloads do not accumulate WebGL contexts;
- hidden tabs stop rendering and resume without a velocity jump.
- a fresh load grows one seed into six and reaches the screenshot composition in about 3 seconds.
```

- [ ] **Step 4: Check errors, ownership, and whitespace**

```powershell
rg -n "ppneue|Satoshi|Geist|[0-9]+\.webp|lil-gui" src public
git diff --check
```

Expected: no reference font/image or `lil-gui` import; no whitespace errors.

- [ ] **Step 5: Update `HANDOFF.md` with evidence**

Record the new root interface, 3440 × 1440 calibration, upstream commit and notice file, commands and results, current data/cover mapping, and the fact that hero and full case-detail design remain separate work.

- [ ] **Step 6: Commit final calibration**

```powershell
git add src tests package.json package-lock.json playwright.config.js THIRD_PARTY_NOTICES.md HANDOFF.md
git commit -m "feat: finalize liquid project gallery interface"
```

- [ ] **Step 7: Confirm the worktree is review-ready**

```powershell
git status --short --branch
git log --oneline -8
```

Expected: clean worktree; implementation commits appear above design commit `bc9e18c`.

---

## Final Verification Matrix

| Requirement | Verification |
|---|---|
| Six projects and `06` | Playwright structure assertion |
| Exact desktop size/ratio/position | 3440 × 1440 geometry test and screenshot |
| Text hierarchy and anchors | CSS inspection and screenshot comparison |
| Liquid connections | Six-link SDF runtime and visual check |
| Wheel/drag/touch/snap | Browser tests and touch check |
| Keyboard/list navigation | Synchronization test |
| Active-card destination | Hash-route and Back test |
| Reduced motion/WebGL failure | Emulated fallback tests |
| Mobile layout | 390 × 844 geometry test |
| Performance cleanup | One-canvas test and hot-reload/hidden-tab check |
| Licensing | Pinned notice and forbidden-asset scan |
| Production readiness | `npm run test:e2e`, `npm run build`, `git diff --check` |

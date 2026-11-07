import { Localized } from '../../i18n/Language'
import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { ThemeContext } from '../../hooks/ThemeContext'
import TextOverlay from './TextOverlay'
import { PROJECTS } from '../../data/projects'
import styles from './ProjectShowcase.module.css'

export default function ProjectShowcase({ variant = 'desktop', initialIndex = null, onOpenProject, onBack, onNavigate, audioOn, onToggleAudio }) {
  const theme = useContext(ThemeContext)
  const themeRef = useRef(theme)
  themeRef.current = theme
  useEffect(() => { carouselRef.current?.setBackground(theme === 'light' ? '#ececec' : '#000000', theme !== 'light') }, [theme])
  const isMobile = variant === 'mobile'
  const canvasRef = useRef(null)
  const carouselRef = useRef(null) // { focusCard, dispose }
  const [activeIndex, setActiveIndex] = useState(initialIndex ?? 0)
  const [webglFailed, setWebglFailed] = useState(false)
  const pageTurnPoolRef = useRef([])
  const lastPageTurnRef = useRef(0)

  // 单个 <audio> 复用会在播放过一次后再点就没有声音（元素停在结尾/被上一次播放占住）。
  // 用一个 3 个元素的小池子轮换，每次取当前暂停的那个，短促连播也不会互相打断。
  const playTurnSound = useCallback(() => {
    const pool = pageTurnPoolRef.current
    if (!pool.length) return
    const audio = pool.find((a) => a.paused || a.ended) || pool[0]
    try {
      audio.currentTime = 0
    } catch {
      /* 还没加载到可 seek 的状态 */
    }
    audio.play().catch(() => {})
  }, [])

  // 按延迟数组（毫秒，相对触发时刻）依次播放翻页音效。无论背景音乐开关都生效。
  const schedulePageTurns = useCallback((delays) => {
    for (const delay of delays) {
      setTimeout(playTurnSound, delay)
    }
  }, [playTurnSound])

  // 等间隔（120ms）连播 times 次：点击项目名、滚轮滑动时用。
  const playPageTurns = useCallback(
    (times) => {
      if (times <= 0) return
      schedulePageTurns(Array.from({ length: times }, (_, i) => i * 120))
    },
    [schedulePageTurns]
  )

  useEffect(() => {
    let cancelled = false

    // 动态 import：WebGL 场景及其依赖（three + shaders）仅在进入主界面时才加载，
    // 不拖慢开场视频的首屏。new THREE.WebGLRenderer 在无 WebGL 时抛错，落到 catch。
    // 网络抖动或 WebGL 上下文偶发失败时自动重试一次，避免刷新后偶尔空白。
    const init = () =>
      import('./gl/scene.js').then(({ createCarousel }) => {
        if (cancelled) return
        carouselRef.current = createCarousel(canvasRef.current, {
          initialIndex,
          // 手机端简介压在卡片上：只缩小卡片本身（等比），镜头距离保持原样，
          // 这样透视和倾斜跟桌面一致，不会被拉平成一块。
          cardScale: isMobile ? 0.72 : 1,
          onActiveChange: (index) => setActiveIndex(index % PROJECTS.length),
          onCardClick: (slot) => {
            const i = slot % PROJECTS.length
            onOpenProject?.(PROJECTS[i]?.id, i)
          },
          // 入场螺旋开始旋转（hero 进入 / 详情返回）时，按减速节奏连播 4 次翻页音效
          //（间隔由短到长，最后一响在卡片定格前）。
          onEntryStart: (delays) => schedulePageTurns(delays),
        })
      })

    const attempt = (retriesLeft) =>
      init().then(() => carouselRef.current?.setBackground(themeRef.current === 'light' ? '#ececec' : '#000000', themeRef.current !== 'light')).catch(() => {
        if (cancelled) return
        if (retriesLeft <= 0) {
          setWebglFailed(true)
          return
        }
        return new Promise((resolve) => setTimeout(resolve, 800)).then(() => attempt(retriesLeft - 1))
      })

    attempt(1)

    // 显卡驱动/资源紧张时浏览器可能回收 WebGL 上下文，表现为刷新后螺旋空白。
    // preventDefault 允许浏览器恢复上下文；若 2 秒内未恢复则重建渲染器。
    const canvas = canvasRef.current
    let restoreTimer = null
    const onContextLost = (event) => {
      event.preventDefault()
      restoreTimer = setTimeout(() => {
        carouselRef.current?.dispose()
        carouselRef.current = null
        if (!cancelled) attempt(1)
      }, 2000)
    }
    const onContextRestored = () => {
      clearTimeout(restoreTimer)
      restoreTimer = null
    }
    canvas?.addEventListener('webglcontextlost', onContextLost)
    canvas?.addEventListener('webglcontextrestored', onContextRestored)

    return () => {
      cancelled = true
      clearTimeout(restoreTimer)
      canvas?.removeEventListener('webglcontextlost', onContextLost)
      canvas?.removeEventListener('webglcontextrestored', onContextRestored)
      carouselRef.current?.dispose()
      carouselRef.current = null
    }
  }, [isMobile])

  // 点击左下角项目名 → 对应卡片旋转到中间；按跨越的卡片数快速播放翻页音效。
  const focusProject = (index) => {
    const count = PROJECTS.length
    const d = Math.abs(activeIndex - index)
    const distance = Math.min(d, count - d) // 最短圆弧上跨越的卡片数
    carouselRef.current?.focusCard(index)
    if (distance <= 0) return
    playPageTurns(distance)
  }

  // 翻页音效对象池：入场螺旋、点击项目名、滚轮/手指滑动时播放，与背景音乐开关无关。
  // （手机端只关了背景音乐，翻页声保留。）
  useEffect(() => {
    const pool = Array.from({ length: 3 }, () => {
      const audio = new Audio('/music/翻页声.mp3')
      audio.preload = 'auto'
      return audio
    })
    pageTurnPoolRef.current = pool
    return () => {
      pool.forEach((audio) => {
        audio.pause()
        audio.src = ''
      })
      pageTurnPoolRef.current = []
    }
  }, [])

  // 滚轮滑动 → 播放一次翻页音效（节流 150ms，避免连续滚动刷屏）。
  useEffect(() => {
    if (isMobile) return
    const onWheel = () => {
      const now = performance.now()
      if (now - lastPageTurnRef.current < 150) return
      lastPageTurnRef.current = now
      playPageTurns(1)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [playPageTurns, isMobile])

  // 手机端：手指滑完（位移足够）播放一次翻页音效；轻点不算翻页。
  useEffect(() => {
    if (!isMobile) return
    const canvas = canvasRef.current
    if (!canvas) return
    let startX = 0
    let startY = 0
    let tracking = false
    const onDown = (e) => { tracking = true; startX = e.clientX; startY = e.clientY }
    const onUp = (e) => {
      if (!tracking) return
      tracking = false
      if (Math.hypot(e.clientX - startX, e.clientY - startY) < 30) return
      const now = performance.now()
      if (now - lastPageTurnRef.current < 150) return
      lastPageTurnRef.current = now
      playPageTurns(1)
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerup', onUp)
    return () => {
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
    }
  }, [isMobile, playPageTurns])

  const project = PROJECTS[activeIndex]

  return (
    <Localized>{(<section
      className={`${styles.container} ${isMobile ? styles.mobile : ''}`}
      data-page="showcase"
      data-mobile-work={isMobile ? '' : undefined}
    >
      {isMobile ? (
        <div className={styles.stage}>
          <canvas ref={canvasRef} className={styles.canvas} data-showcase-canvas="" />
          <span className={styles.mobileIndex}>
            {String(activeIndex + 1).padStart(2, '0')}
            <em>/{String(PROJECTS.length).padStart(2, '0')}</em>
          </span>
        </div>
      ) : (
        <div className={styles.desktopStage}>
          <canvas ref={canvasRef} className={styles.canvas} data-showcase-canvas="" />
        </div>
      )}
      {webglFailed ? (
        <div className={styles.fallback}>当前浏览器不支持 WebGL，无法显示作品轮播。</div>
      ) : isMobile ? (
        <div className={styles.mobileInfo} key={project.id}>
          <h1 className={styles.mobileTitle}>{project.title}</h1>
          <span className={styles.mobileDivider} aria-hidden="true" />
          <p className={styles.mobileDesc}>{project.description}</p>
        </div>
      ) : (
        <TextOverlay
          projects={PROJECTS}
          activeIndex={activeIndex}
          onSelectProject={focusProject}
          audioOn={audioOn}
          onToggleAudio={onToggleAudio}
          onBack={onBack}
          onNavigate={onNavigate}
        />
      )}
    </section>)}</Localized>
  )
}

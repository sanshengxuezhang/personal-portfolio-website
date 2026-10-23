import { useCallback, useEffect, useRef, useState } from 'react'
import TextOverlay from './TextOverlay'
import { PROJECTS } from '../../data/projects'
import styles from './ProjectShowcase.module.css'

export default function ProjectShowcase({ initialIndex = null, onOpenProject, onBack, onNavigate, audioOn, onToggleAudio }) {
  const canvasRef = useRef(null)
  const carouselRef = useRef(null) // { focusCard, dispose }
  const [activeIndex, setActiveIndex] = useState(initialIndex ?? 0)
  const [webglFailed, setWebglFailed] = useState(false)
  const pageTurnAudioRef = useRef(null)
  const lastPageTurnRef = useRef(0)

  // 按延迟数组（毫秒，相对触发时刻）依次播放翻页音效。无论背景音乐开关都生效。
  const schedulePageTurns = useCallback((delays) => {
    for (const delay of delays) {
      setTimeout(() => {
        const a = pageTurnAudioRef.current
        if (!a) return
        a.currentTime = 0
        a.play().catch(() => {})
      }, delay)
    }
  }, [])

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
      init().catch(() => {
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
  }, [])

  // 点击左下角项目名 → 对应卡片旋转到中间；按跨越的卡片数快速播放翻页音效。
  const focusProject = (index) => {
    const count = PROJECTS.length
    const d = Math.abs(activeIndex - index)
    const distance = Math.min(d, count - d) // 最短圆弧上跨越的卡片数
    carouselRef.current?.focusCard(index)
    if (distance <= 0) return
    playPageTurns(distance)
  }

  // 翻页音效对象：入场螺旋、点击项目名、滚轮滑动时播放，与背景音乐开关无关。
  useEffect(() => {
    const audio = new Audio('/music/翻页声.mp3')
    audio.preload = 'auto'
    pageTurnAudioRef.current = audio
    return () => {
      audio.pause()
      audio.src = ''
      pageTurnAudioRef.current = null
    }
  }, [])

  // 滚轮滑动 → 播放一次翻页音效（节流 150ms，避免连续滚动刷屏）。
  useEffect(() => {
    const onWheel = () => {
      const now = performance.now()
      if (now - lastPageTurnRef.current < 150) return
      lastPageTurnRef.current = now
      playPageTurns(1)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [playPageTurns])

  return (
    <section className={styles.container} data-page="showcase">
      <canvas ref={canvasRef} className={styles.canvas} data-showcase-canvas="" />
      {webglFailed ? (
        <div className={styles.fallback}>当前浏览器不支持 WebGL，无法显示作品轮播。</div>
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
    </section>
  )
}

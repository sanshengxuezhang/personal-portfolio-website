import { useEffect, useRef, useState } from 'react'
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

  useEffect(() => {
    let cancelled = false

    // 动态 import：WebGL 场景及其依赖（three + shaders）仅在进入主界面时才加载，
    // 不拖慢开场视频的首屏。new THREE.WebGLRenderer 在无 WebGL 时抛错，落到 catch。
    import('./gl/scene.js')
      .then(({ createCarousel }) => {
        if (cancelled) return
        carouselRef.current = createCarousel(canvasRef.current, {
          initialIndex,
          onActiveChange: (index) => setActiveIndex(index % PROJECTS.length),
          onCardClick: (slot) => {
            const i = slot % PROJECTS.length
            onOpenProject?.(PROJECTS[i]?.id, i)
          },
        })
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true)
      })

    return () => {
      cancelled = true
      carouselRef.current?.dispose()
      carouselRef.current = null
    }
  }, [])

  // 点击左下角项目名 → 对应卡片旋转到中间；背景音乐关闭时按跨越的卡片数快速播放翻页音效。
  const focusProject = (index) => {
    const count = PROJECTS.length
    const d = Math.abs(activeIndex - index)
    const distance = Math.min(d, count - d) // 最短圆弧上跨越的卡片数
    carouselRef.current?.focusCard(index)
    if (audioOn || distance <= 0) return
    for (let i = 0; i < distance; i++) {
      setTimeout(() => {
        const a = pageTurnAudioRef.current
        if (!a) return
        a.currentTime = 0
        a.play().catch(() => {})
      }, i * 120)
    }
  }

  // 翻页音效对象：仅在主页滚轮滑动时播放（背景音乐关闭时才生效）。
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
      if (audioOn) return
      const now = performance.now()
      if (now - lastPageTurnRef.current < 150) return
      lastPageTurnRef.current = now
      const a = pageTurnAudioRef.current
      if (!a) return
      a.currentTime = 0
      a.play().catch(() => {})
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [audioOn])

  return (
    <section className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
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

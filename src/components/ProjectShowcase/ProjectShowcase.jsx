import { useEffect, useRef, useState } from 'react'
import TextOverlay from './TextOverlay'
import { PROJECTS } from '../../data/projects'
import styles from './ProjectShowcase.module.css'

export default function ProjectShowcase({ initialIndex = null, onOpenProject, onBack, onNavigate, audioOn, onToggleAudio }) {
  const canvasRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(initialIndex ?? 0)
  const [webglFailed, setWebglFailed] = useState(false)
  const pageTurnAudioRef = useRef(null)
  const lastPageTurnRef = useRef(0)

  useEffect(() => {
    let dispose
    let cancelled = false

    // 动态 import：WebGL 场景及其依赖（three + shaders）仅在进入主界面时才加载，
    // 不拖慢开场视频的首屏。new THREE.WebGLRenderer 在无 WebGL 时抛错，落到 catch。
    import('./gl/scene.js')
      .then(({ createCarousel }) => {
        if (cancelled) return
        dispose = createCarousel(canvasRef.current, {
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
      dispose?.()
    }
  }, [])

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
          audioOn={audioOn}
          onToggleAudio={onToggleAudio}
          onBack={onBack}
          onNavigate={onNavigate}
        />
      )}
    </section>
  )
}

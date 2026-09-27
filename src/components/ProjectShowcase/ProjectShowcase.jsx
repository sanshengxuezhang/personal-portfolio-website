import { useEffect, useRef, useState } from 'react'
import TextOverlay from './TextOverlay'
import { PROJECTS } from '../../data/projects'
import styles from './ProjectShowcase.module.css'

export default function ProjectShowcase({ onOpenProject, onBack, onNavigate, audioOn, onToggleAudio }) {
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
          onCardClick: (slot) => {
            const project = PROJECTS[slot % PROJECTS.length]
            onOpenProject?.(project?.id)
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

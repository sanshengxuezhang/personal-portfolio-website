import { Localized } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import styles from './PaintProgress.module.css'

const FRAMES = [
  "/卡片/开屏动画/卡片动画 (1).4d267c3f346e.webp",
  "/卡片/开屏动画/卡片动画 (2).297b4c53f1ed.webp",
  "/卡片/开屏动画/卡片动画 (3).13bef7cf9854.webp",
  "/卡片/开屏动画/卡片动画 (4).3dc24a66ac18.webp",
  "/卡片/开屏动画/卡片动画 (5).063ec33cbc7a.webp",
  "/卡片/开屏动画/卡片动画 (6).50fc2afa5901.webp",
  "/卡片/开屏动画/卡片动画 (7).a1cfc2c5c33d.webp",
  "/卡片/开屏动画/卡片动画 (8).4872755ca295.webp",
  "/卡片/开屏动画/卡片动画 (9).53b5d47655b1.webp",
  "/卡片/开屏动画/卡片动画 (10).8cc07e2c4dc4.webp",
  "/卡片/开屏动画/卡片动画 (11).4ddf08ad4e0d.webp",
  "/卡片/开屏动画/卡片动画 (12).c48432167e36.webp"
]
const DURATION = 2000

export default function PaintProgress({ progress, failed, onDone }) {
  const canvasRef = useRef(null)
  const progressRef = useRef(progress)
  const doneRef = useRef(onDone)
  progressRef.current = progress
  doneRef.current = onDone
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false, animation = 0
    const images = FRAMES.map(src => { const image = new Image(); image.src = src; return image })
    Promise.all(images.map(image => image.decode())).then(() => {
      if (cancelled || !canvasRef.current) return
      const canvas = canvasRef.current
      canvas.width = images[0].naturalWidth
      canvas.height = images[0].naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) { doneRef.current?.(); return }
      const start = performance.now()
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      let lastFrame = -1, finalAt = null
      const draw = now => {
        if (cancelled) return
        const target = typeof progressRef.current === 'number' ? Math.max(0, Math.min(1, progressRef.current / 100)) : 0
        const shown = Math.min(target, reduced ? 1 : (now - start) / DURATION)
        const index = reduced ? images.length - 1 : Math.min(images.length - 1, Math.floor(shown * images.length))
        if (index !== lastFrame) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(images[index], 0, 0, canvas.width, canvas.height)
          lastFrame = index
          setReady(true)
        }
        // Keep the final supplied frame visible before the hero fades in.
        if (shown >= 1) {
          finalAt ??= now
          if (now - finalAt >= 200) { doneRef.current?.(); return }
        }
        animation = requestAnimationFrame(draw)
      }
      animation = requestAnimationFrame(draw)
    }).catch(() => { if (!cancelled) doneRef.current?.() })
    return () => { cancelled = true; cancelAnimationFrame(animation) }
  }, [])

  return <Localized>{(<div className={styles.wrap}>
    <div className={styles.sheet}>
      <span className={styles.title}>三生作品集</span>
      <div className={styles.host}><canvas ref={canvasRef} style={{ opacity: ready ? 1 : 0 }} aria-label="人物卡片逐帧上色动画" role="img" /></div>
    </div>
    <span className={styles.label} role="progressbar" aria-label="首页视频加载进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress ?? undefined}>{failed ? '视频加载失败，可直接进入作品' : progress === null ? '正在缓冲视频' : `${progress}%`}</span>
  </div>)}</Localized>
}

import { useEffect, useRef } from 'react'
import './Particles.css'

// Canvas projection keeps the starfield compatible with browsers without WebGL2.
export default function Particles({ particleColors = ['#ffffff'], particleCount = 560,
  particleSpread = 10.5, speed = .24, particleBaseSize = 50, glow = .1,
  twinkle = .55, moveParticlesOnHover = true, hoverEffect = 'parallax',
  particleHoverFactor = .4, cameraDistance = 35, offsetX: fieldOffsetX = 0, paused = false }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const wakeRef = useRef(null)
  const settings = useRef({ paused })
  settings.current = { paused }
  const palette = particleColors.join(',')
  useEffect(() => {
    const root = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const colors = palette.split(',')
    let seed = 1701
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
    const stars = Array.from({ length: particleCount }, () => ({
      x: (random() - .5) * particleSpread * 2,
      y: (random() - .5) * particleSpread * 2,
      z: (random() - .5) * particleSpread * 2,
      phase: random() * Math.PI * 2, size: .5 + random(), color: colors[Math.floor(random() * colors.length)]
    }))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 1, height = 1, ratio = 1, raf = 0, last = 0, clock = 0
    let targetX = 0, targetY = 0, offsetX = 0, offsetY = 0
    const draw = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, width, height)
      const turn = clock * .025
      const cos = Math.cos(turn), sin = Math.sin(turn)
      for (const star of stars) {
        const x = star.x * cos - star.z * sin
        const z = star.x * sin + star.z * cos
        const distance = Math.max(1, cameraDistance - z)
        const scale = Math.min(width, height) * 1.7 / distance
        const sx = width / 2 + fieldOffsetX + (x + offsetX) * scale
        const sy = height / 2 + (star.y + offsetY + Math.sin(clock * .2 + star.phase) * .08) * scale
        const radius = Math.max(.35, particleBaseSize / distance * star.size * .6)
        ctx.globalAlpha = .85 * (1 - twinkle * (.5 + .5 * Math.sin(clock * (2 + star.size) + star.phase)))
        ctx.fillStyle = star.color
        ctx.shadowColor = star.color
        ctx.shadowBlur = glow * 16
        ctx.beginPath()
        ctx.arc(sx, sy, radius, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }
    const frame = now => {
      raf = 0
      if (document.hidden) { last = 0; return }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0
      last = now
      if (!settings.current.paused && !reduce.matches) {
        clock += dt * speed
        const follow = 1 - Math.exp(-dt / .35)
        offsetX += (targetX - offsetX) * follow
        offsetY += (targetY - offsetY) * follow
      }
      draw()
      if (settings.current.paused || reduce.matches) { last = 0; return }
      raf = requestAnimationFrame(frame)
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
    wakeRef.current = wake
    const resize = () => {
      width = root.clientWidth; height = root.clientHeight
      ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      draw(); wake()
    }
    const move = e => {
      if (!moveParticlesOnHover || hoverEffect !== 'parallax') return
      const box = root.getBoundingClientRect()
      targetX = -((e.clientX - box.left) / box.width * 2 - 1) * particleHoverFactor
      targetY = -((e.clientY - box.top) / box.height * 2 - 1) * particleHoverFactor
      wake()
    }
    const leave = () => { targetX = 0; targetY = 0 }
    const observer = new ResizeObserver(resize)
    observer.observe(root)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', wake)
    reduce.addEventListener('change', wake)
    resize()
    return () => {
      cancelAnimationFrame(raf); observer.disconnect()
      wakeRef.current = null
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', wake)
      reduce.removeEventListener('change', wake)
    }
  }, [palette, particleCount, particleSpread, speed, particleBaseSize, glow, twinkle,
    moveParticlesOnHover, hoverEffect, particleHoverFactor, cameraDistance, fieldOffsetX])
  useEffect(() => { wakeRef.current?.() }, [paused])
  return <div ref={containerRef} className="particles-container"><canvas ref={canvasRef} className="particles-canvas" aria-hidden="true" /></div>
}

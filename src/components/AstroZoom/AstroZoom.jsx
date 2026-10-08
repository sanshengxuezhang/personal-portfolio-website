import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function AstroZoom({ orbitEl, coreEl }) {
  const sectionRef = useRef(null)
  const zoomWrapRef = useRef(null)
  const helmetRef = useRef(null)
  const baseRef = useRef(null)
  const nextRef = useRef(null)
  const overlaysRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const zoomWrap = zoomWrapRef.current
    const helmet = helmetRef.current
    const base = baseRef.current
    const next = nextRef.current
    const overlays = overlaysRef.current
    if (!section || !zoomWrap || !helmet || !base || !next) return

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'bottom bottom',
        end: '+=3000',
        scrub: 1,
        pin: true,
        anticipatePin: 1,
      },
    })

    // Refresh ScrollTrigger after layout
    ScrollTrigger.refresh()

    // Fade out orbit + competency
    if (overlays) {
      tl.to(overlays, { opacity: 0, duration: 0.3, ease: 'none' }, 0)
    }

    // Phase 1: Both images scale up from 1 → 2.5
    tl.to(zoomWrap, { scale: 2.5, duration: 1.2, ease: 'none' }, 0)

    // Phase 2: Helmet fades out
    tl.to(helmet, { opacity: 0, duration: 0.5, ease: 'none' }, 1.2)

    // Phase 3: Base continues scaling (2.5 → 4) and fades out
    tl.to(zoomWrap, { scale: 4, duration: 1.0, ease: 'none' }, 1.7)
    tl.to(base, { opacity: 0, duration: 0.5, ease: 'none' }, 1.7)

    // Phase 4: Next image fades in
    tl.to(next, { opacity: 1, duration: 0.5, ease: 'none' }, 1.7)

    return () => {
      ScrollTrigger.getAll().forEach(st => st.kill())
    }
  }, [])

  return (
    <section ref={sectionRef} style={{
      position: 'relative',
      width: '100%',
      minHeight: '150vh',
      zIndex: 10,
    }}>
      <div ref={zoomWrapRef} style={{
        transformOrigin: 'center center',
        width: 'min(100vw, calc(100dvh * 16 / 9))',
        margin: '-250px auto 0 auto',
        position: 'relative',
        transform: 'translateX(16.3px)',
      }}>
        {/* Base astronaut image */}
        <img ref={baseRef} src="/宇航员-5.webp" alt="" style={{ width: '100%', display: 'block' }} />

        {/* Helmet overlay */}
        <img ref={helmetRef} src="/宇航员-头盔.webp" alt="" style={{
          position: 'absolute', top: 0, left: 0,
          width: '100%', display: 'block',
        }} />
      </div>

      {/* Orbit + Core Competency overlays */}
      <div ref={overlaysRef} style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5 }}>
        {orbitEl}
        {coreEl}
      </div>

      {/* Next image — hidden until phase 4 */}
      <img ref={nextRef} src="/36-2-1.webp" alt="" style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        objectFit: 'cover', opacity: 0,
      }} />
    </section>
  )
}

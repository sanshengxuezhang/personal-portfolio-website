import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import BackgroundVideo from '../BackgroundVideo/BackgroundVideo'
import LanyardBadge from '../LanyardBadge/LanyardBadge'
import TagButton from '../TagButton/TagButton'
import MainTitle from '../MainTitle/MainTitle'
import FooterInfo from '../FooterInfo/FooterInfo'
import AboutSection from '../AboutSection/AboutSection'
import styles from './HeroPage.module.css'

gsap.registerPlugin(useGSAP)

const FADE_DURATION = 1          // seconds of video to fade hero content
const TITLE_SCALE_BASE = 1
const TITLE_SCALE_TARGET = 170 / 150  // 1.133 → 170px at 1920px canvas

export default function HeroPage({ videoRef }) {
  const [badgeVisible, setBadgeVisible] = useState(false)
  const [scrollOffset, setScrollOffset] = useState(0)
  const [titleScaleDone, setTitleScaleDone] = useState(false)
  const inactivityTimer = useRef(null)
  const canvasRef = useRef(null)
  const contentRef = useRef(null)
  const roleRef = useRef(null)
  const navRef = useRef(null)
  const footerRef = useRef(null)
  const aboutRef = useRef(null)

  // Reset / start the 5-second inactivity timer
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current)
    inactivityTimer.current = setTimeout(() => {
      setBadgeVisible(true)
    }, 5000)
  }, [])

  // Start timer on mount
  useEffect(() => {
    resetInactivityTimer()
    return () => clearTimeout(inactivityTimer.current)
  }, [resetInactivityTimer])

  // GSAP entrance animations — staggered reveal on mount
  useGSAP(() => {
    gsap.from(roleRef.current, {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.2,
    })
    gsap.from(navRef.current?.children, {
      x: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out',
      delay: 0.4,
    })
    gsap.from(footerRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.7,
    })
  }, { scope: contentRef })

  // Wheel / scroll → retract badge
  useEffect(() => {
    const handleWheel = () => {
      if (badgeVisible) {
        setBadgeVisible(false)
        resetInactivityTimer()
      }
    }
    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [badgeVisible, resetInactivityTimer])

  // Video-driven: content fade + title scale + scroll tracking
  useEffect(() => {
    const video = videoRef?.current
    if (!video) return

    const contentEl = contentRef.current
    const titleEl = document.querySelector('[data-title]')
    let rafId

    const tick = () => {
      const ct = video.currentTime

      const fadeProgress = Math.min(ct / FADE_DURATION, 1)
      if (contentEl) {
        gsap.set(contentEl, { opacity: 1 - fadeProgress })
      }

      if (ct >= 1 && !titleScaleDone) {
        setTitleScaleDone(true)
        if (titleEl) {
          gsap.to(titleEl, { scale: TITLE_SCALE_TARGET, duration: 0.5, ease: 'power2.out' })
        }
      }
      if (ct < 1 && titleScaleDone) {
        setTitleScaleDone(false)
        if (titleEl) {
          gsap.to(titleEl, { scale: TITLE_SCALE_BASE, duration: 0.3, ease: 'power2.out' })
        }
      }

      const canvasEl = canvasRef.current
      const aboutEl = aboutRef.current
      const canvasH = canvasEl ? canvasEl.getBoundingClientRect().height : 0
      const aboutH = aboutEl ? aboutEl.getBoundingClientRect().height : 0
      const totalScroll = aboutH + 180

      const remainingVideo = Math.max(0.001, video.duration - FADE_DURATION)
      const scrollProgress = Math.max(0, Math.min(1, (ct - FADE_DURATION) / remainingVideo))
      setScrollOffset(scrollProgress * totalScroll)

      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafId)
  }, [videoRef, titleScaleDone])

  // "联系我" click → toggle badge
  const handleContactClick = useCallback(
    (e) => {
      e.preventDefault()
      setBadgeVisible((prev) => !prev)
      resetInactivityTimer()
    },
    [resetInactivityTimer],
  )

  return (
    <main className={styles.hero}>
      <div ref={canvasRef} className={styles.canvas}>
        <BackgroundVideo videoRef={videoRef} />
        <div className={styles.overlay} aria-hidden="true" />

        {/* Hero content layer: fades out */}
        <div ref={contentRef} className={styles.content}>
          <LanyardBadge className={styles.lanyardBadge} visible={badgeVisible} />
          <span ref={roleRef} className={styles.roleTitle}>VISUAL DESIGNER</span>
          <nav ref={navRef} className={styles.nav}>
            <TagButton label="品牌设计" href="#brand" />
            <TagButton label="电商设计" href="#ecommerce" />
            <TagButton label="三维渲染" href="#3d" />
            <TagButton label="AI设计" href="#ai" width="120" />
            <TagButton label="联系我" href="#contact" width="120" accent onClick={handleContactClick} />
          </nav>
          <FooterInfo ref={footerRef} />
        </div>

        {/* Title + About: move together with scroll.
             Title always visible. About only visible when scrolling past hero fade point.
             position: absolute fills canvas so AboutSection's top:100% works.
             z-index 2 matches VISUAL DESIGNER layer. */}
        <div
          style={{
            transform: `translateY(-${scrollOffset}px)`,
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <MainTitle />
          <div style={{ opacity: scrollOffset > 0 ? 1 : 0, transition: 'opacity 0.3s' }}>
            <AboutSection ref={aboutRef} visible={scrollOffset > 0} scrollOffset={scrollOffset} />
          </div>
        </div>
      </div>
    </main>
  )
}

import { ChineseCopy } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import BackgroundVideo from '../BackgroundVideo/BackgroundVideo'
import MainTitle from '../MainTitle/MainTitle'
import FooterInfo from '../FooterInfo/FooterInfo'
import TopBarControls from '../TopBarControls/TopBarControls'
import PaintProgress from '../PaintProgress/PaintProgress'
import styles from './HeroPage.module.css'
import useIntroVideo from '../../hooks/useIntroVideo'

gsap.registerPlugin(useGSAP)

const FADE_DURATION = 1          // seconds of video to fade hero content
const TITLE_SCALE_BASE = 1
const TITLE_SCALE_TARGET = 170 / 150  // 1.133 → 170px at 1920px canvas

export default function HeroPage({ videoRef, audioOn, onToggleAudio, onReady, onEnter, mobile }) {
  const { progress, ready, failed } = useIntroVideo(videoRef, mobile)
  const [minSplashDone, setMinSplashDone] = useState(false)
  const [splashHidden, setSplashHidden] = useState(false) // 画面淡出结束后才真正移除
  const [paintDone, setPaintDone] = useState(false) // 卡片帧播放完毕（或超时兜底）
  const [scrollOffset, setScrollOffset] = useState(0)
  const [titleScaleDone, setTitleScaleDone] = useState(false)
  const canvasRef = useRef(null)
  const contentRef = useRef(null)
  const roleRef = useRef(null)
  const footerRef = useRef(null)

  useEffect(() => {
    onReady(ready && minSplashDone && !failed)
  }, [ready, minSplashDone, failed, onReady])

  // 完整缓冲后才放行滚动，进度条最短保留约 1.4 秒的展示节奏。
  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 1400)
    return () => clearTimeout(timer)
  }, [])

  // 加载完成后等待卡片序列播完，避免末帧被提前切掉
  const splashCanFade = failed || (ready && minSplashDone && paintDone)

  // 动画完成信号的兜底：帧加载失败或进度卡住时，最多多等 4 秒
  useEffect(() => {
    if (!(ready && minSplashDone) || paintDone) return
    const timer = setTimeout(() => setPaintDone(true), 4000)
    return () => clearTimeout(timer)
  }, [ready, minSplashDone, paintDone])

  // 淡出动画 350ms，结束后再卸载
  useEffect(() => {
    if (!splashCanFade) return
    const timer = setTimeout(() => setSplashHidden(true), 380)
    return () => clearTimeout(timer)
  }, [splashCanFade])

  // GSAP entrance animations — staggered reveal once the splash starts clearing.
  // 开屏是全黑遮罩，入场动画必须等遮罩开始淡出才播，否则会在黑底后面演完。
  useGSAP(() => {
    if (!splashCanFade) return
    gsap.from(roleRef.current, {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.2,
    })
    gsap.from(footerRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.7,
    })
  }, { scope: contentRef, dependencies: [splashCanFade], revertOnUpdate: true })

  // Video-driven: content fade + title scale + scroll tracking
  useEffect(() => {
    const video = videoRef?.current
    if (!video || !ready || failed) return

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
      const canvasH = canvasEl ? canvasEl.getBoundingClientRect().height : 0
      // Title scrolls up by one canvas-height so it fully exits the viewport.
      const totalScroll = canvasH

      const remainingVideo = Math.max(0.001, video.duration - FADE_DURATION)
      const scrollProgress = Math.max(0, Math.min(1, (ct - FADE_DURATION) / remainingVideo))
      setScrollOffset(scrollProgress * totalScroll)

      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafId)
  }, [videoRef, titleScaleDone, ready, failed])

  return (
    <ChineseCopy><main className={styles.hero} lang="zh-CN">
      <div ref={canvasRef} className={styles.canvas}>
        <BackgroundVideo videoRef={videoRef} />
        <div className={styles.overlay} aria-hidden="true" />

        {/* Hero content layer: fades out */}
        <div ref={contentRef} className={styles.content} style={{ visibility: ready ? 'visible' : 'hidden' }}>
          <span ref={roleRef} className={styles.roleTitle} lang="en">VISUAL DESIGNER</span>
          <TopBarControls
            audioOn={audioOn}
            onToggleAudio={onToggleAudio}
            audioClassName={styles.audioToggle}
            emailClassName={styles.email}
            showCopyHint={false}
          />
          <FooterInfo ref={footerRef} />
        </div>

        {/* Title: moves up and off-screen as the video scrubs. */}
        <div
          style={{
            transform: `translateY(-${scrollOffset}px)`,
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          {ready && <MainTitle />}
        </div>
        {!splashHidden && (
          <div className={`${styles.loading} ${splashCanFade ? styles.loadingComplete : ''}`}>
            {/* 逐帧上色跟随真实加载进度，末帧展示后进入首页 */}
            <PaintProgress progress={progress} failed={failed} onDone={() => setPaintDone(true)} />
          </div>
        )}
        {failed && <button className={styles.enterFallback} onClick={onEnter}>进入作品 →</button>}
        {ready && splashHidden && <button className={styles.mobileEnter} onClick={onEnter} aria-label="进入作品"><span>上滑探索</span>进入作品 ↗</button>}
      </div>
    </main></ChineseCopy>
  )
}

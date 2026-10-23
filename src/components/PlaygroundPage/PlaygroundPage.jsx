import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import AccordionGallery from '../AccordionGallery/AccordionGallery'
import CircularCarousel from '../CircularCarousel/CircularCarousel'
import JellyRadio from '../JellyRadio/JellyRadio'
import Particles from '../Particles/Particles'
import SplineScene from '../SplineScene/SplineScene'
import PhotoWall from '../PhotoWall/PhotoWall'
import MorphGallery from '../ui/morph-gallery.tsx'
import categoryImages from '../PhotoWall/categoryImages.json'
import galleryCovers from './covers.json'
import f1Planning from './f1Planning.json'
import styles from './PlaygroundPage.module.css'
import detailStyles from '../ProjectDetail/ProjectDetail.module.css'

const ITEMS = galleryCovers.map((item) => ({ ...item, image: item.thumbnail || item.img }))
const ILLUSTRATIONS = categoryImages['插画'].map((item) => ({ src: item.img, thumb: item.thumbnail || item.img, alt: item.alt }))

const TVC_ITEMS = [
  { id: 'f1', src: '/Playground/TVC短视频/F1耳机-poster.webp', alt: 'F1耳机视频封面', title: 'F1耳机', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-2', src: '/projects/k1.webp', alt: '视频占位封面', title: '视频 02', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-3', src: '/projects/v3.webp', alt: '视频占位封面', title: '视频 03', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-4', src: '/projects/tg01.webp', alt: '视频占位封面', title: '视频 04', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-5', src: '/projects/h26.webp', alt: '视频占位封面', title: '视频 05', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-6', src: '/projects/v1.webp', alt: '视频占位封面', title: '视频 06', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-7', src: '/projects/h22.webp', alt: '视频占位封面', title: '视频 07', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-8', src: '/Playground/渲染拍摄/previews/TG01 (1).0dfe005c02d7-640.webp', alt: '视频占位封面', title: '视频 08', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-9', src: '/Playground/渲染拍摄/previews/TG01 (5).ac11a728bc1f-640.webp', alt: '视频占位封面', title: '视频 09', subtitle: 'TVC / 短视频' },
  { id: 'placeholder-10', src: '/Playground/渲染拍摄/previews/H26 (11).1f42f42ad9d2-640.webp', alt: '视频占位封面', title: '视频 10', subtitle: 'TVC / 短视频' },
]

// revealed：黑场幕布已完全退去。入场动画要等这一刻再触发，否则整段动画都藏在黑场后面。
export default function PlaygroundPage({ active = true, sceneActive = active, revealed = true, onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const pageRef = useRef(null)
  const [category, setCategory] = useState(null)
  const [videoOpen, setVideoOpen] = useState(false)
  const [tvcWork, setTvcWork] = useState(null)
  useLayoutEffect(() => {
    if (!active || tvcWork !== 'f1') return
    const page = pageRef.current
    const nav = page.querySelector('nav')
    const alignVideo = () => {
      const offset = nav.getBoundingClientRect().bottom - page.getBoundingClientRect().top
      page.style.setProperty('--video-content-top', `${offset}px`)
    }
    alignVideo()
    const observer = new ResizeObserver(alignVideo)
    observer.observe(page)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [active, tvcWork])
  useEffect(() => { if (!active) setCategory(null) }, [active])
  useEffect(() => {
    if (!active || category !== 'TVC/短视频') {
      setVideoOpen(false)
      setTvcWork(null)
    }
  }, [active, category])
  useEffect(() => {
    if (!videoOpen) return
    const onKey = (event) => { if (event.key === 'Escape') setVideoOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoOpen])
  const handleNavigate = (item) => {
    if (item !== 'CONTACT') setCategory(null)
    onNavigate(item)
  }

  return (
    <section ref={pageRef} className={styles.page} data-page="playground">
      {active && category === 'TVC/短视频' && (
        <div className={styles.starfield} aria-hidden="true">
          <Particles
            particleColors={['#ffffff']}
            particleCount={560}
            particleSpread={10.5}
            speed={1}
            particleBaseSize={40}
            glow={0.1}
            twinkle={0.55}
            moveParticlesOnHover
            hoverEffect="parallax"
            particleHoverFactor={0.4}
            cameraDistance={35}
            offsetX={150}
            paused={videoOpen}
          />
        </div>
      )}
      <div className={styles.robot} style={{ visibility: active && !category ? 'visible' : 'hidden' }} inert={!active || !!category}>
        <SplineScene scene="/robot/scene.splinecode" zoom={1.65} active={sceneActive && !category} />
      </div>
      <SectionTopBar
        onBack={tvcWork ? () => { setVideoOpen(false); setTvcWork(null) } : category ? () => setCategory(null) : onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel={category === 'TVC/短视频' && !tvcWork ? 'TVC/SHORT VIDEO' : category ? '' : 'PLAYGROUND'}
      />
      {(category === '摄影' || category === '插画') && (
        <div className={styles.visualCategories}>
          <JellyRadio
            items={['摄影', '插画']}
            value={category}
            onChange={setCategory}
            orientation="vertical"
            ariaLabel="作品分类"
            size="md"
            gap={8}
          />
        </div>
      )}
      <NavMenu className={styles.nav} activeItem="PLAYGROUND" onNavigate={handleNavigate} onWork={onBack} />
      {category === '插画' ? (
        <main className={`${styles.illustrationPage} ${styles.categoryEnter}`}>
          <MorphGallery items={ILLUSTRATIONS} height="100%" />
        </main>
      ) : category === '工作图片' ? <PhotoWall key={category} className={styles.categoryEnter} /> : categoryImages[category] ? (
        <PhotoWall key={category} className={styles.categoryEnter} items={categoryImages[category]} showIntro={false} />
      ) : category === 'TVC/短视频' && !tvcWork ? (
        <>
        <header className={styles.tvcIntro}>
          <h1>用影像塑造品牌，用内容连接用户</h1>
          <p>兼具编导思维与摄影审美，独立完成产品影像创作。把握品牌调性，也理解短视频的节奏与传播逻辑。</p>
        </header>
        <main className={styles.carouselPage}>
          <div className={styles.carouselStage}>
            <CircularCarousel
              items={TVC_ITEMS}
              preset="cylinder"
              intro="rise"
              cardWidth={432}
              gap={80}
              tilt={-6}
              aspectRatio={4 / 3}
              speed={5}
              depthFade={0.75}
              captions
              onItemClick={(item) => { if (item.id === 'f1') setTvcWork('f1') }}
            />
          </div>
        </main>
        </>
      ) : category === 'TVC/短视频' ? (
        <main key={category} className={`${styles.videoPage} ${detailStyles.body} ${styles.categoryEnter}`}>
          <figure className={styles.videoWork}>
            <button type="button" className={`${detailStyles.videoCoverWrap} ${styles.videoCoverButton}`} onClick={() => setVideoOpen(true)} aria-label="播放 F1耳机视频">
              <img className={detailStyles.videoCover} src="/Playground/TVC短视频/F1耳机-poster.webp" alt="F1耳机视频封面" />
              <span className={`${detailStyles.videoCoverPlay} ${styles.videoCoverPlay}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="55%" height="55%" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </button>
          </figure>
          <div className={styles.planningImages}>
            {f1Planning.map((image, index) => (
              <img key={image.src} src={image.src} width={image.width} height={image.height} alt={`F1 策划 ${index + 1}`} loading="lazy" decoding="async" />
            ))}
          </div>
        </main>
      ) : category ? (
        <main key={category} className={`${styles.categoryPage} ${styles.categoryEnter}`}><h1>{category}</h1></main>
      ) : <div className={styles.scroll}>
        <div className={styles.gallery}>
          <AccordionGallery items={ITEMS} defaultIndex={0} expandRatio={0.52} trigger="hover" grayscale={false} entranceActive={active && revealed} tilt={0} height={540} onItemClick={(item) => setCategory(item.label)} />
        </div>
      </div>}
      {videoOpen && active && category === 'TVC/短视频' && tvcWork === 'f1' && (
        <div className={detailStyles.videoOverlay} role="dialog" aria-modal="true" aria-label="F1耳机视频播放">
          <div className={detailStyles.videoBackdrop} onClick={() => setVideoOpen(false)} aria-hidden="true" />
          <div className={detailStyles.videoStage}>
            <button type="button" autoFocus className={`${detailStyles.videoClose} ${styles.videoClose}`} onClick={() => setVideoOpen(false)} aria-label="关闭视频">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <video className={detailStyles.videoOverlayVideo} src="/Playground/TVC短视频/F1耳机.mp4" controls playsInline autoPlay preload="metadata" />
          </div>
        </div>
      )}
    </section>
  )
}

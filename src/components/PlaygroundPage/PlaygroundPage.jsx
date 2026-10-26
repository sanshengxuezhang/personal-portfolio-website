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

// TVC / 短视频作品：
//   cover —— 详情页头图，1080×810 无损 WebP（= public/视频/<名字>.webp）
//   card  —— 圆环卡片用，432×324 无损 WebP（= public/视频/cards/<名字>.webp）
//   video —— 网页版成片，public/视频/web/；原始 mp4 留在 public/视频/ 不参与发布
// 新增作品：封面 PNG 放 public/视频/，转换脚本生成 webp 与卡片图，再在这里加一条。
const TVC_WORKS = [
  { id: 'f1', title: 'F1耳机', cover: '/Playground/TVC短视频/F1耳机-poster.webp', video: '/Playground/TVC短视频/F1耳机.mp4', planning: true },
  { id: 'h22-1', title: 'H22-1', cover: '/视频/H22-1.webp', card: '/视频/cards/H22-1.webp', video: '/视频/web/H22-1.mp4' },
  { id: 'h23-1', title: 'H23-1', cover: '/视频/H23-1.webp', card: '/视频/cards/H23-1.webp', video: '/视频/web/H23-1.mp4' },
  { id: 'h32-1', title: 'H32-1', cover: '/视频/H32-1.webp', card: '/视频/cards/H32-1.webp', video: '/视频/web/H32-1.mp4' },
  { id: 'k1-1', title: 'K1-1', cover: '/视频/K1-1.webp', card: '/视频/cards/K1-1.webp', video: '/视频/web/K1-1.mp4' },
  { id: 'k1-2', title: 'K1-2', cover: '/视频/K1-2.webp', card: '/视频/cards/K1-2.webp', video: '/视频/web/K1-2.mp4' },
  { id: 'k1-3', title: 'K1-3', cover: '/视频/K1-3.webp', card: '/视频/cards/K1-3.webp', video: '/视频/web/K1-3.mp4' },
  { id: 'k1-4', title: 'K1-4', cover: '/视频/K1-4.webp', card: '/视频/cards/K1-4.webp', video: '/视频/web/K1-4.mp4' },
  { id: 'tg01-1', title: 'TG01-1', cover: '/视频/TG01-1.webp', card: '/视频/cards/TG01-1.webp', video: '/视频/web/TG01-1.mp4' },
  { id: 'tg01-2', title: 'TG01-2', cover: '/视频/TG01-2.webp', card: '/视频/cards/TG01-2.webp', video: '/视频/web/TG01-2.mp4' },
]

const TVC_ITEMS = TVC_WORKS.map((work) => ({
  ...work,
  src: work.card || work.cover,
  alt: `${work.title}视频封面`,
  subtitle: 'TVC / 短视频',
}))

// revealed：黑场幕布已完全退去。入场动画要等这一刻再触发，否则整段动画都藏在黑场后面。
export default function PlaygroundPage({ active = true, sceneActive = active, revealed = true, onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const pageRef = useRef(null)
  const [category, setCategory] = useState(null)
  const [videoOpen, setVideoOpen] = useState(false)
  const [tvcWork, setTvcWork] = useState(null) // 有详情页的作品（目前只有 F1）
  const [tvcPlaying, setTvcPlaying] = useState(null) // 圆环上直接播放的作品（不进详情页）
  useLayoutEffect(() => {
    if (!active || !tvcWork) return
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
      setTvcPlaying(null)
    }
  }, [active, category])
  useEffect(() => {
    if (!videoOpen) return
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setVideoOpen(false)
      setTvcPlaying(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoOpen])
  const tvcCurrent = TVC_WORKS.find((work) => work.id === tvcWork) || null
  // 播放浮层显示的作品：详情页进来的用 tvcCurrent，圆环直接播放的用 tvcPlaying
  const tvcPlayingWork = tvcCurrent || tvcPlaying
  const closeVideo = () => {
    setVideoOpen(false)
    setTvcPlaying(null)
  }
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
        onBack={
          videoOpen && tvcPlaying ? closeVideo
            : tvcWork ? () => { setVideoOpen(false); setTvcWork(null) }
              : category ? () => setCategory(null)
                : onBack
        }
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
              film
              onItemClick={(item) => {
                if (!item.video) return
                // F1 有详情页（封面 + 策划图），其余作品点卡片直接进播放
                if (item.planning) { setTvcWork(item.id); return }
                setTvcPlaying(item)
                setVideoOpen(true)
              }}
            />
          </div>
        </main>
        </>
      ) : category === 'TVC/短视频' && tvcCurrent ? (
        <main key={category} className={`${styles.videoPage} ${detailStyles.body} ${styles.categoryEnter}`}>
          <figure className={styles.videoWork}>
            <button type="button" className={`${detailStyles.videoCoverWrap} ${styles.videoCoverButton}`} onClick={() => setVideoOpen(true)} aria-label={`播放 ${tvcCurrent.title} 视频`}>
              <img className={detailStyles.videoCover} src={tvcCurrent.cover} alt={`${tvcCurrent.title}视频封面`} />
              <span className={`${detailStyles.videoCoverPlay} ${styles.videoCoverPlay}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="55%" height="55%" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </button>
          </figure>
          {tvcCurrent.planning && (
            <div className={styles.planningImages}>
              {f1Planning.map((image, index) => (
                <img key={image.src} src={image.src} width={image.width} height={image.height} alt={`F1 策划 ${index + 1}`} loading="lazy" decoding="async" />
              ))}
            </div>
          )}
        </main>
      ) : category ? (
        <main key={category} className={`${styles.categoryPage} ${styles.categoryEnter}`}><h1>{category}</h1></main>
      ) : <div className={styles.scroll}>
        <div className={styles.gallery}>
          <AccordionGallery items={ITEMS} defaultIndex={0} expandRatio={0.52} trigger="hover" grayscale={false} entranceActive={active && revealed} tilt={0} height={540} onItemClick={(item) => setCategory(item.label)} />
        </div>
      </div>}
      {videoOpen && active && category === 'TVC/短视频' && tvcPlayingWork && (
        <div className={detailStyles.videoOverlay} role="dialog" aria-modal="true" aria-label={`${tvcPlayingWork.title}视频播放`}>
          <div className={detailStyles.videoBackdrop} onClick={closeVideo} aria-hidden="true" />
          <div className={detailStyles.videoStage}>
            <button type="button" autoFocus className={`${detailStyles.videoClose} ${styles.videoClose}`} onClick={closeVideo} aria-label="关闭视频">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <video className={detailStyles.videoOverlayVideo} src={tvcPlayingWork.video} controls playsInline autoPlay preload="metadata" />
          </div>
        </div>
      )}
    </section>
  )
}

import { Localized } from '../../i18n/Language'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import RobotPlaceholder from '../SplineScene/RobotPlaceholder'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import AccordionGallery from '../AccordionGallery/AccordionGallery'
import CircularCarousel from '../CircularCarousel/CircularCarousel'
import JellyRadio from '../JellyRadio/JellyRadio'
import PhotoWall from '../PhotoWall/PhotoWall'
import MorphGallery from '../ui/morph-gallery.tsx'
import categoryImages from '../PhotoWall/categoryImages.json'
import galleryCovers from './covers.json'
import otherProjects from './otherProjects.json'
import f1Planning from './f1Planning.json'
import styles from './PlaygroundPage.module.css'
import detailStyles from '../ProjectDetail/ProjectDetail.module.css'
import useMobileLayout from '../../hooks/useMobileLayout'

const SplineScene = lazy(() => import('../SplineScene/SplineScene'))
const CollectionSurfer = lazy(() => import('../ui/collection-surfer.tsx'))
const ProjectDetail = lazy(() => import('../ProjectDetail/ProjectDetail'))
const AiVideoGallery = lazy(() => import('../AiVideoGallery/AiVideoGallery'))

const ITEMS = galleryCovers.map((item) => ({ ...item, image: item.thumbnail || item.img }))
const ILLUSTRATIONS = categoryImages['插画'].map((item) => ({ src: item.img, thumb: item.thumbnail || item.img, alt: item.alt }))

// TVC / 短视频作品：
//   cover —— 详情页头图，1080×810 无损 WebP（= public/视频/<名字>.webp）
//   card  —— 圆环卡片用，432×324 无损 WebP（= public/视频/cards/<名字>.webp）
//   video —— 网页版成片，public/视频/web/；原始 mp4 留在 public/视频/ 不参与发布
// 新增作品：封面 PNG 放 public/视频/，转换脚本生成 webp 与卡片图，再在这里加一条。
const TVC_WORKS = [
  { id: 'f1', title: 'F1耳机', cover: '/Playground/TVC短视频/F1耳机-poster.webp', video: '/Playground/TVC短视频/F1耳机.mp4', preview: '/视频/preview/f1.mp4', planning: true },
  { id: 'h22-1', title: 'H22-1', cover: '/视频/H22-1.webp', card: '/视频/cards/H22-1.webp', video: '/视频/web/H22-1.mp4', preview: '/视频/preview/h22-1.mp4' },
  { id: 'h23-1', title: 'H23-1', cover: '/视频/H23-1.webp', card: '/视频/cards/H23-1.webp', video: '/视频/web/H23-1.mp4', preview: '/视频/preview/h23-1.mp4' },
  { id: 'h32-1', title: 'H32-1', cover: '/视频/H32-1.webp', card: '/视频/cards/H32-1.webp', video: '/视频/web/H32-1.mp4', preview: '/视频/preview/h32-1.mp4' },
  { id: 'k1-1', title: 'K1-1', cover: '/视频/K1-1.webp', card: '/视频/cards/K1-1.webp', video: '/视频/web/K1-1.mp4', preview: '/视频/preview/k1-1.mp4' },
  { id: 'k1-2', title: 'K1-2', cover: '/视频/K1-2.webp', card: '/视频/cards/K1-2.webp', video: '/视频/web/K1-2.mp4', preview: '/视频/preview/k1-2.mp4' },
  { id: 'k1-3', title: 'K1-3', cover: '/视频/K1-3.webp', card: '/视频/cards/K1-3.webp', video: '/视频/web/K1-3.mp4', preview: '/视频/preview/k1-3.mp4' },
  { id: 'k1-4', title: 'K1-4', cover: '/视频/K1-4.webp', card: '/视频/cards/K1-4.webp', video: '/视频/web/K1-4.mp4', preview: '/视频/preview/k1-4.mp4' },
  { id: 'tg01-1', title: 'TG01-1', cover: '/视频/TG01-1.webp', card: '/视频/cards/TG01-1.webp', video: '/视频/web/TG01-1.mp4', preview: '/视频/preview/tg01-1.mp4' },
  { id: 'tg01-2', title: 'TG01-2', cover: '/视频/TG01-2.webp', card: '/视频/cards/TG01-2.webp', video: '/视频/web/TG01-2.mp4', preview: '/视频/preview/tg01-2.mp4' },
]

const TVC_ITEMS = TVC_WORKS.map((work) => ({
  ...work,
  src: work.card || work.cover,
  alt: `${work.title}视频封面`,
  subtitle: 'TVC / 短视频',
}))

// revealed：黑场幕布已完全退去。入场动画要等这一刻再触发，否则整段动画都藏在黑场后面。
export default function PlaygroundPage({ active = true, sceneActive = active, revealed = true, onBack, onHome, onNavigate, audioOn, onToggleAudio, onSetAudio }) {
  const isMobile = useMobileLayout()
  const pageRef = useRef(null)
  const otherGalleryRef = useRef(null)
  const [category, setCategory] = useState(null)
  const [otherProjectId, setOtherProjectId] = useState(null)
  const otherProject = otherProjects.find(item => item.id === otherProjectId) || null
  useEffect(() => { if (!active || category !== '其他项目') setOtherProjectId(null) }, [active, category])
  useLayoutEffect(() => {
    if (!active || isMobile || category !== '其他项目' || otherProject) return
    const page = pageRef.current
    const gallery = otherGalleryRef.current
    const nav = page?.querySelector('nav[data-site-nav]')
    const audio = page?.querySelector('button[data-audio-toggle]')
    if (!gallery || !nav || !audio) return
    const alignHeading = () => {
      const bounds = page.getBoundingClientRect()
      page.style.setProperty('--collection-heading-left', (nav.getBoundingClientRect().left - bounds.left) + 'px')
      page.style.setProperty('--collection-heading-top', (bounds.height * 0.395) + 'px')
      page.style.setProperty('--collection-heading-offset', '0%')
    }
    alignHeading()
    const observer = new ResizeObserver(alignHeading)
    for (const element of [page, gallery, nav, audio]) observer.observe(element)
    window.addEventListener('resize', alignHeading)
    return () => { observer.disconnect(); window.removeEventListener('resize', alignHeading) }
  }, [active, isMobile, category, otherProject])
  const [videoOpen, setVideoOpen] = useState(false)
  const [tvcWork, setTvcWork] = useState(null) // 有详情页的作品（目前只有 F1）
  const [tvcPlaying, setTvcPlaying] = useState(null) // 圆环上直接播放的作品（不进详情页）
  useLayoutEffect(() => {
    if (!active || !tvcWork || isMobile) return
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
  }, [active, tvcWork, isMobile])
  useEffect(() => { if (!active) setCategory(null) }, [active])
  useEffect(() => {
    if (!active || category !== '视频制作') {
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
  const categoryBack = otherProject ? () => setOtherProjectId(null)
    : videoOpen && tvcPlaying ? closeVideo
    : tvcWork ? () => { setVideoOpen(false); setTvcWork(null) }
      : () => setCategory(null)
  const handleNavigate = (item) => {
    if (item !== 'CONTACT') setCategory(null)
    onNavigate(item)
  }

  return (
    <Localized>{(<section ref={pageRef} className={`${styles.page} ${isMobile ? styles.mobile : ''}`} data-page="playground">
      {!isMobile && <div className={styles.robot} style={{ visibility: active && !category ? 'visible' : 'hidden' }} inert={!active || !!category}>
        <Suspense fallback={<RobotPlaceholder />}>
          <SplineScene scene="/robot/scene.splinecode" zoom={1.65} active={sceneActive && !category} />
        </Suspense>
      </div>}
      {!isMobile && !category && (
        <p className={styles.directorIntro}>
          <span>以品牌策略与商业目标为导向，统筹创意策划、三维渲染、摄影</span>
          <span>摄像、视频制作及AI内容创作。兼顾视觉方向、团队协作与执行</span>
          <span>标准，推动跨媒介内容从概念到交付，建立统一的品牌表达，为</span>
          <span>产品传播与营销转化提供视觉支持。</span>
        </p>
      )}
      {!otherProject && <SectionTopBar
        onBack={
          otherProject ? () => setOtherProjectId(null)
            : videoOpen && tvcPlaying ? closeVideo
            : tvcWork ? () => { setVideoOpen(false); setTvcWork(null) }
              : category ? () => setCategory(null)
                : onBack
        }
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel={category === 'AI视频' ? 'AI Video' : category === '视频制作' && !tvcWork ? 'TVC/SHORT VIDEO' : category ? '' : 'PLAYGROUND'}
      />}
      {isMobile && category && !otherProject && (
        <div className={styles.mobileToolbar}>
          <button type="button" className={styles.categoryBack} onClick={categoryBack}>
            <span aria-hidden="true">←</span> {otherProject ? '返回其他项目' : tvcWork || tvcPlaying ? '返回视频列表' : '返回分类'}
          </button>
          {(category === '摄影' || category === '插画') && (
            <div className={styles.mobileCategories} role="group" aria-label="作品分类">
              {['摄影', '插画'].map((label) => (
                <button key={label} type="button" aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>
              ))}
            </div>
          )}
        </div>
      )}
      {!isMobile && (category === '摄影' || category === '插画') && (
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
      {!otherProject && <NavMenu className={styles.nav} activeItem="PLAYGROUND" onNavigate={handleNavigate} onWork={onBack} />}
      {category === '插画' ? (
        <main className={`${styles.illustrationPage} ${styles.categoryEnter}`}>
          <MorphGallery items={ILLUSTRATIONS} height="100%" />
        </main>
      ) : category === '工作图片' ? <PhotoWall key={category} className={styles.categoryEnter} /> : categoryImages[category] ? (
        <PhotoWall key={category} className={styles.categoryEnter} items={categoryImages[category]} showIntro={false} />
      ) : category === '视频制作' && !tvcWork ? (
        isMobile ? (
          <main className={styles.mobileContent}>
            <header className={styles.mobileTvcIntro}>
              <h1>用影像塑造品牌，用内容连接用户</h1>
              <p>兼具编导思维与摄影审美，独立完成产品影像创作。把握品牌调性，也理解短视频的节奏与传播逻辑。</p>
            </header>
            <div className={styles.mobileCards}>
              {TVC_ITEMS.map((item) => (
                <button key={item.id} type="button" className={styles.mobileCard} aria-label={`${item.planning ? '查看' : '播放'} ${item.title}${item.planning ? ' 视频与策划' : ' 视频'}`} onClick={() => {
                  if (item.planning) { setTvcWork(item.id); return }
                  setTvcPlaying(item)
                  setVideoOpen(true)
                }}>
                  <span className={styles.mobileCover}>
                    <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                    <span className={styles.mobilePlay} aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                    </span>
                  </span>
                  <span className={styles.mobileCaption}>{item.title}<span>{item.planning ? '视频 / 策划' : item.subtitle}</span></span>
                </button>
              ))}
            </div>
          </main>
        ) : <>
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
              pauseOnHover={false}
              depthFade={0.75}
              captions
              film
              autoplayVideos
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
      ) : category === '视频制作' && tvcCurrent ? (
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
      ) : category === 'AI视频' ? (
        <Suspense fallback={<p className={styles.collectionLoading}>正在载入视频…</p>}>
          <AiVideoGallery active={active} audioOn={audioOn} onSetAudio={onSetAudio} />
        </Suspense>
      ) : category === '其他项目' ? (
        <>
          <main ref={otherGalleryRef} className={styles.otherProjectsPage} aria-hidden={!!otherProject} inert={!!otherProject}
            style={{ visibility: otherProject ? 'hidden' : undefined }}>
            <Suspense fallback={<p className={styles.collectionLoading}>正在载入画廊…</p>}>
              <CollectionSurfer items={otherProjects} variant="magnetic" compact={isMobile} onSelect={item => setOtherProjectId(item.id)} />
            </Suspense>
          </main>
          {otherProject && (
            <div className={styles.otherDetailHost}>
              <Suspense fallback={<p className={styles.collectionLoading}>正在载入详情…</p>}>
                <ProjectDetail key={otherProject.id} project={{
                  ...otherProject,
                  name: otherProject.title,
                  credits: [],
                  detailImages: otherProject.detailImages.map(image => image.src),
                  detailThumbnails: Object.fromEntries(otherProject.detailImages.map(image => [image.src, image.thumbnail])),
                }} activeItem="PLAYGROUND" mobileBackLabel="返回其他项目"
                  onBack={() => setOtherProjectId(null)} onHome={onHome} onNavigate={handleNavigate}
                  audioOn={audioOn} onToggleAudio={onToggleAudio} onSetAudio={onSetAudio} />
              </Suspense>
            </div>
          )}
        </>
      ) : category ? (
        <main key={category} className={`${styles.categoryPage} ${styles.categoryEnter}`}><h1>{category}</h1></main>
      ) : isMobile ? (
        <main className={`${styles.mobileContent} ${styles.mobileEntry}`} aria-label="Playground 作品分类">
          <h1>PLAYGROUND</h1>
          <div className={styles.mobileCards}>
            {ITEMS.map((item) => (
              <button key={item.label} type="button" className={styles.mobileCard} onClick={() => setCategory(item.category || item.label)}>
                <span className={styles.mobileCover}><img src={item.image} srcSet={item.srcSet} sizes="(max-width: 768px) calc(100vw - 32px), 640px" alt="" loading="lazy" decoding="async" /></span>
                <span className={styles.mobileCaption}>{item.label}{item.description && <span>{item.description}</span>}</span>
              </button>
            ))}
          </div>
        </main>
      ) : <div className={styles.scroll}>
        <div className={styles.gallery}>
          <AccordionGallery items={ITEMS} defaultIndex={0} expandRatio={0.52} trigger="hover" grayscale={false} entranceActive={active && revealed} tilt={0} height={540} onItemClick={(item) => setCategory(item.category || item.label)} />
        </div>
      </div>}
      {videoOpen && active && category === '视频制作' && tvcPlayingWork && (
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
    </section>)}</Localized>
  )
}

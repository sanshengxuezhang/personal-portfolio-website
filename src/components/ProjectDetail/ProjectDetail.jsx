import { useLanguage } from '../../i18n/Language'
import { Localized } from '../../i18n/Language'
import { useCallback, useEffect, useRef, useState } from 'react'
import BackButton from '../BackButton/BackButton'
import TopBarControls from '../TopBarControls/TopBarControls'
import NavMenu from '../NavMenu/NavMenu'
import CardSwap from '../CardSwap/CardSwap'
import styles from './ProjectDetail.module.css'

// 左侧项目分工信息（角色 + 人员）
const CREDITS = [
  ['项目监制:', '三生'],
  ['前期策划:', '三生/高峰'],
  ['后期执行:', '三生/老梁'],
  ['项目渲染:', '三生/婷婷/XinXin'],
  ['摄影执行:', '三生/星星/杨恒'],
  ['项目总结:', '三生'],
]

export default function ProjectDetail({ project, onBack, onHome, audioOn, onToggleAudio, onSetAudio, onNavigate, activeItem = 'WORK', mobileBackLabel }) {
  const { language } = useLanguage()
  const initialDemoLanguage = useRef(language)
  useEffect(() => { demoFrameRef.current?.contentWindow?.postMessage({type:'portfolio-language',language}, window.location.origin) }, [language, project?.demoUrl])
  const credits = project?.credits ?? CREDITS
  const scrollRef = useRef(null)
  const railRef = useRef(null) // 缩略图轨道
  const stripRef = useRef(null) // 缩略图列
  const indicatorRef = useRef(null) // 当前可视区域指示框
  const draggingRef = useRef(false)
  const videoRef = useRef(null)
  const [videoOpen, setVideoOpen] = useState(false)
  const [zoomSrc, setZoomSrc] = useState(null) // 当前放大的单图（null = 未放大）
  const wasAudioOnRef = useRef(false)
  const demoFrameRef = useRef(null)
  const demoRestoreRef = useRef(false)
  const audioStateRef = useRef(audioOn)
  audioStateRef.current = audioOn
  const onSetAudioRef = useRef(onSetAudio)
  onSetAudioRef.current = onSetAudio
  useEffect(() => {
    const restore = () => {
      if (demoRestoreRef.current) {
        demoRestoreRef.current = false
        onSetAudioRef.current?.(true)
      }
    }
    const receive = event => {
      if (event.origin !== window.location.origin || event.source !== demoFrameRef.current?.contentWindow || event.data?.type !== 'portfolio:nature-audio') return
      if (event.data.playing === true) {
        if (audioStateRef.current) {
          demoRestoreRef.current = true
          onSetAudioRef.current?.(false)
        }
      } else if (event.data.playing === false) restore()
    }
    window.addEventListener('message', receive)
    return () => { window.removeEventListener('message', receive); restore() }
  }, [])

  // 详情长图路径 → 缩略图小图路径（01.webp → 01.thumb.webp）
  const thumbOf = (src) => project?.detailThumbnails?.[src] || src.replace(/\.webp$/, '.thumb.webp')

  // 优先加载详情页首屏长图：不等兄弟图片排队，进入详情立刻预取前两张。
  useEffect(() => {
    const images = project?.detailImages || []
    if (!images.length) return
    const links = images.slice(0, 2).map((src) => {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.href = src
      link.fetchPriority = 'high'
      document.head.appendChild(link)
      return link
    })
    return () => links.forEach((link) => link.remove())
  }, [project])

  // 离开详情页时，若视频曾暂停背景音乐，恢复它。
  useEffect(() => {
    return () => {
      if (wasAudioOnRef.current) {
        wasAudioOnRef.current = false
        onSetAudioRef.current?.(true)
      }
    }
  }, [])

  // 打开视频浮层后自动播放。
  useEffect(() => {
    if (videoOpen && videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [videoOpen])

  // 进入详情时回到顶部
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [project?.id])

  // Esc 返回（放大浮层打开时先关闭浮层）
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setZoomSrc((cur) => {
        if (cur) return null // 关闭放大浮层
        onBack?.()
        return cur
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  // 同步缩略图导航：指示器位置/高度 + 缩略图平移，随滚动与内容尺寸变化更新
  const updateThumb = useCallback(() => {
    const scroller = scrollRef.current
    const rail = railRef.current
    const strip = stripRef.current
    const ind = indicatorRef.current
    if (!scroller || !rail || !strip || !ind) return
    const max = scroller.scrollHeight - scroller.clientHeight
    const r = max > 0 ? scroller.scrollTop / max : 0
    const railH = rail.clientHeight
    const stripH = strip.scrollHeight
    ind.style.height = `${ind.clientWidth}px` // 正方形：高度与宽度（缩略图宽）一致
    const indH = ind.clientHeight
    ind.style.top = `${r * (railH - indH)}px`
    strip.style.transform = `translateY(${-r * Math.max(0, stripH - railH)}px)`
  }, [])

  // 根据鼠标 Y 位置计算滚动位置（点击与拖动共用）
  const seekByClientY = useCallback((clientY) => {
    const scroller = scrollRef.current
    const rail = railRef.current
    const ind = indicatorRef.current
    if (!scroller || !rail || !ind) return
    const rect = rail.getBoundingClientRect()
    const railH = rect.height
    const indH = ind.clientHeight
    const usable = railH - indH
    let y = clientY - rect.top - indH / 2
    y = Math.max(0, Math.min(usable, y))
    const r = usable > 0 ? y / usable : 0
    scroller.scrollTop = r * (scroller.scrollHeight - scroller.clientHeight)
  }, [])

  // 滚动同步指示器
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    scroller.addEventListener('scroll', updateThumb, { passive: true })
    return () => scroller.removeEventListener('scroll', updateThumb)
  }, [updateThumb])

  // 缩略图内容尺寸变化（图片加载完成）时重新同步
  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const ro = new ResizeObserver(updateThumb)
    ro.observe(strip)
    return () => ro.disconnect()
  }, [updateThumb])

  // 缩略图轨道：按下即跳转到该位置并开始拖动
  const onRailPointerDown = (e) => {
    e.preventDefault()
    draggingRef.current = true
    railRef.current?.setPointerCapture?.(e.pointerId)
    seekByClientY(e.clientY)
  }

  const onRailPointerMove = (e) => {
    if (!draggingRef.current) return
    seekByClientY(e.clientY)
  }

  const onRailPointerUp = (e) => {
    draggingRef.current = false
    try {
      railRef.current?.releasePointerCapture?.(e.pointerId)
    } catch {
      /* 指针可能已释放 */
    }
  }

  // 打开视频浮层（点击封面播放按钮）：暂停背景音乐并展开视频。
  const openVideo = () => {
    wasAudioOnRef.current = audioOn
    if (audioOn) onSetAudio?.(false)
    setVideoOpen(true)
  }

  // 关闭视频浮层：暂停视频并恢复背景音乐，返回详情页。
  const closeVideo = () => {
    videoRef.current?.pause()
    if (wasAudioOnRef.current) onSetAudio?.(true)
    wasAudioOnRef.current = false
    setVideoOpen(false)
  }

  if (!project) return null

  const images = project.detailImages?.length
    ? project.detailImages
    : [project.image]

  return (
    <Localized>{(<section className={styles.container} ref={scrollRef} data-page="detail">
      {/* 顶部栏：与主页面一致（返回键 + 音乐开关 + 邮箱）+ 左侧菜单 */}
      <header className={styles.header} data-desktop-header="">
        <BackButton className={styles.back} onClick={onBack} />
        <NavMenu className={styles.nav} activeItem={activeItem} onNavigate={onNavigate} onWork={activeItem === 'WORK' ? onBack : () => onNavigate?.('WORK')} />
        {/* 左上角卡片：滚轮驱动两卡（人物卡 + 竖排标题）3D 循环换位；悬浮切黄色、单击返回 hero */}
        <CardSwap
          className={styles.card}
          cards={['/卡片/卡片-新/卡片.674817649d.webp', '/卡片/卡片-新/卡片-1 (2).841ada46c6.webp']}
          hoverCards={['/卡片/卡片-新/卡片-人物-黄.5f5685e303.webp', '/卡片/卡片-新/卡片-文字-黄.01ed17e48a.webp']}
          onClick={onHome}
        />
        <TopBarControls
          audioOn={audioOn}
          onToggleAudio={onToggleAudio}
          audioClassName={styles.audio}
          emailClassName={styles.email}
        />
        {/* 右侧整体缩略图：鼠标按下/上下拖动控制滚动进度 */}
        <aside
          className={styles.thumbRail}
          ref={railRef}
          onPointerDown={onRailPointerDown}
          onPointerMove={onRailPointerMove}
          onPointerUp={onRailPointerUp}
          aria-label="详情页缩略图导航"
        >
          <div className={styles.thumbStrip} ref={stripRef}>
            {images.map((src, i) => (
              <img
                key={`${src}-${i}`}
                src={thumbOf(src)}
                alt=""
                className={styles.thumbImg}
                draggable={false}
                loading="lazy"
                fetchPriority="low"
              />
            ))}
          </div>
          <div className={styles.thumbIndicator} ref={indicatorRef} />
        </aside>
        {/* 左侧职责标签：职责板块左侧，顶部对齐、右边缘对齐卡片右边 */}
        {credits.length > 0 && <span lang="en" className={styles.roleLabel}>Role</span>}
        {/* 左侧项目分工（菜单栏下方） */}
        <div className={styles.credits}>
          {credits.map(([role, name]) => (
            <p key={role} className={styles.creditsRow}>
              <span className={styles.creditsRole}>{role}</span>
              <span className={styles.creditsName}>{name}</span>
            </p>
          ))}
        </div>
        {/* 左侧底部声明 */}
        <p className={styles.disclaimer}>
          此处作品仅用于展示交流分享，
          <br />
          所有视觉呈现一线上版本为准！
        </p>
        {/* 左侧滚动标签：底部对齐声明板块、右边缘对齐卡片右边 */}
        <span lang="en" className={styles.scrollLabel}>Scroll</span>
      </header>

      <main className={styles.body}>
        <section className={styles.mobileIntro}>
          {mobileBackLabel && <button type="button" className={styles.mobileBack} onClick={onBack}>← {mobileBackLabel}</button>}
          <p>{project.subtitle}{project.date && ` / ${project.date}`}</p>
          <h1>{project.name}</h1>
          {credits.length > 0 && <details className={styles.mobileCredits}>
            <summary>项目分工与说明</summary>
            <dl>{credits.map(([role, name]) => <div key={role}><dt>{role}</dt><dd>{name}</dd></div>)}</dl>
            <p>此处作品仅用于展示交流分享，所有视觉呈现以线上版本为准。</p>
          </details>}
        </section>
        {project.demoUrl && (
          <section className={styles.appDemo} aria-label="泛歌 App 交互演示">
            <iframe onLoad={() => demoFrameRef.current?.contentWindow?.postMessage({type:'portfolio-language',language}, window.location.origin)} ref={demoFrameRef} src={`${project.demoUrl}?showcase=1&lang=${initialDemoLanguage.current}`} title="泛歌 App 可交互演示" allow="autoplay" />
          </section>
        )}
        {project.video && (
          <div className={styles.videoCoverWrap} onClick={openVideo}>
            <img
              className={styles.videoCover}
              src={project.videoCover}
              alt={`${project.name} 视频`}
              draggable={false}
              fetchPriority="low"
            />
            <span className={styles.videoCoverPlay} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="55%" height="55%" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </div>
        )}
        {images.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`${project.name} 详情 ${i + 1}`}
            className={styles.image}
            loading="lazy"
            decoding="async"
            fetchPriority={i < 2 ? 'high' : 'auto'}
            draggable={false}
            onClick={() => setZoomSrc(src)}
          />
        ))}
        {!project.detailImages?.length && (
          <p className={styles.placeholder}>
            详情长图待接入（当前为封面占位）。请把长图放入 public/projects/
            并在项目数据 detailImages 中填路径。
          </p>
        )}
      </main>

      {/* 视频浮层：点击封面播放后展开，悬浮于整个详情页之上 */}
      {videoOpen && project.video && (
        <div className={styles.videoOverlay}>
          <div className={styles.videoBackdrop} onClick={closeVideo} aria-hidden="true" />
          <div className={styles.videoStage}>
            <button type="button" className={styles.videoClose} onClick={closeVideo} aria-label="关闭视频">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            </button>
            <video
              ref={videoRef}
              className={styles.videoOverlayVideo}
              src={project.video}
              preload="metadata"
              controls
              playsInline
            />
          </div>
        </div>
      )}

      {/* 单图放大浮层：单击详情长图后全尺寸悬浮，背景变暗变模糊，单击退出 */}
      {zoomSrc && (
        <div
          className={styles.zoomOverlay}
          onClick={() => setZoomSrc(null)}
          role="button"
          aria-label="退出放大浏览"
        >
          <div className={styles.zoomBackdrop} aria-hidden="true" />
          <img className={styles.zoomImage} src={zoomSrc} alt="详情图放大" draggable={false} />
        </div>
      )}
    </section>)}</Localized>
  )
}

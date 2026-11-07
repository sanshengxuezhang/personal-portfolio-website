import { Localized } from '../../i18n/Language'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Masonry from '../Masonry/Masonry'
import styles from './PhotoWall.module.css'
import useMobileLayout from '../../hooks/useMobileLayout'

import WALL_ITEMS from './images.json'


export default function PhotoWall({ className = '', items = WALL_ITEMS, showIntro = true }) {
  const isMobile = useMobileLayout()
  const [activeItem, setActiveItem] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [maxZoom, setMaxZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const mediaRef = useRef(null)
  const dragRef = useRef(null)
  const previousViewRef = useRef(null)
  const pageRef = useRef(null)
  const wallRef = useRef(null)
  const pointers = useRef(new Map())
  const pinch = useRef(null)

  // 图片墙与页面菜单保持间距，复用原先的全屏预览和缩放拖拽。
  useLayoutEffect(() => {
    const page = pageRef.current
    const wall = wallRef.current
    const menu = page?.parentElement.querySelector('nav')
    const identityCards = [...(page?.parentElement.querySelectorAll('header img[src^="/卡片/"]') || [])]
    const header = page?.parentElement.querySelector('header')
    const scrollLabel = header?.querySelector(':scope > span:last-child')
    const heading = page?.querySelector('h1')
    if (!page || !wall || !menu || isMobile) return
    const align = () => {
      const menuBounds = menu.getBoundingClientRect()
      const pageBounds = page.getBoundingClientRect()
      const top = menuBounds.bottom - pageBounds.top + 90
      wall.style.setProperty('--wall-top', `${top}px`)
      page.style.setProperty('--intro-right-edge', `${menuBounds.right - pageBounds.left}px`)
      if (heading) page.style.setProperty('--intro-heading-width', `${heading.getBoundingClientRect().width}px`)

      if (identityCards.length && scrollLabel) {
        const cardBottom = Math.max(...identityCards.map((card) => card.getBoundingClientRect().bottom))
        page.style.setProperty('--intro-center-y', `${(cardBottom + scrollLabel.getBoundingClientRect().top) / 2 - pageBounds.top}px`)
      }
    }
    align()
    const observer = new ResizeObserver(align)
    ;[page, menu].forEach((element) => observer.observe(element))
    identityCards.forEach((card) => observer.observe(card))
    if (scrollLabel) observer.observe(scrollLabel)
    if (heading) observer.observe(heading)
    return () => observer.disconnect()
  }, [isMobile])

  // 打开新图时重置缩放与平移
  useEffect(() => {
    setZoom(1)
    setMaxZoom(1)
    setPan({ x: 0, y: 0 })
    previousViewRef.current = null
    dragRef.current = null
    pointers.current.clear()
    pinch.current = null
  }, [activeItem])

  // Esc 关闭全屏预览
  useEffect(() => {
    if (!activeItem) return
    const onKey = (e) => { if (e.key === 'Escape') setActiveItem(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeItem])

  // 按实际显示宽度计算原始像素倍率，旋转屏幕后重新测量。
  const handleMediaLoad = useCallback(() => {
    const image = mediaRef.current
    if (!image?.naturalWidth || !image.offsetWidth) return
    const limit = Math.max(1, image.naturalWidth / image.offsetWidth)
    previousViewRef.current = null
    setMaxZoom(limit)
    setZoom(value => Math.min(value, limit))
  }, [])

  useEffect(() => {
    const image = mediaRef.current
    if (!activeItem || !image) return
    const observer = new ResizeObserver(handleMediaLoad)
    observer.observe(image)
    return () => observer.disconnect()
  }, [activeItem, handleMediaLoad])

  // 滚轮缩放：向上放大、向下缩小，范围 [1, 原尺寸]
  const handleWheel = (e) => {
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
    setZoom((z) => Math.min(Math.max(z * factor, 1), maxZoom))
  }

  // 双击在原始像素尺寸和双击前的视图之间切换。
  const handleDoubleClick = (e) => {
    e.stopPropagation()
    const img = mediaRef.current
    if (!img?.naturalWidth || !img.offsetWidth) return
    dragRef.current = null
    const previousView = previousViewRef.current
    if (previousView) {
      setZoom(previousView.zoom)
      setPan(previousView.pan)
      previousViewRef.current = null
    } else {
      previousViewRef.current = { zoom, pan: { ...pan } }
      setZoom(Math.max(1, img.naturalWidth / img.offsetWidth))
      setPan({ x: 0, y: 0 })
    }
  }

  // 缩回原大小时清掉平移
  useEffect(() => { if (zoom <= 1) setPan({ x: 0, y: 0 }) }, [zoom])

  // 按住左键拖拽平移（放大后才可拖）
  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      e.currentTarget.setPointerCapture?.(e.pointerId)
      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()]
        pinch.current = { distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), zoom }
        dragRef.current = null
        return
      }
    }
    if (zoom <= 1) return
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y }
  }

  const handlePointerMove = (e) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      setZoom(Math.min(maxZoom, Math.max(1, pinch.current.zoom * Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.distance)))
      return
    }
    const d = dragRef.current
    const img = mediaRef.current
    if (!d || !img) return
    // 限制平移范围：放大后图片边缘不露出空白
    const scaledW = img.offsetWidth * zoom
    const scaledH = img.offsetHeight * zoom
    const maxX = Math.max(0, (scaledW - window.innerWidth) / 2)
    const maxY = Math.max(0, (scaledH - window.innerHeight) / 2)
    const x = Math.min(maxX, Math.max(-maxX, d.panX + (e.clientX - d.startX)))
    const y = Math.min(maxY, Math.max(-maxY, d.panY + (e.clientY - d.startY)))
    setPan({ x, y })
  }

  const handlePointerUp = (e) => {
    pointers.current.delete(e.pointerId)
    pinch.current = null
    dragRef.current = null
    if (pointers.current.size === 1 && zoom > 1) {
      const [point] = pointers.current.values()
      dragRef.current = { startX: point.x, startY: point.y, panX: pan.x, panY: pan.y }
    }
  }

  return (
    <Localized>{(<div ref={pageRef} className={`${styles.root} ${showIntro ? '' : styles.noIntro} ${className}`}>
      {showIntro && <aside className={styles.intro} aria-label="工作图片简介">
        <div className={styles.introHeading}>
          <h1>让产品质感可见，让品牌价值被理解。</h1>
        </div>
        <p>从产品特点与品牌定位出发，通过光影、材质、构图和场景，把产品卖点转化为直观、有吸引力的<span className={styles.keepTogether}>视觉表达。</span>这里收录了我的 C4D + Octane 渲染、摄影精修与 AI 创作，涵盖产品质感、结构细节及使用场景的呈现，为新品发布、电商展示与品牌传播提供视觉支持。</p>
        <p className={styles.skills}>
            <span>C4D / Octane</span>
            <span>摄影 / 精修</span>
            <span>AIGC</span>
          </p>
      </aside>}
      <div className={styles.scroll}>
        {/* 沿用原图片墙的左边界。 */}
        <div ref={wallRef} className={styles.wall}>
          <Masonry
            items={items}
            columns={isMobile ? 2 : 5}
            ease="power3.out"
            duration={0.6}
            stagger={0.02}
            animateFrom="bottom"
            zoomOnHover
            zoomScale={1.2}
            onItemClick={setActiveItem}
            animationsPaused={!!activeItem}
          />
        </div>
      </div>

      {/* 单击图片 → 全屏完整显示（点击背景 / 右上角 × 或 Esc 关闭） */}
      {activeItem && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="图片原图" onClick={() => setActiveItem(null)} onWheel={handleWheel}>
          <button
            type="button"
            autoFocus
            className={styles.lightboxClose}
            aria-label="关闭"
            onClick={() => setActiveItem(null)}
          >
            ×
          </button>
          {activeItem.video ? (
            <video
              className={styles.lightboxMedia}
              src={activeItem.video}
              controls
              autoPlay
              loop
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <img
              ref={mediaRef}
              className={styles.lightboxMedia}
              src={activeItem.full || activeItem.img}
              alt={activeItem.alt || ''}
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                cursor: zoom > 1 ? 'grab' : zoom < maxZoom ? 'zoom-in' : 'zoom-out',
                touchAction: 'none',
              }}
              onLoad={handleMediaLoad}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={handleDoubleClick}
            />
          )}
        </div>
      )}
    </div>)}</Localized>
  )
}

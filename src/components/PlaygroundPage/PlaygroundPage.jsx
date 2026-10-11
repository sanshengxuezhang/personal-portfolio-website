import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import Masonry from '../Masonry/Masonry'
import CategoryCapsule from '../CategoryCapsule/CategoryCapsule'
import styles from './PlaygroundPage.module.css'

// 图片墙条目：真实图片（已转 webp，原始文件在 source-images/ 不提交）。
// ratio = 图片高/宽 比例，列高按「列宽 × ratio」等比例计算，不裁切、不变形。
const WALL_ITEMS = [
  { id: '1', img: '/泛歌精选图片/TG01-1.thumb.webp', full: '/泛歌精选图片/TG01-1.webp', ratio: 1.27 },
  { id: '2', img: '/泛歌精选图片/TG01-2.webp', ratio: 1.4 },
  { id: '3', img: '/泛歌精选图片/TG01-5.thumb.webp', full: '/泛歌精选图片/TG01-5.webp', ratio: 1.65 },
  { id: '4', img: '/泛歌精选图片/TG01-6.webp', ratio: 1.8 },
  { id: '5', img: '/泛歌精选图片/TG01-8.webp', ratio: 1.79 },
  { id: '6', img: '/泛歌精选图片/TG01-9.webp', ratio: 0.75 },
  { id: '7', img: '/泛歌精选图片/TG01-10.webp', ratio: 1.53 },
  { id: '8', img: '/泛歌精选图片/Girl_with_Bluetooth_headset_2K_202607140913.webp', ratio: 1.58 },
  { id: '9', img: '/泛歌精选图片/9f2c7605-47ad-4470-a3a3-91468f255820.webp', ratio: 1.45 },
  { id: '10', img: '/泛歌精选图片/cce03c99-6daf-48c2-8ad0-0254c8685a04.webp', ratio: 1.49 },
]

const CATEGORIES = ['渲染/拍摄', 'TVC/AI/短视频', '海报/主KV', '插画/摄影']

export default function PlaygroundPage({ onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const [activeItem, setActiveItem] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [maxZoom, setMaxZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const mediaRef = useRef(null)
  const dragRef = useRef(null)
  const pageRef = useRef(null)
  const wallRef = useRef(null)

  // Keep the category row aligned with the actual menu bottom at each viewport size.
  useLayoutEffect(() => {
    const page = pageRef.current
    const wall = wallRef.current
    const menu = page?.querySelector('nav')
    if (!page || !wall || !menu) return
    const align = () => {
      const top = menu.getBoundingClientRect().bottom - page.getBoundingClientRect().top
      wall.style.setProperty('--wall-top', `${top}px`)
    }
    align()
    const observer = new ResizeObserver(align)
    ;[page, menu].forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  // 打开新图时重置缩放与平移
  useEffect(() => { setZoom(1); setMaxZoom(1); setPan({ x: 0, y: 0 }) }, [activeItem])

  // Esc 关闭全屏预览
  useEffect(() => {
    if (!activeItem) return
    const onKey = (e) => { if (e.key === 'Escape') setActiveItem(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeItem])

  // 计算最大缩放：把「适配 90% 视口」的图放大回原始像素尺寸（原尺寸）
  const handleMediaLoad = (e) => {
    const nW = e.target.naturalWidth
    const nH = e.target.naturalHeight
    if (nW && nH) {
      setMaxZoom(Math.max(1, nW / (window.innerWidth * 0.9), nH / (window.innerHeight * 0.9)))
    }
  }

  // 滚轮缩放：向上放大、向下缩小，范围 [1, 原尺寸]
  const handleWheel = (e) => {
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
    setZoom((z) => Math.min(Math.max(z * factor, 1), maxZoom))
  }

  // 缩回原大小时清掉平移
  useEffect(() => { if (zoom <= 1) setPan({ x: 0, y: 0 }) }, [zoom])

  // 按住左键拖拽平移（放大后才可拖）
  const handlePointerDown = (e) => {
    if (zoom <= 1) return
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y }
  }

  const handlePointerMove = (e) => {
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

  const handlePointerUp = () => { dragRef.current = null }

  return (
    <section ref={pageRef} className={styles.page}>
      <SectionTopBar
        onBack={onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel="Playground"
      />
      {/* 左侧导航：与主页面一致（返回键下方） */}
      <NavMenu className={styles.nav} onNavigate={onNavigate} onWork={onBack} />

      {/* 图片/视频墙滚动区：铺满整页，可纵向滚动，墙内容向下无限延伸 */}
      <div className={styles.scroll}>
        {/* 分类与照片墙共用左边界，顶部对齐菜单底部。 */}
        <div ref={wallRef} className={styles.wall}>
          <div className={styles.categories} aria-label="作品分类">
            {CATEGORIES.map((label) => <CategoryCapsule key={label} label={label} />)}
          </div>
          <Masonry
            items={WALL_ITEMS}
            columns={5}
            ease="power3.out"
            duration={0.6}
            stagger={0.05}
            animateFrom="bottom"
            zoomOnHover
            zoomScale={1.2}
            onItemClick={setActiveItem}
          />
        </div>
      </div>

      {/* 单击图片 → 全屏完整显示（点击背景 / 右上角 × 或 Esc 关闭） */}
      {activeItem && (
        <div className={styles.lightbox} onClick={() => setActiveItem(null)} onWheel={handleWheel}>
          <button
            type="button"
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
            />
          )}
        </div>
      )}
    </section>
  )
}

import { Localized } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import manageAnimatedImages from './animatedImages'
import styles from './Masonry.module.css'

gsap.registerPlugin(useGSAP)

const GAP = 20 // 列间距（px）
const MIN_COL = 260 // 计算列数时的最小列宽（px）

// Masonry —— 瀑布流图片/视频墙。
// 用 JS 把每条卡片放进「当前最矮的列」（最短列优先），再用 GSAP 按 stagger 从底部/顶部入场。
// 条目支持 { id, img | video, url, height | ratio, poster?, alt? }：ratio = 高/宽（列高 = 列宽 × ratio）。
export default function Masonry({
  items = [],
  columns = null, // 固定列数（≥1）；不传则按容器宽度自动计算
  ease = 'power2.out',
  duration = 0.6,
  stagger = 0.05,
  animateFrom = 'bottom',
  scaleOnHover = false,
  hoverScale = 0.95,
  blurToFocus = false,
  colorShiftOnHover = false,
  zoomOnHover = false,
  zoomScale = 1.2,
  onItemClick = null,
  animationsPaused = false,
}) {
  const containerRef = useRef(null)
  const enteredRef = useRef(false)
  const [entered, setEntered] = useState(false)
  const [layout, setLayout] = useState([])
  const [containerHeight, setContainerHeight] = useState(0)

  // 布局：计算列数、每列 x 坐标，逐项放入最矮列，得到 {x,y,w,h} 与总高。
  useEffect(() => {
    const compute = () => {
      const el = containerRef.current
      if (!el) return
      const cw = el.clientWidth
      if (cw <= 0) return
      const colCount = columns && columns >= 1
        ? Math.floor(columns)
        : Math.max(1, Math.floor((cw + GAP) / (MIN_COL + GAP)))
      const colW = (cw - GAP * (colCount - 1)) / colCount
      const heights = new Array(colCount).fill(0)
      const next = items.map((item) => {
        let ci = 0
        for (let i = 1; i < colCount; i++) if (heights[i] < heights[ci]) ci = i
        const x = ci * (colW + GAP)
        const y = heights[ci]
        const h = item.ratio ? colW * item.ratio : (Number(item.height) || 300)
        heights[ci] = y + h + GAP
        return { x, y, w: colW, h }
      })
      setLayout(next)
      setContainerHeight(Math.max(0, ...heights) - GAP)
    }
    compute()
    const ro = new ResizeObserver(compute)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [items, columns])

  useEffect(() => manageAnimatedImages(containerRef.current, animationsPaused), [layout, animationsPaused])

  // 入场动画：仅首次布局完成后播一次；之后 resize 触发重算布局不再重播。
  useGSAP(() => {
    if (!layout.length || enteredRef.current) return
    enteredRef.current = true
    const targets = gsap.utils.toArray('.masonry-item', containerRef.current)
    gsap.fromTo(
      targets,
      { opacity: 0, y: animateFrom === 'bottom' ? 80 : -80 },
      {
        opacity: 1,
        y: 0,
        duration,
        ease,
        stagger,
        onComplete: () => {
          // 清掉入场的 transform/opacity，交给 CSS 的 hover 过渡接管
          gsap.set(targets, { clearProps: 'transform,opacity' })
          setEntered(true)
        },
      }
    )
  }, { dependencies: [layout, ease, duration, stagger, animateFrom], scope: containerRef })

  const cls = [
    styles.masonry,
    scaleOnHover ? styles.scaleOn : '',
    blurToFocus ? styles.blurOn : '',
    colorShiftOnHover ? styles.colorOn : '',
    zoomOnHover ? styles.zoomOn : '',
    entered ? styles.entered : '',
  ].filter(Boolean).join(' ')

  return (
    <Localized>{(<div
      ref={containerRef}
      className={cls}
      style={{ height: containerHeight, '--hover-scale': hoverScale, '--zoom-scale': zoomScale }}
    >
      {items.map((item, i) => {
        const p = layout[i]
        if (!p) return null
        return (
          <a
            key={item.id ?? i}
            className={`${styles.item} masonry-item`}
            href={item.url || '#'}
            target={item.url ? '_blank' : undefined}
            rel={item.url ? 'noreferrer' : undefined}
            onClick={onItemClick ? (e) => { e.preventDefault(); onItemClick(item) } : undefined}
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }}
          >
            {item.video ? (
              <video
                className={styles.media}
                src={item.video}
                poster={item.poster}
                muted
                loop
                playsInline
                autoPlay
              />
            ) : (
              <img
                className={styles.media}
                src={item.animationPoster || item.thumbnail || item.img}
                srcSet={item.animationPoster ? undefined : item.srcSet}
                data-animation-src={item.animationPoster ? item.thumbnail || item.img : undefined}
                data-animation-srcset={item.animationPoster ? item.srcSet : undefined}
                data-poster={item.animationPoster}
                sizes={item.srcSet ? `${Math.ceil(p.w)}px` : undefined}
                alt={item.alt || ''}
                loading={item.thumbnail && i < 5 ? 'eager' : 'lazy'}
                fetchPriority={item.thumbnail && i < 5 ? 'high' : undefined}
                decoding="async"
                draggable={false}
              />
            )}
          </a>
        )
      })}
    </div>)}</Localized>
  )
}

import { Localized } from '../../i18n/Language'
"use client"

import { useRef } from 'react'
import {
  motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from 'motion/react'
import type { MotionValue } from 'motion/react'
import styles from './collection-surfer.module.css'

export interface CollectionItem {
  id: number
  image: string
  title: string
  subtitle?: string
}

export type CollectionSurferVariant = 'magnetic' | 'uplift' | 'simple'

interface CollectionSurferProps {
  items?: CollectionItem[]
  variant?: CollectionSurferVariant
  compact?: boolean
  onSelect?: (item: CollectionItem) => void
}

// Uses the category's own native scroll container, never the document scroll.
export function CollectionSurfer({ items = [], variant = 'magnetic', compact = false, onSelect }: CollectionSurferProps) {
  const container = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollY } = useScroll({ container })
  const smoothScroll = useSpring(scrollY, { mass: 0.1, stiffness: 100, damping: 20 })
  const loopDistance = Math.max(items.length, 1) * 600
  const progress = useTransform(smoothScroll, value => ((value % loopDistance) + loopDistance) % loopDistance / 600)
  const stepX = compact ? 176 : 240
  const stepY = compact ? -64 : -84
  const stepZ = compact ? -220 : -288
  const x = useTransform(progress, value => -value * stepX)
  const y = useTransform(progress, value => -value * stepY)
  const z = useTransform(progress, value => -value * stepZ)
  const mouseX = useMotionValue(-10000)
  const mouseY = useMotionValue(-10000)
  const resetMouse = () => { mouseX.set(-10000); mouseY.set(-10000) }
  // A set on either side keeps both forward and reverse loop boundaries filled.
  const copies = Array.from({ length: Math.ceil(14 / Math.max(items.length, 1)) + 3 }, (_, index) => index - 1)

  return (
    <Localized>{(<div ref={container} className={`${styles.root} ${compact ? styles.compact : ''} ${reducedMotion ? styles.reduced : ''}`}
      tabIndex={0} role="region" aria-label="其他项目画廊，滚动浏览"
      onPointerMove={event => {
        if (event.pointerType !== 'mouse' || variant === 'simple' || reducedMotion) return
        mouseX.set(event.clientX); mouseY.set(event.clientY)
      }}
      onPointerLeave={resetMouse} onBlur={resetMouse}>
      <div className={styles.viewport}>
        <header className={styles.heading}>
          <h1>Other Projects</h1>
          <p>包装 / UI / 详情 <span>({items.length})</span></p>
        </header>
        {!items.length ? <p className={styles.empty}>暂无作品</p> : reducedMotion ? (
          <div className={styles.grid}>{items.map(item => (
            <button key={item.id} type="button" onClick={() => onSelect?.(item)}><img src={item.image} alt="" loading="lazy" /><span>{item.title}</span></button>
          ))}</div>
        ) : (
          <div className={styles.scene}>
            <motion.div className={styles.track} style={{ x, y, z, transformStyle: 'preserve-3d' }}>
              {copies.flatMap(copy => items.map((item, index) => (
                <Card key={`${copy}-${item.id}`} item={item} index={copy * items.length + index}
                  number={index + 1} stepX={stepX} stepY={stepY} stepZ={stepZ}
                  mouseX={mouseX} mouseY={mouseY} progress={progress}
                  variant={compact ? 'simple' : variant} onSelect={onSelect} duplicate={copy !== 0} />
              )))}
            </motion.div>
          </div>
        )}
        <p className={styles.hint}>点击查看项目 <span>·</span> {compact ? '上下滑动浏览' : '滚动浏览 / 悬停探索'}</p>
      </div>
      {!reducedMotion && items.length > 0 && <div className={styles.spacer} aria-hidden="true" />}
    </div>)}</Localized>
  )
}

function Card({ item, index, number, stepX, stepY, stepZ, mouseX, mouseY, progress, variant, onSelect, duplicate }: {
  item: CollectionItem; index: number; number: number; stepX: number; stepY: number; stepZ: number
  mouseX: MotionValue<number>; mouseY: MotionValue<number>; progress: MotionValue<number>
  variant: CollectionSurferVariant
  onSelect?: (item: CollectionItem) => void
  duplicate: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const distance = useTransform([mouseX, mouseY, progress], ([px, py]) => {
    if (!ref.current || variant === 'simple' || Number(px) < -9000) return 400
    const rect = ref.current.getBoundingClientRect()
    return Math.hypot(Number(px) - rect.left - rect.width / 2, Number(py) - rect.top - rect.height / 2)
  })
  const targetScale = useTransform(distance, [0, 400], [1.5, 1])
  const scale = useSpring(targetScale, { mass: 0.5, stiffness: 300, damping: 20 })
  const targetUplift = useTransform(distance, [0, 400], [-100, 0])
  const uplift = useSpring(targetUplift, { mass: 0.5, stiffness: 300, damping: 20 })
  const transform = useTransform([scale, uplift], ([s, u]) =>
    `translate3d(${index * stepX}px, ${index * stepY + (variant === 'uplift' ? Number(u) : 0)}px, ${index * stepZ}px) rotateY(-50deg) scale(${variant === 'magnetic' ? s : 1})`)
  const opacity = useTransform(progress, value => {
    const relative = index - value
    return relative < -3 || relative > 14 ? 0 : relative > 7 ? Math.max(0.1, 1 - (relative - 7) / 7) : 1
  })

  return (
    <Localized>{(<motion.button type="button" ref={ref} className={styles.card} aria-label={`查看${item.title}`} aria-hidden={duplicate || undefined} tabIndex={duplicate ? -1 : 0} onClick={() => onSelect?.(item)} style={{ transform, opacity, transformStyle: 'preserve-3d' }}>
      <span className={styles.number}>{String(number).padStart(2, '0')}</span>
      <div className={styles.image}><img src={item.image} alt="" draggable={false} decoding="async" /></div>
      <div className={styles.shade} />
      <span className={styles.caption}><strong>{item.title}</strong>{item.subtitle && <span>{item.subtitle}</span>}</span>
    </motion.button>)}</Localized>
  )
}

export default CollectionSurfer

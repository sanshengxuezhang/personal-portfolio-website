import { Localized } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import styles from './PocketFloat.module.css'

// PocketFloat —— 口袋微交互（替代原文件夹）。
// 初始显示闭合口袋（closedSrc）；悬浮或单击打开口袋（openSrc），
// 6 个爱好图标从口袋口向上飞出、散落成一片「云」；再次单击口袋（或单击外部）则图标收回、切回闭合口袋。

// 条目既可以是字符串（文字药丸），也可以是 { src, alt, value }（图标图片）。
const isImageItem = (item) => item != null && typeof item === 'object' && item.src

// 稳定的伪随机（基于下标 + 盐值）：结果确定，避免每次渲染重新取值导致图标抖动
const rand = (i, salt) => {
  const x = Math.sin(i * 127.1 + salt * 311.7 + 74.7) * 43758.5453
  return x - Math.floor(x)
}

export default function PocketFloat({
  closedSrc,
  openSrc,
  items = [],
  width = 199,
  openHeight = 290,
  closedHeight = 223,
  spread = 150,
  lift = 150,
  itemSize = 68,
  stagger = 45,
  bounce = 0.3,
  drift = 0.5,
  onSelect,
  keepOpen = false,
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  // 展开状态：单击口袋以外的区域也收回图标（与单击口袋自身等效）
  useEffect(() => {
    if (!open || keepOpen) return
    const handlePointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, keepOpen])

  const n = Math.max(1, items.length)

  // 稳定地预计算每个图标的「云」目标位置（相对口袋口中心，即打开口袋的顶部中央）。
  // 基础扇形向上铺开 + 每个图标各自的伪随机左右/上下抖动与倾角，形成「杂乱」的散落感。
  const positions = items.map((item, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1) // 0..1 从左到右
    const arc = Math.sin(t * Math.PI) // 0 → 1 → 0，中间最高
    const x = (t - 0.5) * 2 * spread + (rand(i, 1) - 0.5) * spread * 0.12 + (item?.x ?? 0) // 铺开 + 轻微左右抖动 + 单项额外左/右移
    const y = -lift - arc * spread * 0.12 + (rand(i, 2) - 0.5) * spread * 0.12 + (item?.dy ?? 0) // 向上 + 更平弧 + 轻微上下抖动 + 单项额外下移
    const rot = (rand(i, 3) - 0.5) * 36 + (item?.rotate ?? 0) // ±18° 倾角 + 单项额外旋转
    const scale = item?.scale ?? 1 // 单项额外放大
    return { x, y, rot, scale }
  })

  // 每个图标悬停时的旋转方向（±30°），同样确定性随机
  const hoverRot = items.map((_, i) => (rand(i, 4) < 0.5 ? -1 : 1) * 30)

  return (
    <Localized>{(<div
      ref={wrapRef}
      className={styles.wrap}
      style={{ width, height: openHeight }}
      onMouseEnter={() => setOpen(true)}
      onClick={() => setOpen((v) => !v)}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label={open ? '关闭口袋' : '打开口袋'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setOpen((v) => !v)
        }
      }}
    >
      {/* 闭合口袋 */}
      <motion.img
        className={styles.pocket}
        src={closedSrc}
        alt=""
        draggable={false}
        style={{ height: closedHeight }}
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
      />

      {/* 打开口袋 */}
      <motion.img
        className={styles.pocket}
        src={openSrc}
        alt=""
        draggable={false}
        style={{ height: openHeight }}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
      />

      {/* 提示圆点：口袋打开时在口袋中间闪烁，提醒可点击口袋收回图标 */}
      {open && <span className={styles.hintDot} aria-hidden="true" />}

      {/* 图标：从口袋口（顶部中央）向上飞出，散落成云 */}
      {items.map((item, i) => {
        const p = positions[i]
        const image = isImageItem(item)
        return (
          <motion.div
            key={i}
            className={styles.item}
            style={{
              width: itemSize,
              height: itemSize,
              left: '50%',
              top: 0,
              marginLeft: -itemSize / 2,
              marginTop: -itemSize / 2,
              zIndex: open ? 8 : 2,
            }}
            initial={false}
            animate={
              open
                ? { x: p.x, y: p.y, rotate: p.rot, scale: p.scale, opacity: 1 }
                : { x: 0, y: 0, rotate: 0, scale: 0.4, opacity: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20 - bounce * 12,
              mass: 0.9,
              delay: open
                ? i * (stagger / 1000)
                : (n - 1 - i) * (stagger / 1000) * 0.6,
            }}
            onClick={(e) => {
              e.stopPropagation()
              const value = isImageItem(item) ? (item.value ?? item.alt ?? item) : item
              onSelect?.(value, i)
            }}
          >
            <div
              className={`${styles.float}${drift > 0 ? ` ${styles.floatOn}` : ''}`}
              style={{
                '--float-amp': `${Math.max(2, drift * 15)}px`,
                '--bob-delay': `${(i * 0.4).toFixed(2)}s`,
                '--bob-dur': `${(3 + drift * 2).toFixed(2)}s`,
              }}
            >
              {image ? (
                <img
                  className={styles.icon}
                  src={item.src}
                  alt={item.alt || ''}
                  draggable={false}
                  style={{ '--hover-rot': `${hoverRot[i]}deg` }}
                />
              ) : (
                <span className={styles.itemText}>{item}</span>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>)}</Localized>
  )
}

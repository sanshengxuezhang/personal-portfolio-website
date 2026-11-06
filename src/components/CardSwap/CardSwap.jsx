import { useContext, useEffect, useRef, useState } from 'react'
import { ThemeContext } from '../../hooks/ThemeContext'
import styles from './CardSwap.module.css'

// 四面转筒：四张面板（人物 / 文字 / 人物 / 文字）共用一根竖直转轴，排成横截面为
// 正方形的四棱柱，滚轮驱动绕轴转动。滚动量连续累加成目标转角 θ，展示角用弹簧跟随
// （转动速度与滚动速度成正比），带一点轻微过冲（小回弹），停滚缓缓停下。
// 转到 45° 奇数倍时（棱柱转角）能同时看到相邻的文字面与人物面。
// 停滚后吸附到最近 90° 整数倍 ⇒ 滚动不足半面时弹回原面（短滚不切换），
// 超过半面则切到相邻面；最后总是一张面板正面展示。

const SCRUB = 0.0025 // 每像素滚动 → 目标角增量（弧度）：越小切换越慢
const STIFFNESS = 0.06 // 弹簧刚度：越小跟随越平缓
const DAMPING = 0.76 // 速度衰减：越接近 1 过冲越大、回弹次数越多；此值单次过冲后即回稳（一次回弹）
const SNAP_MS = 220 // 停止滚动多久后，吸附到最近正面朝向
const MIN_VEL = 0.0002 // 停止阈值（角速度）
const MIN_DIFF = 0.0002 // 停止阈值（与目标的角度差）
const TWO_PI = Math.PI * 2

const FACES = 4 // 四面转筒
const PANEL_W_FALLBACK = 64 // 测量前的兜底卡宽（px）；实际卡宽由 CSS 高度 + 104:245 比例决定
const BASE_STEP = TWO_PI / FACES // 相邻面板夹角 = 90°
const instances = new Set()
let navigationAngle = 0
export function preserveCardSwapOrientation() {
  const visible = [...instances].find(instance => instance.element?.checkVisibility({ visibilityProperty: true }))
  if (visible) navigationAngle = visible.getAngle()
  instances.forEach(instance => instance.setAngle(navigationAngle))
}

export default function CardSwap({ cards = [], hoverCards = [], onClick, className = '' }) {
  const theme = useContext(ThemeContext)
  const [hovered, setHovered] = useState(false)
  const cardRefs = useRef([])
  const targetRef = useRef(navigationAngle) // 滚轮累计的目标角（弧度）
  const angleRef = useRef(navigationAngle) // 当前展示角（弹簧跟随 target）
  const velocityRef = useRef(0) // 弹簧速度（惯性，带轻微过冲）
  const rafRef = useRef(null)
  const snapTimerRef = useRef(null)
  const radiusRef = useRef(PANEL_W_FALLBACK / 2) // 面板到转轴距离 = 卡宽/2（横截面正方形），随卡宽响应式更新
  const stageRef = useRef(null)
  useEffect(() => {
    const instance = {
      element: stageRef.current,
      getAngle: () => angleRef.current,
      setAngle: angle => {
        targetRef.current = angle
        angleRef.current = angle
        velocityRef.current = 0
        if (snapTimerRef.current != null) clearTimeout(snapTimerRef.current)
        apply()
      },
    }
    instances.add(instance)
    return () => instances.delete(instance)
  }, [])

  // 相邻面交替人物/文字：人物↔文字↔人物↔文字，任何转角处都是一面文字 + 一面人物。
  // 悬浮时整体切换为黄色版本（人物黄 / 文字黄），悬浮 + 滚轮时同样生效。
  const normalCards = theme === 'light'
    ? cards.map((src, index) => index % 2 === 0 ? '/卡片/卡片-人物-白色.0d5fab21de69.webp' : src)
    : cards
  const srcs = hovered && hoverCards.length ? hoverCards : normalCards
  const faces =
    srcs.length >= FACES
      ? srcs.slice(0, FACES)
      : [srcs[0], srcs[1], srcs[0], srcs[1]].filter(Boolean)

  // 每张面板绕自身中心旋转（四张面板中心重合 = 转轴），再向外平移 RADIUS 组成转筒。
  const apply = () => {
    const a = angleRef.current
    const r = radiusRef.current
    for (let i = 0; i < faces.length; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const deg = ((a + i * BASE_STEP) * 180) / Math.PI
      el.style.transform = `rotateY(${deg.toFixed(2)}deg) translateZ(${r}px)`
    }
  }

  const tick = () => {
    // 角度保持有界，避免浮点误差累积（target 同步平移，相对位置不变）
    if (angleRef.current > Math.PI * 3) {
      targetRef.current -= TWO_PI
      angleRef.current -= TWO_PI
    } else if (angleRef.current < -Math.PI * 3) {
      targetRef.current += TWO_PI
      angleRef.current += TWO_PI
    }

    const diff = targetRef.current - angleRef.current
    velocityRef.current += diff * STIFFNESS
    velocityRef.current *= DAMPING
    angleRef.current += velocityRef.current
    apply()

    if (Math.abs(velocityRef.current) < MIN_VEL && Math.abs(diff) < MIN_DIFF) {
      angleRef.current = targetRef.current
      apply()
      rafRef.current = null
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const ensureLoop = () => {
    if (rafRef.current == null) rafRef.current = requestAnimationFrame(tick)
  }

  // 卡宽随视口变化（CSS 高度 + 104:245 比例），转筒半径需始终 = 卡宽/2。
  // 用 ResizeObserver 测量首张面板实际宽度并同步半径，保证横截面恒为正方形。
  useEffect(() => {
    const el = cardRefs.current[0]
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const w = el.offsetWidth
      if (w > 0 && Math.abs(w / 2 - radiusRef.current) > 0.01) {
        radiusRef.current = w / 2
        apply()
      }
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure() // 首次挂载即测量，覆盖渲染时的兜底半径
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // 全局滚轮：任何位置滚动都触发绕轴转动；不 preventDefault / stopPropagation，
    // 与主页面项目轮播、详情页长图滚动共存。
    const onWheel = (e) => {
      const dy =
        e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 800 : e.deltaY
      targetRef.current += dy * SCRUB
      ensureLoop()

      // 停止滚动后（防抖）吸附到最近 90° 整数倍 ⇒ 短滚弹回原面、长滚切相邻面
      if (snapTimerRef.current != null) clearTimeout(snapTimerRef.current)
      snapTimerRef.current = setTimeout(() => {
        targetRef.current = Math.round(targetRef.current / BASE_STEP) * BASE_STEP
        ensureLoop()
      }, SNAP_MS)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    apply() // 初始姿态：人物卡正面朝向观众
    return () => {
      window.removeEventListener('wheel', onWheel)
      if (snapTimerRef.current != null) clearTimeout(snapTimerRef.current)
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={stageRef}
      className={`${styles.stage} ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <div className={styles.carousel}>
        {faces.map((src, i) => (
          <div
            className={styles.card}
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            style={{
              transform: `rotateY(${i * 90}deg) translateZ(${PANEL_W_FALLBACK / 2}px)`,
            }}
          >
            <img src={src} alt="" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  )
}

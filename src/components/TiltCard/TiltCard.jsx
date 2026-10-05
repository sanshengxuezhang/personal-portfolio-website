import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

/**
 * 3D 悬浮卡片：鼠标悬浮时整体放大，鼠标移动时跟随光标轻微上下左右倾斜（弹簧平滑跟随）。
 * - hoverScale：悬浮放大倍数（1.2 = 放大 20%）
 * - tiltMax：最大倾斜角度（度）
 * - perspective：透视距离（px）
 */
export default function TiltCard({
  className = '',
  children,
  tiltMax = 10,
  hoverScale = 1.1,
  perspective = 1100,
  stiffness = 170,
  damping = 20,
}) {
  const ref = useRef(null)
  const px = useMotionValue(0.5) // 归一化光标 x（0~1）
  const py = useMotionValue(0.5) // 归一化光标 y（0~1）

  const rotateY = useSpring(useTransform(px, [0, 1], [-tiltMax, tiltMax]), { stiffness, damping })
  const rotateX = useSpring(useTransform(py, [0, 1], [tiltMax, -tiltMax]), { stiffness, damping })

  const handleMouseMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }

  const handleMouseLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: hoverScale }}
      transition={{ scale: { type: 'spring', stiffness: 300, damping: 20 } }}
      style={{ rotateX, rotateY, transformPerspective: perspective }}
    >
      {children}
    </motion.div>
  )
}

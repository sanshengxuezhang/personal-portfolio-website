import { Localized } from '../../i18n/Language'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import styles from './SlideUpCard.module.css'

// SlideUpCard —— 从屏幕底部缓慢弹出的卡片（用于点击爱好图标后展示大图，如「猫-1.webp」）。
// 卡片右上角自带「×」关闭按钮；点击卡片外遮罩或「×」均可关闭，卡片缓慢收回屏幕底部。
// 每次弹出时卡片随机向左右旋转 10°。卡片水平中心位置由 centerX 指定（默认 50% 居中）。
export default function SlideUpCard({ open, onClose, image, alt = '', closeLabel = 'Close', centerX = '50%' }) {
  // 每次打开时随机选择旋转方向（±10°）
  const [rotate, setRotate] = useState(0)

  useEffect(() => {
    if (open) setRotate((Math.random() < 0.5 ? -1 : 1) * 10)
  }, [open])

  return (
    <Localized>{(<div style={{ display: 'contents', pointerEvents: open ? 'auto' : 'none' }}>
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.overlay}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <div className={styles.stage} style={{ left: centerX }}>
            <motion.div
              className={styles.card}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: '110vh', rotate: 0 }}
              animate={{ y: 0, rotate }}
              exit={{ y: '110vh', rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <img className={styles.image} src={image} alt={alt} draggable={false} />
              <button className={styles.close} type="button" onClick={onClose} aria-label={closeLabel}>
                ×
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </div>)}</Localized>
  )
}

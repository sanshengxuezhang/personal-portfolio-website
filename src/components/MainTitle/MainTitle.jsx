import { lazy, Suspense } from 'react'
const ASCIIText = lazy(() => import('../ASCIIText/ASCIIText'))
import styles from './MainTitle.module.css'
import useMobileLayout from '../../hooks/useMobileLayout'

export default function MainTitle() {
  const mobile = useMobileLayout()
  if (mobile) return <div className={`${styles.title} ${styles.mobileTitle}`} data-title><span>PORTFOLIO</span><p>VISUAL DESIGN / SANSHENG</p></div>
  return (
    <div className={styles.title} data-title>
      <div className={styles.entrance}>
        <Suspense fallback={null}>
        <ASCIIText
          text="PORTFOLIO"
          enableWaves={true}
          asciiFontSize={7}
          planeBaseHeight={14}
        />
        </Suspense>
      </div>
    </div>
  )
}

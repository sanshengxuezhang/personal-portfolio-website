import NavMenu from '../NavMenu/NavMenu'
import TopBarControls from '../TopBarControls/TopBarControls'
import styles from './MobileHeader.module.css'

export default function MobileHeader({ activeItem, onHome, onBack, onWork, onNavigate, audioOn, onToggleAudio }) {
  return (
    <header className={styles.header} data-mobile-header="">
      <div className={styles.row}>
        {onBack && <button className={styles.back} onClick={onBack} aria-label="返回上一页">←</button>}
        <button className={styles.brand} onClick={onHome} aria-label="三生，返回首页">SANSHENG<span>三生 / PORTFOLIO</span></button>
        <TopBarControls audioOn={audioOn} onToggleAudio={onToggleAudio} audioClassName={styles.audio} emailClassName={styles.email} showCopyHint={false} />
      </div>
      <NavMenu className={styles.nav} activeItem={activeItem} onWork={onWork} onNavigate={onNavigate} hoverEnabled={false} />
    </header>
  )
}

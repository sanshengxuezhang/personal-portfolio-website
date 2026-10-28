import CardSwap from '../CardSwap/CardSwap'
import BackButton from '../BackButton/BackButton'
import TopBarControls from '../TopBarControls/TopBarControls'
import styles from './SectionTopBar.module.css'
import useMobileLayout from '../../hooks/useMobileLayout'

// 子页面（左侧菜单板块：ABOUT / PLAYGROUND / CONTACT）公共覆盖层：
// 顶部栏（左上角卡片 + 返回键 + 音乐开关 + 邮箱）+ 左侧标签（Launch / Scroll），
// 位置与作品主界面保持一致。
export default function SectionTopBar({ onBack, onHome, audioOn, onToggleAudio, leftLabel = 'WORK' }) {
  const mobile = useMobileLayout()
  if (mobile) return null
  return (
    <header className={styles.header} data-desktop-header="">
      {/* 左上角卡片：滚轮驱动两卡 3D 循环换位；悬浮切蓝色、单击返回 hero */}
      <CardSwap
        className={styles.card}
        cards={['/卡片/卡片.webp', '/卡片/卡片-1.webp']}
        hoverCards={['/卡片/卡片-人物-蓝.webp', '/卡片/卡片-文字-蓝.webp']}
        onClick={onHome}
      />
      <BackButton className={styles.back} onClick={onBack} />
      <TopBarControls
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        audioClassName={styles.audio}
        emailClassName={styles.email}
      />
      {/* 左侧标签：与主页面一致（Launch 垂直居中、Scroll 底部）；文案可由子页面覆盖 */}
      <span className={styles.launch}>{leftLabel}</span>
      <span className={styles.scroll}>Scroll</span>
    </header>
  )
}

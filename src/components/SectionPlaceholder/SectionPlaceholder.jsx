import { Localized } from '../../i18n/Language'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import styles from './SectionPlaceholder.module.css'

// 左侧菜单进入的占位新界面：顶部栏（与主页一致）+ 居中提示。
export default function SectionPlaceholder({ section, onBack, onHome, audioOn, onToggleAudio }) {
  return (
    <Localized>{(<div className={styles.wrap} data-page="section">
      <SectionTopBar onBack={onBack} onHome={onHome} audioOn={audioOn} onToggleAudio={onToggleAudio} leftLabel={section} />
      <div className={styles.note}>{`新界面「${section}」——待开发`}</div>
    </div>)}</Localized>
  )
}

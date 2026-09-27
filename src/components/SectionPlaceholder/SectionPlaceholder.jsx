import BackButton from '../BackButton/BackButton'
import styles from './SectionPlaceholder.module.css'

// 左侧菜单进入的占位新界面：内容暂未实现，先显示标题 + 返回键。
export default function SectionPlaceholder({ section, onBack }) {
  return (
    <div className={styles.wrap}>
      <BackButton className={styles.backButton} onClick={onBack} />
      <div className={styles.note}>{`新界面「${section}」——待开发`}</div>
    </div>
  )
}

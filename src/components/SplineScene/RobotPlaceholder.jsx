import { Localized } from '../../i18n/Language'
import styles from './SplineScene.module.css'

export default function RobotPlaceholder() {
  return <Localized>{(<img className={styles.placeholder} src="/robot/robot-loading.4bc43860ff59.webp" alt="橙黄色三生机器人" fetchPriority="high" draggable={false} />)}</Localized>
}

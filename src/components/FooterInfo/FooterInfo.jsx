import { Localized } from '../../i18n/Language'
import { forwardRef } from 'react'
import styles from './FooterInfo.module.css'

/**
 * Bottom footer bar — two text elements at opposite sides.
 *
 * Figma specs:
 *   "个人作品集" (node 93:78):
 *     x=111, y=2070 (rel: x=111, y=952), 24px Arial Regular, white, LEFT
 *   "2015-2026" (node 93:79):
 *     x=1672, y=2070 (rel: x=1672, y=952), 24px Arial Regular, white, RIGHT
 */
const FooterInfo = forwardRef(function FooterInfo(_props, ref) {
  return (
    <Localized>{(<div ref={ref} className={styles.footer}>
      <span className={styles.left}>个人作品集</span>
      <a className={styles.icp} href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">湘ICP备2026048639号-1</a>
      <span className={styles.right}>2015-2026</span>
    </div>)}</Localized>
  )
})

export default FooterInfo

import { Localized } from '../../i18n/Language'
import styles from './BackButton.module.css'

// 返回键公共控件：左箭头。视觉样式在 BackButton.module.css，位置由父级通过 className 注入。
export default function BackButton({ className = '', onClick }) {
  return (
    <Localized>{(<button
      type="button"
      className={`${styles.button} ${className}`}
      onClick={onClick}
      title="返回"
      aria-label="返回"
    >
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
    </button>)}</Localized>
  )
}

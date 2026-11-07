import { Localized } from '../../i18n/Language'
import { useRef, useState } from 'react'
import styles from './TopBarControls.module.css'

const EMAIL = '1041228722sc@gmail.com'

// 顶部栏公共控件：音乐开关 + 邮箱复制。
// 视觉样式在 TopBarControls.module.css，位置由父级通过 audioClassName / emailClassName 注入。
// showCopyHint：邮箱前是否显示“点击复制/已复制”提示（hero 页关闭，其余页面开启）。
export default function TopBarControls({ audioOn, onToggleAudio, audioClassName = '', emailClassName = '', showCopyHint = true }) {
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(null)

  // 点击复制邮箱，短暂提示“已复制”。
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = EMAIL
      ta.style.position = 'fixed'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Localized>{(<>
      <button
        type="button"
        className={`${styles.audioToggle} ${audioClassName}`}
        data-audio-toggle=""
        onClick={onToggleAudio}
        aria-pressed={audioOn}
        title={audioOn ? '关闭音乐' : '开启音乐'}
      >
        <svg className={styles.audioIcon} viewBox="0 0 24 24" aria-hidden="true" fill="none"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          {audioOn
            ? <><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></>
            : <path d="m16 9 5 6m0-6-5 6" />}
        </svg>
        <span lang="en" className={styles.audioState}>{audioOn ? 'On' : 'Off'}</span>
        {audioOn ? (
          <svg className={styles.audioWave} viewBox="0 0 18 12" aria-hidden="true"
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1,6 5,2 9,10 13,4 17,6" />
          </svg>
        ) : (
          <span className={styles.audioState} aria-hidden="true">—</span>
        )}
      </button>
      <button
        type="button"
        className={`${styles.email} ${emailClassName}`}
        data-email-control=""
        onClick={copyEmail}
        title="点击复制邮箱"
      >
        {showCopyHint && <span className={styles.copyHint}>{copied ? '已复制' : '点击复制'}</span>}
        <span className={styles.emailText}>{copied && !showCopyHint ? '已复制' : EMAIL}</span>
      </button>
    </>)}</Localized>
  )
}

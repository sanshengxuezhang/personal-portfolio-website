import { LanguageToggle } from '../../i18n/Language'
import { Localized } from '../../i18n/Language'
import { useContext, useState } from 'react'
import { ContactActiveContext } from '../NavMenu/NavMenu'
import styles from './MobileHeader.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']
const warmContact = () => { import('../LanyardBadge/LanyardBadge').catch(() => {}) }

// 手机端顶栏：左侧双横线按钮（展开后变 ×）、中间品牌 logo、右侧音乐开关（子页面再加返回）。
// 菜单默认收起，点双横线后在当前页浮出，四个项目按原设计的竖排排列。
export default function MobileHeader({ activeItem = 'WORK', onHome, onBack, onWork, onNavigate, audioOn = false, onToggleAudio, showLanguageToggle = true }) {
  const [open, setOpen] = useState(false)
  const contactActive = useContext(ContactActiveContext)
  const currentItem = contactActive ? 'CONTACT' : activeItem

  const close = () => setOpen(false)
  const select = (item) => {
    close()
    if (item === 'WORK') {
      onWork?.()
      return
    }
    onNavigate?.(item)
  }

  return (
    <Localized>{(<>
      <header className={styles.header} data-mobile-header="">
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? '关闭菜单' : '打开菜单'}
          aria-expanded={open}
          data-menu-toggle={open ? 'open' : 'closed'}
        >
          <span className={styles.lines} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={styles.logoButton}
          onClick={() => { close(); onHome?.() }}
          aria-label="三生，返回首页"
        >
          <img className={styles.logo} src="/三生logo-手机.webp" alt="SANSHENG" draggable="false" />
        </button>

        <div className={styles.right}>
          <button
            type="button"
            className={styles.audio}
            onClick={onToggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? '关闭音乐' : '开启音乐'}
            data-audio-toggle=""
          >
            <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2.5 5.8h3L9.5 3v10L5.5 10.2h-3z" />
              {audioOn
                ? <><path d="M12.5 5.6a3.6 3.6 0 0 1 0 4.8" /><path d="M15.2 3.4a7 7 0 0 1 0 9.2" /></>
                : <path d="M12.8 6.2l4.4 3.6M17.2 6.2l-4.4 3.6" />}
            </svg>
          </button>
          {onBack && (
            <button type="button" className={styles.back} onClick={() => { close(); onBack() }} aria-label="返回上一页">←</button>
          )}
        </div>
      </header>

      {open && (
        <div className={styles.sheet} data-mobile-menu="" onClick={close}>
          {showLanguageToggle && <LanguageToggle className="language-toggle--mobile" />}
          <nav className={styles.nav} onClick={(e) => e.stopPropagation()}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item}
                className={`${styles.link} ${item === currentItem ? styles.linkActive : ''}`}
                href="#"
                data-nav={item}
                data-contact={item === 'CONTACT' ? '' : undefined}
                aria-current={item === currentItem ? 'page' : undefined}
                onPointerDown={() => { if (item === 'CONTACT') warmContact() }}
                onClick={(e) => { e.preventDefault(); select(item) }}
              >
                {item}
              </a>
            ))}
          </nav>
        </div>
      )}
    </>)}</Localized>
  )
}

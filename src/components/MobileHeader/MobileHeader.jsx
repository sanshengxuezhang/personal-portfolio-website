import { useContext, useState } from 'react'
import { ContactActiveContext } from '../NavMenu/NavMenu'
import styles from './MobileHeader.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']
const warmContact = () => { import('../LanyardBadge/LanyardBadge').catch(() => {}) }

// 手机端顶栏：左侧双横线按钮（展开后变 ×）、中间品牌 logo、右侧返回（仅子页面）。
// 菜单默认收起，点双横线后全屏铺开，四个项目按原设计的竖排排列。
export default function MobileHeader({ activeItem = 'WORK', onHome, onBack, onWork, onNavigate }) {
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
    <>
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

        {onBack ? (
          <button type="button" className={styles.back} onClick={() => { close(); onBack() }} aria-label="返回上一页">←</button>
        ) : <span className={styles.spacer} aria-hidden="true" />}
      </header>

      {open && (
        <div className={styles.sheet} data-mobile-menu="" onClick={close}>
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
    </>
  )
}

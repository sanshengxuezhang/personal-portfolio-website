import { Localized } from '../../i18n/Language'
import { createContext, useContext, useState } from 'react'
import styles from './NavMenu.module.css'

const warmContact = () => { import('../LanyardBadge/LanyardBadge').catch(() => {}) }

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']
export const ContactActiveContext = createContext(false)
export const NavTransitionContext = createContext(null)

// 左侧导航菜单（返回键下方）：
// 默认激活 WORK（白色 + 箭头）；悬浮导航栏时激活项切换为所悬浮项，
// 其余项变灰 + 高斯模糊；鼠标移开恢复默认。
// 点击进入对应新界面；WORK 不导航（主界面本身即 WORK 页面），
// 但若父级传了 onWork（如 hero 开场页），点击 WORK 直接进入主界面。
export default function NavMenu({ className = '', onNavigate, onWork, activeItem = 'WORK', hoverEnabled = true }) {
  const [hoveredItem, setHoveredItem] = useState(null)
  const contactActive = useContext(ContactActiveContext)
  const transitionItem = useContext(NavTransitionContext)
  const currentItem = transitionItem ?? (contactActive ? 'CONTACT' : activeItem)
  const focusedItem = transitionItem ?? (hoverEnabled ? hoveredItem : null)
  const highlightedItem = focusedItem ?? currentItem

  return (
    <Localized>{(<nav
      data-site-nav=""
      className={`${styles.menu} ${className}`}
      onMouseLeave={() => setHoveredItem(null)}
    >
      {NAV_ITEMS.map((item) => (
        <a
          key={item}
          className={`${styles.link} ${item === highlightedItem ? styles.linkActive : ''} ${focusedItem && item !== highlightedItem ? styles.linkBlur : ''}`}
          onMouseEnter={() => { if (hoverEnabled) setHoveredItem(item); if (hoverEnabled && item === 'CONTACT') warmContact() }}
          onFocus={() => { if (item === 'CONTACT') warmContact() }}
          aria-current={item === currentItem ? 'page' : undefined}
          href="#"
          data-nav={item}
          data-contact={item === 'CONTACT' ? '' : undefined}
          onClick={(e) => {
            e.preventDefault()
            setHoveredItem(null)
            if (item === 'WORK') {
              onWork?.()
              return
            }
            onNavigate?.(item)
          }}
        >
          {item}
        </a>
      ))}
    </nav>)}</Localized>
  )
}

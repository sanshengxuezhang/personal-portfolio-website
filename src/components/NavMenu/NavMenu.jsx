import { useState } from 'react'
import styles from './NavMenu.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']

// 左侧导航菜单（返回键下方）：
// 默认激活 WORK（白色 + 箭头）；悬浮导航栏时激活项切换为所悬浮项，
// 其余项变灰 + 高斯模糊；鼠标移开恢复默认。
// 点击进入对应新界面；WORK 不导航（主界面本身即 WORK 页面），
// 但若父级传了 onWork（如 hero 开场页），点击 WORK 直接进入主界面。
export default function NavMenu({ className = '', onNavigate, onWork }) {
  const [activeNav, setActiveNav] = useState(0)
  const [hovering, setHovering] = useState(false)

  return (
    <nav
      className={`${styles.menu} ${className}`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => {
        setHovering(false)
        setActiveNav(0)
      }}
    >
      {NAV_ITEMS.map((item, i) => (
        <a
          key={item}
          className={`${styles.link} ${i === activeNav ? styles.linkActive : ''} ${hovering && i !== activeNav ? styles.linkBlur : ''}`}
          href="#"
          data-contact={item === 'CONTACT' ? '' : undefined}
          onMouseEnter={() => setActiveNav(i)}
          onClick={(e) => {
            e.preventDefault()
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
    </nav>
  )
}

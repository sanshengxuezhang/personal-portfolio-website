import styles from './ProjectShowcase.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']

export default function TextOverlay({ projects, activeIndex }) {
  const project = projects[activeIndex]

  return (
    <div className={styles.overlay}>
      {/* 顶部栏 */}
      <span className={styles.menu}>Menu</span>
      <span className={styles.audioOff}>
        Audio <span className={styles.audioOffOn}>Off —</span>
      </span>
      <span className={styles.email}>1041228722sc@gmail.com</span>

      {/* 左侧导航 */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map((item, i) => (
          <a
            key={item}
            className={`${styles.navLink} ${i === 0 ? styles.navLinkActive : ''}`}
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            {i === 0 ? `→${item}` : item}
          </a>
        ))}
      </nav>

      {/* 右上 Cases */}
      <h1 className={styles.casesTitle}>Cases</h1>

      {/* 左侧日期 */}
      <span className={styles.date}>October 5, 2025</span>

      {/* 左下大序号 */}
      <span className={styles.index}>{String(activeIndex + 1).padStart(2, '0')}</span>

      {/* 右侧项目详情 */}
      <div className={styles.projectInfo}>
        <span className={styles.projectSubtitle}>{project.subtitle}</span>
        <h2 className={styles.projectTitle}>{project.title}</h2>
        <span className={styles.divider} aria-hidden="true" />
        <p className={styles.projectDescription}>{project.description}</p>
      </div>

      {/* 右下作品列表 */}
      <ul className={styles.productList}>
        {projects.map((p, i) => (
          <li key={p.id} className={i === activeIndex ? styles.productActive : ''}>
            {p.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

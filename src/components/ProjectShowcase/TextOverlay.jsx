import styles from './ProjectShowcase.module.css'

const NAV_ITEMS = ['WORK', 'ABOUT', 'PLAYGROUND', 'CONTACT']

export default function TextOverlay({ project, index }) {
  return (
    <div className={styles.overlay}>
      <nav className={styles.nav}>
        <span className={styles.navMeta}>Menu</span>
        <span className={styles.navMeta}>Audio Off —</span>
        {NAV_ITEMS.map((item) => (
          <a key={item} className={styles.navLink} href="#" onClick={(e) => e.preventDefault()}>
            {item}
          </a>
        ))}
      </nav>

      <h1 className={styles.casesTitle}>Cases</h1>

      <div className={styles.projectInfo}>
        <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
        <h2 className={styles.projectTitle}>{project.title}</h2>
        <span className={styles.projectSubtitle}>{project.subtitle}</span>
        <p className={styles.projectDescription}>{project.description}</p>
      </div>

      <footer className={styles.meta}>
        <span className={styles.date}>October 5, 2025</span>
        <span className={styles.email}>1041228722sc@gmail.com</span>
      </footer>
    </div>
  )
}

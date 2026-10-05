import BackButton from '../BackButton/BackButton'
import styles from './AboutPage.module.css'

// ABOUT 页面：全屏黑底 + 返回键 + 个人介绍长图（纵向滚动）。
export default function AboutPage({ onBack }) {
  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <BackButton className={styles.back} onClick={onBack} />
      </header>
      <main className={styles.body}>
        <img src="/个人介绍.webp" alt="个人介绍" className={styles.image} draggable={false} />
      </main>
    </section>
  )
}

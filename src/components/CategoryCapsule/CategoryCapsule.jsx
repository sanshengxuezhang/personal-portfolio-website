import styles from './CategoryCapsule.module.css'

export default function CategoryCapsule({ label }) {
  return (
    <div className={styles.capsule} role="group" aria-label={label}>
      <div className={styles.artwork} aria-hidden="true">
        <img src="/playground-categories/capsule.webp" alt="" draggable={false} />
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  )
}

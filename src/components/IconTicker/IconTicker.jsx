import styles from './IconTicker.module.css'

const ICONS = Array.from({ length: 13 }, (_, i) => `/icon/${i + 1}.webp`)
const DUPLICATED = [...ICONS, ...ICONS]

export default function IconTicker() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.track}>
        {DUPLICATED.map((src, i) => (
          <img
            key={i}
            className={styles.icon}
            src={src}
            alt=""
            style={i % 13 === 12 ? { width: '3.36vw' } : undefined}
          />
        ))}
      </div>
    </div>
  )
}

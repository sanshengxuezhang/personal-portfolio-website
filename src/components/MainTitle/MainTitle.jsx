import TextPressure from '../TextPressure/TextPressure'
import styles from './MainTitle.module.css'

export default function MainTitle() {
  return (
    <div className={styles.title} data-title>
      <div className={styles.entrance}>
        <TextPressure
          text="PORTFOLIO"
          flex={true}
          alpha={false}
          stroke={false}
          width={true}
          weight={true}
          italic={true}
          textColor="#ffffff"
          minFontSize={36}
        />
      </div>
    </div>
  )
}

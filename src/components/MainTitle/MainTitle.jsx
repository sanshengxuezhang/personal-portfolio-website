import ASCIIText from '../ASCIIText/ASCIIText'
import styles from './MainTitle.module.css'

export default function MainTitle() {
  return (
    <div className={styles.title} data-title>
      <div className={styles.entrance}>
        <ASCIIText
          text="PORTFOLIO"
          enableWaves={true}
          asciiFontSize={7}
          planeBaseHeight={14}
        />
      </div>
    </div>
  )
}

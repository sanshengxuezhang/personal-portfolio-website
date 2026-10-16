import { useEffect, useState } from 'react'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import AccordionGallery from '../AccordionGallery/AccordionGallery'
import SplineScene from '../SplineScene/SplineScene'
import PhotoWall from '../PhotoWall/PhotoWall'
import categoryImages from '../PhotoWall/categoryImages.json'
import galleryCovers from './covers.json'
import styles from './PlaygroundPage.module.css'

const ITEMS = galleryCovers.map((item) => ({ ...item, image: item.thumbnail || item.img }))

export default function PlaygroundPage({ active = true, sceneActive = active, onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const [category, setCategory] = useState(null)
  useEffect(() => { if (!active) setCategory(null) }, [active])
  const handleNavigate = (item) => {
    if (item !== 'CONTACT') setCategory(null)
    onNavigate(item)
  }

  return (
    <section className={styles.page}>
      <div className={styles.robot} style={{ visibility: active && !category ? 'visible' : 'hidden' }} inert={!active || !!category}>
        <SplineScene scene="/robot/scene.splinecode" zoom={1.65} active={sceneActive && !category} />
      </div>
      <SectionTopBar
        onBack={category ? () => setCategory(null) : onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel={category ? '' : 'PLAYGROUND'}
      />
      <NavMenu className={styles.nav} onNavigate={handleNavigate} onWork={onBack} />
      {category === '工作图片' ? <PhotoWall key={category} className={styles.categoryEnter} /> : categoryImages[category] ? (
        <PhotoWall key={category} className={styles.categoryEnter} items={categoryImages[category]} showIntro={false} />
      ) : category ? (
        <main key={category} className={`${styles.categoryPage} ${styles.categoryEnter}`}><h1>{category}</h1></main>
      ) : <div className={styles.scroll}>
        <div className={styles.gallery}>
          <AccordionGallery items={ITEMS} defaultIndex={0} expandRatio={0.52} trigger="hover" grayscale={false} entranceActive={active} tilt={0} height={540} onItemClick={(item) => setCategory(item.label)} />
        </div>
      </div>}
    </section>
  )
}

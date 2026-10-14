import { useState } from 'react'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import AccordionGallery from '../AccordionGallery/AccordionGallery'
import SplineScene from '../SplineScene/SplineScene'
import PhotoWall from '../PhotoWall/PhotoWall'
import styles from './PlaygroundPage.module.css'

const ITEMS = [
  { image: '/Playground/渲染拍摄/H26 (11).webp', label: '工作图片', description: '渲染/拍摄/AIGC', link: '#' },
  { image: '/Playground/品牌包装.webp', label: '品牌/包装', link: '#' },
  { image: '/Playground/TVC短视频.webp', label: 'TVC/短视频', link: '#' },
  { image: '/Playground/AI视频.webp', label: 'AI视频', link: '#' },
  { image: '/Playground/插画摄影.webp', label: '插画/摄影', link: '#' },
]

export default function PlaygroundPage({ onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const [category, setCategory] = useState(null)
  const handleNavigate = (item) => {
    if (item !== 'CONTACT') setCategory(null)
    onNavigate(item)
  }

  return (
    <section className={styles.page}>
      {!category && <div className={styles.robot}>
        <SplineScene scene="/robot/scene.splinecode" zoom={1.65} />
      </div>}
      <SectionTopBar
        onBack={category ? () => setCategory(null) : onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel={category ? '' : 'PLAYGROUND'}
      />
      <NavMenu className={styles.nav} onNavigate={handleNavigate} onWork={onBack} />
      {category === '工作图片' ? <PhotoWall /> : category ? (
        <main className={styles.categoryPage}><h1>{category}</h1></main>
      ) : <div className={styles.scroll}>
        <div className={styles.gallery}>
          <AccordionGallery items={ITEMS} defaultIndex={0} expandRatio={0.52} trigger="hover" grayscale={false} tilt={0} height={540} onItemClick={(item) => setCategory(item.label)} />
        </div>
      </div>}
    </section>
  )
}

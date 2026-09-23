import { useEffect, useRef, useState } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import OrbitImages from './components/OrbitImages/OrbitImages'
import CoreCompetency from './components/CoreCompetency/CoreCompetency'
import useVideoScroll from './hooks/useVideoScroll'

const ORBIT_ICONS = Array.from({ length: 13 }, (_, i) => `/icon/${i + 1}.png`)

function App() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [orbitVisible, setOrbitVisible] = useState(false)
  useVideoScroll(videoRef)

  // Show orbit icons when scrolled past hero
  useEffect(() => {
    const check = () => setOrbitVisible(document.body.classList.contains('scrollable'))
    check()
    const observer = new MutationObserver(check)
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    window.addEventListener('scroll', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', check)
    }
  }, [])

  useEffect(() => {
    const audio = new Audio('/bgm.mp3')
    audioRef.current = audio
    audio.volume = 0
    audio.loop = true

    const tryPlay = () => {
      if (audio.paused) {
        audio.play().then(() => { console.log('Audio playing') }).catch(() => {})
      }
    }
    tryPlay()
    const events = ['click', 'wheel', 'touchstart', 'keydown']
    events.forEach((e) => window.addEventListener(e, tryPlay, { once: true }))
    return () => {
      audio.pause()
      audio.src = ''
      events.forEach((e) => window.removeEventListener(e, tryPlay))
    }
  }, [])

  return (
    <div style={{ background: '#000', overflowX: 'hidden' }}>
      <HeroPage videoRef={videoRef} />

      {/* Astronaut background section */}
      <div style={{
        width: 'min(100vw, calc(100dvh * 16 / 9))',
        margin: '-250px auto 0 auto',
        position: 'relative',
        zIndex: 1,
        transform: 'translateX(16.3px)',
      }}>
        <img src="/宇航员-5.png" alt="" style={{ width: '100%', display: 'block' }} />
        <img src="/宇航员-头盔.png" alt="" style={{ position: 'absolute', top: 0, left: 0, width: '100%', display: 'block', zIndex: 2 }} />

        {/* Orbit — absolute overlay */}
        <div style={{
          position: 'absolute',
          top: '-290px',
          left: 0, right: 0,
          zIndex: 10,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          opacity: orbitVisible ? 1 : 0,
          transition: 'opacity 0.6s ease',
        }}>
          <div style={{ maxWidth: '1200px', width: '100%' }}>
            <OrbitImages
              images={ORBIT_ICONS}
              shape="ellipse"
              radiusX={2400} radiusY={150} baseWidth={5000}
              duration={20} itemSize={180}
              responsive={true} width="100%" height="auto"
              rotation={14}
              showPath={true} pathColor="rgba(128,128,128,0.5)" pathWidth={1}
            />
          </div>
        </div>

        {/* Core Competency — overlay */}
        <div style={{
          position: 'absolute',
          top: '360px',
          left: 0, right: 0,
          zIndex: 5,
        }}>
          <CoreCompetency />
        </div>
      </div>
    </div>
  )
}

export default App

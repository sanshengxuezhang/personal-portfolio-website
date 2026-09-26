import { useEffect, useRef } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import useVideoScroll from './hooks/useVideoScroll'

function App() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  useVideoScroll(videoRef)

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
    </div>
  )
}

export default App

import { useEffect, useRef, useState } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import ProjectShowcase from './components/ProjectShowcase/ProjectShowcase'
import useVideoScroll from './hooks/useVideoScroll'

const FADE_MS = 800

function App() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('intro')
  const [heroGone, setHeroGone] = useState(false)

  useVideoScroll(videoRef, {
    onEnd: () => setPhase('showcase'),
  })

  // 进入主界面后，淡出 hero，FADE_MS 后卸载以释放视频资源。
  useEffect(() => {
    if (phase !== 'showcase') return
    const t = setTimeout(() => setHeroGone(true), FADE_MS)
    return () => clearTimeout(t)
  }, [phase])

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
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        background: '#000',
        overflow: 'hidden',
      }}
    >
      {!heroGone && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: phase === 'showcase' ? 0 : 1,
            transition: `opacity ${FADE_MS}ms ease`,
            pointerEvents: phase === 'showcase' ? 'none' : 'auto',
          }}
        >
          <HeroPage videoRef={videoRef} />
        </div>
      )}

      {phase === 'showcase' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1,
            animation: `showcaseFadeIn ${FADE_MS}ms ease`,
          }}
        >
          <ProjectShowcase />
        </div>
      )}
    </div>
  )
}

export default App

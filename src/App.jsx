import { useEffect, useRef, useState } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import ProjectShowcase from './components/ProjectShowcase/ProjectShowcase'
import ProjectDetail from './components/ProjectDetail/ProjectDetail'
import SectionPlaceholder from './components/SectionPlaceholder/SectionPlaceholder'
import useVideoScroll from './hooks/useVideoScroll'
import { PROJECTS } from './data/projects'

const FADE_MS = 800

function App() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('intro')
  const [heroGone, setHeroGone] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [lastCardIndex, setLastCardIndex] = useState(null) // 返回主界面时恢复到该卡片
  const [audioOn, setAudioOn] = useState(true)
  const [introKey, setIntroKey] = useState(0)
  const [menuSection, setMenuSection] = useState(null) // 左侧菜单进入的新界面（暂未实现）
  const audioOnRef = useRef(audioOn) // 最新开关状态，供首次交互解锁时读取，避免闭包捕获旧值
  audioOnRef.current = audioOn

  useVideoScroll(
    videoRef,
    { onEnd: () => setPhase('showcase'), disabled: phase !== 'intro' },
    introKey,
  )

  // 进入主界面后，淡出 hero，FADE_MS 后卸载以释放视频资源。
  useEffect(() => {
    if (phase !== 'showcase') return
    const t = setTimeout(() => setHeroGone(true), FADE_MS)
    return () => clearTimeout(t)
  }, [phase])

  // 背景音乐：网站打开即自动播放（用于开场背景视频页）。
  // 浏览器禁止带声音的自动播放，故先用静音自动播放，首次交互时解除静音出声。
  useEffect(() => {
    const audio = new Audio('/bgm.mp3')
    audioRef.current = audio
    audio.loop = true
    audio.volume = 0.6
    audio.muted = true // 静音状态下先自动播放，绕过浏览器自动播放限制

    audio.play().catch(() => {})

    // 首次交互解锁出声：取消静音；只有开关仍为 ON 时才真正播放。原来这里无条件地
    // play()，会在开关已切到 OFF 时把音乐重新拉起（“off 却还在响”的根因）。
    const unlock = () => {
      audio.muted = false
      if (audioOnRef.current) audio.play().catch(() => {})
    }
    const events = ['pointerdown', 'click', 'wheel', 'touchstart', 'keydown']
    events.forEach((e) => window.addEventListener(e, unlock, { once: true }))

    return () => {
      audio.pause()
      audio.src = ''
      events.forEach((e) => window.removeEventListener(e, unlock))
    }
  }, [])

  // 跟随开关状态播放 / 暂停。
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audioOn) audio.play().catch(() => {})
    else audio.pause()
  }, [audioOn])

  // 背景音乐开关。
  const toggleAudio = () => setAudioOn((v) => !v)
  // 直接设为开/关（供详情页视频播放时暂停/恢复背景音乐）。
  const setAudio = (on) => setAudioOn(on)

  // 返回开场页（首页）：重置开场视频并回到 intro 阶段。
  const goHome = () => {
    setSelectedProjectId(null)
    setLastCardIndex(null) // 回到开场页后，下次进入主界面重新入场
    setHeroGone(false)
    setIntroKey((k) => k + 1)
    setPhase('intro')
  }

  // 点击卡片 → 进入项目详情页；返回 → 回到作品主界面。
  const openProject = (id, index) => {
    setLastCardIndex(index)
    setSelectedProjectId(id)
    setPhase('detail')
  }

  const closeProject = () => {
    setSelectedProjectId(null)
    setPhase('showcase')
  }

  // 左侧菜单：单击进入新界面（新界面暂未实现，先占位）。
  const openMenuSection = (item) => {
    setMenuSection(item)
    setPhase('section')
  }

  // 关闭占位新界面，返回作品主界面。
  const closeSection = () => {
    setMenuSection(null)
    setPhase('showcase')
  }

  // hero 开场页点击 WORK 菜单 → 直接进入作品主界面。
  const goShowcase = () => setPhase('showcase')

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
          <HeroPage videoRef={videoRef} audioOn={audioOn} onToggleAudio={toggleAudio} onNavigate={openMenuSection} onWork={goShowcase} />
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
          <ProjectShowcase initialIndex={lastCardIndex} onOpenProject={openProject} onBack={goHome} onNavigate={openMenuSection} audioOn={audioOn} onToggleAudio={toggleAudio} />
        </div>
      )}

      {phase === 'detail' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            animation: `showcaseFadeIn 400ms ease`,
          }}
        >
          <ProjectDetail
            project={PROJECTS.find((p) => p.id === selectedProjectId)}
            onBack={closeProject}
            onHome={goHome}
            audioOn={audioOn}
            onToggleAudio={toggleAudio}
            onSetAudio={setAudio}
            onNavigate={openMenuSection}
          />
        </div>
      )}

      {phase === 'section' && (
        <SectionPlaceholder section={menuSection} onBack={closeSection} />
      )}
    </div>
  )
}

export default App

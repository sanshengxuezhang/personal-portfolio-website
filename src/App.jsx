import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import HeroPage from './components/HeroPage/HeroPage'
import ProjectShowcase from './components/ProjectShowcase/ProjectShowcase'
const ProjectDetail = lazy(() => import('./components/ProjectDetail/ProjectDetail'))
import SectionPlaceholder from './components/SectionPlaceholder/SectionPlaceholder'
const AboutPage = lazy(() => import('./components/AboutPage/AboutPage'))
const PlaygroundPage = lazy(() => import('./components/PlaygroundPage/PlaygroundPage'))
import { ContactActiveContext } from './components/NavMenu/NavMenu'
import { preserveCardSwapOrientation } from './components/CardSwap/CardSwap'
import useVideoScroll from './hooks/useVideoScroll'
import usePageVisible from './hooks/usePageVisible'
import { PROJECTS } from './data/projects'
import styles from './App.module.css'

const LanyardBadge = lazy(() => import('./components/LanyardBadge/LanyardBadge'))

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
  const [badgeVisible, setBadgeVisible] = useState(false) // 3D 工牌是否下落（单击 CONTACT 切换）
  const [badgeMounted, setBadgeMounted] = useState(false)
  const pageVisible = usePageVisible()
  const [robotWarm, setRobotWarm] = useState(false)
  const [introReady, setIntroReady] = useState(false)
  const playgroundActive = phase === 'section' && menuSection === 'PLAYGROUND'
  useEffect(() => {
    if (!introReady) return
    import('./components/ProjectShowcase/gl/scene.js').catch(() => {})
    const images = PROJECTS.map(p => {
      const img = new Image()
      img.fetchPriority = 'low'
      img.src = p.image
      return img
    })
    return () => { images.length = 0 }
  }, [introReady])
  const audioOnRef = useRef(audioOn) // 最新开关状态，供首次交互解锁时读取，避免闭包捕获旧值
  audioOnRef.current = audioOn

  useVideoScroll(
    videoRef,
    { onEnd: () => setPhase('showcase'), disabled: phase !== 'intro' || !introReady },
    introKey,
  )

  // 进入主界面后立即卸载 hero 以释放视频资源（直接进入，不做渐隐过渡）。
  useEffect(() => {
    if (phase !== 'showcase') return
    setHeroGone(true)
  }, [phase])

  // 背景音乐：网站打开即自动播放（用于开场背景视频页）。
  // 浏览器禁止带声音的自动播放，故先用静音自动播放，首次交互时解除静音出声。
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'none'
    audioRef.current = audio
    audio.loop = true
    audio.volume = 0 // 开发期间暂时静音；项目结束恢复为 0.6。
    audio.muted = true // 静音状态下先自动播放，绕过浏览器自动播放限制

    if (audio.volume > 0) {
      if (!audio.src) audio.src = '/bgm.mp3'
      audio.play().catch(() => {})
    }

    // 首次交互解锁出声：取消静音；只有开关仍为 ON 时才真正播放。原来这里无条件地
    // play()，会在开关已切到 OFF 时把音乐重新拉起（“off 却还在响”的根因）。
    const unlock = () => {
      audio.muted = false
      if (audioOnRef.current && audio.volume > 0) {
        if (!audio.src) audio.src = '/bgm.mp3'
        audio.play().catch(() => {})
      }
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
    if (audioOn && audio.volume > 0) {
      if (!audio.src) audio.src = '/bgm.mp3'
      audio.play().catch(() => {})
    }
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
    setBadgeVisible(false) // 回到开场页，收起工牌
    setBadgeMounted(false)
    setIntroKey((k) => k + 1)
    setIntroReady(false)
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
  // CONTACT 例外：不再进入占位页，改为切换 3D 工牌下落/收起。
  const openMenuSection = (item) => {
    if (item === 'PLAYGROUND') { preserveCardSwapOrientation(); setRobotWarm(true) }
    if (item === 'CONTACT') {
      setBadgeMounted(true)
      setBadgeVisible((v) => !v)
      return
    }
    setMenuSection(item)
    setPhase('section')
  }

  // 工牌下落可见时，点击工牌以外的区域（除 CONTACT 菜单外）收起工牌
  useEffect(() => {
    if (!badgeVisible) return
    const handlePointerDown = (e) => {
      if (e.target.closest?.('[data-badge]')) return // 工牌内部
      if (e.target.closest?.('[data-contact]')) return // CONTACT 菜单
      setBadgeVisible(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [badgeVisible])

  // 关闭占位新界面，返回作品主界面。
  const closeSection = () => {
    setMenuSection(null)
    setPhase('showcase')
  }

  return (
    <ContactActiveContext.Provider value={badgeVisible}>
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
            pointerEvents: phase === 'showcase' ? 'none' : 'auto',
          }}
        >
          <HeroPage videoRef={videoRef} audioOn={audioOn} onToggleAudio={toggleAudio} onReady={setIntroReady} onEnter={() => setPhase('showcase')} />
        </div>
      )}

      {phase === 'showcase' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1,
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
          <Suspense fallback={<div className={styles.loading} role="status">正在加载作品…</div>}>
          <ProjectDetail
            project={PROJECTS.find((p) => p.id === selectedProjectId)}
            onBack={closeProject}
            onHome={goHome}
            audioOn={audioOn}
            onToggleAudio={toggleAudio}
            onSetAudio={setAudio}
            onNavigate={openMenuSection}
          />
          </Suspense>
        </div>
      )}

      <Suspense fallback={<div className={styles.loading} role="status">正在加载页面…</div>}>
      {phase === 'section' &&
        (menuSection === 'ABOUT' ? (
          <AboutPage onBack={closeSection} onHome={goHome} onNavigate={openMenuSection} audioOn={audioOn} onToggleAudio={toggleAudio} />
        ) : menuSection === 'PLAYGROUND' ? (
          null
        ) : (
          <SectionPlaceholder section={menuSection} onBack={closeSection} onHome={goHome} audioOn={audioOn} onToggleAudio={toggleAudio} />
        ))}

      {(robotWarm || playgroundActive) && (
        <div inert={!playgroundActive} aria-hidden={!playgroundActive} style={{ position: 'absolute', inset: 0, visibility: playgroundActive ? 'visible' : 'hidden' }}>
          <PlaygroundPage active={playgroundActive} sceneActive={playgroundActive && pageVisible} onBack={closeSection} onHome={goHome} onNavigate={openMenuSection} audioOn={audioOn} onToggleAudio={toggleAudio} />
        </div>
      )}

      </Suspense>

      {/* 3D 工牌：展示在除 hero 外的所有页面（intro 阶段不渲染），单击 CONTACT 切换下落 */}
      {phase !== 'intro' && badgeMounted && (
        <div data-badge className={`${styles.badge} ${badgeVisible ? styles.interactive : ''}`}>
          <Suspense fallback={<div className={styles.loading} role="status">正在加载工牌…</div>}>
            <LanyardBadge visible={badgeVisible} active={pageVisible} />
          </Suspense>
        </div>
      )}
    </div>
    </ContactActiveContext.Provider>
  )
}

export default App

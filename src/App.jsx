import { LanguageToggle } from './i18n/Language'
import { Localized } from './i18n/Language'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { ThemeContext } from './hooks/ThemeContext'
import './theme.css'
import HeroPage from './components/HeroPage/HeroPage'
const ProjectShowcase = lazy(() => import('./components/ProjectShowcase/ProjectShowcase'))
import MobileHeader from './components/MobileHeader/MobileHeader'
import useMobileLayout from './hooks/useMobileLayout'
const ProjectDetail = lazy(() => import('./components/ProjectDetail/ProjectDetail'))
import SectionPlaceholder from './components/SectionPlaceholder/SectionPlaceholder'
const AboutPage = lazy(() => import('./components/AboutPage/AboutPage'))
const PlaygroundPage = lazy(() => import('./components/PlaygroundPage/PlaygroundPage'))
import { ContactActiveContext, NavTransitionContext } from './components/NavMenu/NavMenu'
import { preserveCardSwapOrientation } from './components/CardSwap/CardSwap'
import useVideoScroll from './hooks/useVideoScroll'
import usePageVisible from './hooks/usePageVisible'
import { PROJECTS } from './data/projects'
import styles from './App.module.css'

const LanyardBadge = lazy(() => import('./components/LanyardBadge/LanyardBadge'))

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// 黑场幕布升降时长（与 App.module.css 中 .veilCover / .veilReveal 的 transition-duration 一致）
const VEIL_MS = 500

// 页面切换黑场期间等待新页面真正就绪：视口内图片解码完成、主界面首帧已绘制、字体就绪。
// 超过上限仍揭幕，避免无限黑屏。
async function waitForPageReady(selector, timeoutMs = 8000) {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  // 字体最多等 1.2 秒，避免未使用的字体让状态一直是 loading。
  await Promise.race([document.fonts?.ready || Promise.resolve(), wait(1200)])
  const start = Date.now()
  const deadline = start + timeoutMs
  const robotDeadline = start + 2500
  while (Date.now() < deadline) {
    const root = selector ? document.querySelector(selector) : document.body
    if (!root) { await wait(60); continue }
    const pendingImages = [...root.querySelectorAll('img')].filter((img) => {
      const rect = img.getBoundingClientRect()
      const nearViewport = rect.bottom > -200 && rect.top < window.innerHeight + 200
      // 还没开始取的懒加载图片（currentSrc 为空、没有布局高度）不参与等待：
      // 它们会在滚动到时才加载，否则详情页几十张图会让每次切页都等满超时。
      const started = img.complete || img.currentSrc !== ''
      return nearViewport && started && (!img.complete || img.naturalWidth === 0)
    })
    const showcase = root.querySelector('[data-showcase-canvas]')
    const showcaseReady = !showcase || showcase.dataset.showcaseReady === '1'
    const robotWrap = root.querySelector('[data-spline-active]')
    const robotReady = !robotWrap || robotWrap.querySelector('canvas')?.style.display === 'block' || Date.now() > robotDeadline
    if (!pendingImages.length && showcaseReady && robotReady) return true
    await wait(120)
  }
  return false
}

function App() {
  const [theme, setTheme] = useState('dark')
  const isMobile = useMobileLayout()
  const videoRef = useRef(null)
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('intro')
  const [heroGone, setHeroGone] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [lastCardIndex, setLastCardIndex] = useState(null) // 返回主界面时恢复到该卡片
  // 手机与桌面均默认开启；浏览器限制下由首次交互解锁出声。
  const [audioOn, setAudioOn] = useState(true)
  const [introKey, setIntroKey] = useState(0)
  const [menuSection, setMenuSection] = useState(null) // 左侧菜单进入的新界面（暂未实现）
  const [badgeVisible, setBadgeVisible] = useState(false) // 3D 工牌是否下落（单击 CONTACT 切换）
  const [badgeMounted, setBadgeMounted] = useState(false)
  const pageVisible = usePageVisible()
  const [robotWarm, setRobotWarm] = useState(false)
  const [introReady, setIntroReady] = useState(false)
  const playgroundActive = phase === 'section' && menuSection === 'PLAYGROUND'

  // 黑场过渡：幕布从下方升起 500ms 盖满 → 应用页面切换 → 等待新页面就绪
  // → 停留 150ms → 幕布从上往下降回去 500ms，露出已就绪的新页面。
  const [veilPhase, setVeilPhase] = useState('idle') // idle | cover | reveal
  const [transitionNavItem, setTransitionNavItem] = useState(null)
  const transitioningRef = useRef(false)
  const runTransition = useCallback(async (apply, { waitReady = true, waitFor = null, navTarget = null } = {}) => {
    if (transitioningRef.current) return
    transitioningRef.current = true
    // 幕布盖满前仍是旧页面，导航先锁定目标项，避免清除悬停后高亮回跳。
    setTransitionNavItem(navTarget)
    // 先让幕布完全盖住再换页面，避免中途瞥见新旧交替。
    setVeilPhase('cover')
    await wait(VEIL_MS)
    apply()
    if (waitReady) await waitForPageReady(waitFor)
    await wait(150)
    setVeilPhase('reveal')
    await wait(VEIL_MS)
    setVeilPhase('idle') // 停在视口下方（与 reveal 终点同一位置），不会跳变
    await wait(60)
    setTransitionNavItem(null)
    transitioningRef.current = false
  }, [])

  // 悬停 CONTACT 即提前挂载工牌（物理/模型先加载，点击即刻下落）。
  // 注意：不要在悬停 PLAYGROUND 时挂载机器人——那会在主界面额外创建一个
  // WebGL 上下文，低端 GPU 上可能导致螺旋场景创建失败。
  useEffect(() => {
    if (phase === 'intro') return
    const onOver = (e) => {
      const link = e.target.closest?.('[data-nav]')
      if (link?.getAttribute('data-nav') === 'CONTACT') setBadgeMounted(true)
    }
    document.addEventListener('mouseover', onOver)
    return () => document.removeEventListener('mouseover', onOver)
  }, [phase])
  useEffect(() => {
    if (!introReady || isMobile) return
    import('./components/ProjectShowcase/gl/scene.js').catch(() => {})
    const images = PROJECTS.map(p => {
      const img = new Image()
      img.fetchPriority = 'low'
      img.src = p.image
      return img
    })
    return () => { images.length = 0 }
  }, [introReady, isMobile])
  const audioOnRef = useRef(audioOn) // 最新开关状态，供首次交互解锁时读取，避免闭包捕获旧值
  audioOnRef.current = audioOn

  useVideoScroll(
    videoRef,
    {
      // 滚动到结尾后同样走黑场过渡，等主界面首帧就绪再揭幕。
      onEnd: () => runTransition(() => setPhase('showcase'), { waitFor: '[data-page="showcase"]' }),
      disabled: phase !== 'intro' || !introReady,
      mobile: isMobile,
    },
    introKey,
  )

  // 离开开场后卸载视频；手机导航也可以从开场直接进入其他页面。
  useEffect(() => {
    if (phase === 'intro') return
    setHeroGone(true)
  }, [phase])

  // 背景音乐：网站打开即自动播放（用于开场背景视频页）。
  // 浏览器禁止带声音的自动播放，故先用静音自动播放，首次交互时解除静音出声。
  // 手机与桌面共用默认开启、首次交互解锁及手动关闭逻辑。
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'none'
    audioRef.current = audio
    audio.loop = true
    audio.volume = 0.6 // 正常背景音量；页面音乐开关及视频联动继续控制播放。
    audio.muted = true // 静音状态下先自动播放，绕过浏览器自动播放限制

    if (audioOnRef.current && audio.volume > 0) {
      if (!audio.src) audio.src = '/bgm-hq-f482aab3a43e.mp3'
      audio.play().catch(() => {})
    }

    // 首次交互解锁出声：取消静音；只有开关仍为 ON 时才真正播放。原来这里无条件地
    // play()，会在开关已切到 OFF 时把音乐重新拉起（“off 却还在响”的根因）。
    const unlock = () => {
      audio.muted = false
      if (audioOnRef.current && audio.volume > 0) {
        if (!audio.src) audio.src = '/bgm-hq-f482aab3a43e.mp3'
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
  }, [isMobile])

  // 跟随开关状态播放 / 暂停。
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audioOn && audio.volume > 0) {
      if (!audio.src) audio.src = '/bgm-hq-f482aab3a43e.mp3'
      audio.play().catch(() => {})
    }
    else audio.pause()
  }, [audioOn, isMobile])

  // 背景音乐开关。
  const toggleAudio = () => setAudioOn((v) => !v)
  // 直接设为开/关（供详情页视频播放时暂停/恢复背景音乐）。
  const setAudio = (on) => setAudioOn(on)

  // 返回开场页（首页）：重置开场视频并回到 intro 阶段。
  const goHome = () => {
    runTransition(() => {
      setSelectedProjectId(null)
      setLastCardIndex(null) // 回到开场页后，下次进入主界面重新入场
      setHeroGone(false)
      setBadgeVisible(false) // 回到开场页，收起工牌
      setBadgeMounted(false)
      setIntroKey((k) => k + 1)
      setIntroReady(false)
      setPhase('intro')
    }, { waitReady: false })
  }

  // 点击卡片 → 进入项目详情页；返回 → 回到作品主界面。
  const openProject = (id, index) => {
    runTransition(() => {
      setLastCardIndex(index)
      setSelectedProjectId(id)
      setPhase('detail')
    }, { waitFor: '[data-page="detail"]' })
  }

  const closeProject = () => {
    runTransition(() => {
      setSelectedProjectId(null)
      setPhase('showcase')
    }, { waitFor: '[data-page="showcase"]', navTarget: 'WORK' })
  }

  // 左侧菜单：单击进入新界面（新界面暂未实现，先占位）。
  // CONTACT 例外：不再进入占位页，改为切换 3D 工牌下落/收起。
  const openMenuSection = (item) => {
    if (item === 'CONTACT') {
      if (phase === 'intro') {
        runTransition(() => {
          setPhase('showcase')
          setBadgeMounted(true)
          setBadgeVisible(true)
        }, { waitFor: '[data-page="showcase"]', navTarget: 'CONTACT' })
        return
      }
      setBadgeMounted(true)
      setBadgeVisible((v) => !v)
      return
    }
    if (item === 'PLAYGROUND') {
      runTransition(() => {
        preserveCardSwapOrientation()
        setRobotWarm(true)
        setMenuSection(item)
        setPhase('section')
      }, { waitFor: '[data-page="playground"]', navTarget: item })
      return
    }
    runTransition(() => {
      setMenuSection(item)
      setPhase('section')
    }, { waitFor: item === 'ABOUT' ? '[data-page="about"]' : '[data-page="section"]', navTarget: item })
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
    runTransition(() => {
      setMenuSection(null)
      setPhase('showcase')
    }, { waitFor: '[data-page="showcase"]', navTarget: 'WORK' })
  }

  const themeEnabled = !isMobile && (phase === 'showcase' || phase === 'detail' || (phase === 'section' && menuSection === 'PLAYGROUND'))
  const visibleTheme = themeEnabled ? theme : 'dark'
  return (
    <Localized>{(<ThemeContext.Provider value={visibleTheme}>
    <ContactActiveContext.Provider value={badgeVisible}>
    <NavTransitionContext.Provider value={transitionNavItem}>
    <div
      className={isMobile ? styles.mobile : undefined}
      data-theme={visibleTheme}
      data-mobile-layout={isMobile ? '' : undefined}
      style={{
        position: 'relative',
        width: '100%',
        height: '100dvh',
        background: '#000',
        overflow: 'hidden',
      }}
    >
      {isMobile && (phase !== 'intro' || introReady) && <MobileHeader
        showLanguageToggle={phase !== 'intro'}
        activeItem={phase === 'section' ? menuSection : 'WORK'}
        onHome={goHome}
        onBack={phase === 'detail' ? closeProject : phase === 'section' ? closeSection : undefined}
        onWork={() => phase !== 'showcase' && runTransition(() => { setMenuSection(null); setPhase('showcase') }, { waitFor: '[data-page="showcase"]', navTarget: 'WORK' })}
        onNavigate={openMenuSection}
        audioOn={audioOn}
        onToggleAudio={toggleAudio}
      />}
      {!isMobile && phase !== 'intro' && <LanguageToggle />}
      {themeEnabled && <button className="theme-toggle" type="button" aria-label={theme === 'dark' ? '切换浅色主题' : '切换深色主题'} onClick={() => {
        const next = theme === 'dark' ? 'light' : 'dark'
        setTheme(next)
      }}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          {theme === 'dark' ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/>}
        </svg>
      </button>}
      {!heroGone && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: phase === 'showcase' ? 0 : 1,
            pointerEvents: phase === 'showcase' ? 'none' : 'auto',
          }}
        >
          <HeroPage videoRef={videoRef} mobile={isMobile} audioOn={audioOn} onToggleAudio={toggleAudio} onReady={setIntroReady} onEnter={() => setPhase('showcase')} />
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
          <Suspense fallback={<div className={styles.loading} role="status">正在加载作品…</div>}>
            <ProjectShowcase
              variant={isMobile ? 'mobile' : 'desktop'}
              initialIndex={lastCardIndex}
              onOpenProject={openProject}
              onBack={goHome}
              onNavigate={openMenuSection}
              audioOn={audioOn}
              onToggleAudio={toggleAudio}
            />
          </Suspense>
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
          {/* revealed：幕布完全退去后才让页面内的入场动画开始，避免动画藏在黑场后面 */}
          <PlaygroundPage onSetAudio={setAudio} active={playgroundActive} sceneActive={playgroundActive && pageVisible} revealed={veilPhase === 'idle'} onBack={closeSection} onHome={goHome} onNavigate={openMenuSection} audioOn={audioOn} onToggleAudio={toggleAudio} />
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
      {/* 黑场过渡：幕布自下而上盖住整屏，等新页面就绪后再自上而下降下去 */}
      <div
        className={`${styles.veil} ${veilPhase === 'cover' ? styles.veilCover : veilPhase === 'reveal' ? styles.veilReveal : ''}`}
        aria-hidden="true"
      />
    </div>
    </NavTransitionContext.Provider>
    </ContactActiveContext.Provider>
    </ThemeContext.Provider>)}</Localized>
  )
}

export default App

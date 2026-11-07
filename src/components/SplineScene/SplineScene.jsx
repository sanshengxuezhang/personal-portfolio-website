import { Localized } from '../../i18n/Language'
import { Component, useContext, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { ThemeContext } from '../../hooks/ThemeContext'
import RobotPlaceholder from './RobotPlaceholder'
import { attachRobotLogo } from './robotLogo'
import styles from './SplineScene.module.css'

const Spline = lazy(() => import('@splinetool/react-spline'))

// This scene only requests these two wasm files (verified via request logging).
// Pre-fetching them before mounting Spline avoids the runtime caching a failed
// module-level wasm promise: a single network blip would otherwise make the
// robot disappear until the page is reloaded.
const SPLINE_WASM = ['/spline-runtime/bevel.wasm', '/spline-runtime/process.wasm']
const PRELOAD_ATTEMPTS = 3

async function preloadAsset(url) {
  for (let attempt = 0; attempt < PRELOAD_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url, { cache: 'force-cache' })
      if (!response.ok) throw new Error(`${url} ${response.status}`)
      await response.arrayBuffer()
      return true
    } catch {
      if (attempt === PRELOAD_ATTEMPTS - 1) return false
      await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)))
    }
  }
  return false
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError?.() }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className={styles.status} role="status">
        <button type="button" className={styles.retry} onClick={this.props.onRetry}>
          机器人加载失败，点击重试
        </button>
      </div>
    )
  }
}

export default function SplineScene({ scene, className, zoom = 1, active = true }) {
  const theme = useContext(ThemeContext)
  const appRef = useRef(null)
  const startedAt = useRef(performance.now())
  const [app, setApp] = useState(null)
  const [sceneReady, setSceneReady] = useState(false)
  const [assetsReady, setAssetsReady] = useState(false)
  const [assetsFailed, setAssetsFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Preload the wasm the runtime will ask for; retry transient failures.
  useEffect(() => {
    let cancelled = false
    setSceneReady(false)
    setApp(null)
    startedAt.current = performance.now()
    setAssetsReady(false)
    setAssetsFailed(false)
    Promise.all(SPLINE_WASM.map(preloadAsset)).then((results) => {
      if (cancelled) return
      if (results.every(Boolean)) setAssetsReady(true)
      else setAssetsFailed(true)
    })
    return () => { cancelled = true }
  }, [reloadKey, scene])

  useEffect(() => {
    if (!app || app.disposed) return
    app.setGlobalEvents(active)
    if (active) app.play()
    else app.stop()
    app.canvas.dataset.sceneActive = String(active)
  }, [app, active])
  useEffect(() => { appRef.current?.setZoom(zoom) }, [zoom])
  useEffect(() => {
    if (!app) return
    let activeLogo = true
    let dispose
    attachRobotLogo(app).then((cleanup) => {
      if (activeLogo) dispose = cleanup
      else cleanup()
    }).catch((error) => {
      if (activeLogo && !app.disposed) console.error('Robot logo failed', error)
    })
    return () => { activeLogo = false; dispose?.() }
  }, [app])

  useEffect(() => { if (app && !app.disposed) { app.setBackgroundColor(theme === 'light' ? '#ececec' : '#000000'); app.requestRender() } }, [app, theme])

  // onLoad resolves scene data; wait for its canvas to be visible and painted.
  useEffect(() => {
    if (!app || !active || app.disposed) return
    let frame
    const reveal = () => {
      if (app.disposed) return
      if (app.canvas.style.display === 'none' || !app.canvas.width || !app.canvas.height) {
        frame = requestAnimationFrame(reveal)
        return
      }
      app.requestRender()
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!app.disposed) setSceneReady(true)
        })
      })
    }
    frame = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(frame)
  }, [app, active])

  const retry = useCallback(() => setReloadKey((value) => value + 1), [])

  return (
    <Localized>{(<div className={`${styles.scene} ${className || ''}`} data-spline-active={active ? '1' : '0'} data-scene-ready={sceneReady ? '1' : '0'}>
      {!sceneReady && <RobotPlaceholder />}
      {assetsFailed ? (
        <div className={styles.status} role="status">
          <button type="button" className={styles.retry} onClick={retry}>
            机器人加载失败，点击重试
          </button>
        </div>
      ) : !assetsReady ? (
        null
      ) : (
        <div className={`${styles.renderer} ${sceneReady ? styles.rendererReady : ''}`}>
        <SceneBoundary key={reloadKey} onRetry={retry} onError={() => setSceneReady(false)}>
          <Suspense fallback={null}>
            <Spline
              scene={scene}
              wasmPath="/spline-runtime"
              renderOnDemand={false}
              onLoad={(splineApp) => {
                splineApp.canvas.dataset.sceneLoadMs = String(Math.round(performance.now() - startedAt.current))
                appRef.current = splineApp
                splineApp.setZoom(zoom)
                splineApp.setGlobalEvents(active)
                if (splineApp.controls?.orbitControls) splineApp.controls.orbitControls.enableZoom = false
                setApp(splineApp)
              }}
            />
          </Suspense>
        </SceneBoundary>
        </div>
      )}
    </div>)}</Localized>
  )
}

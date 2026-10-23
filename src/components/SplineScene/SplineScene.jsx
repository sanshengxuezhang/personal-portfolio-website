import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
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
  const appRef = useRef(null)
  const startedAt = useRef(performance.now())
  const [app, setApp] = useState(null)
  const [assetsReady, setAssetsReady] = useState(false)
  const [assetsFailed, setAssetsFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Preload the wasm the runtime will ask for; retry transient failures.
  useEffect(() => {
    let cancelled = false
    setAssetsReady(false)
    setAssetsFailed(false)
    Promise.all(SPLINE_WASM.map(preloadAsset)).then((results) => {
      if (cancelled) return
      if (results.every(Boolean)) setAssetsReady(true)
      else setAssetsFailed(true)
    })
    return () => { cancelled = true }
  }, [reloadKey])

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

  const retry = useCallback(() => setReloadKey((value) => value + 1), [])

  return (
    <div className={`${styles.scene} ${className || ''}`} data-spline-active={active ? '1' : '0'}>
      {assetsFailed ? (
        <div className={styles.status} role="status">
          <button type="button" className={styles.retry} onClick={retry}>
            机器人加载失败，点击重试
          </button>
        </div>
      ) : !assetsReady ? (
        <div className={styles.status} role="status">正在加载机器人…</div>
      ) : (
        <SceneBoundary key={reloadKey} onRetry={retry}>
          <Suspense fallback={<div className={styles.status} role="status">正在加载机器人…</div>}>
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
      )}
    </div>
  )
}
